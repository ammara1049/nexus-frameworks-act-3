import Image from 'next/image';
import Link from 'next/link';

const defaultLabels = {
  add: 'Añadir',
  viewDetails: 'Ver ficha',
};

export default function LibroCard({
  book,
  locale = 'es',
  labels = defaultLabels,
}) {
  const text = {
    ...defaultLabels,
    ...labels,
  };

  const image =
    book.coverImageUrl ||
    book.image ||
    '/img/book.svg';

  const title = book.title;
  const author = book.author;
  const price = Number(book.price || 0);
  const rating = Number(book.rating || 5);

  return (
    <div className="books__card">
      <div className="overflow__img">
        <div className="card__img">
          <Image
            src={image}
            alt={title}
            width={300}
            height={400}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </div>
      </div>

      <div className="card__info">
        <h3>{title}</h3>

        <p className="card__author">
          {author}
        </p>

        <p className="card__price">
          ${price.toFixed(2)}
        </p>

        <div className="container__icon">
          {Array.from({
            length: Math.round(rating),
          }).map((_, index) => (
            <span
              key={index}
              className="info__icon"
            >
              ★
            </span>
          ))}
        </div>

        <div className="info__container">
          <Link
            className="btn__primary"
            href={`/${locale}/libro/${book.id}/compra`}
          >
            {text.add}
          </Link>

          <Link
            className="btn__secondary"
            href={`/${locale}/libro/${book.id}`}
          >
            {text.viewDetails}
          </Link>
        </div>
      </div>
    </div>
  );
}