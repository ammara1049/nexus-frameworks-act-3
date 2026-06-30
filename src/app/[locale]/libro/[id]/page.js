import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import {
  getPublicationById,
  getPublicationIds,
} from '@/lib/data/publications';

import { getDictionary } from '@/i18n/dictionaries';

import {
  isValidLocale,
  locales,
} from '@/i18n/config';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = 3600;

export async function generateStaticParams() {
  const publicationIds =
    await getPublicationIds();

  return locales.flatMap((locale) =>
    publicationIds.map(({ id }) => ({
      locale,
      id,
    }))
  );
}

export default async function BookDetailPage({
  params,
}) {
  const { locale, id } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const [book, dictionary] =
    await Promise.all([
      getPublicationById(id, locale),
      getDictionary(locale),
    ]);

  if (!book) {
    notFound();
  }

  const text = dictionary.publication;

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
                <button
                  type="button"
                  className="btn__secondary"
                >
                  {text.ebook}
                </button>
              </li>

              <li className="detailBook__itemFormat">
                <button
                  type="button"
                  className="btn__secondary btn__secondary--active"
                >
                  {text.hardcover}
                </button>
              </li>

              <li className="detailBook__itemFormat">
                <button
                  type="button"
                  className="btn__secondary"
                >
                  {text.paperback}
                </button>
              </li>
            </ul>

            <Link
              href={`/${locale}/libro/${book.id}/compra`}
              className="btn__primary"
            >
              {text.buy}
            </Link>
          </div>

          <div className="detailBook__more">
            <h2>{text.technicalDetails}</h2>

            <div className="detailBook__technical">
              <div className="detailBook__grp">
                <div className="technical__item detailBook__rating">
                  <p>
                    {text.reviews}:
                    <span>{rating} ★</span>
                  </p>
                </div>

                <div className="technical__item detailBook__pages">
                  <p>
                    {text.pages}:
                    <span>{book.pages}</span>
                  </p>
                </div>

                <div className="technical__item detailBook__language">
                  <p>
                    {text.language}:
                    <span>{book.language}</span>
                  </p>
                </div>

                <div className="technical__item">
                  <p>
                    {text.year}:
                    <span>
                      {book.publicationYear}
                    </span>
                  </p>
                </div>

                <div className="technical__item">
                  <p>
                    {text.stock}:
                    <span>{book.stock}</span>
                  </p>
                </div>
              </div>
            </div>

            <h2>{text.synopsis}</h2>

            <p className="detailBook__synopsis">
              {book.description}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}