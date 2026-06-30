import 'server-only';

import { auth0 } from '@/lib/auth0';
import { pool } from '@/lib/db';

export class AuthenticationError extends Error {
  constructor(message = 'Debes iniciar sesión para continuar.') {
    super(message);
    this.name = 'AuthenticationError';
    this.status = 401;
  }
}

export async function getOrCreateCurrentUser(client = pool) {
  const session = await auth0.getSession();
  const authUser = session?.user;

  if (!authUser?.sub) {
    throw new AuthenticationError();
  }

  if (!authUser.email) {
    throw new AuthenticationError(
      'La cuenta autenticada no tiene un correo disponible.'
    );
  }

  const auth0Sub = authUser.sub;
  const email = authUser.email.trim().toLowerCase();
  const fullName =
    authUser.name?.trim() ||
    authUser.nickname?.trim() ||
    email;

  const userByAuth0Result = await client.query(
    `
      SELECT
        id,
        auth0_sub,
        email,
        full_name,
        role
      FROM users
      WHERE auth0_sub = $1;
    `,
    [auth0Sub]
  );

  if (userByAuth0Result.rowCount > 0) {
    const updateResult = await client.query(
      `
        UPDATE users
        SET full_name = $1,
            email = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING
          id,
          auth0_sub AS "auth0Sub",
          email,
          full_name AS "fullName",
          role;
      `,
      [
        fullName,
        email,
        userByAuth0Result.rows[0].id,
      ]
    );

    return updateResult.rows[0];
  }

  /*
   * Permite vincular con Auth0 un usuario que ya existía
   * previamente en la base de datos con el mismo correo.
   */
  const userByEmailResult = await client.query(
    `
      SELECT id
      FROM users
      WHERE LOWER(email) = LOWER($1);
    `,
    [email]
  );

  if (userByEmailResult.rowCount > 0) {
    const updateResult = await client.query(
      `
        UPDATE users
        SET auth0_sub = $1,
            full_name = $2,
            email = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING
          id,
          auth0_sub AS "auth0Sub",
          email,
          full_name AS "fullName",
          role;
      `,
      [
        auth0Sub,
        fullName,
        email,
        userByEmailResult.rows[0].id,
      ]
    );

    return updateResult.rows[0];
  }

  const insertResult = await client.query(
    `
      INSERT INTO users (
        auth0_sub,
        email,
        full_name,
        role
      )
      VALUES ($1, $2, $3, 'USER')
      RETURNING
        id,
        auth0_sub AS "auth0Sub",
        email,
        full_name AS "fullName",
        role;
    `,
    [auth0Sub, email, fullName]
  );

  return insertResult.rows[0];
}