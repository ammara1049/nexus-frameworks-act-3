import Image from 'next/image';
import Link from 'next/link';

import { getDictionary } from '@/i18n/dictionaries';
import {
  isValidLocale,
  locales,
} from '@/i18n/config';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({
    locale,
  }));
}

export default async function AboutPage({ params }) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    return null;
  }

  const dictionary = await getDictionary(locale);
  const text = dictionary.about;

  return (
    <main className="about-page">
      <section className="container about-hero">
        <div className="about-hero__content">
          <span className="about-hero__eyebrow">
            {text.eyebrow}
          </span>

          <h1>{text.title}</h1>

          <p>{text.introduction}</p>

          <div className="about-hero__actions">
            <Link
              href={`/${locale}/catalogo`}
              className="btn"
            >
              {text.exploreCatalog}
            </Link>

            <Link
              href={`/${locale}`}
              className="btn__secondary about-btn-secondary"
            >
              {dictionary.common.backHome}
            </Link>
          </div>
        </div>

        <div className="about-hero__image">
          <Image
            src="/img/book-4.jpg"
            alt={dictionary.common.brand}
            width={320}
            height={460}
            style={{
              width: '100%',
              height: 'auto',
            }}
          />
        </div>
      </section>

      <section className="container about-story">
        <div className="about-story__grid">
          <article className="about-card">
            <h2>{text.storyTitle}</h2>

            <p>{text.storyParagraph1}</p>

            <p>{text.storyParagraph2}</p>
          </article>

          <article className="about-card about-card--soft">
            <h2>{text.purposeTitle}</h2>

            <p>{text.purposeText}</p>

            <div className="about-pill-group">
              <span className="about-pill">
                {text.reading}
              </span>

              <span className="about-pill">
                {text.intuitiveDesign}
              </span>

              <span className="about-pill">
                {text.responsiveExperience}
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="container about-values">
        <div className="catalog__title">
          <div className="title__titles">
            <h2>{text.valuesTitle}</h2>
          </div>
        </div>

        <div className="about-values__grid">
          <article className="about-value-card">
            <h3>{text.passionTitle}</h3>
            <p>{text.passionText}</p>
          </article>

          <article className="about-value-card">
            <h3>{text.organizationTitle}</h3>
            <p>{text.organizationText}</p>
          </article>

          <article className="about-value-card">
            <h3>{text.adaptiveTitle}</h3>
            <p>{text.adaptiveText}</p>
          </article>
        </div>
      </section>

      <section className="container about-testimonials">
        <div className="catalog__title">
          <div className="title__titles">
            <h2>{text.testimonialsTitle}</h2>
          </div>
        </div>

        <div className="about-testimonials__grid">
          <article className="about-testimonial">
            <p>“{text.testimonial1}”</p>

            <span>
              — {text.testimonial1Author}
            </span>
          </article>

          <article className="about-testimonial">
            <p>“{text.testimonial2}”</p>

            <span>
              — {text.testimonial2Author}
            </span>
          </article>

          <article className="about-testimonial">
            <p>“{text.testimonial3}”</p>

            <span>
              — {text.testimonial3Author}
            </span>
          </article>
        </div>
      </section>
    </main>
  );
}