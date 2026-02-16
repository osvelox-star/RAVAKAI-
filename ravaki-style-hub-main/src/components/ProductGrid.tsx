import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import product5 from "@/assets/product-5.jpg";
import product6 from "@/assets/product-6.jpg";

const fallbackProducts = [
  { id: "1", title: "Essential Hoodie — Black", price: 120, images: [product1], badge: "Limited" },
  { id: "2", title: "Oversized Tee — Cream", price: 65, images: [product2], badge: "Best Seller" },
  { id: "3", title: "Cargo Pant — Onyx", price: 110, images: [product3], badge: "Limited" },
  { id: "4", title: "Track Jacket — Grey", price: 145, images: [product4], badge: null },
  { id: "5", title: "Jogger — Black", price: 95, images: [product5], badge: "Best Seller" },
  { id: "6", title: "Essential Hoodie — White", price: 120, images: [product6], badge: "Limited" },
];

const ProductGrid = () => {
  const sectionRef = useRef<HTMLElement>(null);

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const displayProducts = products && products.length > 0
    ? products.map((p, i) => ({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.images?.[0] || product1,
        badge: null as string | null,
      }))
    : fallbackProducts.map((p) => ({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.images[0],
        badge: p.badge,
      }));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = sectionRef.current?.querySelectorAll(".fade-in-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section id="products" ref={sectionRef} className="px-6 py-20 md:px-10 lg:px-16">
      <h3 className="fade-in-section mb-12 text-center font-display text-xs font-semibold tracking-widest-2xl text-foreground">
        NEW ARRIVALS
      </h3>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:gap-8">
        {displayProducts.map((product, i) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="fade-in-section group cursor-pointer"
            style={{ transitionDelay: `${i * 100}ms` }}
          >
            <div className="relative aspect-square overflow-hidden bg-product-card">
              <img
                src={product.image}
                alt={product.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                loading="lazy"
              />
              {/* Quick View overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/0 transition-colors duration-300 group-hover:bg-foreground/10">
                <span className="translate-y-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  QUICK VIEW
                </span>
              </div>
              {/* Badge */}
              {product.badge && (
                <span className="absolute top-3 left-3 bg-foreground px-3 py-1 font-display text-[10px] font-semibold tracking-widest-xl text-primary-foreground">
                  {product.badge.toUpperCase()}
                </span>
              )}
            </div>
            <div className="mt-3 space-y-1">
              <p className="font-sans text-xs font-medium uppercase tracking-wider text-foreground md:text-sm">
                {product.title}
              </p>
              <p className="font-sans text-[11px] text-muted-foreground md:text-xs">
                £{product.price}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ProductGrid;
