'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import Link from 'next/link';

const browserLocales = {
  es: 'es-CO',
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  de: 'de-DE',
};

function formatDateTime(iso, locale) {
  try {
    return new Date(iso).toLocaleString(
      browserLocales[locale] || 'es-CO',
      {
        dateStyle: 'short',
        timeStyle: 'short',
      }
    );
  } catch {
    return iso;
  }
}

export default function CoworkingClient({
  locale,
  labels,
}) {
  const [spaces, setSpaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    fetchSpaces();
  }, [locale]);

  async function fetchSpaces() {
    try {
      setLoading(true);
      setPageError('');

      const response = await fetch(
        `/api/coworking/spaces?locale=${encodeURIComponent(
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
            labels.loadSpacesError
        );
      }

      const loadedSpaces = result.data || [];

      setSpaces(loadedSpaces);

      return loadedSpaces;
    } catch (error) {
      console.error(error);

      setSpaces([]);
      setPageError(error.message);

      return [];
    } finally {
      setLoading(false);
    }
  }

  const summarized = useMemo(() => {
    return spaces.map((space) => ({
      ...space,
      current: space.isOccupied
        ? {
            user: space.occupiedBy,
            start: space.occupiedFrom,
            end: space.availableAt,
          }
        : null,
    }));
  }, [spaces]);

  function openDetails(space) {
    setSelected(space);
  }

  function closeDetails() {
    setSelected(null);
  }

  function handleMouseEnter(event, space) {
    setHoverInfo({
      ...space,
      x: event.clientX,
      y: event.clientY,
    });
  }

  function handleMouseMove(event) {
    setHoverInfo((previous) =>
      previous
        ? {
            ...previous,
            x: event.clientX,
            y: event.clientY,
          }
        : previous
    );
  }

  async function reserve(
    spaceId,
    { start, end, people }
  ) {
    const response = await fetch(
      '/api/coworking/reservations',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spaceId: Number(spaceId),
          startTime: start,
          endTime: end,
          people: Number(people),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message ||
          result.error ||
          labels.reservationError
      );
    }

    await fetchSpaces();

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(
          'coworking'
        );

        channel.postMessage({
          type: 'reservations-updated',
          time: Date.now(),
        });

        channel.close();
      } else {
        localStorage.setItem(
          'reservationsUpdated',
          String(Date.now())
        );
      }
    } catch {
      // La actualización entre pestañas es opcional.
    }

    return result.data;
  }

  if (loading) {
    return (
      <main className="coworking-page container">
        <h1>{labels.title}</h1>
        <p>{labels.loadingSpaces}</p>
      </main>
    );
  }

  return (
    <main className="coworking-page container">
      <header>
        <h1>{labels.title}</h1>

        <p>{labels.description}</p>

        <div style={{ marginBottom: 12 }}>
          <Link href={`/${locale}`}>
            {labels.backHome}
          </Link>
        </div>
      </header>

      {pageError && (
        <div
          className="success-box"
          style={{
            borderColor: '#dc2626',
            color: '#991b1b',
            background: '#fef2f2',
            marginBottom: '1rem',
          }}
        >
          {pageError}
        </div>
      )}

      <section aria-label={labels.availableSpaces}>
        {summarized.length === 0 ? (
          <p>{labels.noSpaces}</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
            }}
          >
            {summarized.map((space) => {
              const occupied = Boolean(
                space.current
              );

              return (
                <article
                  key={space.id}
                  onMouseEnter={(event) =>
                    handleMouseEnter(event, space)
                  }
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() =>
                    setHoverInfo(null)
                  }
                  onClick={() =>
                    openDetails(space)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      openDetails(space);
                    }
                  }}
                  style={{
                    border: '1px solid #ccc',
                    padding: 12,
                    borderRadius: 8,
                    cursor: 'pointer',
                    background: occupied
                      ? '#ffecec'
                      : '#f6fff0',
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <h3
                    style={{
                      margin: '0 0 8px 0',
                    }}
                  >
                    {space.name}{' '}
                    <small
                      style={{ color: '#666' }}
                    >
                      ({space.id})
                    </small>
                  </h3>

                  <div>
                    {labels.capacity}:{' '}
                    {space.capacity}{' '}
                    {space.capacity === 1
                      ? labels.person
                      : labels.peoplePlural}
                  </div>

                  <div style={{ marginTop: 8 }}>
                    {occupied ? (
                      <div style={{ color: '#b00' }}>
                        {labels.occupiedBy}{' '}
                        <strong>
                          {space.current.user}
                        </strong>

                        <div>
                          {labels.from}:{' '}
                          {formatDateTime(
                            space.current.start,
                            locale
                          )}
                        </div>

                        <div>
                          {labels.until}:{' '}
                          {formatDateTime(
                            space.current.end,
                            locale
                          )}
                        </div>
                      </div>
                    ) : space.next ? (
                      <div style={{ color: '#666' }}>
                        {labels.availableNow} —{' '}
                        {labels.nextReservation}:{' '}
                        {formatDateTime(
                          space.next.start,
                          locale
                        )}
                      </div>
                    ) : (
                      <div style={{ color: '#080' }}>
                        {labels.availableNow}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {hoverInfo && (
        <aside
          aria-hidden="true"
          className="coworking-tooltip"
          style={{
            position: 'fixed',
            left: Math.min(
              hoverInfo.x + 12,
              window.innerWidth - 340
            ),
            top: Math.max(
              12,
              Math.min(
                hoverInfo.y + 12,
                window.innerHeight - 180
              )
            ),
            width: 320,
            padding: 12,
            background: '#fff',
            border: '1px solid #ccc',
            borderRadius: 8,
            boxShadow:
              '0 8px 20px rgba(0,0,0,0.08)',
          }}
        >
          <h4 style={{ margin: '0 0 8px 0' }}>
            {hoverInfo.name} — {labels.quickInfo}
          </h4>

          <div>
            {labels.capacity}: {hoverInfo.capacity}
          </div>

          <div style={{ marginTop: 8 }}>
            {labels.status}:{' '}
            {hoverInfo.isOccupied
              ? labels.occupied
              : labels.available}
          </div>

          <div style={{ marginTop: 8 }}>
            {labels.occupiedBy}:{' '}
            {hoverInfo.occupiedBy || '—'}
          </div>

          <div style={{ marginTop: 8 }}>
            {labels.availableAt}:{' '}
            {hoverInfo.availableAt
              ? formatDateTime(
                  hoverInfo.availableAt,
                  locale
                )
              : '—'}
          </div>

          <div
            style={{
              marginTop: 8,
              fontSize: 12,
              color: '#666',
            }}
          >
            {labels.clickForDetails}
          </div>
        </aside>
      )}

      {selected && (
        <DetailsModal
          space={selected}
          locale={locale}
          labels={labels}
          onClose={closeDetails}
          onReserve={async (data) => {
            try {
              await reserve(selected.id, data);

              const updatedSpaces =
                await fetchSpaces();

              const refreshedSpace =
                updatedSpaces.find(
                  (space) =>
                    String(space.id) ===
                    String(selected.id)
                ) || selected;

              setSelected(refreshedSpace);

              alert(labels.reservationSuccess);
            } catch (error) {
              alert(
                error.message ||
                  labels.reservationError
              );
            }
          }}
        />
      )}
    </main>
  );
}

function DetailsModal({
  space,
  locale,
  labels,
  onClose,
  onReserve,
}) {
  const [people, setPeople] = useState(
    space.capacity || 1
  );

  const [start, setStart] = useState(() => {
    const date = new Date();

    date.setMinutes(0, 0, 0);

    return toDateTimeLocalValue(date);
  });

  const [end, setEnd] = useState(() => {
    const date = new Date();

    date.setHours(date.getHours() + 1);
    date.setMinutes(0, 0, 0);

    return toDateTimeLocalValue(date);
  });

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadBookings() {
      try {
        setLoadingBookings(true);

        const response = await fetch(
          `/api/coworking/reservations?spaceId=${encodeURIComponent(
            space.id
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
              labels.loadReservationsError
          );
        }

        if (mounted) {
          setBookings(result.data || []);
        }
      } catch (error) {
        console.error(error);

        if (mounted) {
          setBookings([]);
        }
      } finally {
        if (mounted) {
          setLoadingBookings(false);
        }
      }
    }

    loadBookings();

    return () => {
      mounted = false;
    };
  }, [
    space.id,
    labels.loadReservationsError,
  ]);

  async function submit(event) {
    event.preventDefault();

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      alert(labels.invalidDates);
      return;
    }

    if (startDate >= endDate) {
      alert(labels.invalidRange);
      return;
    }

    if (startDate < new Date()) {
      alert(labels.pastDate);
      return;
    }

    try {
      setSubmitting(true);

      await onReserve({
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        people,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${labels.detail}: ${space.name}`}
    >
      <div className="modal-panel">
        <header className="modal-header">
          <h2 style={{ margin: 0 }}>
            {space.name} — {labels.detail}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
          >
            {labels.close}
          </button>
        </header>

        <section className="modal-content">
          <div>
            {labels.capacity}: {space.capacity}
          </div>

          <div style={{ marginTop: 8 }}>
            <strong>
              {labels.upcomingReservations}
            </strong>

            {loadingBookings ? (
              <p>{labels.loadingReservations}</p>
            ) : bookings.length === 0 ? (
              <p>{labels.noActiveReservations}</p>
            ) : (
              <ul>
                {bookings
                  .slice()
                  .sort(
                    (first, second) =>
                      new Date(first.startTime) -
                      new Date(second.startTime)
                  )
                  .map((booking) => (
                    <li key={booking.id}>
                      {booking.reservedBy ||
                        labels.user}
                      :{' '}
                      {formatDateTime(
                        booking.startTime,
                        locale
                      )}{' '}
                      →{' '}
                      {formatDateTime(
                        booking.endTime,
                        locale
                      )}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </section>

        <form
          onSubmit={submit}
          className="modal-content"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
            }}
          >
            <label>
              {labels.people}

              <input
                type="number"
                min={1}
                max={space.capacity}
                value={people}
                onChange={(event) =>
                  setPeople(
                    Number(event.target.value)
                  )
                }
                required
              />
            </label>

            <label>
              {labels.start}

              <input
                type="datetime-local"
                value={start}
                onChange={(event) =>
                  setStart(event.target.value)
                }
                required
              />
            </label>

            <label>
              {labels.end}

              <input
                type="datetime-local"
                value={end}
                onChange={(event) =>
                  setEnd(event.target.value)
                }
                required
              />
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? labels.reserving
                : labels.reserveWithoutPayment}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
            >
              {labels.cancel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function toDateTimeLocalValue(date) {
  const pad = (value) =>
    String(value).padStart(2, '0');

  return [
    date.getFullYear(),
    '-',
    pad(date.getMonth() + 1),
    '-',
    pad(date.getDate()),
    'T',
    pad(date.getHours()),
    ':',
    pad(date.getMinutes()),
  ].join('');
}