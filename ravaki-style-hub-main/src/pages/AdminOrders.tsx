import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { 
  ArrowLeft,
  Search,
  Eye,
  Truck,
  Package,
  XCircle
} from "lucide-react";
import { toast } from "sonner";

interface Order {
  id: string;
  user_email: string;
  total_amount: number;
  status: string;
  shipping_address: any;
  shipping_country: string;
  items: any[];
  created_at: string;
  provider_order_id: string | null;
}

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const sendToQikink = async (order: Order) => {
    setSending(order.id);
    try {
      const { error } = await supabase.functions.invoke("submit-to-qikink", {
        body: { order },
      });

      if (error) throw error;
      toast.success("Order sent to Qikink successfully!");
      fetchOrders();
    } catch (error: any) {
      console.error("Error sending to Qikink:", error);
      toast.error(error.message || "Failed to send to Qikink");
    } finally {
      setSending(null);
    }
  };

  const sendToPrintful = async (order: Order) => {
    setSending(order.id);
    try {
      const { error } = await supabase.functions.invoke("submit-to-printful", {
        body: { order },
      });

      if (error) throw error;
      toast.success("Order sent to Printful successfully!");
      fetchOrders();
    } catch (error: any) {
      console.error("Error sending to Printful:", error);
      toast.error(error.message || "Failed to send to Printful");
    } finally {
      setSending(null);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) throw error;
      toast.success("Order status updated!");
      fetchOrders();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  const filteredOrders = orders.filter((order) =>
    order.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
      case "fulfilled":
        return "bg-green-500/10 text-green-600";
      case "processing":
        return "bg-blue-500/10 text-blue-600";
      case "pending":
        return "bg-yellow-500/10 text-yellow-600";
      case "cancelled":
      case "fulfillment_error":
        return "bg-red-500/10 text-red-600";
      default:
        return "bg-gray-500/10 text-gray-600";
    }
  };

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
              ORDERS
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
              placeholder="Search orders by email, ID, or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-border bg-background py-3 pl-10 pr-4 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
            />
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="py-20 text-center">
            <p className="font-sans text-sm text-muted-foreground">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="font-sans text-sm text-muted-foreground">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Order ID
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Customer
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Country
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Amount
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Status
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Date
                  </th>
                  <th className="px-4 py-4 text-right font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border transition-colors hover:bg-card">
                    <td className="px-4 py-4">
                      <span className="font-mono text-xs text-foreground">
                        {order.id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-sans text-sm text-foreground">
                          {order.shipping_address?.name || "N/A"}
                        </p>
                        <p className="font-sans text-xs text-muted-foreground">
                          {order.user_email}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        {order.shipping_country || order.shipping_address?.country || "N/A"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-sans text-sm text-foreground">
                        ₹{order.total_amount}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-block rounded px-2 py-1 font-sans text-[10px] uppercase tracking-wider ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-sans text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 text-muted-foreground transition-colors hover:text-foreground"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-6">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-border bg-background p-8">
            <div className="mb-8 flex items-start justify-between">
              <div>
                <h2 className="mb-2 font-display text-lg font-bold tracking-widest-xl text-foreground">
                  ORDER DETAILS
                </h2>
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedOrder.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Customer Info */}
            <div className="mb-8 border-b border-border pb-6">
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Customer Information
              </h3>
              <div className="space-y-2">
                <p className="font-sans text-sm text-foreground">
                  <span className="text-muted-foreground">Name:</span>{" "}
                  {selectedOrder.shipping_address?.name}
                </p>
                <p className="font-sans text-sm text-foreground">
                  <span className="text-muted-foreground">Email:</span>{" "}
                  {selectedOrder.user_email}
                </p>
                <p className="font-sans text-sm text-foreground">
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  {selectedOrder.shipping_address?.phone || "N/A"}
                </p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mb-8 border-b border-border pb-6">
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Shipping Address
              </h3>
              <div className="font-sans text-sm leading-relaxed text-foreground">
                <p>{selectedOrder.shipping_address?.address}</p>
                <p>
                  {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state || ""}
                </p>
                <p>
                  {selectedOrder.shipping_address?.postcode || selectedOrder.shipping_address?.zip}
                </p>
                <p className="mt-2 font-medium">
                  {selectedOrder.shipping_country || selectedOrder.shipping_address?.country}
                </p>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-8 border-b border-border pb-6">
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Order Items
              </h3>
              <div className="space-y-4">
                {selectedOrder.items.map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-sans text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="font-sans text-xs text-muted-foreground">
                        Size: {item.size} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-sans text-sm text-foreground">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-between border-t border-border pt-4">
                <span className="font-display text-xs font-semibold uppercase tracking-widest-xl">
                  Total
                </span>
                <span className="font-sans text-sm font-medium text-foreground">
                  ₹{selectedOrder.total_amount}
                </span>
              </div>
            </div>

            {/* Status Update */}
            <div className="mb-8 border-b border-border pb-6">
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Order Status
              </h3>
              <select
                value={selectedOrder.status}
                onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="processing">Processing</option>
                <option value="fulfilled">Fulfilled</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Manual Fulfillment */}
            <div className="mb-8">
              <h3 className="mb-4 font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                Manual Fulfillment
              </h3>
              <p className="mb-4 font-sans text-xs text-muted-foreground">
                Send this order to a fulfillment provider manually:
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <button
                  onClick={() => sendToQikink(selectedOrder)}
                  disabled={sending === selectedOrder.id}
                  className="flex items-center justify-center gap-2 border border-border bg-card px-6 py-4 font-display text-xs font-semibold tracking-widest-xl text-foreground transition-all hover:border-foreground disabled:opacity-50"
                >
                  <Package className="h-4 w-4" />
                  {sending === selectedOrder.id ? "SENDING..." : "SEND TO QIKINK (INDIA)"}
                </button>
                <button
                  onClick={() => sendToPrintful(selectedOrder)}
                  disabled={sending === selectedOrder.id}
                  className="flex items-center justify-center gap-2 border border-border bg-card px-6 py-4 font-display text-xs font-semibold tracking-widest-xl text-foreground transition-all hover:border-foreground disabled:opacity-50"
                >
                  <Truck className="h-4 w-4" />
                  {sending === selectedOrder.id ? "SENDING..." : "SEND TO PRINTFUL (GLOBAL)"}
                </button>
              </div>
              {selectedOrder.provider_order_id && (
                <p className="mt-4 font-sans text-xs text-muted-foreground">
                  Provider Order ID: {selectedOrder.provider_order_id}
                </p>
              )}
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full border border-border bg-background py-3 font-display text-xs font-semibold tracking-widest-xl text-foreground transition-colors hover:border-foreground"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
