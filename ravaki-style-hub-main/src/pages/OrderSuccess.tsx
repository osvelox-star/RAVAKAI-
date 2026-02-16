import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useEffect } from "react";

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    // Optional: Track conversion
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "purchase", {
        transaction_id: orderId,
        value: 0, // Add actual value if available
        currency: "INR",
      });
    }
  }, [orderId]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-widest-2xl text-foreground"
          >
            RAVAKAI
          </Link>
        </div>
      </header>

      {/* Success Content */}
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="mx-auto max-w-md text-center">
          {/* Success Icon */}
          <div className="mb-8 flex justify-center">
            <div className="rounded-full border-2 border-foreground p-4">
              <CheckCircle className="h-12 w-12 text-foreground" strokeWidth={1.5} />
            </div>
          </div>

          {/* Title */}
          <h1 className="mb-4 font-display text-2xl font-bold tracking-widest-2xl text-foreground md:text-3xl">
            ORDER CONFIRMED
          </h1>

          {/* Description */}
          <p className="mb-2 font-sans text-sm leading-relaxed text-muted-foreground">
            Thank you for your order. We've sent a confirmation email with your order details.
          </p>

          {orderId && (
            <p className="mb-8 font-mono text-xs text-muted-foreground">
              Order ID: {orderId.slice(0, 8)}...
            </p>
          )}

          {/* Next Steps */}
          <div className="mb-10 space-y-3 border-y border-border py-6">
            <div className="flex items-start gap-3 text-left">
              <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-foreground" />
              <p className="font-sans text-xs text-muted-foreground">
                You'll receive an email with tracking information once your order ships
              </p>
            </div>
            <div className="flex items-start gap-3 text-left">
              <div className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-foreground" />
              <p className="font-sans text-xs text-muted-foreground">
                Estimated delivery: 5-7 business days
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              to="/collection"
              className="inline-flex w-full items-center justify-center gap-2 bg-foreground px-8 py-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80"
            >
              CONTINUE SHOPPING
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>

            <Link
              to="/"
              className="inline-block font-sans text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Return to home
            </Link>
          </div>

          {/* Support Note */}
          <div className="mt-10 border-t border-border pt-6">
            <p className="font-sans text-[11px] text-muted-foreground">
              Need help? Contact us at{" "}
              <a
                href="mailto:support@ravakai.com"
                className="font-medium text-foreground underline underline-offset-2"
              >
                support@ravakai.com
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccess;
