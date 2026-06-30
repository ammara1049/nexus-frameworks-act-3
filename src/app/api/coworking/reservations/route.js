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

export async function GET(request) {
  const client = await pool.connect();

  try {
    const currentUser =
      await getOrCreateCurrentUser(client);

    const { searchParams } = new URL(request.url);

    const status = searchParams.get('status');
    const spaceId = searchParams.get('spaceId');

    const conditions = [];
    const values = [];

    /*
     * Cuando se consulta un espacio concreto se muestran
     * sus reservas activas para verificar disponibilidad.
     *
     * Sin spaceId, se devuelven solamente las reservas
     * del usuario autenticado.
     */
    if (spaceId) {
      values.push(Number(spaceId));
      conditions.push(
        `r.space_id = $${values.length}`
      );

      if (!status) {
        conditions.push(`r.status = 'ACTIVE'`);
      }
    } else {
      values.push(currentUser.id);
      conditions.push(
        `r.user_id = $${values.length}`
      );
    }

    if (status) {
      values.push(status.toUpperCase());
      conditions.push(
        `r.status = $${values.length}`
      );
    }

    const result = await client.query(
      `
        SELECT
          r.id,
          r.space_id AS "spaceId",
          s.code AS "spaceCode",
          COALESCE(st.name, s.code) AS "spaceName",
          r.user_id AS "userId",
          u.full_name AS "reservedBy",
          u.email,
          r.start_time AS "startTime",
          r.end_time AS "endTime",
          r.status,
          r.created_at AS "createdAt"
        FROM coworking_reservations r
        JOIN coworking_spaces s
          ON s.id = r.space_id
        JOIN users u
          ON u.id = r.user_id
        LEFT JOIN coworking_space_translations st
          ON st.space_id = s.id
         AND st.locale = 'es'
        WHERE ${conditions.join(' AND ')}
        ORDER BY r.start_time DESC;
      `,
      values
    );

    return Response.json({
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return handleError(
      error,
      'Error obteniendo reservas de co-working'
    );
  } finally {
    client.release();
  }
}

export async function POST(request) {
  const client = await pool.connect();

  try {
    const body = await request.json();

    const {
      spaceId,
      startTime,
      endTime,
    } = body;

    if (!spaceId || !startTime || !endTime) {
      return Response.json(
        {
          error: 'Datos incompletos',
          message:
            'spaceId, startTime y endTime son obligatorios.',
        },
        { status: 400 }
      );
    }

    const numericSpaceId = Number(spaceId);
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);

    if (
      !Number.isInteger(numericSpaceId) ||
      numericSpaceId <= 0
    ) {
      return Response.json(
        {
          error: 'Espacio inválido',
          message: 'spaceId no es válido.',
        },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return Response.json(
        {
          error: 'Fechas inválidas',
          message:
            'startTime y endTime deben tener formato válido.',
        },
        { status: 400 }
      );
    }

    if (endDate <= startDate) {
      return Response.json(
        {
          error: 'Rango horario inválido',
          message:
            'La hora final debe ser posterior a la inicial.',
        },
        { status: 400 }
      );
    }

    if (startDate < new Date()) {
      return Response.json(
        {
          error: 'Fecha inválida',
          message:
            'No puedes reservar un horario que ya pasó.',
        },
        { status: 400 }
      );
    }

    await client.query('BEGIN');

    const currentUser =
      await getOrCreateCurrentUser(client);

    const spaceResult = await client.query(
      `
        SELECT id
        FROM coworking_spaces
        WHERE id = $1
          AND is_active = TRUE
        FOR UPDATE;
      `,
      [numericSpaceId]
    );

    if (spaceResult.rowCount === 0) {
      await client.query('ROLLBACK');

      return Response.json(
        {
          error: 'Espacio no encontrado',
          message:
            'El espacio no existe o no está activo.',
        },
        { status: 404 }
      );
    }

    const overlapResult = await client.query(
      `
        SELECT id
        FROM coworking_reservations
        WHERE space_id = $1
          AND status = 'ACTIVE'
          AND start_time < $3
          AND end_time > $2
        FOR UPDATE;
      `,
      [
        numericSpaceId,
        startDate.toISOString(),
        endDate.toISOString(),
      ]
    );

    if (overlapResult.rowCount > 0) {
      await client.query('ROLLBACK');

      return Response.json(
        {
          error: 'Espacio no disponible',
          message:
            'El espacio ya tiene una reserva activa en ese horario.',
        },
        { status: 409 }
      );
    }

    const insertResult = await client.query(
      `
        INSERT INTO coworking_reservations (
          space_id,
          user_id,
          start_time,
          end_time,
          status
        )
        VALUES ($1, $2, $3, $4, 'ACTIVE')
        RETURNING
          id,
          space_id AS "spaceId",
          user_id AS "userId",
          start_time AS "startTime",
          end_time AS "endTime",
          status,
          created_at AS "createdAt";
      `,
      [
        numericSpaceId,
        currentUser.id,
        startDate.toISOString(),
        endDate.toISOString(),
      ]
    );

    await client.query('COMMIT');

    return Response.json(
      {
        message: 'Reserva creada correctamente',
        data: {
          ...insertResult.rows[0],
          reservedBy: currentUser.fullName,
          email: currentUser.email,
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

    return handleError(
      error,
      'Error creando reserva de co-working'
    );
  } finally {
    client.release();
  }
}