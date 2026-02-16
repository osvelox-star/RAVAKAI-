
-- Add new columns to products table
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS printful_id text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS qikink_id text;

-- Add new columns to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_country text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS provider_order_id text;

-- Create indexes for vendor IDs
CREATE INDEX IF NOT EXISTS idx_products_printful_id ON public.products (printful_id);
CREATE INDEX IF NOT EXISTS idx_products_qikink_id ON public.products (qikink_id);
CREATE INDEX IF NOT EXISTS idx_orders_shipping_country ON public.orders (shipping_country);
