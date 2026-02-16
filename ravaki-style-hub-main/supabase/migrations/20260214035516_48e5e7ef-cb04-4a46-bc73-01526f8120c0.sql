
-- Add unique constraint on printful_id for upsert support
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_printful_id_unique ON public.products (printful_id) WHERE printful_id IS NOT NULL;
