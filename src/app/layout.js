import './globals.css';

export const metadata = {
  title: 'Librería Nexus',
  description: 'Aplicación web de la Librería Nexus',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}