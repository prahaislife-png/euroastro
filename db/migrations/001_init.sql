-- Euroastro schema, phase 1.
-- Personal data is limited to what an order needs: email, name, birth date,
-- time and place, and the order itself.

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE customers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       citext UNIQUE,            -- NULL once the customer is erased
  name        text,
  locale      text NOT NULL DEFAULT 'en',
  created_at  timestamptz NOT NULL DEFAULT now(),
  erased_at   timestamptz
);

CREATE TABLE orders (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number                    bigint GENERATED ALWAYS AS IDENTITY (START WITH 10001),
  customer_id               uuid NOT NULL REFERENCES customers(id),
  status                    text NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','paid','fulfilled','refunded','expired')),
  locale                    text NOT NULL DEFAULT 'en',
  -- [{ "product": "year2027", "priceCents": 1400 }, ...]
  items                     jsonb NOT NULL,
  -- { "a": { name, date, time, place, lat, lon, tz }, "b": { ... } }
  -- Set to NULL when the customer asks for erasure.
  birth                     jsonb,
  currency                  text NOT NULL DEFAULT 'eur',
  amount_total_cents        integer NOT NULL,
  tax_cents                 integer,
  stripe_session_id         text UNIQUE,
  stripe_payment_intent_id  text,
  created_at                timestamptz NOT NULL DEFAULT now(),
  paid_at                   timestamptz,
  fulfilled_at              timestamptz,
  email_sent_at             timestamptz,
  refunded_at               timestamptz
);
CREATE INDEX orders_customer_idx ON orders (customer_id);
CREATE INDEX orders_pending_idx ON orders (created_at) WHERE status = 'pending';

CREATE TABLE reports (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product       text NOT NULL,
  status        text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','ready','failed')),
  html          text,         -- rendered report body, generated only after payment
  pdf           bytea,
  error         text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  generated_at  timestamptz,
  UNIQUE (order_id, product)
);

-- Proof of the consumer's request for immediate delivery (loss of the
-- 14-day withdrawal right). Kept with the order as legal evidence.
CREATE TABLE consents (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  kind        text NOT NULL,
  wording     text NOT NULL,   -- the exact text shown next to the tick box
  locale      text NOT NULL,
  given_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX consents_order_idx ON consents (order_id);

CREATE TABLE withdrawal_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      uuid REFERENCES orders(id) ON DELETE SET NULL,
  name          text NOT NULL,
  email         citext NOT NULL,
  order_ref     text,
  message       text,
  status        text NOT NULL DEFAULT 'received' CHECK (status IN ('received','handled')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE erasure_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   uuid REFERENCES customers(id) ON DELETE SET NULL,
  requested_at  timestamptz NOT NULL DEFAULT now(),
  completed_at  timestamptz
);

-- Stripe webhook idempotency.
CREATE TABLE stripe_events (
  id           text PRIMARY KEY,
  type         text NOT NULL,
  received_at  timestamptz NOT NULL DEFAULT now()
);

-- Birthplace search (GeoNames cities15000, CC BY 4.0).
CREATE TABLE places (
  geoname_id   integer PRIMARY KEY,
  name         text NOT NULL,
  ascii_name   text NOT NULL,
  country      text NOT NULL,     -- ISO 3166-1 alpha-2
  admin1       text,
  lat          double precision NOT NULL,
  lon          double precision NOT NULL,
  population   integer NOT NULL DEFAULT 0,
  tz           text NOT NULL,     -- IANA time zone
  search       text NOT NULL      -- lower-case, unaccented names for matching
);
CREATE INDEX places_search_trgm ON places USING gin (search gin_trgm_ops);
CREATE INDEX places_search_prefix ON places (search text_pattern_ops);
