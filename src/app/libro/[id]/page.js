import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import {
  getPublicationById,
  getPublicationIds,
} from '@/lib/data/publications';

export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  return getPublicationIds();
}

export default async function BookDetailPage({
  params,
}) {
  const { id } = await params;

  const book = await getPublicationById(
    id,
    'es'
  );

  if (!book) {
    notFound();
  }

  const price = Number(book.price || 0);
  const rating = Number(book.rating || 5);

  const image =
    book.coverImageUrl || '/img/book.svg';

  return (
    <main className="book-page">
      <section className="container">
        <div className="detailBook__layout">
          <div className="detailBook__media">
            <Image
              className="detailBook__image"
              src={image}
              alt={book.title}
              width={320}
              height={460}
              style={{
                width: '100%',
                height: 'auto',
                maxWidth: '15rem',
              }}
            />
          </div>

          <div className="detailBook__content">
            <div className="detailBook__info">
              <h1 className="detailBook__title">
                {book.title}
              </h1>

              <span className="detailBook__author">
                {book.author}
              </span>

              <span className="detailBook__category">
                {book.categories?.[0]?.name ||
                  book.publicationType}
              </span>

              <span className="detailBook__price">
                ${price.toFixed(2)}
              </span>
            </div>

            <ul className="detailBook__grpFormat">
              <li className="detailBook__itemFormat">
                <button className="btn__secondary">
                  Ebook
                </button>
              </li>

              <li className="detailBook__itemFormat">
                <button className="btn__secondary btn__secondary--active">
                  Tapa dura
                </button>
              </li>

              <li className="detailBook__itemFormat">
                <button className="btn__secondary">
                  Tapa blanda
                </button>
              </li>
            </ul>

            <Link
              href={`/libro/${book.id}/compra`}
              className="btn__primary"
            >
              Reservar / Comprar
            </Link>
          </div>

          <div className="detailBook__more">
            <h2>Ficha técnica</h2>

            <div className="detailBook__technical">
              <div className="detailBook__grp">
                <div className="technical__item detailBook__rating">
                  <p>
                    Reseñas:
                    <span>{rating} ★</span>
                  </p>
                </div>

                <div className="technical__item detailBook__pages">
                  <p>
                    Número de páginas:
                    <span>{book.pages}</span>
                  </p>
                </div>

                <div className="technical__item detailBook__language">
                  <p>
                    Idioma:
                    <span>{book.language}</span>
                  </p>
                </div>

                <div className="technical__item">
                  <p>
                    Año:
                    <span>
                      {book.publicationYear}
                    </span>
                  </p>
                </div>

                <div className="technical__item">
                  <p>
                    Stock:
                    <span>{book.stock}</span>
                  </p>
                </div>
              </div>
            </div>

            <h2>Sinopsis</h2>

            <p className="detailBook__synopsis">
              {book.description}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}