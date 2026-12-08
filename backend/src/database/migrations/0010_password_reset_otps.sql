-- Up
-- DrugTrek: Migration 0010
-- 6-digit Email OTP verification records for password reset

CREATE TABLE IF NOT EXISTS password_reset_otps (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(128) NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_otps_user_used ON password_reset_otps(user_id, used_at);
CREATE INDEX IF NOT EXISTS idx_password_reset_otps_email_exp ON password_reset_otps(email, expires_at);

-- Down
DROP TABLE IF EXISTS password_reset_otps;
