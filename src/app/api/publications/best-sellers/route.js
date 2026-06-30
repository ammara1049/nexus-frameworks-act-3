import { NextResponse } from 'next/server';

import { getBestSellers } from '@/lib/data/publications';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const locale =
      searchParams.get('locale') || 'es';

    const limit =
      Number(searchParams.get('limit')) || 10;

    const books = await getBestSellers({
      locale,
      limit,
    });

    return NextResponse.json({
      data: books,
      total: books.length,
    });
  } catch (error) {
    console.error(
      'Error obteniendo libros más vendidos:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error obteniendo libros más vendidos',
        message: error.message,
      },
      {
        status: 500,
      }
    );
  }
}