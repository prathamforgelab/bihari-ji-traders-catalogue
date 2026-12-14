CREATE TABLE IF NOT EXISTS brands (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  summary text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at text NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
  updated_at text NOT NULL DEFAULT CURRENT_TIMESTAMP::text
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_brands_name_lower ON brands (lower(name));
CREATE INDEX IF NOT EXISTS idx_brands_visible_sort ON brands (is_visible, sort_order);

INSERT INTO brands (id, slug, name, summary, sort_order, is_visible) VALUES
  ('brand-hawkins', 'hawkins', 'Hawkins', 'Flagship inside-fitting pressure cookers, cookware, glassware, appliances, and genuine spares.', 1, true),
  ('brand-futura', 'futura', 'Futura', 'Hard anodised and stainless steel cookware, pressure cookers, appliances, and kitchen tools.', 2, true),
  ('brand-miss-mary', 'miss-mary', 'Miss Mary', 'Everyday pressure cookers and handi cookers.', 3, true),
  ('brand-quik', 'quik', 'Quik', 'Stainless steel pressure cookers and induction-compatible cookware gift packs.', 4, true),
  ('brand-mr-cook', 'mr-cook', 'Mr. Cook', 'Brand catalogue maintained by Bihari Ji Traders. Product listings appear after model details and image permissions are verified.', 5, true),
  ('brand-other-unbranded', 'other-unbranded', 'Other/Unbranded', 'Universal replacement parts, lids, gaskets, and kitchen tools without a specific sub-brand assignment.', 6, true)
ON CONFLICT (slug) DO NOTHING;
