import { useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronDown, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import product5 from "@/assets/product-5.jpg";
import product6 from "@/assets/product-6.jpg";

const sizes = ["S", "M", "L", "XL"];

const fallbackProducts: Record<string, { title: string; price: number; images: string[]; intro: string }> = {
  "1": { title: "Essential Hoodie — Black", price: 120, images: [product1, product2, product3], intro: "Heavyweight everyday essential. Designed to outlive trends." },
  "2": { title: "Oversized Tee — Cream", price: 65, images: [product2, product1, product4], intro: "Heavyweight everyday essential. Designed to outlive trends." },
  "3": { title: "Cargo Pant — Onyx", price: 110, images: [product3, product5, product6], intro: "Heavyweight everyday essential. Designed to outlive trends." },
  "4": { title: "Track Jacket — Grey", price: 145, images: [product4, product2, product1], intro: "Heavyweight everyday essential. Designed to outlive trends." },
  "5": { title: "Jogger — Black", price: 95, images: [product5, product3, product6], intro: "Heavyweight everyday essential. Designed to outlive trends." },
  "6": { title: "Essential Hoodie — White", price: 120, images: [product6, product1, product4], intro: "Heavyweight everyday essential. Designed to outlive trends." },
};

const relatedProducts = [
  { id: "2", title: "Oversized Tee — Cream", price: 65, image: product2 },
  { id: "3", title: "Cargo Pant — Onyx", price: 110, image: product3 },
  { id: "4", title: "Track Jacket — Grey", price: 145, image: product4 },
  { id: "5", title: "Jogger — Black", price: 95, image: product5 },
];

interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  open: boolean;
  onToggle: () => void;
}

