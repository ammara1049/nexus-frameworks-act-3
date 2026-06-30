import Image from 'next/image';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="about-page">
      <section className="container about-hero">
        <div className="about-hero__content">
          <span className="about-hero__eyebrow">Nuestra esencia</span>
          <h1>Una librería creada para quienes disfrutan perderse entre historias</h1>
          <p>
            Librería Nexus es un espacio pensado para acercar la lectura a más personas
            mediante una experiencia visual agradable, intuitiva y adaptable a distintos dispositivos.
          </p>

          <div className="about-hero__actions">
            <Link href="/catalogo" className="btn">
              Explorar catálogo
            </Link>
            <Link href="/" className="btn__secondary about-btn-secondary">
              Volver al inicio
            </Link>
          </div>
        </div>

        <div className="about-hero__image">
          <Image
            src="/img/book-4.jpg"
            alt="Libro destacado de Librería Nexus"
            width={320}
            height={460}
            style={{ width: '100%', height: 'auto' }}
          />
        </div>
      </section>

      <section className="container about-story">
        <div className="about-story__grid">
          <article className="about-card">
            <h2>Nuestra historia</h2>
            <p>
              Nexus nace como una propuesta de librería digital con una estructura clara,
              un catálogo atractivo y un diseño orientado a mejorar la experiencia del usuario.
            </p>
            <p>
              El objetivo es que cada visitante pueda descubrir libros, consultar su información
              y realizar procesos de compra o reserva de forma sencilla.
            </p>
          </article>

          <article className="about-card about-card--soft">
            <h2>Nuestro propósito</h2>
            <p>
              Buscamos ofrecer una plataforma cómoda para explorar lecturas recomendadas,
              clásicos de la literatura y novedades editoriales, manteniendo una estética
              limpia y moderna.
            </p>
            <div className="about-pill-group">
              <span className="about-pill">Lectura</span>
              <span className="about-pill">Diseño intuitivo</span>
              <span className="about-pill">Experiencia responsive</span>
            </div>
          </article>
        </div>
      </section>

      <section className="container about-values">
        <div className="catalog__title">
          <div className="title__titles">
            <h2>Lo que representa Nexus</h2>
          </div>
        </div>

        <div className="about-values__grid">
          <article className="about-value-card">
            <h3>Pasión por la lectura</h3>
            <p>Seleccionamos historias que inspiran, acompañan y despiertan curiosidad.</p>
          </article>

          <article className="about-value-card">
            <h3>Organización clara</h3>
            <p>La estructura del sitio permite consultar el catálogo y cada ficha con facilidad.</p>
          </article>

          <article className="about-value-card">
            <h3>Diseño adaptable</h3>
            <p>La experiencia responde bien en escritorio, tabletas y móviles.</p>
          </article>
        </div>
      </section>

      <section className="container about-testimonials">
        <div className="catalog__title">
          <div className="title__titles">
            <h2>Comentarios de nuestra comunidad</h2>
          </div>
        </div>

        <div className="about-testimonials__grid">
          <article className="about-testimonial">
            <p>
              “La navegación resulta muy clara y el catálogo se entiende muy bien desde el primer vistazo.”
            </p>
            <span>— Lectora frecuente</span>
          </article>

          <article className="about-testimonial">
            <p>
              “Me gustó la presentación de los libros y la forma en que se adapta a pantallas pequeñas.”
            </p>
            <span>— Miembro del club de lectura</span>
          </article>

          <article className="about-testimonial">
            <p>
              “La interfaz transmite una identidad visual coherente con una librería moderna.”
            </p>
            <span>— Usuario Nexus</span>
          </article>
        </div>
      </section>
    </main>
  );
}