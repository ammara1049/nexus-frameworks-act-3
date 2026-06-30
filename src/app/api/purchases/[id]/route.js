import { pool } from '@/lib/db';
import {
  AuthenticationError,
  getOrCreateCurrentUser,
} from '@/lib/current-user';

function handleError(error, defaultMessage) {
  if (error instanceof AuthenticationError) {
    return Response.json(
      {
        error: 'No autenticado',
        message: error.message,
      },
      { status: 401 }
    );
  }

  return Response.json(
    {
      error: defaultMessage,
      message: error.message,
    },
    { status: 500 }
  );
}

export async function GET(request, { params }) {
  const client = await pool.connect();

  try {
    const { id } = await params;
    const purchaseId = Number(id);

    const { searchParams } = new URL(request.url);
    const locale =
      searchParams.get('locale') || 'es';

    const currentUser =
      await getOrCreateCurrentUser(client);

    const result = await client.query(
      `
        SELECT
          pu.id AS "purchaseId",
          pu.user_id AS "userId",
          u.full_name AS "userName",
          u.email,
          pu.purchase_date AS "purchaseDate",
          pu.status,
          pu.total_amount AS "totalAmount",
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'itemId', pi.id,
              'publicationId', p.id,
              'publicationType', p.publication_type,
              'title', pt.title,
              'author', p.author,
              'coverImageUrl', p.cover_image_url,
              'quantity', pi.quantity,
              'unitPrice', pi.unit_price,
              'subtotal', pi.quantity * pi.unit_price
            )
            ORDER BY pi.id
          ) AS items
        FROM purchases pu
        JOIN users u
          ON u.id = pu.user_id
        JOIN purchase_items pi
          ON pi.purchase_id = pu.id
        JOIN publications p
          ON p.id = pi.publication_id
        JOIN publication_translations pt
          ON pt.publication_id = p.id
         AND pt.locale = $2
        WHERE pu.id = $1
          AND pu.user_id = $3
        GROUP BY
          pu.id,
          u.full_name,
          u.email;
      `,
      [purchaseId, locale, currentUser.id]
    );

    if (result.rowCount === 0) {
      return Response.json(
        {
          error: 'Compra no encontrada',
          message:
            'La compra no existe o no pertenece a tu usuario.',
        },
        { status: 404 }
      );
    }

    return Response.json({
      data: result.rows[0],
    });
  } catch (error) {
    return handleError(
      error,
      'Error obteniendo compra'
    );
  } finally {
    client.release();
  }
}

export async function DELETE(request, { params }) {
  const client = await pool.connect();

  try {
    const { id } = await params;
    const purchaseId = Number(id);

    await client.query('BEGIN');

    const currentUser =
      await getOrCreateCurrentUser(client);

    const purchaseResult = await client.query(
      `
        SELECT id
        FROM purchases
        WHERE id = $1
          AND user_id = $2
        FOR UPDATE;
      `,
      [purchaseId, currentUser.id]
    );

    if (purchaseResult.rowCount === 0) {
      await client.query('ROLLBACK');

      return Response.json(
        {
          error: 'Compra no encontrada',
          message:
            'La compra no existe o no pertenece a tu usuario.',
        },
        { status: 404 }
      );
    }

    const itemsResult = await client.query(
      `
        SELECT
          publication_id,
          quantity
        FROM purchase_items
        WHERE purchase_id = $1;
      `,
      [purchaseId]
    );

    for (const item of itemsResult.rows) {
      await client.query(
        `
          UPDATE publications
          SET stock = stock + $1,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $2;
        `,
        [item.quantity, item.publication_id]
      );
    }

    await client.query(
      `
        DELETE FROM purchase_items
        WHERE purchase_id = $1;
      `,
      [purchaseId]
    );

    await client.query(
      `
        DELETE FROM purchases
        WHERE id = $1
          AND user_id = $2;
      `,
      [purchaseId, currentUser.id]
    );

    await client.query('COMMIT');

    return Response.json({
      message: 'Compra eliminada correctamente',
      deletedPurchaseId: purchaseId,
    });
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // La transacción pudo no haberse iniciado.
    }

    return handleError(
      error,
      'Error eliminando compra'
    );
  } finally {
    client.release();
  }
}