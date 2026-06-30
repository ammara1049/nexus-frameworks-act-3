'use client';

import { useEffect, useState } from 'react';

export default function AuthControls({
  loginLabel = 'Iniciar sesión',
  logoutLabel = 'Cerrar sesión',
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch(
          '/auth/profile',
          {
            method: 'GET',
            cache: 'no-store',
            credentials: 'include',
          }
        );

        if (!response.ok) {
          if (active) {
            setUser(null);
          }

          return;
        }

        const profile = await response.json();

        if (active) {
          setUser(profile);
        }
      } catch (error) {
        console.error(
          'No fue posible consultar la sesión:',
          error
        );

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <li className="menu-item">
        <a
          href="/auth/login"
          className="nav-link auth-button"
        >
          {loginLabel}
        </a>
      </li>
    );
  }

  return (
    <>
      <li className="menu-item auth-user">
        {user.picture && (
          <img
            src={user.picture}
            alt={`Foto de ${user.name || 'usuario'}`}
            className="auth-user__image"
            width="36"
            height="36"
            referrerPolicy="no-referrer"
          />
        )}

        <span className="auth-user__name">
          {user.given_name ||
            user.name ||
            user.email}
        </span>
      </li>

      <li className="menu-item">
        <a
          href="/auth/logout"
          className="nav-link auth-button"
        >
          {logoutLabel}
        </a>
      </li>
    </>
  );
}