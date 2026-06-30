import { query } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);

    const locale = searchParams.get('locale') || 'es';

    const userResult = await query(
      `
        SELECT id, full_name, email
        FROM users
        WHERE id = $1;
      `,
      [id]
    );

    if (userResult.rowCount === 0) {
      return Response.json(
        {
          error: 'Usuario no encontrado',
        },
        { status: 404 }
      );
    }

    const sql = `
      SELECT
        p.id,
        p.publication_type AS "publicationType",
        p.slug,
        p.author,
        p.publisher,
        p.publication_year AS "publicationYear",
        p.pages,
        p.language,
        p.cover_image_url AS "coverImageUrl",
        p.price,
        p.rating,
        pt.title,
        pt.summary,
        pt.description,
        SUM(pi.quantity)::INTEGER AS "totalQuantityPurchased",
        MAX(pu.purchase_date) AS "lastPurchaseDate",
        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'purchaseId', pu.id,
              'purchaseDate', pu.purchase_date,
              'quantity', pi.quantity,
              'unitPrice', pi.unit_price
            )
          ),
          '[]'
        ) AS purchases
      FROM purchases pu
      JOIN purchase_items pi
        ON pi.purchase_id = pu.id
      JOIN publications p
        ON p.id = pi.publication_id
      JOIN publication_translations pt
        ON pt.publication_id = p.id
      WHERE pu.user_id = $1
        AND pu.status = 'COMPLETED'
        AND pt.locale = $2
      GROUP BY
        p.id,
        pt.title,
        pt.summary,
        pt.description
      ORDER BY "lastPurchaseDate" DESC;
    `;

    const result = await query(sql, [id, locale]);

    return Response.json({
      user: userResult.rows[0],
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return Response.json(
      {
        error: 'Error obteniendo publicaciones adquiridas',
        message: error.message,
      },
      { status: 500 }
    );
  }
}
