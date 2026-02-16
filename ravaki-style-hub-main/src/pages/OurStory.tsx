import { useEffect, useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import editorialImage from "@/assets/editorial-lifestyle.jpg";
import heroImage from "@/assets/hero-model.jpg";

const OurStory = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    const elements = pageRef.current?.querySelectorAll(".fade-in-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Section 1: Cinematic Philosophy */}
        <section className="relative h-[70vh] w-full overflow-hidden">
          <img
            src={editorialImage}
            alt="RAVAKAI brand philosophy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-foreground/30" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="fade-in-section font-display text-4xl font-bold tracking-widest-xl text-primary-foreground md:text-6xl lg:text-7xl">
              OUR STORY
            </h1>
            <p className="fade-in-section mt-6 max-w-xl font-sans text-sm leading-relaxed text-primary-foreground/80 md:text-base" style={{ transitionDelay: "200ms" }}>
              We didn't start RAVAKAI to follow trends. We started it to reject them.
            </p>
          </div>
        </section>

        {/* Section 2: Heavyweight Standard */}
        <section className="px-6 py-32 md:px-10 lg:px-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="fade-in-section font-display text-xl font-bold tracking-widest-xl text-foreground md:text-3xl">
              THE HEAVYWEIGHT STANDARD
            </h2>
            <p className="fade-in-section mt-8 font-sans text-base leading-[1.8] text-muted-foreground md:text-lg" style={{ transitionDelay: "150ms" }}>
              Every piece starts at 280 GSM. That's not marketing — it's a standard. 
              Our cotton is pre-shrunk, garment-washed, and built to hold its shape 
              wash after wash. Drop shoulders, structured silhouettes, and zero compromise.
            </p>
            <div className="fade-in-section mt-12 grid grid-cols-2 gap-8 md:grid-cols-4" style={{ transitionDelay: "300ms" }}>
              {[
                { value: "280", label: "GSM WEIGHT" },
                { value: "100%", label: "COTTON" },
                { value: "0", label: "RESTOCKS" },
                { value: "50", label: "PER DROP" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-display text-2xl font-bold text-foreground md:text-3xl">{stat.value}</p>
                  <p className="mt-1 font-display text-[10px] tracking-widest-xl text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Lifestyle - Designed with Intent */}
        <section className="relative w-full overflow-hidden">
          <div className="aspect-[16/9] md:aspect-[21/9]">
            <img
              src={heroImage}
              alt="RAVAKAI - Designed with Intent"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-foreground/20" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <h2 className="fade-in-section font-display text-3xl font-bold tracking-widest-xl text-primary-foreground md:text-5xl">
              DESIGNED WITH INTENT.
            </h2>
            <p className="fade-in-section mt-4 max-w-md font-sans text-sm text-primary-foreground/70 md:text-base" style={{ transitionDelay: "200ms" }}>
              Every stitch, every cut, every detail — deliberate.
            </p>
          </div>
        </section>

        {/* Closing */}
        <section className="px-6 py-32 md:px-10 lg:px-16">
          <div className="mx-auto max-w-xl text-center">
            <p className="fade-in-section font-sans text-base leading-[1.8] text-muted-foreground md:text-lg">
              We design structured essentials that reject trends. Heavy fabrics. 
              Clean silhouettes. No noise. This is RAVAKAI.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default OurStory;
