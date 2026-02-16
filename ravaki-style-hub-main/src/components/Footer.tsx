import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

const currencies = ["GBP £", "USD $", "EUR €", "INR ₹"];

const Footer = () => {
  const [currency, setCurrency] = useState("GBP £");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <footer className="bg-foreground px-6 py-16 md:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground">
              SHOP
            </h4>
            <ul className="space-y-2.5">
              {["New Arrivals", "Tops", "Hoodies", "Bottoms"].map((link) => (
                <li key={link}>
                  <Link
                    to="/#products"
                    className="font-sans text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground">
              ABOUT
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "Our Story", href: "/our-story" },
                { label: "Sustainability", href: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="font-sans text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground">
              POLICIES
            </h4>
            <ul className="space-y-2.5">
              {["Privacy Policy", "Terms of Service", "Shipping & Returns"].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="font-sans text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground">
              CONNECT
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#"
                  className="font-sans text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
                >
                  Instagram
                </a>
              </li>
            </ul>

            {/* Currency Switcher */}
            <div className="relative mt-6">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 font-sans text-xs text-primary-foreground/50 transition-colors hover:text-primary-foreground"
              >
                {currency}
                <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} strokeWidth={1.5} />
              </button>
              {dropdownOpen && (
                <div className="absolute bottom-full left-0 mb-2 z-50 bg-foreground border border-primary-foreground/10 shadow-lg">
                  {currencies.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setCurrency(c); setDropdownOpen(false); }}
                      className={`block w-full px-4 py-2 text-left font-sans text-xs transition-colors ${
                        c === currency ? "text-primary-foreground" : "text-primary-foreground/50 hover:text-primary-foreground"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-primary-foreground/10 pt-8 text-center">
          <p className="font-display text-xs tracking-widest-xl text-primary-foreground/40">
            © 2026 RAVAKAI. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
