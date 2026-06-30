'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function BookPurchasePage() {
  const params = useParams();

  const [book, setBook] = useState(null);
  const [loadingBook, setLoadingBook] =
    useState(true);

  const [errorBook, setErrorBook] =
    useState('');

  const [quantity, setQuantity] = useState(1);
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
    async function loadBook() {
      try {
        setLoadingBook(true);
        setErrorBook('');

        const response = await fetch(
          `/api/publications/${params.id}`,
          {
            cache: 'no-store',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              result.error ||
              'No fue posible consultar la publicación.'
          );
        }

        setBook(result.data);
      } catch (error) {
        setErrorBook(error.message);
      } finally {
        setLoadingBook(false);
      }
    }

    if (params.id) {
      loadBook();
    }
  }, [params.id]);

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
            'No fue posible registrar la compra.'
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
        <h1>Cargando publicación...</h1>
      </main>
    );
  }

  if (errorBook || !book) {
    return (
      <main
        className="container"
        style={{ paddingBlock: '2rem' }}
      >
        <h1>Publicación no encontrada</h1>
        <p>{errorBook}</p>

        <Link href="/catalogo" className="btn">
          Volver al catálogo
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
            <h2>Compra de publicación</h2>

            <p>
              La compra quedará asociada a tu cuenta
              autenticada de Nexus.
            </p>

            <div
              className="login-help"
              style={{ marginBottom: '1.5rem' }}
            >
              <p>
                <strong>Publicación:</strong>{' '}
                {book.title}
              </p>

              <p>
                <strong>Autor:</strong>{' '}
                {book.author}
              </p>

              <p>
                <strong>Precio unitario:</strong> $
                {price.toFixed(2)}
              </p>

              <p>
                <strong>Stock disponible:</strong>{' '}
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
                  Cantidad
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
                  <strong>Total:</strong> $
                  {total.toFixed(2)}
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
                  ? 'Registrando...'
                  : 'Confirmar compra'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>Compra registrada</h2>

            <div className="success-box">
              Tu compra fue guardada correctamente.
            </div>

            <div
              className="login-help"
              style={{ marginBottom: '1.5rem' }}
            >
              <p>
                <strong>Publicación:</strong>{' '}
                {book.title}
              </p>

              <p>
                <strong>Usuario:</strong>{' '}
                {purchaseResult?.buyer?.fullName}
              </p>

              <p>
                <strong>Correo:</strong>{' '}
                {purchaseResult?.buyer?.email}
              </p>

              <p>
                <strong>Cantidad:</strong>{' '}
                {quantity}
              </p>

              <p>
                <strong>Total:</strong> $
                {total.toFixed(2)}
              </p>

              <p>
                <strong>ID de compra:</strong>{' '}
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
                href="/mis-reservas"
                className="btn"
              >
                Ver mis compras
              </Link>

              <Link
                href="/catalogo"
                className="btn"
              >
                Volver al catálogo
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}