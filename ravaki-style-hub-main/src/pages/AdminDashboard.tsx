import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Package, 
  ShoppingBag, 
  Users, 
  Settings, 
  TrendingUp,
  LogOut
} from "lucide-react";

const AdminDashboard = () => {
  const [stats] = useState({
    totalOrders: 156,
    totalRevenue: 45280,
    totalCustomers: 89,
    totalProducts: 42,
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-widest-2xl text-foreground"
            >
              RAVAKAI
            </Link>
            <p className="mt-0.5 font-sans text-[10px] uppercase tracking-wider text-muted-foreground">
              Admin Dashboard
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Exit Admin
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
        {/* Stats Grid */}
        <div className="mb-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Total Orders
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-wider text-foreground">
                  {stats.totalOrders}
                </p>
              </div>
              <ShoppingBag className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
          </div>

          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Revenue
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-wider text-foreground">
                  ₹{stats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
          </div>

          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Customers
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-wider text-foreground">
                  {stats.totalCustomers}
                </p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
          </div>

          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Products
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-wider text-foreground">
                  {stats.totalProducts}
                </p>
              </div>
              <Package className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/products"
            className="group border border-border bg-card p-8 transition-all hover:border-foreground"
          >
            <Package className="mb-4 h-10 w-10 text-foreground" strokeWidth={1.5} />
            <h3 className="mb-2 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              PRODUCTS
            </h3>
            <p className="font-sans text-xs leading-relaxed text-muted-foreground">
              Add, edit, and manage your product catalog. Update images, prices, and inventory.
            </p>
          </Link>

          <Link
            to="/admin/orders"
            className="group border border-border bg-card p-8 transition-all hover:border-foreground"
          >
            <ShoppingBag className="mb-4 h-10 w-10 text-foreground" strokeWidth={1.5} />
            <h3 className="mb-2 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              ORDERS
            </h3>
            <p className="font-sans text-xs leading-relaxed text-muted-foreground">
              View and manage orders. Route fulfillment to Qikink or Printful manually.
            </p>
          </Link>

          <Link
            to="/admin/customers"
            className="group border border-border bg-card p-8 transition-all hover:border-foreground"
          >
            <Users className="mb-4 h-10 w-10 text-foreground" strokeWidth={1.5} />
            <h3 className="mb-2 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              CUSTOMERS
            </h3>
            <p className="font-sans text-xs leading-relaxed text-muted-foreground">
              View customer details, order history, and contact information.
            </p>
          </Link>

          <Link
            to="/admin/settings"
            className="group border border-border bg-card p-8 transition-all hover:border-foreground"
          >
            <Settings className="mb-4 h-10 w-10 text-foreground" strokeWidth={1.5} />
            <h3 className="mb-2 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              SETTINGS
            </h3>
            <p className="font-sans text-xs leading-relaxed text-muted-foreground">
              Configure support email, privacy policy, and social media links.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
