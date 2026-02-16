import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

interface SidebarMenuProps {
  onClose: () => void;
}

interface MenuItem {
  label: string;
  href?: string;
  children?: { label: string; href?: string }[];
}

const menuItems: MenuItem[] = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/collection" },
  {
    label: "TOPS",
    children: [
      { label: "Oversized T-Shirts" },
      { label: "Regular Fit" },
      { label: "Graphic Tees" },
      { label: "Tank Tops" },
    ],
  },
  {
    label: "HOODIES",
    children: [
      { label: "Oversized Hoodies" },
      { label: "Regular Hoodies" },
      { label: "Sweatshirts" },
    ],
  },
  {
    label: "BOTTOMS",
    children: [
      { label: "Cargo Joggers" },
      { label: "Basic Joggers" },
      { label: "Cargo Pants" },
    ],
  },
  {
    label: "ACCESSORIES",
    children: [
      { label: "Caps" },
      { label: "Beanies" },
      { label: "Tote Bags" },
      { label: "Backpacks" },
    ],
  },
  { label: "OUR STORY", href: "/our-story" },
  { label: "CONTACT" },
];

const SidebarMenu = ({ onClose }: SidebarMenuProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <nav className="flex h-[calc(100vh-64px)] flex-col justify-center px-10 md:px-20">
      <ul className="space-y-2">
        {menuItems.map((item, i) => (
          <li key={item.label}>
            {item.children ? (
              <>
                <button
                  onClick={() => toggle(i)}
                  className="flex w-full items-center justify-between py-3 font-display text-2xl font-semibold tracking-widest-xl text-foreground transition-opacity hover:opacity-60 md:text-3xl"
                >
                  {item.label}
                  <ChevronDown
                    className={`h-5 w-5 transition-transform duration-200 ${
                      openIndex === i ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-300 ease-out"
                  style={{
                    maxHeight: openIndex === i ? `${item.children.length * 48}px` : "0px",
                  }}
                >
                  <ul className="pb-2 pl-6">
                    {item.children.map((child) => (
                      <li key={child.label}>
                        <a
                          href="#"
                          onClick={onClose}
                          className="block py-2 font-sans text-base text-muted-foreground transition-colors hover:text-foreground md:text-lg"
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : item.href ? (
              <Link
                to={item.href}
                onClick={onClose}
                className="block py-3 font-display text-2xl font-semibold tracking-widest-xl text-foreground transition-opacity hover:opacity-60 md:text-3xl"
              >
                {item.label}
              </Link>
            ) : (
              <a
                href="#"
                onClick={onClose}
                className="block py-3 font-display text-2xl font-semibold tracking-widest-xl text-foreground transition-opacity hover:opacity-60 md:text-3xl"
              >
                {item.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default SidebarMenu;
