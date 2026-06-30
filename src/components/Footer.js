import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <>
      <footer className="site-footer">
        <div className="container footer-container">
          <div className="footer-column">
            <div className="logo">
              <Image
                src="/img/book.svg"
                alt="Librería Nexus"
                width={32}
                height={32}
              />
              <span>Librería Nexus</span>
            </div>
          </div>

          <div className="footer-column">
            <h5>Enlaces rápidos</h5>
            <ul>
              <li>
                <Link href="/catalogo">Catálogo de Libros</Link>
              </li>
              <li>
                <Link href="/sobre-nosotros">Sobre nosotros</Link>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h5>Horario</h5>
            <p>Lunes a viernes: 7:00 a.m. - 10:00 p.m.</p>
            <p>Sábado: 8:00 a.m. - 11:00 p.m.</p>
            <p className="footer-column__highlight">24/7 para miembros</p>
          </div>

          <div className="footer-column">
            <h5>Contacto</h5>
            <p>Book District, BD 12345</p>
            <p>(555) 123-4567</p>
            <p>hello@librerianexus.com</p>
          </div>
        </div>
      </footer>

      <section className="copyright">
        <div className="container">
          <p>© 2025 Librería Nexus. Todos los derechos reservados.</p>
        </div>
      </section>
    </>
  );
}