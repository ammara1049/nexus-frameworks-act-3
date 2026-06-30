import { pool } from '@/lib/db';
import {
  AuthenticationError,
  getOrCreateCurrentUser,
} from '@/lib/current-user';

export async function DELETE(request, { params }) {
  const client = await pool.connect();

  try {
    const { id } = await params;
    const reservationId = Number(id);

    if (
      !Number.isInteger(reservationId) ||
      reservationId <= 0
    ) {
      return Response.json(
        {
          error: 'Identificador inválido',
          message:
            'Se requiere un identificador de reserva válido.',
        },
        { status: 400 }
      );
    }

    await client.query('BEGIN');

    const currentUser =
      await getOrCreateCurrentUser(client);

    const reservationResult = await client.query(
      `
        SELECT
          id,
          status
        FROM coworking_reservations
        WHERE id = $1
          AND user_id = $2
        FOR UPDATE;
      `,
      [reservationId, currentUser.id]
    );

    if (reservationResult.rowCount === 0) {
      await client.query('ROLLBACK');

      return Response.json(
        {
          error: 'Reserva no encontrada',
          message:
            'La reserva no existe o no pertenece a tu usuario.',
        },
        { status: 404 }
      );
    }

    const reservation = reservationResult.rows[0];

    if (reservation.status !== 'ACTIVE') {
      await client.query('ROLLBACK');

      return Response.json({
        message: 'La reserva ya no está activa',
        data: {
          id: reservationId,
          status: reservation.status,
        },
      });
    }

    const updateResult = await client.query(
      `
        UPDATE coworking_reservations
        SET status = 'CANCELLED'
        WHERE id = $1
          AND user_id = $2
        RETURNING
          id,
          space_id AS "spaceId",
          user_id AS "userId",
          start_time AS "startTime",
          end_time AS "endTime",
          status,
          created_at AS "createdAt";
      `,
      [reservationId, currentUser.id]
    );

    await client.query('COMMIT');

    return Response.json({
      message: 'Reserva eliminada correctamente',
      data: updateResult.rows[0],
    });
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // La transacción pudo no haberse iniciado.
    }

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
        error: 'Error eliminando reserva',
        message: error.message,
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}