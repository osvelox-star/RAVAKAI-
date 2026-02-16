import { useEffect, useRef } from "react";

const DropSection = () => {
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
    <section ref={sectionRef} className="bg-background px-6 py-24 md:px-10 lg:px-16">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="fade-in-section font-display text-2xl font-bold tracking-widest-xl text-foreground md:text-4xl">
          DROP 01 — NOW LIVE
        </h2>
        <p className="fade-in-section mt-4 font-sans text-sm text-muted-foreground md:text-base" style={{ transitionDelay: "150ms" }}>
          Limited production. No restocks.
        </p>
      </div>
    </section>
  );
};

export default DropSection;
