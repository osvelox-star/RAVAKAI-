import { X, Plus, Minus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useIsMobile } from "@/hooks/use-mobile";

const CartDrawer = () => {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal } = useCart();
  const isMobile = useIsMobile();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[90] bg-foreground/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={`fixed z-[100] bg-background flex flex-col transition-transform duration-300 ease-in-out ${
          isMobile
            ? `inset-x-0 bottom-0 max-h-[85vh] rounded-t-xl ${isOpen ? "translate-y-0" : "translate-y-full"}`
            : `top-0 right-0 h-full w-full max-w-md ${isOpen ? "translate-x-0" : "translate-x-full"}`
        }`}
      >
        {/* Mobile drag handle */}
        {isMobile && (
          <div className="flex justify-center pt-3 pb-1">
            <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-sm font-semibold tracking-widest-xl">BAG</h2>
          <button onClick={closeCart} className="p-1 text-foreground transition-opacity hover:opacity-60">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <p className="font-sans text-sm text-muted-foreground">Your bag is empty.</p>
              <button
                onClick={closeCart}
                className="font-display text-xs tracking-widest-xl text-foreground underline underline-offset-4 transition-opacity hover:opacity-60"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : (
            <ul className="space-y-6">
              {items.map((item) => (
                <li key={`${item.id}-${item.size}`} className="flex gap-4">
                  <div className="h-24 w-20 flex-shrink-0 overflow-hidden bg-card">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-sans text-xs font-medium uppercase tracking-wider text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-sans text-[11px] text-muted-foreground">Size: {item.size}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateQuantity(item.id, item.size, -1)}
                          className="p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="font-sans text-xs text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.size, 1)}
                          className="p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-sans text-xs text-foreground">£{item.price * item.quantity}</span>
                        <button
                          onClick={() => removeItem(item.id, item.size)}
                          className="p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border px-6 py-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold tracking-widest-xl">SUBTOTAL</span>
              <span className="font-sans text-sm text-foreground">£{subtotal}</span>
            </div>
            <p className="mt-2 font-sans text-[11px] text-muted-foreground">
              Shipping calculated at checkout.
            </p>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="mt-5 block w-full bg-foreground py-4 text-center font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80"
            >
              CHECKOUT
            </Link>
            {/* Payment icons */}
            <div className="mt-4 flex items-center justify-center gap-3">
              {["Visa", "Mastercard", "PayPal"].map((name) => (
                <span
                  key={name}
                  className="rounded border border-border px-2 py-1 font-sans text-[9px] text-muted-foreground"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
