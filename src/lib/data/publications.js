import 'server-only';

import { unstable_cache } from 'next/cache';
import { query } from '@/lib/db';

const SUPPORTED_LOCALES = ['es', 'en', 'fr', 'it', 'de'];

function normalizeLocale(locale) {
  const normalizedLocale =
    typeof locale === 'string'
      ? locale.trim().toLowerCase()
      : 'es';

  return SUPPORTED_LOCALES.includes(normalizedLocale)
    ? normalizedLocale
    : 'es';
}

function normalizeLimit(limit, maximum = 100) {
  const numericLimit = Number(limit);

  if (!Number.isInteger(numericLimit)) {
    return Math.min(10, maximum);
  }

  return Math.min(Math.max(numericLimit, 1), maximum);
}

/*
 * Consulta compartida por el catálogo y por el Route Handler.
 * Los argumentos forman parte de la clave de caché.
 */
const getCachedPublications = unstable_cache(
  async (
    locale,
    type,
    category,
    year,
    minPrice,
    maxPrice
  ) => {
    const conditions = [
      'p.is_active = TRUE',
      'pt.locale = $1',
    ];

    const values = [locale];

    if (type) {
      values.push(type.toUpperCase());
      conditions.push(
        `p.publication_type = $${values.length}`
      );
    }

    if (category) {
      values.push(category);
      conditions.push(`c.slug = $${values.length}`);
    }

    if (year) {
      values.push(Number(year));
      conditions.push(
        `p.publication_year = $${values.length}`
      );
    }

    if (minPrice !== null && minPrice !== '') {
      values.push(Number(minPrice));
      conditions.push(`p.price >= $${values.length}`);
    }

    if (maxPrice !== null && maxPrice !== '') {
      values.push(Number(maxPrice));
      conditions.push(`p.price <= $${values.length}`);
    }

    const sql = `
      SELECT
        p.id,
        p.publication_type AS "publicationType",
        p.slug,
        p.isbn,
        p.issn,
        p.author,
        p.publisher,
        p.publication_year AS "publicationYear",
        p.pages,
        p.language,
        p.cover_image_url AS "coverImageUrl",
        p.price,
        p.stock,
        p.rating,
        p.is_featured AS "isFeatured",
        pt.title,
        pt.summary,
        pt.description,

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'id', c.id,
              'slug', c.slug,
              'name', ct.name
            )
          ) FILTER (
            WHERE c.id IS NOT NULL
          ),
          '[]'
        ) AS categories

      FROM publications p

      JOIN publication_translations pt
        ON pt.publication_id = p.id
       AND pt.locale = $1

      LEFT JOIN publication_categories pc
        ON pc.publication_id = p.id

      LEFT JOIN categories c
        ON c.id = pc.category_id

      LEFT JOIN category_translations ct
        ON ct.category_id = c.id
       AND ct.locale = $1

      WHERE ${conditions.join(' AND ')}

      GROUP BY
        p.id,
        pt.title,
        pt.summary,
        pt.description

      ORDER BY
        p.id ASC;
    `;

    const result = await query(sql, values);

    return result.rows;
  },
  ['nexus-publications'],
  {
    revalidate: 3600,
    tags: ['publications'],
  }
);

export async function getPublications({
  locale = 'es',
  type = null,
  category = null,
  year = null,
  minPrice = null,
  maxPrice = null,
} = {}) {
  return getCachedPublications(
    normalizeLocale(locale),
    type || null,
    category || null,
    year || null,
    minPrice ?? null,
    maxPrice ?? null
  );
}

/*
 * Obtiene una publicación concreta.
 */
