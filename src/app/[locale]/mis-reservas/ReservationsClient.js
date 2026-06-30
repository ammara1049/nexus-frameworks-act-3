'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const browserLocales = {
  es: 'es-CO',
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  de: 'de-DE',
};

function formatDateTime(value, locale) {
  try {
    return new Date(value).toLocaleString(
      browserLocales[locale] || 'es-CO'
    );
  } catch {
    return value;
  }
}

export default function ReservationsClient({
  locale,
  labels,
}) {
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
        `/api/purchases?locale=${encodeURIComponent(
          locale
        )}`,
        {
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            labels.purchasesLoadError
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
            labels.reservationsLoadError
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
  }, [locale]);

  async function handleDeleteReservation(
    reservationId
  ) {
    const confirmed = window.confirm(
      `${labels.reservationDeleteConfirm} #${reservationId}?`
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
            labels.reservationDeleteError
        );
      }

      setActionMessage(
        labels.reservationDeleted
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
      `${labels.purchaseDeleteConfirm} #${purchaseId}?`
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
            labels.purchaseDeleteError
        );
      }

      setActionMessage(labels.purchaseDeleted);

      await loadPurchases();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setDeletingPurchaseId(null);
    }
  }

  async function handleDeleteAllPurchases() {
    const confirmed = window.confirm(
      labels.deleteAllConfirm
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
            labels.allPurchasesDeleteError
        );
      }

      setActionMessage(
        labels.allPurchasesDeleted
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
          <h1>{labels.title}</h1>

          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <Link
              href={`/${locale}/catalogo`}
              className="nav-button"
            >
              {labels.goCatalog}
            </Link>

            <Link
              href={`/${locale}/coworking`}
              className="nav-button"
            >
              {labels.goCoworking}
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
                  ? labels.deleting
                  : labels.deleteMyPurchases}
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
            {labels.myReservations}
          </h2>

          {loadingReservations ? (
            <p>{labels.loadingReservations}</p>
          ) : errorReservations ? (
            <div className="success-box">
              {errorReservations}
            </div>
          ) : reservations.length === 0 ? (
            <div className="empty-reservations">
              <p>{labels.noReservations}</p>

              <Link
                href={`/${locale}/coworking`}
                className="nav-button"
              >
                {labels.goReserve}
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
                      <strong>
                        {labels.space}:
                      </strong>{' '}
                      {reservation.spaceName ||
                        reservation.spaceCode ||
                        reservation.spaceId}
                    </p>

                    <p>
                      <strong>
                        {labels.start}:
                      </strong>{' '}
                      {formatDateTime(
                        reservation.startTime,
                        locale
                      )}
                    </p>

                    <p>
                      <strong>
                        {labels.end}:
                      </strong>{' '}
                      {formatDateTime(
                        reservation.endTime,
                        locale
                      )}
                    </p>

                    <p>
                      <strong>
                        {labels.user}:
                      </strong>{' '}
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
                        ? labels.deleting
                        : labels.deleteReservation}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <h2 style={{ marginBottom: '2rem' }}>
          {labels.myPurchases}
        </h2>

        {errorMessage && (
          <div className="success-box">
            {errorMessage}
          </div>
        )}

        {loadingPurchases ? (
          <p>{labels.loadingPurchases}</p>
        ) : purchases.length === 0 ? (
          <div className="empty-reservations">
            <p>{labels.noPurchases}</p>

            <Link
              href={`/${locale}/catalogo`}
              className="nav-button"
            >
              {labels.goCatalog}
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
                    {labels.purchase} #
                    {purchase.purchaseId}
                  </h3>

                  <p>
                    <strong>
                      {labels.user}:
                    </strong>{' '}
                    {purchase.userName}
                  </p>

                  <p>
                    <strong>
                      {labels.email}:
                    </strong>{' '}
                    {purchase.email}
                  </p>

                  <p>
                    <strong>
                      {labels.date}:
                    </strong>{' '}
                    {formatDateTime(
                      purchase.purchaseDate,
                      locale
                    )}
                  </p>

                  <p>
                    <strong>
                      {labels.total}:
                    </strong>{' '}
                    $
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
                      ? labels.deleting
                      : labels.deletePurchase}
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
                            <strong>
                              {labels.author}:
                            </strong>{' '}
                            {item.author}
                          </p>

                          <p>
                            <strong>
                              {labels.quantity}:
                            </strong>{' '}
                            {item.quantity}
                          </p>

                          <p>
                            <strong>
                              {labels.subtotal}:
                            </strong>{' '}
                            $
                            {Number(
                              item.subtotal
                            ).toFixed(2)}
                          </p>

                          <Link
                            href={`/${locale}/libro/${item.publicationId}`}
                            className="btn__secondary"
                          >
                            {labels.viewPublication}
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