import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-model.jpg";

const Hero = () => {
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
      { threshold: 0.1 }
    );

    const elements = sectionRef.current?.querySelectorAll(".fade-in-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative h-screen w-full overflow-hidden">
      <img
        src={heroImage}
        alt="RAVAKAI streetwear model in heavyweight hoodie and cargo pants"
        className="absolute inset-0 h-full w-full object-cover object-top"
        loading="eager"
      />
      {/* 15-20% dark overlay */}
      <div className="absolute inset-0 bg-foreground/[0.18]" />
      <div className="hero-overlay absolute inset-0" />
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-20 px-6 text-center">
        <h2 className="fade-in-section font-display text-[80px] font-bold tracking-widest-xl text-primary-foreground md:text-[90px] lg:text-[100px] leading-none">
          RAVAKAI
        </h2>
        <p className="fade-in-section mt-1 font-sans text-[10px] font-light tracking-widest-2xl text-primary-foreground/60 md:text-xs" style={{ transitionDelay: "100ms" }}>
          EST. 2026
        </p>
        <p className="fade-in-section mt-4 font-sans text-sm font-light tracking-widest-xl text-primary-foreground/80 md:text-base" style={{ transitionDelay: "200ms" }}>
          Heavyweight essentials. Built to outlive trends.
        </p>
        <Link
          to="/#products"
          className="fade-in-section mt-10 inline-block bg-foreground px-12 py-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity duration-300 hover:opacity-80"
          style={{ transitionDelay: "400ms" }}
        >
          SHOP DROP 01
        </Link>
      </div>
    </section>
  );
};

export default Hero;
