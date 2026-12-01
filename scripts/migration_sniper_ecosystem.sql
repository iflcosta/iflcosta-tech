-- ============================================================================
-- IF TECH // RADAR SNIPER — Migração Supabase (iflcosta.tech/app)
-- Rode 1 vez no SQL Editor do Supabase (projeto togrnwxazuweuihlaljo)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.sniper_auction_lots (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    url TEXT,
    title TEXT NOT NULL,
    raw_description TEXT,
    city_state TEXT NOT NULL,
    pickup_zone TEXT NOT NULL,
    allows_cpf BOOLEAN NOT NULL DEFAULT TRUE,
    allows_shipping BOOLEAN NOT NULL DEFAULT FALSE,
    quantity INTEGER NOT NULL DEFAULT 1,
    matched_model_key TEXT,
    red_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
    extracted_specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    current_bid NUMERIC(10,2) NOT NULL DEFAULT 0,
    max_safe_bid NUMERIC(10,2) NOT NULL DEFAULT 0,
    est_resale_total NUMERIC(10,2) NOT NULL DEFAULT 0,
    est_repair_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    est_pickup_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    est_net_profit NUMERIC(10,2) NOT NULL DEFAULT 0,
    verdict TEXT NOT NULL DEFAULT 'OBSERVAR',
    status TEXT NOT NULL DEFAULT 'watching',
    closes_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sniper_inventory_items (
    sku TEXT PRIMARY KEY,
    lot_id TEXT,
    model_name TEXT NOT NULL,
    serial_number TEXT,
    unit_acquisition_cost NUMERIC(10,2) NOT NULL,
    parts_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    packaging_cost NUMERIC(10,2) NOT NULL DEFAULT 35,
    total_cost NUMERIC(10,2) NOT NULL,
    battery_health TEXT,
    condition_notes TEXT,
    proof_video_ok BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'bancada',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sniper_sales_ledger (
    id BIGSERIAL PRIMARY KEY,
    sku TEXT NOT NULL UNIQUE REFERENCES public.sniper_inventory_items(sku) ON DELETE CASCADE,
    channel TEXT NOT NULL CHECK (channel IN ('olx_pay', 'olx_frete_gratis', 'olx_sem_juros', 'shopee', 'facebook', 'vitrine')),
    gross_sale_price NUMERIC(10,2) NOT NULL,
    channel_fee NUMERIC(10,2) NOT NULL,
    shipping_packaging_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    net_profit NUMERIC(10,2) NOT NULL,
    roi_percent NUMERIC(6,2) NOT NULL,
    sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    payout_received_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.sniper_cash_movements (
    id BIGSERIAL PRIMARY KEY,
    kind TEXT NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    description TEXT NOT NULL,
    ref_sku_or_lot TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Shield: somente usuário autenticado no Supabase Auth de iflcosta.tech/app
ALTER TABLE public.sniper_auction_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sniper_inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sniper_sales_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sniper_cash_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_all_sniper_lots" ON public.sniper_auction_lots;
DROP POLICY IF EXISTS "admin_all_sniper_inventory" ON public.sniper_inventory_items;
DROP POLICY IF EXISTS "admin_all_sniper_sales" ON public.sniper_sales_ledger;
DROP POLICY IF EXISTS "admin_all_sniper_cash" ON public.sniper_cash_movements;

CREATE POLICY "admin_all_sniper_lots" ON public.sniper_auction_lots FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_all_sniper_inventory" ON public.sniper_inventory_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_all_sniper_sales" ON public.sniper_sales_ledger FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_all_sniper_cash" ON public.sniper_cash_movements FOR ALL TO authenticated USING (true) WITH CHECK (true);
