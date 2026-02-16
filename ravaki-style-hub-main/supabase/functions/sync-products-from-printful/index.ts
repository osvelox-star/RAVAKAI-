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

    // Fetch all store products from Printful
    const response = await fetch(`${PRINTFUL_API_BASE}/store/products`, {
      headers: {
        Authorization: `Bearer ${PRINTFUL_API_KEY}`,
      },
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Printful fetch error:", data);
      return new Response(JSON.stringify({ error: "Failed to fetch Printful products", details: data }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const printfulProducts = data.result || [];
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let synced = 0;
    let errors = 0;

    for (const product of printfulProducts) {
      // Fetch detailed product info (variants, images)
      const detailRes = await fetch(`${PRINTFUL_API_BASE}/store/products/${product.id}`, {
        headers: { Authorization: `Bearer ${PRINTFUL_API_KEY}` },
      });
      const detailData = await detailRes.json();

      if (!detailRes.ok) {
        console.error(`Failed to fetch details for product ${product.id}:`, detailData);
        errors++;
        continue;
      }

      const detail = detailData.result;
      const syncProduct = detail.sync_product;
      const syncVariants = detail.sync_variants || [];

      // Extract images from variants
      const images: string[] = [];
      if (syncProduct.thumbnail_url) images.push(syncProduct.thumbnail_url);
      for (const v of syncVariants) {
        if (v.files) {
          for (const f of v.files) {
            if (f.type === "preview" && f.preview_url && !images.includes(f.preview_url)) {
              images.push(f.preview_url);
            }
          }
        }
      }

      // Extract available sizes
      const sizes = [...new Set(syncVariants.map((v: { name: string }) => {
        const parts = v.name.split(" - ");
        return parts[parts.length - 1]?.trim();
      }).filter(Boolean))];

      // Determine price from first variant
      const price = syncVariants[0]?.retail_price
        ? parseFloat(syncVariants[0].retail_price)
        : 0;

      // Upsert into products table
      const { error: upsertError } = await supabase
        .from("products")
        .upsert(
          {
            printful_id: String(syncProduct.id),
            title: syncProduct.name,
            description: syncProduct.name,
            price,
            images: images.slice(0, 5),
            sizes,
            category: "apparel",
            stock_status: syncVariants.length > 0 ? "in_stock" : "out_of_stock",
          },
          { onConflict: "printful_id" }
        );

      if (upsertError) {
        console.error(`Upsert error for ${syncProduct.name}:`, upsertError);
        errors++;
      } else {
        synced++;
      }
    }

    return new Response(
      JSON.stringify({ success: true, synced, errors, total: printfulProducts.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("sync-products-from-printful error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
