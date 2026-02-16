import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import product5 from "@/assets/product-5.jpg";
import product6 from "@/assets/product-6.jpg";

const fallbackProducts = [
  { id: "1", title: "Essential Hoodie — Black", price: 120, image: product1, created_at: "2026-01-06" },
  { id: "2", title: "Oversized Tee — Cream", price: 65, image: product2, created_at: "2026-01-05" },
  { id: "3", title: "Cargo Pant — Onyx", price: 110, image: product3, created_at: "2026-01-04" },
  { id: "4", title: "Track Jacket — Grey", price: 145, image: product4, created_at: "2026-01-03" },
  { id: "5", title: "Jogger — Black", price: 95, image: product5, created_at: "2026-01-02" },
  { id: "6", title: "Essential Hoodie — White", price: 120, image: product6, created_at: "2026-01-01" },
];

type SortOption = "newest" | "price-high" | "price-low";

const Collection = () => {
  const [sort, setSort] = useState<SortOption>("newest");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { data: dbProducts } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const products =
    dbProducts && dbProducts.length > 0
      ? dbProducts.map((p) => ({
          id: p.id,
          title: p.title,
          price: p.price,
          image: p.images?.[0] || product1,
          created_at: p.created_at,
        }))
      : fallbackProducts;

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-high") return b.price - a.price;
    if (sort === "price-low") return a.price - b.price;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const sortLabels: Record<SortOption, string> = {
    newest: "Newest",
    "price-high": "Price: High–Low",
    "price-low": "Price: Low–High",
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-6 pt-28 pb-20 md:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-4 text-center font-display text-2xl font-bold uppercase tracking-widest-xl text-foreground md:text-3xl">
            SHOP ALL
          </h1>
          <p className="mb-12 text-center font-sans text-sm text-muted-foreground">
            Structured essentials that reject trends.
          </p>

          {/* Sort */}
          <div className="mb-10 flex justify-end">
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Sort: {sortLabels[sort]}
                <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} strokeWidth={1.5} />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 border border-border bg-background shadow-lg">
                  {(Object.keys(sortLabels) as SortOption[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => { setSort(key); setDropdownOpen(false); }}
                      className={`block w-full whitespace-nowrap px-5 py-2.5 text-left font-sans text-xs transition-colors ${
                        key === sort ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {sortLabels[key]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Grid: 2 col mobile, 3 col desktop — minimal cards */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
            {sorted.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`} className="group">
                <div className="aspect-[4/5] overflow-hidden bg-card">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
                <div className="mt-3 space-y-1">
                  <p className="font-sans text-xs font-medium uppercase tracking-wider text-foreground md:text-sm">
                    {product.title}
                  </p>
                  <p className="font-sans text-[11px] text-muted-foreground md:text-xs">£{product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Collection;
