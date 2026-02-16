import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { ArrowLeft, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const checkoutSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  address: z.string().min(5, "Please enter a complete address"),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  postcode: z.string().min(4, "Please enter a valid postcode"),
  country: z.string().min(2, "Country is required"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const Checkout = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      country: "India"
    }
  });

  const country = watch("country");
  const currency = country?.toLowerCase() === "india" || country?.toLowerCase() === "in" ? "₹" : "$";
  const shippingFee = 0; // Free shipping
  const total = subtotal + shippingFee;

  // Automatically determine gateway based on what's configured
  const getConfiguredGateway = () => {
    if (import.meta.env.VITE_RAZORPAY_KEY_ID) return "razorpay";
    if (import.meta.env.VITE_CASHFREE_APP_ID) return "cashfree";
    return "razorpay"; // fallback
  };

  const loadScript = (src: string) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async (
    formData: CheckoutFormData,
    orderData: any
  ) => {
    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!res) {
      toast.error("Failed to load payment gateway");
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: orderData.amount * 100,
      currency: orderData.currency,
      name: "RAVAKAI",
      description: "Premium Clothing Order",
      order_id: orderData.orderId,
      handler: async function (response: any) {
        try {
          const { error } = await supabase.functions.invoke("process-payment", {
            body: {
              action: "verify_payment",
              gateway: "razorpay",
              payload: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                supabaseOrderId: orderData.supabaseOrderId,
              },
            },
          });

          if (error) throw error;

          clearCart();
          toast.success("Payment successful!");
          navigate(`/order-success?orderId=${orderData.supabaseOrderId}`);
        } catch (error) {
          console.error("Payment verification error:", error);
          toast.error("Payment verification failed");
        }
      },
      prefill: {
        name: formData.name,
        email: formData.email,
        contact: formData.phone,
      },
      theme: { color: "#000000" },
      modal: {
        ondismiss: function () {
          setIsProcessing(false);
          toast.info("Payment cancelled");
        },
      },
    };

    const razorpay = new (window as any).Razorpay(options);
    razorpay.open();
  };

  const handlePayPalPayment = async (
    formData: CheckoutFormData,
    orderData: any
  ) => {
    const res = await loadScript("https://www.paypal.com/sdk/js?client-id=" + import.meta.env.VITE_PAYPAL_CLIENT_ID);
    if (!res) {
      toast.error("Failed to load PayPal");
      return;
    }

    const paypal = (window as any).paypal;
    
    paypal.Buttons({
      createOrder: () => orderData.orderId,
      onApprove: async (data: any) => {
        try {
          const { error } = await supabase.functions.invoke("process-payment", {
            body: {
              action: "verify_payment",
              gateway: "paypal",
              payload: {
                orderId: data.orderID,
                paymentId: data.orderID,
                supabaseOrderId: orderData.supabaseOrderId,
              },
            },
          });

          if (error) throw error;

          clearCart();
          toast.success("Payment successful!");
          navigate(`/order-success?orderId=${orderData.supabaseOrderId}`);
        } catch (error) {
          console.error("Payment error:", error);
          toast.error("Payment failed");
        }
      },
      onError: (err: any) => {
        console.error("PayPal error:", err);
        toast.error("Payment failed");
        setIsProcessing(false);
      },
    }).render("#paypal-button-container");
  };

  const handleCashFreePayment = async (
    formData: CheckoutFormData,
    orderData: any
  ) => {
    const res = await loadScript("https://sdk.cashfree.com/js/v3/cashfree.js");
    if (!res) {
      toast.error("Failed to load payment gateway");
      return;
    }

    const cashfree = (window as any).Cashfree({
      mode: import.meta.env.VITE_CASHFREE_MODE || "sandbox",
    });

    cashfree.checkout({
      paymentSessionId: orderData.paymentOrder.payment_session_id,
      redirectTarget: "_self",
    });
  };

  const handlePayment = async (formData: CheckoutFormData) => {
    setIsProcessing(true);

    try {
      // Determine which gateway to use based on country and configuration
      let gateway = getConfiguredGateway();
      
      // For international orders, prefer PayPal if configured
      if (country?.toLowerCase() !== "india" && country?.toLowerCase() !== "in") {
        if (import.meta.env.VITE_PAYPAL_CLIENT_ID) {
          gateway = "paypal";
        }
      }

      const { data: orderData, error } = await supabase.functions.invoke(
        "process-payment",
        {
          body: {
            action: "create_order",
            gateway: gateway,
            payload: {
              items: items.map((item) => ({
                id: item.id,
                title: item.title,
                size: item.size,
                quantity: item.quantity,
                price: item.price,
                image: item.image,
              })),
              customerDetails: formData,
              totalAmount: total,
            },
          },
        }
      );

      if (error) throw error;

      // Route to appropriate payment handler
      if (gateway === "razorpay") {
        await handleRazorpayPayment(formData, orderData);
      } else if (gateway === "paypal") {
        await handlePayPalPayment(formData, orderData);
      } else if (gateway === "cashfree") {
        await handleCashFreePayment(formData, orderData);
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Failed to process payment");
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-widest-2xl text-foreground"
          >
            RAVAKAI
          </Link>
          <span className="font-display text-xs tracking-widest-xl text-muted-foreground">
            SECURE CHECKOUT
          </span>
        </div>
      </header>

      <main className="flex-1 px-6 py-12 md:px-10">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to shop
          </Link>

          {items.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-sans text-sm text-muted-foreground">
                Your bag is empty.
              </p>
              <Link
                to="/collection"
                className="mt-6 inline-block font-display text-xs tracking-widest-xl text-foreground underline underline-offset-4"
              >
                SHOP NOW
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(handlePayment)}>
              <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
                {/* Left: Form */}
                <div>
                  <h2 className="mb-8 font-display text-sm font-semibold tracking-widest-xl">
                    SHIPPING DETAILS
                  </h2>
                  <div className="space-y-5">
                    {[
                      { label: "Email", name: "email", type: "email" },
                      { label: "Full Name", name: "name", type: "text" },
                      { label: "Phone", name: "phone", type: "tel" },
                      { label: "Address", name: "address", type: "text" },
                      { label: "City", name: "city", type: "text" },
                      { label: "State / Province", name: "state", type: "text" },
                      { label: "Postcode / ZIP", name: "postcode", type: "text" },
                      { label: "Country", name: "country", type: "text" },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="mb-1.5 block font-sans text-[11px] uppercase tracking-wider text-muted-foreground">
                          {field.label}
                        </label>
                        <input
                          type={field.type}
                          {...register(field.name as keyof CheckoutFormData)}
                          className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                        />
                        {errors[field.name as keyof CheckoutFormData] && (
                          <p className="mt-1 font-sans text-xs text-red-500">
                            {errors[field.name as keyof CheckoutFormData]?.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Summary */}
                <div className="lg:sticky lg:top-10 lg:self-start">
                  <h2 className="mb-8 font-display text-sm font-semibold tracking-widest-xl">
                    ORDER SUMMARY
                  </h2>
                  <ul className="space-y-4 border-b border-border pb-6">
                    {items.map((item) => (
                      <li
                        key={`${item.id}-${item.size}`}
                        className="flex items-center gap-4"
                      >
                        <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-card">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-sans text-xs font-medium uppercase tracking-wider text-foreground">
                            {item.title}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-muted-foreground">
                            Size: {item.size} · Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-sans text-xs text-foreground">
                          {currency}
                          {item.price * item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 space-y-3">
                    <div className="flex justify-between font-sans text-xs">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">
                        {currency}
                        {subtotal}
                      </span>
                    </div>
                    <div className="flex justify-between font-sans text-xs">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="text-foreground">Free</span>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-between border-t border-border pt-6">
                    <span className="font-display text-xs font-semibold tracking-widest-xl">
                      TOTAL
                    </span>
                    <span className="font-sans text-sm font-medium text-foreground">
                      {currency}
                      {total}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="mt-8 w-full bg-foreground py-5 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80 disabled:opacity-50"
                  >
                    {isProcessing ? "PROCESSING..." : "PROCEED TO PAYMENT"}
                  </button>

                  {/* Payment Methods - Icons Only */}
                  <div className="mt-6 space-y-3 border-t border-border pt-6">
                    <div className="flex items-center justify-center gap-1">
                      <Lock className="h-3 w-3 text-muted-foreground" />
                      <span className="font-sans text-[10px] uppercase tracking-wider text-muted-foreground">
                        Secure Payment
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                        <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                          VISA
                        </span>
                      </div>
                      <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                        <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                          MASTERCARD
                        </span>
                      </div>
                      <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                        <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                          UPI
                        </span>
                      </div>
                      <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                        <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                          GPAY
                        </span>
                      </div>
                      {import.meta.env.VITE_PAYPAL_CLIENT_ID && (
                        <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                          <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                            PAYPAL
                          </span>
                        </div>
                      )}
                      <div className="flex h-8 items-center justify-center rounded border border-border bg-card px-3">
                        <span className="font-sans text-[9px] font-medium uppercase tracking-wide text-foreground">
                          WALLETS
                        </span>
                      </div>
                    </div>
                  </div>

                  <div id="paypal-button-container" className="mt-4"></div>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default Checkout;
