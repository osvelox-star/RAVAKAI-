import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

interface Settings {
  support_email: string;
  support_phone: string;
  privacy_policy_url: string;
  terms_url: string;
  instagram_url: string;
  facebook_url: string;
  twitter_url: string;
  pinterest_url: string;
  whatsapp_number: string;
  newsletter_email: string;
}

const AdminSettings = () => {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    support_email: "support@ravakai.com",
    support_phone: "+91 98765 43210",
    privacy_policy_url: "/privacy",
    terms_url: "/terms",
    instagram_url: "https://instagram.com/ravakai",
    facebook_url: "https://facebook.com/ravakai",
    twitter_url: "https://twitter.com/ravakai",
    pinterest_url: "https://pinterest.com/ravakai",
    whatsapp_number: "+919876543210",
    newsletter_email: "newsletter@ravakai.com",
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // In a real app, load from database
      // For now, using default values
      const stored = localStorage.getItem("admin_settings");
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // In a real app, save to database
      // For now, using localStorage
      localStorage.setItem("admin_settings", JSON.stringify(settings));
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Settings, value: string) => {
    setSettings({ ...settings, [field]: value });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <Link
              to="/admin"
              className="mb-1 inline-flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="font-display text-lg font-bold tracking-widest-2xl text-foreground">
              SETTINGS
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <form onSubmit={handleSave} className="space-y-12">
          {/* Support Contact */}
          <div>
            <h2 className="mb-6 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              SUPPORT CONTACT
            </h2>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settings.support_email}
                  onChange={(e) => handleChange("support_email", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="support@ravakai.com"
                />
                <p className="mt-1 font-sans text-xs text-muted-foreground">
                  This email will be shown on contact page and order confirmations
                </p>
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Support Phone (Optional)
                </label>
                <input
                  type="text"
                  value={settings.support_phone}
                  onChange={(e) => handleChange("support_phone", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => handleChange("whatsapp_number", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="+919876543210"
                />
                <p className="mt-1 font-sans text-xs text-muted-foreground">
                  For WhatsApp support button (include country code)
                </p>
              </div>
            </div>
          </div>

          {/* Legal Pages */}
          <div>
            <h2 className="mb-6 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              LEGAL PAGES
            </h2>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Privacy Policy URL
                </label>
                <input
                  type="text"
                  value={settings.privacy_policy_url}
                  onChange={(e) => handleChange("privacy_policy_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="/privacy or https://..."
                />
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Terms of Service URL
                </label>
                <input
                  type="text"
                  value={settings.terms_url}
                  onChange={(e) => handleChange("terms_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="/terms or https://..."
                />
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div>
            <h2 className="mb-6 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              SOCIAL MEDIA
            </h2>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Instagram
                </label>
                <input
                  type="url"
                  value={settings.instagram_url}
                  onChange={(e) => handleChange("instagram_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="https://instagram.com/ravakai"
                />
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Facebook
                </label>
                <input
                  type="url"
                  value={settings.facebook_url}
                  onChange={(e) => handleChange("facebook_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="https://facebook.com/ravakai"
                />
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Twitter / X
                </label>
                <input
                  type="url"
                  value={settings.twitter_url}
                  onChange={(e) => handleChange("twitter_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="https://twitter.com/ravakai"
                />
              </div>

              <div>
                <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Pinterest
                </label>
                <input
                  type="url"
                  value={settings.pinterest_url}
                  onChange={(e) => handleChange("pinterest_url", e.target.value)}
                  className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                  placeholder="https://pinterest.com/ravakai"
                />
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h2 className="mb-6 font-display text-sm font-semibold tracking-widest-xl text-foreground">
              NEWSLETTER
            </h2>
            <div>
              <label className="mb-2 block font-sans text-xs uppercase tracking-wider text-muted-foreground">
                Newsletter Email
              </label>
              <input
                type="email"
                value={settings.newsletter_email}
                onChange={(e) => handleChange("newsletter_email", e.target.value)}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="newsletter@ravakai.com"
              />
              <p className="mt-1 font-sans text-xs text-muted-foreground">
                Email address where newsletter signups will be sent
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="border-t border-border pt-8">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-foreground px-8 py-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {loading ? "SAVING..." : "SAVE SETTINGS"}
            </button>
            <p className="mt-4 font-sans text-xs text-muted-foreground">
              Note: These settings are currently stored locally. In production, they will be saved to the database.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AdminSettings;
