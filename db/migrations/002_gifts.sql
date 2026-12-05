-- Gift vouchers: bought by one person, redeemed by another on or after a chosen date.
CREATE TABLE vouchers (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id               uuid NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  code                   text NOT NULL UNIQUE,
  recipient_name         text,
  recipient_email        citext,
  message                text,
  deliver_on             date NOT NULL,
  buyer_emailed_at       timestamptz,
  delivered_at           timestamptz,
  redeemed_at            timestamptz,
  recipient_customer_id  uuid REFERENCES customers(id) ON DELETE SET NULL,
  created_at             timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vouchers_due_idx ON vouchers (deliver_on) WHERE delivered_at IS NULL;
