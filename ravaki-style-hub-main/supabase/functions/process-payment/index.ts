import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

interface PayPalOrder {
  id: string;
  status: string;
  purchase_units: Array<{
    amount: { value: string };
  }>;
}

interface CashFreeOrder {
  order_id: string;
  order_amount: number;
  order_currency: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, gateway, payload } = await req.json();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // CREATE ORDER
    if (action === "create_order") {
      const { items, customerDetails, totalAmount } = payload;

      // Determine currency based on shipping country
      const country = customerDetails.country?.toUpperCase() || "IN";
      const currency = country === "IN" ? "INR" : "USD";

      let paymentOrder;

      // RAZORPAY
      if (gateway === "razorpay") {
        const RAZORPAY_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID");
        const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");

        if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
          throw new Error("Razorpay credentials not configured");
        }

        const razorpayResponse = await fetch(
          "https://api.razorpay.com/v1/orders",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Basic ${btoa(
                `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
              )}`,
            },
            body: JSON.stringify({
              amount: Math.round(totalAmount * 100), // Paise
              currency: "INR",
              receipt: `order_${Date.now()}`,
              notes: {
                customer_email: customerDetails.email,
                customer_name: customerDetails.name,
              },
            }),
          }
        );

        paymentOrder = (await razorpayResponse.json()) as RazorpayOrder;
      }

      // PAYPAL
      else if (gateway === "paypal") {
        const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID");
        const PAYPAL_CLIENT_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET");
        const PAYPAL_MODE = Deno.env.get("PAYPAL_MODE") || "sandbox";

        if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
          throw new Error("PayPal credentials not configured");
        }

        const baseURL =
          PAYPAL_MODE === "live"
            ? "https://api-m.paypal.com"
            : "https://api-m.sandbox.paypal.com";

        // Get access token
        const authResponse = await fetch(`${baseURL}/v1/oauth2/token`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(
              `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
            )}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: "grant_type=client_credentials",
        });

        const authData = await authResponse.json();
        const accessToken = authData.access_token;

        // Create order
        const orderResponse = await fetch(`${baseURL}/v2/checkout/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            intent: "CAPTURE",
            purchase_units: [
              {
                amount: {
                  currency_code: "USD",
                  value: totalAmount.toFixed(2),
                },
                description: "RAVAKAI Order",
              },
            ],
            application_context: {
              brand_name: "RAVAKAI",
              user_action: "PAY_NOW",
            },
          }),
        });

        paymentOrder = (await orderResponse.json()) as PayPalOrder;
      }

      // CASHFREE
      else if (gateway === "cashfree") {
        const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID");
        const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY");
        const CASHFREE_MODE = Deno.env.get("CASHFREE_MODE") || "sandbox";

        if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
          throw new Error("CashFree credentials not configured");
        }

        const baseURL =
          CASHFREE_MODE === "live"
            ? "https://api.cashfree.com"
            : "https://sandbox.cashfree.com";

        const cashfreeResponse = await fetch(`${baseURL}/pg/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-client-id": CASHFREE_APP_ID,
            "x-client-secret": CASHFREE_SECRET_KEY,
            "x-api-version": "2023-08-01",
          },
          body: JSON.stringify({
            order_amount: totalAmount,
            order_currency: "INR",
            order_id: `order_${Date.now()}`,
            customer_details: {
              customer_id: customerDetails.email.replace("@", "_at_"),
              customer_email: customerDetails.email,
              customer_phone: customerDetails.phone || "9999999999",
            },
          }),
        });

        paymentOrder = (await cashfreeResponse.json()) as CashFreeOrder;
      } else {
        throw new Error("Invalid payment gateway");
      }

      // Create order in database
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          user_email: customerDetails.email,
          shipping_address: {
            name: customerDetails.name,
            address: customerDetails.address,
            address1: customerDetails.address,
            city: customerDetails.city,
            state: customerDetails.state || "",
            postcode: customerDetails.postcode,
            pincode: customerDetails.postcode,
            zip: customerDetails.postcode,
            country: customerDetails.country,
            country_code: country,
            phone: customerDetails.phone || "",
          },
          total_amount: totalAmount,
          status: "pending",
          items: items.map((item: any) => ({
            product_id: item.id,
            title: item.title,
            size: item.size,
            quantity: item.quantity,
            price: item.price,
          })),
          shipping_country: country,
          provider_order_id:
            (paymentOrder as any).id ||
            (paymentOrder as any).order_id ||
            null,
        })
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({
          success: true,
          orderId:
            (paymentOrder as any).id || (paymentOrder as any).order_id,
          amount: totalAmount,
          currency: currency,
          supabaseOrderId: order.id,
          paymentOrder,
          gateway,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // VERIFY PAYMENT
    else if (action === "verify_payment") {
      const { orderId, paymentId, signature, supabaseOrderId } = payload;

      let verified = false;

      // RAZORPAY VERIFICATION
      if (gateway === "razorpay") {
        const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");
        const text = `${orderId}|${paymentId}`;
        const expectedSignature = createHmac("sha256", RAZORPAY_KEY_SECRET!)
          .update(text)
          .digest("hex");

        verified = expectedSignature === signature;
      }

      // PAYPAL VERIFICATION
      else if (gateway === "paypal") {
        const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID");
        const PAYPAL_CLIENT_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET");
        const PAYPAL_MODE = Deno.env.get("PAYPAL_MODE") || "sandbox";

        const baseURL =
          PAYPAL_MODE === "live"
            ? "https://api-m.paypal.com"
            : "https://api-m.sandbox.paypal.com";

        // Get access token
        const authResponse = await fetch(`${baseURL}/v1/oauth2/token`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(
              `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
            )}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: "grant_type=client_credentials",
        });

        const authData = await authResponse.json();
        const accessToken = authData.access_token;

        // Capture payment
        const captureResponse = await fetch(
          `${baseURL}/v2/checkout/orders/${orderId}/capture`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const captureData = await captureResponse.json();
        verified =
          captureData.status === "COMPLETED" &&
          captureResponse.status === 201;
      }

      // CASHFREE VERIFICATION
      else if (gateway === "cashfree") {
        const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID");
        const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY");
        const CASHFREE_MODE = Deno.env.get("CASHFREE_MODE") || "sandbox";

        const baseURL =
          CASHFREE_MODE === "live"
            ? "https://api.cashfree.com"
            : "https://sandbox.cashfree.com";

        const verifyResponse = await fetch(
          `${baseURL}/pg/orders/${orderId}`,
          {
            method: "GET",
            headers: {
              "x-client-id": CASHFREE_APP_ID!,
              "x-client-secret": CASHFREE_SECRET_KEY!,
              "x-api-version": "2023-08-01",
            },
          }
        );

        const verifyData = await verifyResponse.json();
        verified = verifyData.order_status === "PAID";
      }

      if (!verified) {
        throw new Error("Payment verification failed");
      }

      // Update order status
      const { error: updateError } = await supabase
        .from("orders")
        .update({
          status: "paid",
          payment_id: paymentId,
        })
        .eq("id", supabaseOrderId);

      if (updateError) throw updateError;

      // Fetch order details for fulfillment
      const { data: order } = await supabase
        .from("orders")
        .select("*")
        .eq("id", supabaseOrderId)
        .single();

      // Process order for fulfillment
      if (order) {
        const baseUrl = Deno.env.get("SUPABASE_URL")!;
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

        await fetch(`${baseUrl}/functions/v1/process-order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serviceKey}`,
          },
          body: JSON.stringify({
            shipping_address: order.shipping_address,
            items: order.items,
            total_amount: order.total_amount,
          }),
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Payment verified successfully",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    throw new Error("Invalid action");
  } catch (err) {
    console.error("Payment processing error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
