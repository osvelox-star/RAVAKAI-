import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRINTFUL_API_BASE = "https://api.printful.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PRINTFUL_API_KEY = Deno.env.get("PRINTFUL_API_KEY");
    if (!PRINTFUL_API_KEY) {
      throw new Error("PRINTFUL_API_KEY is not configured");
    }

    const { order } = await req.json();
    if (!order) {
      return new Response(JSON.stringify({ error: "Missing order data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const shippingAddress = order.shipping_address;
    const items = order.items as Array<{
      product_id: string;
      title: string;
      quantity: number;
      size: string;
      price: number;
      printful_id?: string;
    }>;

    // Map to Printful order format
    const printfulOrder = {
      external_id: order.id,
      recipient: {
        name: shippingAddress.name,
        address1: shippingAddress.address1,
        address2: shippingAddress.address2 || "",
        city: shippingAddress.city,
        state_code: shippingAddress.state,
        country_code: shippingAddress.country_code || shippingAddress.country,
        zip: shippingAddress.zip || shippingAddress.pincode,
        phone: shippingAddress.phone,
        email: order.user_email,
      },
      items: items.map((item) => ({
        sync_variant_id: item.printful_id || item.product_id,
        quantity: item.quantity,
      })),
    };

    // Submit order to Printful
    const response = await fetch(`${PRINTFUL_API_BASE}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PRINTFUL_API_KEY}`,
      },
      body: JSON.stringify(printfulOrder),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Printful API error:", result);
      return new Response(
        JSON.stringify({ error: "Printful order submission failed", details: result }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store provider order ID back into our orders table
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const printfulOrderId = result.result?.id || null;

    if (printfulOrderId) {
      await supabase
        .from("orders")
        .update({ status: "fulfilled", provider_order_id: String(printfulOrderId) })
        .eq("id", order.id);
    }

    return new Response(
      JSON.stringify({ success: true, provider_order_id: printfulOrderId, response: result }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("submit-to-printful error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
