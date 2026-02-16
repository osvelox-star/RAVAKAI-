
-- Tighten orders insert policy to match user's email
DROP POLICY "Users can create orders" ON public.orders;

CREATE POLICY "Users can create orders with own email"
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK (user_email = (SELECT auth.jwt() ->> 'email'));
