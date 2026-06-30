import { getPublicationById } from '@/lib/data/publications';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const { searchParams } = new URL(
      request.url
    );

    const locale =
      searchParams.get('locale') || 'es';

    const publication =
      await getPublicationById(
        id,
        locale
      );

    if (!publication) {
      return Response.json(
        {
          error: 'Publicación no encontrada',
        },
        {
          status: 404,
        }
      );
    }

    return Response.json({
      data: publication,
    });
  } catch (error) {
    console.error(
      'Error obteniendo la publicación:',
      error
    );

    return Response.json(
      {
        error:
          'Error obteniendo la publicación',
        message: error.message,
      },
      {
        status: 500,
      }
    );
  }
}