'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

function formatDateTime(iso) {
  try {
    const date = new Date(iso);

    return date.toLocaleString('es-CO', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export default function CoworkingPage() {
  const [spaces, setSpaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    fetchSpaces();
  }, []);

  async function fetchSpaces() {
    try {
      setLoading(true);
      setPageError('');

      const response = await fetch(
        '/api/coworking/spaces?locale=es',
        {
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            'No fue posible obtener los espacios.'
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
    return spaces.map((space) => {
      const current = space.isOccupied
        ? {
            user: space.occupiedBy,
            start: space.occupiedFrom,
            end: space.availableAt,
          }
        : null;

      return {
        ...space,
        current,
      };
    });
  }, [spaces]);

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

  function openDetails(space) {
    setSelected(space);
  }

  function closeDetails() {
    setSelected(null);
  }

  async function reserve(
    spaceId,
    { start, end, people }
  ) {
    const body = {
      spaceId: Number(spaceId),
      startTime: start,
      endTime: end,
      people: Number(people),
    };

    const response = await fetch(
      '/api/coworking/reservations',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message ||
          result.error ||
          'No fue posible realizar la reserva.'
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
      // La notificación entre pestañas es opcional.
    }

    return result.data;
  }

  if (loading) {
    return (
      <main className="coworking-page container">
        <h1>Espacios de Coworking</h1>
        <p>Cargando espacios...</p>
      </main>
    );
  }

  return (
    <main className="coworking-page container">
      <header>
        <h1>
          Espacios de Coworking — Planta única
        </h1>

        <p>
          Consulta la disponibilidad, quién ocupa cada
          espacio y realiza una reserva sin pasarela de
          pago.
        </p>

        <div style={{ marginBottom: 12 }}>
          <Link href="/">Volver al inicio</Link>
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

      <section aria-label="Espacios disponibles">
        {summarized.length === 0 ? (
          <p>No hay espacios disponibles.</p>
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
                    Capacidad: {space.capacity}{' '}
                    persona
                    {space.capacity > 1
                      ? 's'
                      : ''}
                  </div>

                  <div style={{ marginTop: 8 }}>
                    {occupied ? (
                      <div style={{ color: '#b00' }}>
                        Ocupado por{' '}
                        <strong>
                          {space.current.user}
                        </strong>

                        <div>
                          Desde:{' '}
                          {formatDateTime(
                            space.current.start
                          )}
                        </div>

                        <div>
                          Hasta:{' '}
                          {formatDateTime(
                            space.current.end
                          )}
                        </div>
                      </div>
                    ) : space.next ? (
                      <div style={{ color: '#666' }}>
                        Libre ahora — Próxima reserva:{' '}
                        {formatDateTime(
                          space.next.start
                        )}
                      </div>
                    ) : (
                      <div style={{ color: '#080' }}>
                        Libre ahora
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
          <h4
            style={{
              margin: '0 0 8px 0',
            }}
          >
            {hoverInfo.name} — información rápida
          </h4>

          <div>
            Capacidad: {hoverInfo.capacity}
          </div>

          <div style={{ marginTop: 8 }}>
            Estado:{' '}
            {hoverInfo.isOccupied
              ? 'Ocupado'
              : 'Libre'}
          </div>

          <div style={{ marginTop: 8 }}>
            Ocupado por:{' '}
            {hoverInfo.occupiedBy || '—'}
          </div>

          <div style={{ marginTop: 8 }}>
            Disponible a las:{' '}
            {hoverInfo.availableAt
              ? formatDateTime(
                  hoverInfo.availableAt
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
            Haz clic para ver más información y
            reservar.
          </div>
        </aside>
      )}

      {selected && (
        <DetailsModal
          space={selected}
          onClose={closeDetails}
          onReserve={async (data) => {
            try {
              await reserve(
                selected.id,
                data
              );

              const updatedSpaces =
                await fetchSpaces();

              const refreshedSpace =
                updatedSpaces.find(
                  (space) =>
                    String(space.id) ===
                    String(selected.id)
                ) || selected;

              setSelected(refreshedSpace);

              alert(
                'Reserva realizada correctamente'
              );
            } catch (error) {
              alert(
                error.message ||
                  'No fue posible realizar la reserva.'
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
              'No fue posible cargar las reservas.'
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
  }, [space.id]);

  async function submit(event) {
    event.preventDefault();

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      alert(
        'Debes seleccionar fechas válidas.'
      );

      return;
    }

    if (startDate >= endDate) {
      alert(
        'La hora de finalización debe ser posterior a la hora de inicio.'
      );

      return;
    }

    if (startDate < new Date()) {
      alert(
        'No puedes reservar una fecha que ya pasó.'
      );

      return;
    }

    try {
      setSubmitting(true);

      await onReserve({
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        people,
      });
    } catch (error) {
      alert(
        error.message ||
          'No se pudo realizar la reserva.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${space.name}`}
    >
      <div className="modal-panel">
        <header className="modal-header">
          <h2 style={{ margin: 0 }}>
            {space.name} — Detalle
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
          >
            Cerrar
          </button>
        </header>

        <section className="modal-content">
          <div>
            Capacidad: {space.capacity}
          </div>

          <div style={{ marginTop: 8 }}>
            <strong>Próximas reservas</strong>

            {loadingBookings ? (
              <p>Cargando reservas...</p>
            ) : bookings.length === 0 ? (
              <p>
                No hay reservas activas para este
                espacio.
              </p>
            ) : (
              <ul>
                {bookings
                  .slice()
                  .sort(
                    (first, second) =>
                      new Date(
                        first.startTime
                      ) -
                      new Date(
                        second.startTime
                      )
                  )
                  .map((booking) => (
                    <li key={booking.id}>
                      {booking.reservedBy ||
                        'Usuario'}
                      :{' '}
                      {formatDateTime(
                        booking.startTime
                      )}{' '}
                      →{' '}
                      {formatDateTime(
                        booking.endTime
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
              gridTemplateColumns:
                '1fr 1fr',
              gap: 8,
            }}
          >
            <label>
              Personas

              <input
                type="number"
                min={1}
                max={space.capacity}
                value={people}
                onChange={(event) =>
                  setPeople(
                    Number(
                      event.target.value
                    )
                  )
                }
                required
              />
            </label>

            <label>
              Inicio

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
              Fin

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
                ? 'Reservando...'
                : 'Reservar (sin pago)'}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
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