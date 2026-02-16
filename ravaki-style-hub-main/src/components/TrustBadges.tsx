import { Truck, RotateCcw, ShieldCheck } from "lucide-react";

const badges = [
  { icon: Truck, label: "Free UK Shipping" },
  { icon: RotateCcw, label: "Easy Returns" },
  { icon: ShieldCheck, label: "Secure Checkout" },
];

const TrustBadges = () => {
  return (
    <section className="bg-background px-6 py-12 md:px-10 lg:px-16">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-8 md:flex-row md:gap-16">
        {badges.map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-2 text-center">
            <Icon className="h-6 w-6 text-foreground" strokeWidth={1.5} />
            <span className="font-display text-xs font-semibold tracking-widest-xl text-foreground">
              {label.toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrustBadges;
