import { query } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);

    const locale = searchParams.get('locale') || 'es';

    const sql = `
      SELECT
        s.id,
        s.code,
        s.floor,
        s.capacity,
        s.location_detail AS "locationDetail",
        s.has_projector AS "hasProjector",
        s.has_whiteboard AS "hasWhiteboard",
        s.has_power_outlets AS "hasPowerOutlets",
        s.is_active AS "isActive",
        st.name,
        st.description,
        CASE 
          WHEN r.id IS NULL THEN FALSE
          ELSE TRUE
        END AS "isOccupied",
        r.id AS "currentReservationId",
        r.start_time AS "occupiedFrom",
        r.end_time AS "availableAt",
        u.full_name AS "occupiedBy"
      FROM coworking_spaces s
      JOIN coworking_space_translations st
        ON st.space_id = s.id
      LEFT JOIN coworking_reservations r
        ON r.space_id = s.id
       AND r.status = 'ACTIVE'
       AND CURRENT_TIMESTAMP BETWEEN r.start_time AND r.end_time
      LEFT JOIN users u
        ON u.id = r.user_id
      WHERE s.id = $1
        AND s.is_active = TRUE
        AND st.locale = $2;
    `;

    const result = await query(sql, [id, locale]);

    if (result.rowCount === 0) {
      return Response.json(
        {
          error: 'Espacio de co-working no encontrado',
        },
        { status: 404 }
      );
    }

    return Response.json({
      data: result.rows[0],
    });
  } catch (error) {
    return Response.json(
      {
        error: 'Error obteniendo el espacio de co-working',
        message: error.message,
      },
      { status: 500 }
    );
  }
}