'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import Link from 'next/link';

export default function PurchaseClient({
  locale,
  publicationId,
  labels,
}) {
  const [book, setBook] = useState(null);
  const [loadingBook, setLoadingBook] =
    useState(true);

  const [errorBook, setErrorBook] =
    useState('');

  const [quantity, setQuantity] =
    useState(1);

  const [submitted, setSubmitted] =
    useState(false);

  const [purchaseResult, setPurchaseResult] =
    useState(null);

  const [submitError, setSubmitError] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const total = useMemo(() => {
    if (!book) {
      return 0;
    }

    return (
      Number(book.price || 0) *
      Number(quantity || 1)
    );
  }, [book, quantity]);

  useEffect(() => {
    let active = true;

    async function loadBook() {
      try {
        setLoadingBook(true);
        setErrorBook('');

        const response = await fetch(
          `/api/publications/${publicationId}?locale=${locale}`,
          {
            cache: 'no-store',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              result.error ||
              labels.loadError
          );
        }

        if (active) {
          setBook(result.data);
        }
      } catch (error) {
        if (active) {
          setErrorBook(error.message);
        }
      } finally {
        if (active) {
          setLoadingBook(false);
        }
      }
    }

    if (publicationId) {
      loadBook();
    }

    return () => {
      active = false;
    };
  }, [
    publicationId,
    locale,
    labels.loadError,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!book) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError('');

      const response = await fetch(
        '/api/purchases',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            items: [
              {
                publicationId: Number(book.id),
                quantity: Number(quantity),
              },
            ],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            labels.registerError
        );
      }

      setPurchaseResult(result.data);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingBook) {
    return (
      <main
        className="container"
        style={{ paddingBlock: '2rem' }}
      >
        <h1>{labels.loading}</h1>
      </main>
    );
  }

  if (errorBook || !book) {
    return (
      <main
        className="container"
        style={{ paddingBlock: '2rem' }}
      >
        <h1>{labels.notFound}</h1>

        {errorBook && <p>{errorBook}</p>}

        <Link
          href={`/${locale}/catalogo`}
          className="btn"
        >
          {labels.backCatalog}
        </Link>
      </main>
    );
  }

  const price = Number(book.price || 0);

  return (
    <main className="page-container">
      <div className="form-container">
        {!submitted ? (
          <>
            <h2>{labels.title}</h2>

            <p>{labels.accountNotice}</p>

            <div
              className="login-help"
              style={{ marginBottom: '1.5rem' }}
            >
              <p>
                <strong>
                  {labels.publication}:
                </strong>{' '}
                {book.title}
              </p>

              <p>
                <strong>
                  {labels.author}:
                </strong>{' '}
                {book.author}
              </p>

              <p>
                <strong>
                  {labels.unitPrice}:
                </strong>{' '}
                ${price.toFixed(2)}
              </p>

              <p>
                <strong>
                  {labels.availableStock}:
                </strong>{' '}
                {book.stock}
              </p>
            </div>

            {submitError && (
              <div
                className="success-box"
                style={{
                  borderColor: '#dc2626',
                  color: '#991b1b',
                  background: '#fef2f2',
                  marginBottom: '1rem',
                }}
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="quantity">
                  {labels.quantity}
                </label>

                <input
                  type="number"
                  id="quantity"
                  min="1"
                  max={book.stock}
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(
                      Number(event.target.value)
                    )
                  }
                  required
                />
              </div>

              <div
                className="login-help"
                style={{ marginBottom: '1.5rem' }}
              >
                <p>
                  <strong>
                    {labels.total}:
                  </strong>{' '}
                  ${total.toFixed(2)}
                </p>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={
                  submitting ||
                  quantity <= 0 ||
                  quantity > book.stock
                }
              >
                {submitting
                  ? labels.registering
                  : labels.confirm}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>{labels.completedTitle}</h2>

            <div className="success-box">
              {labels.completedMessage}
            </div>

            <div
              className="login-help"
              style={{ marginBottom: '1.5rem' }}
            >
              <p>
                <strong>
                  {labels.publication}:
                </strong>{' '}
                {book.title}
              </p>

              <p>
                <strong>{labels.user}:</strong>{' '}
                {purchaseResult?.buyer?.fullName}
              </p>

              <p>
                <strong>{labels.email}:</strong>{' '}
                {purchaseResult?.buyer?.email}
              </p>

              <p>
                <strong>
                  {labels.quantity}:
                </strong>{' '}
                {quantity}
              </p>

              <p>
                <strong>{labels.total}:</strong>{' '}
                ${total.toFixed(2)}
              </p>

              <p>
                <strong>
                  {labels.purchaseId}:
                </strong>{' '}
                {purchaseResult?.id}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <Link
                href={`/${locale}/mis-reservas`}
                className="btn"
              >
                {labels.viewPurchases}
              </Link>

              <Link
                href={`/${locale}/catalogo`}
                className="btn"
              >
                {labels.backCatalog}
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}