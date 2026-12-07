CREATE TABLE IF NOT EXISTS "user" (
    id             TEXT        PRIMARY KEY,
    email          TEXT        UNIQUE NOT NULL,
    name           TEXT        NOT NULL,
    password       TEXT,
    type           TEXT        NOT NULL,
    email_verified BOOLEAN     NOT NULL DEFAULT false,
    language       TEXT        NOT NULL,
    units          TEXT        NOT NULL,
    avatar_url     TEXT,
    created_at     TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS well (
    id                    TEXT          PRIMARY KEY,
    user_id               TEXT          NOT NULL,
    created_at            TIMESTAMPTZ   NOT NULL,
    complete              BOOLEAN       NOT NULL DEFAULT false,
    geolocated            BOOLEAN       NOT NULL DEFAULT false,
    has_images            BOOLEAN       NOT NULL DEFAULT false,
    depth                 DOUBLE PRECISION,
    division              TEXT,
    district              TEXT,
    upazila               TEXT,
    "union"               TEXT,
    mouza                 TEXT,
    geolocation_lat       DOUBLE PRECISION,
    geolocation_lng       DOUBLE PRECISION,
    mouza_geolocation_lat DOUBLE PRECISION,
    mouza_geolocation_lng DOUBLE PRECISION,
    staining              TEXT,
    utensil_staining      TEXT,
    well_in_use           BOOLEAN,
    flooding              BOOLEAN,
    model                 TEXT,
    model_output          INTEGER,
    risk_assesment        DOUBLE PRECISION,
    image_paths           TEXT
);

CREATE TABLE IF NOT EXISTS token (
    id         TEXT        PRIMARY KEY,
    user_id    TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    type       TEXT        NOT NULL,
    revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS action_item (
    id          TEXT        PRIMARY KEY,
    user_id     TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL,
    resource_id TEXT        NOT NULL,
    type        TEXT        NOT NULL,
    message     TEXT        NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_email         ON "user" (email);
CREATE INDEX IF NOT EXISTS idx_well_user_id       ON well   (user_id);
CREATE INDEX IF NOT EXISTS idx_token_user_id      ON token  (user_id);
CREATE INDEX IF NOT EXISTS idx_token_expires_at   ON token  (expires_at);
CREATE INDEX IF NOT EXISTS idx_action_item_user   ON action_item (user_id);
CREATE INDEX IF NOT EXISTS idx_action_item_resource ON action_item (resource_id);
