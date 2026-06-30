import { pool } from '@/lib/db';
import {
  AuthenticationError,
  getOrCreateCurrentUser,
} from '@/lib/current-user';

function errorResponse(error, defaultMessage) {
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

export async function GET(request) {
  const client = await pool.connect();

  try {
    const currentUser =
      await getOrCreateCurrentUser(client);

    const { searchParams } = new URL(request.url);
    const locale =
      searchParams.get('locale') || 'es';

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
         AND pt.locale = $1
        WHERE pu.user_id = $2
        GROUP BY
          pu.id,
          u.full_name,
          u.email
        ORDER BY pu.purchase_date DESC;
      `,
      [locale, currentUser.id]
    );

    return Response.json({
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return errorResponse(
      error,
      'Error obteniendo compras'
    );
  } finally {
    client.release();
  }
}

export async function POST(request) {
  const client = await pool.connect();

  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return Response.json(
        {
          error: 'Datos incompletos',
          message:
            'items debe contener al menos una publicación.',
        },
        { status: 400 }
      );
    }

    const normalizedItemsMap = new Map();

    for (const item of items) {
      const publicationId =
        Number(item.publicationId);

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(publicationId) ||
        publicationId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return Response.json(
          {
            error: 'Ítem inválido',
            message:
              'Cada ítem debe tener publicationId y quantity válidos.',
          },
          { status: 400 }
        );
      }

      const currentQuantity =
        normalizedItemsMap.get(publicationId) || 0;

      normalizedItemsMap.set(
        publicationId,
        currentQuantity + quantity
      );
    }

    const normalizedItems = Array.from(
      normalizedItemsMap.entries()
    ).map(([publicationId, quantity]) => ({
      publicationId,
      quantity,
    }));

    const publicationIds = normalizedItems.map(
      (item) => item.publicationId
    );

    await client.query('BEGIN');

    const currentUser =
      await getOrCreateCurrentUser(client);

    const publicationsResult = await client.query(
      `
        SELECT
          id,
          price,
          stock
        FROM publications
        WHERE id = ANY($1::bigint[])
          AND is_active = TRUE
        FOR UPDATE;
      `,
      [publicationIds]
    );

    if (
      publicationsResult.rowCount !==
      publicationIds.length
    ) {
      await client.query('ROLLBACK');

      return Response.json(
        {
          error: 'Publicación no encontrada',
          message:
            'Una o más publicaciones no existen o no están activas.',
        },
        { status: 404 }
      );
    }

    const publicationMap = new Map(
      publicationsResult.rows.map((publication) => [
        Number(publication.id),
        {
          price: Number(publication.price),
          stock: Number(publication.stock),
        },
      ])
    );

    for (const item of normalizedItems) {
      const publication = publicationMap.get(
        item.publicationId
      );

      if (item.quantity > publication.stock) {
        await client.query('ROLLBACK');

        return Response.json(
          {
            error: 'Stock insuficiente',
            message:
              `La publicación ${item.publicationId} ` +
              'no tiene stock suficiente.',
          },
          { status: 409 }
        );
      }
    }

    const totalAmount = normalizedItems.reduce(
      (total, item) => {
        const publication = publicationMap.get(
          item.publicationId
        );

        return (
          total +
          publication.price * item.quantity
        );
      },
      0
    );

    const purchaseResult = await client.query(
      `
        INSERT INTO purchases (
          user_id,
          status,
          total_amount
        )
        VALUES ($1, 'COMPLETED', $2)
        RETURNING
          id,
          user_id AS "userId",
          purchase_date AS "purchaseDate",
          status,
          total_amount AS "totalAmount";
      `,
      [currentUser.id, totalAmount]
    );

    const purchase = purchaseResult.rows[0];
    const insertedItems = [];

    for (const item of normalizedItems) {
      const publication = publicationMap.get(
        item.publicationId
      );

      const itemResult = await client.query(
        `
          INSERT INTO purchase_items (
            purchase_id,
            publication_id,
            quantity,
            unit_price
          )
          VALUES ($1, $2, $3, $4)
          RETURNING
            id,
            purchase_id AS "purchaseId",
            publication_id AS "publicationId",
            quantity,
            unit_price AS "unitPrice";
        `,
        [
          purchase.id,
          item.publicationId,
          item.quantity,
          publication.price,
        ]
      );

      await client.query(
        `
          UPDATE publications
          SET stock = stock - $1,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $2;
        `,
        [item.quantity, item.publicationId]
      );

      insertedItems.push(itemResult.rows[0]);
    }

    await client.query('COMMIT');

    return Response.json(
      {
        message: 'Compra registrada correctamente',
        data: {
          ...purchase,
          buyer: currentUser,
          items: insertedItems,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // La transacción pudo no haberse iniciado.
    }

    return errorResponse(
      error,
      'Error registrando compra'
    );
  } finally {
    client.release();
  }
}

export async function DELETE() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const currentUser =
      await getOrCreateCurrentUser(client);

    const itemsResult = await client.query(
      `
        SELECT
          pi.publication_id,
          SUM(pi.quantity)::INTEGER AS quantity
        FROM purchase_items pi
        JOIN purchases pu
          ON pu.id = pi.purchase_id
        WHERE pu.user_id = $1
        GROUP BY pi.publication_id;
      `,
      [currentUser.id]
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

    const deleteItemsResult = await client.query(
      `
        DELETE FROM purchase_items
        WHERE purchase_id IN (
          SELECT id
          FROM purchases
          WHERE user_id = $1
        );
      `,
      [currentUser.id]
    );

    const deletePurchasesResult =
      await client.query(
        `
          DELETE FROM purchases
          WHERE user_id = $1;
        `,
        [currentUser.id]
      );

    await client.query('COMMIT');

    return Response.json({
      message:
        'Tus compras fueron eliminadas correctamente',
      deletedPurchases:
        deletePurchasesResult.rowCount,
      deletedItems: deleteItemsResult.rowCount,
    });
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // La transacción pudo no haberse iniciado.
    }

    return errorResponse(
      error,
      'Error eliminando compras'
    );
  } finally {
    client.release();
  }
}