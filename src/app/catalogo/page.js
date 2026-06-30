import CatalogClient from './CatalogClient';

import { getPublications } from '@/lib/data/publications';

export const dynamic = 'force-static';
export const revalidate = 3600;

export default async function CatalogPage() {
  const publications = await getPublications({
    locale: 'es',
  });

  return (
    <main className="book-page">
      <section className="container__catalog">
        <div className="container">
          <div className="catalog__title">
            <div className="title__titles">
              <h1>Nuestro catálogo</h1>
            </div>
          </div>

          <CatalogClient
            publications={publications}
          />
        </div>
      </section>
    </main>
  );
}