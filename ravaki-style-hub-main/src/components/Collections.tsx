import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import collectionTops from "@/assets/collection-tops.jpg";
import collectionBottoms from "@/assets/collection-bottoms.jpg";

const collections = [
  { name: "TOPS", image: collectionTops, category: "tops" },
  { name: "BOTTOMS", image: collectionBottoms, category: "bottoms" },
];

const Collections = () => {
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
    <section ref={sectionRef} className="px-6 pb-20 md:px-10 lg:px-16">
      <h3 className="fade-in-section mb-12 text-center font-display text-xs font-semibold tracking-widest-2xl text-foreground">
        COLLECTIONS
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {collections.map((collection, i) => (
          <Link
            key={collection.name}
            to={`/collection?category=${collection.category}`}
            className="fade-in-section group relative block aspect-[3/4] overflow-hidden"
            style={{ transitionDelay: `${i * 150}ms` }}
          >
            <img
              src={collection.image}
              alt={`${collection.name} collection`}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-foreground/10 transition-colors duration-300 group-hover:bg-foreground/20" />
            <div className="absolute inset-0 flex items-end p-8">
              <span className="font-display text-lg font-bold tracking-widest-2xl text-primary-foreground md:text-xl">
                {collection.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Collections;
