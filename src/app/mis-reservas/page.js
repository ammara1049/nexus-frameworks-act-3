'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function MisReservasPage() {
  const [purchases, setPurchases] = useState([]);
  const [reservations, setReservations] =
    useState([]);

  const [loadingPurchases, setLoadingPurchases] =
    useState(true);

  const [
    loadingReservations,
    setLoadingReservations,
  ] = useState(true);

  const [errorMessage, setErrorMessage] =
    useState('');

  const [
    errorReservations,
    setErrorReservations,
  ] = useState('');

  const [actionMessage, setActionMessage] =
    useState('');

  const [
    deletingPurchaseId,
    setDeletingPurchaseId,
  ] = useState(null);

  const [
    deletingReservationId,
    setDeletingReservationId,
  ] = useState(null);

  const [deletingAll, setDeletingAll] =
    useState(false);

  async function loadPurchases() {
    try {
      setLoadingPurchases(true);
      setErrorMessage('');

      const response = await fetch(
        '/api/purchases',
        {
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible consultar las compras.'
        );
      }

      setPurchases(result.data || []);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoadingPurchases(false);
    }
  }

  async function loadReservations() {
    try {
      setLoadingReservations(true);
      setErrorReservations('');

      const response = await fetch(
        '/api/coworking/reservations?status=ACTIVE',
        {
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible consultar las reservas.'
        );
      }

      setReservations(result.data || []);
    } catch (error) {
      setErrorReservations(error.message);
    } finally {
      setLoadingReservations(false);
    }
  }

  useEffect(() => {
    loadPurchases();
    loadReservations();
  }, []);

  async function handleDeleteReservation(
    reservationId
  ) {
    const confirmed = window.confirm(
      `¿Eliminar la reserva #${reservationId}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingReservationId(reservationId);
      setActionMessage('');
      setErrorReservations('');

      const response = await fetch(
        `/api/coworking/reservations/${reservationId}`,
        {
          method: 'DELETE',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible eliminar la reserva.'
        );
      }

      setActionMessage(
        'Reserva eliminada correctamente.'
      );

      await loadReservations();
    } catch (error) {
      setErrorReservations(error.message);
    } finally {
      setDeletingReservationId(null);
    }
  }

  async function handleDeletePurchase(
    purchaseId
  ) {
    const confirmed = window.confirm(
      `¿Eliminar la compra #${purchaseId}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingPurchaseId(purchaseId);
      setActionMessage('');
      setErrorMessage('');

      const response = await fetch(
        `/api/purchases/${purchaseId}`,
        {
          method: 'DELETE',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible eliminar la compra.'
        );
      }

      setActionMessage(
        'Compra eliminada correctamente.'
      );

      await loadPurchases();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setDeletingPurchaseId(null);
    }
  }

  async function handleDeleteAllPurchases() {
    const confirmed = window.confirm(
      '¿Eliminar todas tus compras?'
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingAll(true);
      setActionMessage('');
      setErrorMessage('');

      const response = await fetch(
        '/api/purchases',
        {
          method: 'DELETE',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible eliminar las compras.'
        );
      }

      setActionMessage(
        'Tus compras fueron eliminadas correctamente.'
      );

      await loadPurchases();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setDeletingAll(false);
    }
  }

  return (
    <main className="page-container">
      <div className="reservations-page">
        <div className="reservations-header">
          <h1>Mis reservas y compras</h1>

          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <Link
              href="/catalogo"
              className="nav-button"
            >
              Ir al catálogo
            </Link>

            <Link
              href="/coworking"
              className="nav-button"
            >
              Ir a Coworking
            </Link>

            {purchases.length > 0 && (
              <button
                className="nav-button danger-button"
                onClick={
                  handleDeleteAllPurchases
                }
                disabled={deletingAll}
              >
                {deletingAll
                  ? 'Eliminando...'
                  : 'Eliminar mis compras'}
              </button>
            )}
          </div>
        </div>

        {actionMessage && (
          <div
            className="success-box"
            style={{ marginBottom: '1rem' }}
          >
            {actionMessage}
          </div>
        )}

        <section
          style={{ marginBottom: '1.25rem' }}
        >
          <h2 style={{ marginBottom: '2rem' }}>
            Mis reservas
          </h2>

          {loadingReservations ? (
            <p>Cargando reservas...</p>
          ) : errorReservations ? (
            <div className="success-box">
              {errorReservations}
            </div>
          ) : reservations.length === 0 ? (
            <div className="empty-reservations">
              <p>
                Aún no tienes reservas activas.
              </p>

              <Link
                href="/coworking"
                className="nav-button"
              >
                Ir a reservar
              </Link>
            </div>
          ) : (
            <div className="reservations-grid">
              {reservations.map((reservation) => (
                <article
                  className="reservation-card"
                  key={reservation.id}
                >
                  <div className="reservation-card__content">
                    <p>
                      <strong>Espacio:</strong>{' '}
                      {reservation.spaceName ||
                        reservation.spaceCode ||
                        reservation.spaceId}
                    </p>

                    <p>
                      <strong>Inicio:</strong>{' '}
                      {new Date(
                        reservation.startTime
                      ).toLocaleString('es-CO')}
                    </p>

                    <p>
                      <strong>Fin:</strong>{' '}
                      {new Date(
                        reservation.endTime
                      ).toLocaleString('es-CO')}
                    </p>

                    <p>
                      <strong>Usuario:</strong>{' '}
                      {reservation.reservedBy}
                    </p>

                    <button
                      className="btn__primary delete-button"
                      onClick={() =>
                        handleDeleteReservation(
                          reservation.id
                        )
                      }
                      disabled={
                        deletingReservationId ===
                        reservation.id
                      }
                    >
                      {deletingReservationId ===
                      reservation.id
                        ? 'Eliminando...'
                        : 'Eliminar reserva'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <h2 style={{ marginBottom: '2rem' }}>
          Mis compras
        </h2>

        {errorMessage && (
          <div className="success-box">
            {errorMessage}
          </div>
        )}

        {loadingPurchases ? (
          <p>Cargando compras...</p>
        ) : purchases.length === 0 ? (
          <div className="empty-reservations">
            <p>
              Aún no tienes compras registradas.
            </p>

            <Link
              href="/catalogo"
              className="nav-button"
            >
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div className="reservations-grid">
            {purchases.map((purchase) => (
              <article
                className="reservation-card"
                key={purchase.purchaseId}
              >
                <div className="reservation-card__content">
                  <h3>
                    Compra #{purchase.purchaseId}
                  </h3>

                  <p>
                    <strong>Usuario:</strong>{' '}
                    {purchase.userName}
                  </p>

                  <p>
                    <strong>Correo:</strong>{' '}
                    {purchase.email}
                  </p>

                  <p>
                    <strong>Fecha:</strong>{' '}
                    {new Date(
                      purchase.purchaseDate
                    ).toLocaleString('es-CO')}
                  </p>

                  <p>
                    <strong>Total:</strong> $
                    {Number(
                      purchase.totalAmount
                    ).toFixed(2)}
                  </p>

                  <button
                    className="btn__primary delete-button"
                    onClick={() =>
                      handleDeletePurchase(
                        purchase.purchaseId
                      )
                    }
                    disabled={
                      deletingPurchaseId ===
                      purchase.purchaseId
                    }
                  >
                    {deletingPurchaseId ===
                    purchase.purchaseId
                      ? 'Eliminando...'
                      : 'Eliminar compra'}
                  </button>

                  <div
                    className="reservations-grid"
                    style={{ marginTop: '1rem' }}
                  >
                    {purchase.items.map((item) => (
                      <div
                        className="reservation-card"
                        key={item.itemId}
                      >
                        <div className="reservation-card__image">
                          <Image
                            src={
                              item.coverImageUrl ||
                              '/img/book.svg'
                            }
                            alt={item.title}
                            width={180}
                            height={260}
                            style={{
                              width: '100%',
                              height: 'auto',
                            }}
                          />
                        </div>

                        <div className="reservation-card__content">
                          <h3>{item.title}</h3>

                          <p>
                            <strong>Autor:</strong>{' '}
                            {item.author}
                          </p>

                          <p>
                            <strong>Cantidad:</strong>{' '}
                            {item.quantity}
                          </p>

                          <p>
                            <strong>Subtotal:</strong> $
                            {Number(
                              item.subtotal
                            ).toFixed(2)}
                          </p>

                          <Link
                            href={`/libro/${item.publicationId}`}
                            className="btn__secondary"
                          >
                            Ver publicación
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}