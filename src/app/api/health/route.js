import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query('SELECT NOW() AS current_time');

    return Response.json({
      status: 'ok',
      database: 'connected',
      currentTime: result.rows[0].current_time,
    });
  } catch (error) {
    return Response.json(
      {
        status: 'error',
        database: 'disconnected',
        message: error.message,
      },
      { status: 500 }
    );
  }
}