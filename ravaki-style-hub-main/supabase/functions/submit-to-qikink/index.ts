import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const QIKINK_API_BASE = "https://app.qikink.com/api";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const QIKINK_API_TOKEN = Deno.env.get("QIKINK_API_TOKEN");
    if (!QIKINK_API_TOKEN) {
      throw new Error("QIKINK_API_TOKEN is not configured");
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
      qikink_id?: string;
    }>;

    // Map to Qikink order format
    const qikinkOrder = {
      order_id: order.id,
      shipping_address: {
        name: shippingAddress.name,
        address1: shippingAddress.address1,
        address2: shippingAddress.address2 || "",
        city: shippingAddress.city,
        state: shippingAddress.state,
        pincode: shippingAddress.pincode || shippingAddress.zip,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
        email: order.user_email,
      },
      order_items: items.map((item) => ({
        product_id: item.qikink_id || item.product_id,
        quantity: item.quantity,
        size: item.size,
      })),
    };

    // Submit order to Qikink
    const response = await fetch(`${QIKINK_API_BASE}/order/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${QIKINK_API_TOKEN}`,
      },
      body: JSON.stringify(qikinkOrder),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Qikink API error:", result);
      return new Response(
        JSON.stringify({ error: "Qikink order submission failed", details: result }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store provider order ID back into our orders table
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const qikinkOrderId = result.data?.order_id || result.order_id || null;

    if (qikinkOrderId) {
      await supabase
        .from("orders")
        .update({ status: "fulfilled", provider_order_id: String(qikinkOrderId) })
        .eq("id", order.id);
    }

    return new Response(
      JSON.stringify({ success: true, provider_order_id: qikinkOrderId, response: result }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("submit-to-qikink error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
