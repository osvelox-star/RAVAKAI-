import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Search, User, X } from "lucide-react";
import SidebarMenu from "./SidebarMenu";
import SearchModal from "./SearchModal";
import { useCart } from "@/contexts/CartContext";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { openCart, itemCount } = useCart();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4 md:px-10">
          {/* 2-line minimal hamburger */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="p-1 text-foreground transition-opacity hover:opacity-60"
            >
              <div className="flex flex-col gap-[5px]">
                <span className="block h-[1.5px] w-6 bg-foreground" />
                <span className="block h-[1.5px] w-6 bg-foreground" />
              </div>
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="hidden p-1 text-foreground transition-opacity hover:opacity-60 md:block"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <Link to="/" className="font-display text-xl font-bold tracking-widest-2xl text-foreground">
            RAVAKAI
          </Link>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="p-1 text-foreground transition-opacity hover:opacity-60 md:hidden"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link
              to="/account"
              aria-label="Account"
              className="hidden p-1 text-foreground transition-opacity hover:opacity-60 md:block"
            >
              <User className="h-5 w-5" strokeWidth={1.5} />
            </Link>
            <button
              onClick={openCart}
              aria-label="Cart"
              className="relative p-1 text-foreground transition-opacity hover:opacity-60"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center bg-foreground font-sans text-[9px] font-semibold text-primary-foreground">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen overlay menu */}
      <div
        className={`fixed inset-0 z-[80] bg-background transition-all duration-500 ease-out ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4 md:px-10">
          <span className="font-display text-xl font-bold tracking-widest-2xl text-foreground">
            RAVAKAI
          </span>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="p-1 text-foreground transition-opacity hover:opacity-60"
          >
            <X className="h-6 w-6" strokeWidth={1.5} />
          </button>
        </div>
        <SidebarMenu onClose={() => setMenuOpen(false)} />
      </div>

      {/* Search Modal */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default Header;
