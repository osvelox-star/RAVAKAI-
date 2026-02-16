import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import editorialImage from "@/assets/editorial-lifestyle.jpg";

const EditorialSection = () => {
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
      { threshold: 0.15 }
    );

    const elements = sectionRef.current?.querySelectorAll(".fade-in-section");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden">
      <div className="aspect-[16/9] md:aspect-[21/9]">
        <img
          src={editorialImage}
          alt="RAVAKAI editorial lifestyle"
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="absolute inset-0 bg-foreground/20" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <h2 className="fade-in-section font-display text-3xl font-bold tracking-widest-xl text-primary-foreground md:text-5xl lg:text-6xl">
          BUILT DIFFERENT.
        </h2>
        <Link
          to="/our-story"
          className="fade-in-section mt-8 inline-block border border-primary-foreground/80 px-10 py-3.5 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-all duration-300 hover:bg-primary-foreground hover:text-foreground"
          style={{ transitionDelay: "200ms" }}
        >
          READ THE STORY
        </Link>
      </div>
    </section>
  );
};

export default EditorialSection;
