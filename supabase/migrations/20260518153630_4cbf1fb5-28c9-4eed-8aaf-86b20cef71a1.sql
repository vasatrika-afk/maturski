
-- Reviews
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK (char_length(comment) BETWEEN 1 AND 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews readable by all" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "anyone can insert review" ON public.reviews FOR INSERT WITH CHECK (true);

-- Cafe tables (physical tables in the cafe)
CREATE TABLE public.cafe_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL UNIQUE,
  seats SMALLINT NOT NULL CHECK (seats BETWEEN 1 AND 12),
  grid_x SMALLINT NOT NULL,
  grid_y SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.cafe_tables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tables readable by all" ON public.cafe_tables FOR SELECT USING (true);

-- Reservations
CREATE TABLE public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID NOT NULL REFERENCES public.cafe_tables(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 4 AND 30),
  guests SMALLINT NOT NULL CHECK (guests BETWEEN 1 AND 12),
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reservations readable by all" ON public.reservations FOR SELECT USING (true);
CREATE POLICY "anyone can insert reservation" ON public.reservations FOR INSERT WITH CHECK (true);

CREATE INDEX reservations_table_date_idx ON public.reservations(table_id, reservation_date);

-- Seed 8 tables in a 4x2 grid
INSERT INTO public.cafe_tables (label, seats, grid_x, grid_y) VALUES
  ('S1', 2, 0, 0),
  ('S2', 4, 1, 0),
  ('S3', 4, 2, 0),
  ('S4', 2, 3, 0),
  ('S5', 6, 0, 1),
  ('S6', 4, 1, 1),
  ('S7', 4, 2, 1),
  ('S8', 2, 3, 1);