const AccordionItem = ({ title, children, open, onToggle }: AccordionItemProps) => (
  <div className="border-t border-border">
    <button
      onClick={onToggle}
      className="flex w-full items-center justify-between py-5 font-display text-[11px] font-semibold tracking-widest-xl text-foreground"
    >
      {title}
      <ChevronDown
        className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        strokeWidth={1.5}
      />
    </button>
    <div
      className="overflow-hidden transition-all duration-400 ease-out"
      style={{ maxHeight: open ? "400px" : "0px" }}
    >
      <div className="pb-6 font-sans text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </div>
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imageRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();

  const product = fallbackProducts[id || "1"] || fallbackProducts["1"];

  const toggleAccordion = (key: string) => {
    setOpenAccordion(openAccordion === key ? null : key);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-6 pt-28 pb-24 md:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl">
          {/* Breadcrumb */}
          <nav className="mb-10 font-sans text-[11px] tracking-wider text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-foreground">HOME</Link>
            <span className="mx-2">/</span>
            <Link to="/#products" className="transition-colors hover:text-foreground">SHOP</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">{product.title.toUpperCase()}</span>
          </nav>

          <div className="grid gap-16 lg:grid-cols-2">
            {/* Left: Images */}
            <div>
              {/* Main Image with Zoom */}
              <div
                ref={imageRef}
                className="relative aspect-[4/5] cursor-crosshair overflow-hidden bg-card"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                <img
                  src={product.images[activeImage]}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform duration-500"
                  style={
                    isZoomed
                      ? { transform: "scale(1.8)", transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                      : {}
                  }
                />
              </div>

              {/* Thumbnails */}
              <div className="mt-4 flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`aspect-square w-20 overflow-hidden border-2 transition-colors ${
                      activeImage === i ? "border-foreground" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Model Info */}
              <p className="mt-4 font-sans text-[11px] tracking-wide text-muted-foreground">
                Model is 6'1" wearing size L.
              </p>
            </div>

            {/* Right: Product Details */}
            <div className="flex flex-col lg:pt-2">
              {/* Title */}
              <h1 className="font-display text-2xl font-bold uppercase tracking-widest-xl text-foreground md:text-3xl lg:text-4xl">
                {product.title}
              </h1>

              {/* Price */}
              <p className="mt-4 font-sans text-base tracking-wide text-muted-foreground">
                £{product.price}
              </p>

              {/* Intro */}
              <p className="mt-6 font-sans text-sm leading-relaxed text-muted-foreground">
                {product.intro}
              </p>

              {/* Features */}
              <ul className="mt-8 space-y-3">
                {[
                  "280 GSM heavyweight cotton",
                  "Drop shoulder silhouette",
                  "Pre-shrunk & structured",
                ].map((spec) => (
                  <li key={spec} className="flex items-center gap-3 font-sans text-sm text-foreground">
                    <span className="h-1 w-1 rounded-full bg-foreground" />
                    {spec}
                  </li>
                ))}
              </ul>

              {/* Scarcity */}
              <p className="mt-10 font-display text-[11px] font-semibold uppercase tracking-widest-xl text-destructive">
                Limited production. No restocks.
              </p>

              {/* Size selector */}
              <div className="mt-10">
                <p className="mb-4 font-display text-[11px] font-semibold tracking-widest-xl text-foreground">
                  SIZE
                </p>
                <div className="flex gap-3">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`border px-5 py-3 font-sans text-xs tracking-wider transition-all duration-200 ${
                        selectedSize === size
                          ? "border-foreground bg-foreground text-primary-foreground"
                          : "border-border text-foreground hover:border-foreground"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to Bag */}
              <button
                onClick={() => {
                  if (!selectedSize) return;
                  addItem({
                    id: id || "1",
                    title: product.title,
                    price: product.price,
                    size: selectedSize,
                    image: product.images[0],
                  });
                }}
                disabled={!selectedSize}
                className={`mt-10 w-full py-5 font-display text-xs font-semibold tracking-widest-xl transition-opacity ${
                  selectedSize
                    ? "bg-foreground text-primary-foreground hover:opacity-80"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                {selectedSize ? "ADD TO BAG" : "SELECT A SIZE"}
              </button>

              {/* Micro Trust */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                {["Secure checkout", "Worldwide shipping", "30-day returns"].map((trust) => (
                  <span key={trust} className="flex items-center gap-1.5 font-sans text-[11px] text-muted-foreground">
                    <Check className="h-3 w-3" strokeWidth={2} />
                    {trust}
                  </span>
                ))}
              </div>

              {/* Accordions */}
              <div className="mt-12">
                <AccordionItem
                  title="FABRIC & CONSTRUCTION"
                  open={openAccordion === "fabric"}
                  onToggle={() => toggleAccordion("fabric")}
                >
                  <p>280 GSM heavyweight organic cotton. Pre-shrunk and garment-washed for a lived-in feel from day one. Drop shoulder construction with a structured silhouette that holds its shape wash after wash.</p>
                </AccordionItem>

                <AccordionItem
                  title="FIT & SIZING"
                  open={openAccordion === "sizing"}
                  onToggle={() => toggleAccordion("sizing")}
                >
                  <p>Relaxed, oversized fit. We recommend going true to size for the intended drop-shoulder look, or size down for a more fitted silhouette.</p>
                  <table className="mt-4 w-full text-left">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="pb-2 text-[11px] font-medium text-muted-foreground">Size</th>
                        <th className="pb-2 text-[11px] font-medium text-muted-foreground">Chest</th>
                        <th className="pb-2 text-[11px] font-medium text-muted-foreground">Length</th>
                        <th className="pb-2 text-[11px] font-medium text-muted-foreground">Shoulder</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { size: "S", chest: '38"', length: '27"', shoulder: '20"' },
                        { size: "M", chest: '40"', length: '28"', shoulder: '21"' },
                        { size: "L", chest: '42"', length: '29"', shoulder: '22"' },
                        { size: "XL", chest: '44"', length: '30"', shoulder: '23"' },
                      ].map((row) => (
                        <tr key={row.size} className="border-b border-border/50">
                          <td className="py-2 text-xs text-foreground">{row.size}</td>
                          <td className="py-2 text-xs text-muted-foreground">{row.chest}</td>
                          <td className="py-2 text-xs text-muted-foreground">{row.length}</td>
                          <td className="py-2 text-xs text-muted-foreground">{row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </AccordionItem>

                <AccordionItem
                  title="SHIPPING & RETURNS"
                  open={openAccordion === "shipping"}
                  onToggle={() => toggleAccordion("shipping")}
                >
                  <p>Free UK shipping on all orders. International shipping calculated at checkout.</p>
                  <p className="mt-2">Returns accepted within 30 days of delivery. Items must be unworn with original tags attached.</p>
                </AccordionItem>

                <AccordionItem
                  title="CARE INSTRUCTIONS"
                  open={openAccordion === "care"}
                  onToggle={() => toggleAccordion("care")}
                >
                  <p>Machine wash cold with like colours. Tumble dry low or hang to dry. Do not bleach. Iron on low heat if needed. Wash inside out to preserve print quality.</p>
                </AccordionItem>

                <div className="border-t border-border" />
              </div>
            </div>
          </div>

          {/* You May Also Like */}
          <section className="mt-28">
            <h3 className="mb-10 text-center font-display text-[11px] font-semibold tracking-widest-xl text-foreground">
              YOU MAY ALSO LIKE
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide md:gap-6">
              {relatedProducts
                .filter((p) => p.id !== id)
                .slice(0, 4)
                .map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="group min-w-[140px] flex-shrink-0 sm:min-w-[180px] md:min-w-[220px] lg:min-w-[260px]"
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-card">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-3 font-sans text-xs font-medium uppercase tracking-wider text-foreground">
                      {p.title}
                    </p>
                    <p className="mt-1 font-sans text-[11px] text-muted-foreground">
                      £{p.price}
                    </p>
                  </Link>
                ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