const getCachedPublicationById = unstable_cache(
  async (id, locale) => {
    const sql = `
      SELECT
        p.id,
        p.publication_type AS "publicationType",
        p.slug,
        p.isbn,
        p.issn,
        p.author,
        p.publisher,
        p.publication_year AS "publicationYear",
        p.pages,
        p.language,
        p.cover_image_url AS "coverImageUrl",
        p.price,
        p.stock,
        p.rating,
        p.is_featured AS "isFeatured",
        pt.title,
        pt.summary,
        pt.description,

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'id', c.id,
              'slug', c.slug,
              'name', ct.name
            )
          ) FILTER (
            WHERE c.id IS NOT NULL
          ),
          '[]'
        ) AS categories

      FROM publications p

      JOIN publication_translations pt
        ON pt.publication_id = p.id
       AND pt.locale = $2

      LEFT JOIN publication_categories pc
        ON pc.publication_id = p.id

      LEFT JOIN categories c
        ON c.id = pc.category_id

      LEFT JOIN category_translations ct
        ON ct.category_id = c.id
       AND ct.locale = $2

      WHERE p.id = $1
        AND p.is_active = TRUE

      GROUP BY
        p.id,
        pt.title,
        pt.summary,
        pt.description;
    `;

    const result = await query(sql, [
      Number(id),
      locale,
    ]);

    return result.rows[0] || null;
  },
  ['nexus-publication-by-id'],
  {
    revalidate: 3600,
    tags: ['publications'],
  }
);

export async function getPublicationById(
  id,
  locale = 'es'
) {
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  return getCachedPublicationById(
    numericId,
    normalizeLocale(locale)
  );
}

/*
 * IDs usados por generateStaticParams().
 */
const getCachedPublicationIds = unstable_cache(
  async () => {
    const result = await query(`
      SELECT id
      FROM publications
      WHERE is_active = TRUE
      ORDER BY id ASC;
    `);

    return result.rows.map((publication) => ({
      id: String(publication.id),
    }));
  },
  ['nexus-publication-ids'],
  {
    revalidate: 3600,
    tags: ['publications'],
  }
);

export async function getPublicationIds() {
  return getCachedPublicationIds();
}

/*
 * Diez libros más vendidos durante las últimas ocho semanas.
 */
const getCachedBestSellers = unstable_cache(
  async (locale, limit) => {
    const sql = `
      SELECT
        p.id,
        p.publication_type AS "publicationType",
        p.slug,
        p.isbn,
        p.issn,
        p.author,
        p.publisher,
        p.publication_year AS "publicationYear",
        p.pages,
        p.language,
        p.cover_image_url AS "coverImageUrl",
        p.price,
        p.stock,
        p.rating,
        p.is_featured AS "isFeatured",
        pt.title,
        pt.summary,
        pt.description,

        COALESCE(
          sales.sold_units,
          0
        )::INTEGER AS "soldUnits",

        COALESCE(
          sales.sales_amount,
          0
        )::NUMERIC(10, 2) AS "salesAmount",

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'id', c.id,
              'slug', c.slug,
              'name', ct.name
            )
          ) FILTER (
            WHERE c.id IS NOT NULL
          ),
          '[]'
        ) AS categories

      FROM publications p

      JOIN publication_translations pt
        ON pt.publication_id = p.id
       AND pt.locale = $1

      LEFT JOIN (
        SELECT
          pi.publication_id,
          SUM(pi.quantity)::INTEGER AS sold_units,
          SUM(
            pi.quantity * pi.unit_price
          )::NUMERIC(10, 2) AS sales_amount
        FROM purchase_items pi
        JOIN purchases pu
          ON pu.id = pi.purchase_id
        WHERE pu.status = 'COMPLETED'
          AND pu.purchase_date >=
            CURRENT_TIMESTAMP - INTERVAL '8 weeks'
        GROUP BY pi.publication_id
      ) sales
        ON sales.publication_id = p.id

      LEFT JOIN publication_categories pc
        ON pc.publication_id = p.id

      LEFT JOIN categories c
        ON c.id = pc.category_id

      LEFT JOIN category_translations ct
        ON ct.category_id = c.id
       AND ct.locale = $1

      WHERE p.is_active = TRUE
        AND p.publication_type = 'BOOK'

      GROUP BY
        p.id,
        pt.title,
        pt.summary,
        pt.description,
        sales.sold_units,
        sales.sales_amount

      ORDER BY
        "soldUnits" DESC,
        p.rating DESC,
        p.id ASC

      LIMIT $2;
    `;

    const result = await query(sql, [
      locale,
      limit,
    ]);

    return result.rows;
  },
  ['nexus-best-sellers'],
  {
    revalidate: 3600,
    tags: ['best-sellers', 'publications'],
  }
);

export async function getBestSellers({
  locale = 'es',
  limit = 10,
} = {}) {
  return getCachedBestSellers(
    normalizeLocale(locale),
    normalizeLimit(limit, 10)
  );
}