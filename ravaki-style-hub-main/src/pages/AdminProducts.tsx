import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload,
  ArrowLeft,
  Search,
  Filter
} from "lucide-react";
import { toast } from "sonner";

interface Product {
  id: string;
  title: string;
  price: number;
  category: string;
  sub_category: string | null;
  stock_status: string;
  images: string[];
  created_at: string;
}

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    category: "tops",
    sub_category: "",
    sizes: ["S", "M", "L", "XL"],
    colors: [] as string[],
    stock_status: "in_stock",
    stock_quantity: "100",
    printful_id: "",
    qikink_id: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        title: formData.title,
        price: parseFloat(formData.price),
        description: formData.description,
        category: formData.category,
        sub_category: formData.sub_category || null,
        sizes: formData.sizes,
        stock_status: formData.stock_status,
        images: [], // Will handle image upload separately
        printful_id: formData.printful_id || null,
        qikink_id: formData.qikink_id || null,
      };

      if (editingProduct) {
        // Update existing product
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingProduct.id);

        if (error) throw error;
        toast.success("Product updated successfully!");
      } else {
        // Create new product
        const { error } = await supabase
          .from("products")
          .insert([productData]);

        if (error) throw error;
        toast.success("Product added successfully!");
      }

      // Reset form
      setFormData({
        title: "",
        price: "",
        description: "",
        category: "tops",
        sub_category: "",
        sizes: ["S", "M", "L", "XL"],
        colors: [],
        stock_status: "in_stock",
        stock_quantity: "100",
        printful_id: "",
        qikink_id: "",
      });
      setEditingProduct(null);
      setShowAddModal(false);
      fetchProducts();
    } catch (error: any) {
      console.error("Error saving product:", error);
      toast.error(error.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product");
    }
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      price: product.price.toString(),
      description: "",
      category: product.category,
      sub_category: product.sub_category || "",
      sizes: ["S", "M", "L", "XL"],
      colors: [],
      stock_status: product.stock_status,
      stock_quantity: "100",
      printful_id: "",
      qikink_id: "",
    });
    setShowAddModal(true);
  };

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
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
              PRODUCTS
            </h1>
          </div>
          <button
            onClick={() => {
              setEditingProduct(null);
              setFormData({
                title: "",
                price: "",
                description: "",
                category: "tops",
                sub_category: "",
                sizes: ["S", "M", "L", "XL"],
                colors: [],
                stock_status: "in_stock",
                stock_quantity: "100",
                printful_id: "",
                qikink_id: "",
              });
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 bg-foreground px-6 py-3 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80"
          >
            <Plus className="h-4 w-4" />
            ADD PRODUCT
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
        {/* Search and Filter */}
        <div className="mb-8 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-border bg-background py-3 pl-10 pr-4 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
            />
          </div>
          <button className="flex items-center gap-2 border border-border bg-card px-6 py-3 font-sans text-xs uppercase tracking-wider text-foreground transition-colors hover:border-foreground">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>

        {/* Products Table */}
        {loading ? (
          <div className="py-20 text-center">
            <p className="font-sans text-sm text-muted-foreground">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="font-sans text-sm text-muted-foreground">No products found</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-6 font-display text-xs tracking-widest-xl text-foreground underline underline-offset-4"
            >
              ADD YOUR FIRST PRODUCT
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Product
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Category
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Price
                  </th>
                  <th className="px-4 py-4 text-left font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Status
                  </th>
                  <th className="px-4 py-4 text-right font-display text-xs font-semibold uppercase tracking-widest-xl text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border transition-colors hover:bg-card">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 flex-shrink-0 bg-card">
                          {product.images[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-sans text-sm font-medium text-foreground">
                            {product.title}
                          </p>
                          <p className="font-sans text-xs text-muted-foreground">
                            {product.sub_category || product.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-sans text-sm text-foreground">
                        ₹{product.price}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-block rounded px-2 py-1 font-sans text-[10px] uppercase tracking-wider ${
                        product.stock_status === "in_stock"
                          ? "bg-green-500/10 text-green-600"
                          : "bg-red-500/10 text-red-600"
                      }`}>
                        {product.stock_status === "in_stock" ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-muted-foreground transition-colors hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Add/Edit Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-6">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border bg-background p-8">
            <h2 className="mb-8 font-display text-lg font-bold tracking-widest-xl text-foreground">
              {editingProduct ? "EDIT PRODUCT" : "ADD NEW PRODUCT"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="Essential Hoodie — Black"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    placeholder="1200"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Stock Status
                  </label>
                  <select
                    value={formData.stock_status}
                    onChange={(e) => setFormData({ ...formData, stock_status: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="low_stock">Low Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="Product description..."
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  >
                    <option value="tops">Tops</option>
                    <option value="hoodies">Hoodies</option>
                    <option value="bottoms">Bottoms</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    value={formData.sub_category}
                    onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    placeholder="Oversized, Regular Fit..."
                  />
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Printful ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.printful_id}
                    onChange={(e) => setFormData({ ...formData, printful_id: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    placeholder="12345678"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                    Qikink ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.qikink_id}
                    onChange={(e) => setFormData({ ...formData, qikink_id: e.target.value })}
                    className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                    placeholder="QIKINK123"
                  />
                </div>
              </div>

              <div className="flex gap-4 border-t border-border pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                  className="flex-1 border border-border bg-background py-3 font-display text-xs font-semibold tracking-widest-xl text-foreground transition-colors hover:border-foreground"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-foreground py-3 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80 disabled:opacity-50"
                >
                  {loading ? "SAVING..." : editingProduct ? "UPDATE" : "ADD PRODUCT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
