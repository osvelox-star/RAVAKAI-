import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Search, User, Mail, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

interface Customer {
  email: string;
  name: string;
  orderCount: number;
  totalSpent: number;
  lastOrder: string;
  orders: any[];
}

const AdminCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      // Fetch all orders
      const { data: orders, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Group by customer email
      const customerMap = new Map<string, Customer>();

      orders?.forEach((order) => {
        const email = order.user_email;
        if (!customerMap.has(email)) {
          customerMap.set(email, {
            email,
            name: order.shipping_address?.name || "N/A",
            orderCount: 0,
            totalSpent: 0,
            lastOrder: order.created_at,
            orders: [],
          });
        }

        const customer = customerMap.get(email)!;
        customer.orderCount++;
        customer.totalSpent += order.total_amount;
        customer.orders.push(order);

        if (new Date(order.created_at) > new Date(customer.lastOrder)) {
          customer.lastOrder = order.created_at;
        }
      });

      setCustomers(Array.from(customerMap.values()));
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <Link
              to="/admin"
              className="mb-1 inline-flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="font-display text-lg font-bold tracking-widest-2xl text-foreground">
              CUSTOMERS
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
        {/* Search */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search customers by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-border bg-background py-3 pl-10 pr-4 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
            />
          </div>
        </div>

        {/* Customers Grid */}
        {loading ? (
          <div className="py-20 text-center">
            <p className="font-sans text-sm text-muted-foreground">Loading customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-20 text-center">
            <User className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="font-sans text-sm text-muted-foreground">No customers found</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.email}
                onClick={() => setSelectedCustomer(customer)}
                className="cursor-pointer border border-border bg-card p-6 transition-all hover:border-foreground"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground/10">
                    <User className="h-6 w-6 text-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-sans text-sm font-medium text-foreground">
                      {customer.name}
                    </p>
                    <p className="font-sans text-xs text-muted-foreground">
                      {customer.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-muted-foreground">
                      Total Orders
                    </span>
                    <span className="font-sans text-sm font-medium text-foreground">
                      {customer.orderCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-muted-foreground">
                      Total Spent
                    </span>
                    <span className="font-sans text-sm font-medium text-foreground">
                      ₹{customer.totalSpent.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-muted-foreground">
                      Last Order
                    </span>
                    <span className="font-sans text-xs text-foreground">
                      {new Date(customer.lastOrder).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-6">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-border bg-background p-8">
            <h2 className="mb-8 font-display text-lg font-bold tracking-widest-xl text-foreground">
              CUSTOMER DETAILS
            </h2>

            {/* Customer Info */}
            <div className="mb-8 border-b border-border pb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground/10">
                  <User className="h-8 w-8 text-foreground" />
                </div>
                <div>
                  <p className="font-sans text-lg font-medium text-foreground">
                    {selectedCustomer.name}
                  </p>
                  <p className="font-sans text-sm text-muted-foreground">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="border border-border bg-card p-4">
                  <p className="mb-2 font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Total Orders
                  </p>
                  <p className="font-display text-2xl font-bold tracking-wider text-foreground">
                    {selectedCustomer.orderCount}
                  </p>
                </div>
                <div className="border border-border bg-card p-4">
                  <p className="mb-2 font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Total Spent
                  </p>
                  <p className="font-display text-2xl font-bold tracking-wider text-foreground">
                    ₹{selectedCustomer.totalSpent.toLocaleString()}
                  </p>
                </div>
                <div className="border border-border bg-card p-4">
                  <p className="mb-2 font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Avg Order
                  </p>
                  <p className="font-display text-2xl font-bold tracking-wider text-foreground">
                    ₹{Math.round(selectedCustomer.totalSpent / selectedCustomer.orderCount)}
                  </p>
                </div>
              </div>
            </div>

            {/* Order History */}
            <div>
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Order History
              </h3>
              <div className="space-y-4">
                {selectedCustomer.orders.map((order) => (
                  <div key={order.id} className="border border-border bg-card p-4">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <p className="font-mono text-xs text-foreground">
                          {order.id.slice(0, 8)}...
                        </p>
                        <p className="mt-1 font-sans text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()} at{" "}
                          {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-sans text-sm font-medium text-foreground">
                          ₹{order.total_amount}
                        </p>
                        <span className={`mt-1 inline-block rounded px-2 py-1 font-sans text-[10px] uppercase tracking-wider ${
                          order.status === "fulfilled" || order.status === "paid"
                            ? "bg-green-500/10 text-green-600"
                            : "bg-yellow-500/10 text-yellow-600"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 border-t border-border pt-3">
                      {order.items.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="font-sans text-xs text-muted-foreground">
                            {item.title} · Size {item.size} · Qty {item.quantity}
                          </span>
                          <span className="font-sans text-xs text-foreground">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="mt-8 w-full border border-border bg-background py-3 font-display text-xs font-semibold tracking-widest-xl text-foreground transition-colors hover:border-foreground"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
