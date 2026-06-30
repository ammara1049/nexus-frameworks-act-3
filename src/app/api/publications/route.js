import { getPublications } from '@/lib/data/publications';

export async function GET(request) {
  try {
    const { searchParams } = new URL(
      request.url
    );

    const publications =
      await getPublications({
        locale:
          searchParams.get('locale') || 'es',

        type:
          searchParams.get('type') || null,

        category:
          searchParams.get('category') || null,

        year:
          searchParams.get('year') || null,

        minPrice:
          searchParams.get('minPrice') || null,

        maxPrice:
          searchParams.get('maxPrice') || null,
      });

    return Response.json({
      data: publications,
      total: publications.length,
    });
  } catch (error) {
    console.error(
      'Error obteniendo publicaciones:',
      error
    );

    return Response.json(
      {
        error:
          'Error obteniendo publicaciones',
        message: error.message,
      },
      {
        status: 500,
      }
    );
  }
}