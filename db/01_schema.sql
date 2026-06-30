-- ============================================================
-- NEXUS - ACTIVIDAD 2
-- Modelo relacional PostgreSQL
-- Librería universitaria + Co-working universitario
-- ============================================================

DROP TABLE IF EXISTS coworking_reservations CASCADE;
DROP TABLE IF EXISTS coworking_space_translations CASCADE;
DROP TABLE IF EXISTS coworking_spaces CASCADE;

DROP TABLE IF EXISTS purchase_items CASCADE;
DROP TABLE IF EXISTS purchases CASCADE;

DROP TABLE IF EXISTS publication_categories CASCADE;
DROP TABLE IF EXISTS publication_translations CASCADE;
DROP TABLE IF EXISTS publications CASCADE;

DROP TABLE IF EXISTS category_translations CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- USUARIOS
-- Se deja preparado para Auth0 / Google OAuth.
-- auth0_sub representa el identificador único que Auth0 asigna al usuario.
-- ============================================================

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    auth0_sub VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    picture_url TEXT,
    role VARCHAR(30) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_users_role
        CHECK (role IN ('USER', 'ADMIN'))
);

-- ============================================================
-- CATEGORÍAS
-- Sirven para el menú lateral de libros y revistas.
-- Se permite parent_id por si luego quieres subcategorías.
-- ============================================================

CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    parent_id BIGINT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_categories_parent
        FOREIGN KEY (parent_id)
        REFERENCES categories(id)
        ON DELETE SET NULL
);

-- ============================================================
-- TRADUCCIONES DE CATEGORÍAS
-- Idiomas requeridos: español, inglés, francés, italiano y alemán.
-- ============================================================

CREATE TABLE category_translations (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT NOT NULL,
    locale VARCHAR(5) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,

    CONSTRAINT fk_category_translations_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_category_translations_locale
        CHECK (locale IN ('es', 'en', 'fr', 'it', 'de')),

    CONSTRAINT uq_category_locale
        UNIQUE (category_id, locale)
);

-- ============================================================
-- PUBLICACIONES
-- Esta tabla representa libros y revistas.
-- publication_type permite diferenciar BOOK y MAGAZINE.
-- ============================================================

