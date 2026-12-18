-- Apply only to a dedicated D1 database after review. No production defaults.
-- One independent grant per transaction. A reversal can arrive before approval.
CREATE TABLE purchases (
  provider TEXT NOT NULL,
  payment_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid','refunded','chargedback')),
  email TEXT,
  checkout_id TEXT,
  product_id TEXT,
  granted_at INTEGER,
  expires_at INTEGER,
  PRIMARY KEY (provider, payment_id),
  CHECK (status <> 'paid' OR (email IS NOT NULL AND granted_at IS NOT NULL
    AND checkout_id IS NOT NULL AND product_id IS NOT NULL))
);
CREATE INDEX purchases_email ON purchases(email, status, expires_at);

CREATE TABLE login_codes (
  email TEXT PRIMARY KEY,
  digest TEXT NOT NULL,
  issued_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX code_expiry ON login_codes(expires_at);

CREATE TABLE sessions (
  digest TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX session_expiry ON sessions(expires_at);

CREATE TABLE usage_counters (
  scope TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX counter_expiry ON usage_counters(expires_at);
