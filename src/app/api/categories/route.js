import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get('locale') || 'es';

    const sql = `
      SELECT
        c.id,
        c.slug,
        c.parent_id AS "parentId",
        c.is_active AS "isActive",
        ct.name,
        ct.description,
        COUNT(pc.publication_id)::INTEGER AS "publicationCount"
      FROM categories c
      JOIN category_translations ct
        ON ct.category_id = c.id
      LEFT JOIN publication_categories pc
        ON pc.category_id = c.id
      LEFT JOIN publications p
        ON p.id = pc.publication_id
       AND p.is_active = TRUE
      WHERE c.is_active = TRUE
        AND ct.locale = $1
      GROUP BY
        c.id,
        ct.name,
        ct.description
      ORDER BY ct.name;
    `;

    const result = await query(sql, [locale]);

    return Response.json({
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return Response.json(
      {
        error: 'Error obteniendo categorías',
        message: error.message,
      },
      { status: 500 }
    );
  }
}