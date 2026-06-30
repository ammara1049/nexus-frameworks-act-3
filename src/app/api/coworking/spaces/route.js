import { query } from '@/lib/db';

export async function GET(request) {
  try {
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
      WHERE s.is_active = TRUE
        AND st.locale = $1
      ORDER BY s.id;
    `;

    const result = await query(sql, [locale]);

    return Response.json({
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return Response.json(
      {
        error: 'Error obteniendo espacios de co-working',
        message: error.message,
      },
      { status: 500 }
    );
  }
}