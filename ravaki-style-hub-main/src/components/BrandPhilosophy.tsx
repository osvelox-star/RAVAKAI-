import { useEffect, useRef } from "react";

const BrandPhilosophy = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.2 }
    );

    const elements = sectionRef.current?.querySelectorAll(".fade-in-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-background px-6 py-32 md:px-10 lg:px-16">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="fade-in-section font-display text-2xl font-bold tracking-widest-xl text-foreground md:text-3xl">
          NOT FAST FASHION.
        </h2>
        <p className="fade-in-section mt-6 font-sans text-base leading-relaxed text-muted-foreground md:text-lg" style={{ transitionDelay: "150ms" }}>
          We design structured essentials that reject trends. Heavy fabrics. Clean silhouettes. No noise.
        </p>
      </div>
    </section>
  );
};

export default BrandPhilosophy;
