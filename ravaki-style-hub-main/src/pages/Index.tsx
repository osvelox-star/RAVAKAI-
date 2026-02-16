import Header from "@/components/Header";
import Hero from "@/components/Hero";
import DropSection from "@/components/DropSection";
import ProductGrid from "@/components/ProductGrid";
import BrandPhilosophy from "@/components/BrandPhilosophy";
import EditorialSection from "@/components/EditorialSection";
import Collections from "@/components/Collections";
import TrustBadges from "@/components/TrustBadges";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <DropSection />
        <ProductGrid />
        <BrandPhilosophy />
        <EditorialSection />
        <Collections />
        <TrustBadges />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
