const BASE_URL = process.env.APP_URL || 'http://localhost:3000';

export async function apiGet(path) {
  const response = await fetch(`${BASE_URL}${path}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error consultando ${path}`);
  }

  return response.json();
}