CREATE TABLE publications (
    id BIGSERIAL PRIMARY KEY,
    publication_type VARCHAR(20) NOT NULL,

    slug VARCHAR(180) NOT NULL UNIQUE,

    isbn VARCHAR(30),
    issn VARCHAR(30),

    author VARCHAR(180),
    publisher VARCHAR(150),
    publication_year INTEGER NOT NULL,

    pages INTEGER,
    language VARCHAR(50) DEFAULT 'Español',

    cover_image_url TEXT,

    price NUMERIC(10,2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    rating NUMERIC(2,1) NOT NULL DEFAULT 5.0,

    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_publications_type
        CHECK (publication_type IN ('BOOK', 'MAGAZINE')),

    CONSTRAINT chk_publications_year
    CHECK (publication_year BETWEEN 1400 AND 2100),

    CONSTRAINT chk_publications_pages
        CHECK (pages IS NULL OR pages > 0),

    CONSTRAINT chk_publications_price
        CHECK (price >= 0),

    CONSTRAINT chk_publications_stock
        CHECK (stock >= 0),

    CONSTRAINT chk_publications_rating
        CHECK (rating >= 0 AND rating <= 5)
);

-- ============================================================
-- TRADUCCIONES DE PUBLICACIONES
-- Aquí van título, resumen y descripción/sinopsis por idioma.
-- ============================================================

CREATE TABLE publication_translations (
    id BIGSERIAL PRIMARY KEY,
    publication_id BIGINT NOT NULL,
    locale VARCHAR(5) NOT NULL,
    title VARCHAR(250) NOT NULL,
    summary TEXT,
    description TEXT,

    CONSTRAINT fk_publication_translations_publication
        FOREIGN KEY (publication_id)
        REFERENCES publications(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_publication_translations_locale
        CHECK (locale IN ('es', 'en', 'fr', 'it', 'de')),

    CONSTRAINT uq_publication_locale
        UNIQUE (publication_id, locale)
);

-- ============================================================
-- RELACIÓN PUBLICACIONES - CATEGORÍAS
-- Una publicación puede estar en varias categorías.
-- Una categoría puede contener varias publicaciones.
-- ============================================================

CREATE TABLE publication_categories (
    publication_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,

    PRIMARY KEY (publication_id, category_id),

    CONSTRAINT fk_publication_categories_publication
        FOREIGN KEY (publication_id)
        REFERENCES publications(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_publication_categories_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE CASCADE
);

-- ============================================================
-- COMPRAS
-- Simula compra de libros o revistas sin pasarela de pago.
-- ============================================================

CREATE TABLE purchases (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    purchase_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED',
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,

    CONSTRAINT fk_purchases_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_purchases_status
        CHECK (status IN ('PENDING', 'COMPLETED', 'CANCELLED')),

    CONSTRAINT chk_purchases_total
        CHECK (total_amount >= 0)
);

-- ============================================================
-- DETALLE DE COMPRAS
-- Permite registrar qué publicaciones compró el usuario.
-- También sirve para calcular los más vendidos.
-- ============================================================

CREATE TABLE purchase_items (
    id BIGSERIAL PRIMARY KEY,
    purchase_id BIGINT NOT NULL,
    publication_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) NOT NULL,

    CONSTRAINT fk_purchase_items_purchase
        FOREIGN KEY (purchase_id)
        REFERENCES purchases(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_purchase_items_publication
        FOREIGN KEY (publication_id)
        REFERENCES publications(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_purchase_items_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_purchase_items_unit_price
        CHECK (unit_price >= 0)
);

-- ============================================================
-- ESPACIOS DE CO-WORKING
-- La librería solo tiene una planta, por eso floor debe ser 1.
-- ============================================================

CREATE TABLE coworking_spaces (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    floor INTEGER NOT NULL DEFAULT 1,
    capacity INTEGER NOT NULL,
    location_detail VARCHAR(150),

    has_projector BOOLEAN NOT NULL DEFAULT FALSE,
    has_whiteboard BOOLEAN NOT NULL DEFAULT FALSE,
    has_power_outlets BOOLEAN NOT NULL DEFAULT TRUE,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_coworking_spaces_floor
        CHECK (floor = 1),

    CONSTRAINT chk_coworking_spaces_capacity
        CHECK (capacity > 0)
);

-- ============================================================
-- TRADUCCIONES DE ESPACIOS DE CO-WORKING
-- ============================================================

CREATE TABLE coworking_space_translations (
    id BIGSERIAL PRIMARY KEY,
    space_id BIGINT NOT NULL,
    locale VARCHAR(5) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,

    CONSTRAINT fk_coworking_space_translations_space
        FOREIGN KEY (space_id)
        REFERENCES coworking_spaces(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_coworking_space_translations_locale
        CHECK (locale IN ('es', 'en', 'fr', 'it', 'de')),

    CONSTRAINT uq_space_locale
        UNIQUE (space_id, locale)
);

-- ============================================================
-- RESERVAS DE CO-WORKING
-- Permite saber qué espacio está ocupado, por quién,
-- desde qué hora y cuándo se libera.
-- ============================================================

CREATE TABLE coworking_reservations (
    id BIGSERIAL PRIMARY KEY,
    space_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_coworking_reservations_space
        FOREIGN KEY (space_id)
        REFERENCES coworking_spaces(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_coworking_reservations_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_coworking_reservations_status
        CHECK (status IN ('ACTIVE', 'CANCELLED', 'FINISHED')),

    CONSTRAINT chk_coworking_reservations_time
        CHECK (end_time > start_time)
);

-- ============================================================
-- ÍNDICES
-- Mejoran consultas frecuentes de filtros, catálogo y reservas.
-- ============================================================

CREATE INDEX idx_publications_type
    ON publications(publication_type);

CREATE INDEX idx_publications_year
    ON publications(publication_year);

CREATE INDEX idx_publications_price
    ON publications(price);

CREATE INDEX idx_publications_active
    ON publications(is_active);

CREATE INDEX idx_publication_translations_locale
    ON publication_translations(locale);

CREATE INDEX idx_publication_categories_category
    ON publication_categories(category_id);

CREATE INDEX idx_purchases_user
    ON purchases(user_id);

CREATE INDEX idx_purchase_items_publication
    ON purchase_items(publication_id);

CREATE INDEX idx_reservations_space_time
    ON coworking_reservations(space_id, start_time, end_time);

CREATE INDEX idx_reservations_user
    ON coworking_reservations(user_id);

CREATE INDEX idx_reservations_status
    ON coworking_reservations(status);