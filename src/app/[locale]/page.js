import Link from 'next/link';

import LibroCard from '@/components/LibroCard';

import { getBestSellers } from '@/lib/data/publications';
import { getDictionary } from '@/i18n/dictionaries';

import {
  isValidLocale,
  locales,
} from '@/i18n/config';

export const dynamic = 'force-static';
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({
    locale,
  }));
}

export default async function HomePage({ params }) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return null;
  }

  const dictionary = await getDictionary(locale);
  const text = dictionary.home;

  const featuredBooks = await getBestSellers({
    locale,
    limit: 10,
  });

  const monthBook =
    featuredBooks[1] ||
    featuredBooks[0] ||
    null;

  return (
    <main>
      <section className="hero">
        <div className="container wrapper">
          <div />

          <section className="hero-tagline">
            <h1>{text.welcome}</h1>

            <Link
              href={`/${locale}/catalogo`}
              className="btn"
            >
              {text.viewAllBooks}
            </Link>
          </section>
        </div>
      </section>

      <section className="container__catalog">
        <div className="container">
          <div className="catalog__title">
            <div className="title__titles">
              <h2>{text.bestSellers}</h2>
            </div>
          </div>

          {featuredBooks.length > 0 ? (
            <div className="catalog__books">
              {featuredBooks.map((book) => (
                <LibroCard
                  key={book.id}
                  book={book}
                  locale={locale}
                  labels={dictionary.publication}
                />
              ))}
            </div>
          ) : (
            <p>{text.noBooks}</p>
          )}
        </div>
      </section>

      {monthBook && (
        <section className="container">
          <div className="container__monthBook">
            <div className="catalog__title">
              <div className="title__titles">
                <h2>{text.readingClub}</h2>
              </div>
            </div>

            <div className="monthbook__layout">
              <LibroCard
                book={monthBook}
                locale={locale}
                labels={dictionary.publication}
              />

              <div className="monthBook__info">
                <h4>{text.readingTogether}</h4>

                <p>{text.clubDescription}</p>

                <h5>{text.technicalDetails}</h5>

                <div className="detailBook__technical">
                  <div className="detailBook__grp">
                    <div className="technical__item detailBook__rating">
                      <p>
                        {text.reviews}:
                        <span>
                          {monthBook.rating} ★
                        </span>
                      </p>
                    </div>

                    <div className="technical__item detailBook__pages">
                      <p>
                        {text.pages}:
                        <span>
                          {monthBook.pages}
                        </span>
                      </p>
                    </div>

                    <div className="technical__item detailBook__language">
                      <p>
                        {text.language}:
                        <span>
                          {monthBook.language}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <p>
                  {text.monthIntroduction}{' '}
                  <strong>
                    {monthBook.title}
                  </strong>
                  , {text.monthDescription}
                </p>

                <Link
                  className="btn__secondary"
                  href={`/${locale}/libro/${monthBook.id}`}
                >
                  {text.viewBookDetails}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}