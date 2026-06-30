-- ============================================================
-- NEXUS - ACTIVIDAD 2
-- Datos de prueba para PostgreSQL
-- ============================================================

TRUNCATE TABLE
    coworking_reservations,
    coworking_space_translations,
    coworking_spaces,
    purchase_items,
    purchases,
    publication_categories,
    publication_translations,
    publications,
    category_translations,
    categories,
    users
RESTART IDENTITY CASCADE;

-- ============================================================
-- USUARIOS
-- Simulan usuarios autenticados mediante Auth0 / Google
-- ============================================================

INSERT INTO users (id, auth0_sub, email, full_name, picture_url, role) VALUES
(1, 'google-oauth2|1000000001', 'ana.gomez@nexus.edu', 'Ana Gómez', 'https://example.com/ana.png', 'USER'),
(2, 'google-oauth2|1000000002', 'luis.perez@nexus.edu', 'Luis Pérez', 'https://example.com/luis.png', 'USER'),
(3, 'google-oauth2|1000000003', 'admin@nexus.edu', 'Administrador Nexus', 'https://example.com/admin.png', 'ADMIN');

-- ============================================================
-- CATEGORÍAS
-- ============================================================

INSERT INTO categories (id, parent_id, slug, is_active) VALUES
(1, NULL, 'ficcion-romantica', TRUE),
(2, NULL, 'realismo-magico', TRUE),
(3, NULL, 'misterio', TRUE),
(4, NULL, 'narrativa-latinoamericana', TRUE),
(5, NULL, 'thriller', TRUE),
(6, NULL, 'ciencia-ficcion-distopica', TRUE),
(7, NULL, 'terror-gotico', TRUE),
(8, NULL, 'suspenso', TRUE),
(9, NULL, 'revistas-academicas', TRUE),
(10, NULL, 'tecnologia-educativa', TRUE);

-- Traducciones de categorías

INSERT INTO category_translations (category_id, locale, name, description) VALUES
(1, 'es', 'Ficción romántica', 'Obras centradas en relaciones, emociones y vínculos afectivos.'),
(1, 'en', 'Romantic fiction', 'Works focused on relationships, emotions and affective bonds.'),
(1, 'fr', 'Fiction romantique', 'Œuvres centrées sur les relations et les émotions.'),
(1, 'it', 'Narrativa romantica', 'Opere incentrate su relazioni ed emozioni.'),
(1, 'de', 'Romantische Fiktion', 'Werke über Beziehungen und Emotionen.'),

(2, 'es', 'Realismo mágico', 'Narrativas donde lo cotidiano convive con elementos extraordinarios.'),
(2, 'en', 'Magical realism', 'Narratives where everyday life coexists with extraordinary elements.'),
(2, 'fr', 'Réalisme magique', 'Récits où le quotidien coexiste avec des éléments extraordinaires.'),
(2, 'it', 'Realismo magico', 'Narrazioni in cui il quotidiano convive con elementi straordinari.'),
(2, 'de', 'Magischer Realismus', 'Erzählungen, in denen Alltag und Wunderbares zusammenkommen.'),

(3, 'es', 'Misterio', 'Historias centradas en enigmas, secretos e investigación.'),
(3, 'en', 'Mystery', 'Stories focused on enigmas, secrets and investigation.'),
(3, 'fr', 'Mystère', 'Histoires centrées sur les énigmes et les secrets.'),
(3, 'it', 'Mistero', 'Storie incentrate su enigmi e segreti.'),
(3, 'de', 'Mysterium', 'Geschichten über Rätsel und Geheimnisse.'),

(4, 'es', 'Narrativa latinoamericana', 'Obras representativas de autores y contextos latinoamericanos.'),
(4, 'en', 'Latin American narrative', 'Representative works from Latin American authors and contexts.'),
(4, 'fr', 'Narration latino-américaine', 'Œuvres représentatives des auteurs latino-américains.'),
(4, 'it', 'Narrativa latinoamericana', 'Opere rappresentative di autori latinoamericani.'),
(4, 'de', 'Lateinamerikanische Literatur', 'Werke lateinamerikanischer Autorinnen und Autoren.'),

(5, 'es', 'Thriller', 'Obras de tensión, ritmo ágil y conflictos de alto impacto.'),
(5, 'en', 'Thriller', 'Fast-paced works with tension and high-impact conflicts.'),
(5, 'fr', 'Thriller', 'Œuvres rythmées avec tension et conflits intenses.'),
(5, 'it', 'Thriller', 'Opere ricche di tensione e ritmo rapido.'),
(5, 'de', 'Thriller', 'Spannende Werke mit hohem Tempo.'),

(6, 'es', 'Ciencia ficción distópica', 'Obras sobre sociedades futuras, control social y mundos alternativos.'),
(6, 'en', 'Dystopian science fiction', 'Works about future societies, control and alternative worlds.'),
(6, 'fr', 'Science-fiction dystopique', 'Œuvres sur les sociétés futures et le contrôle social.'),
(6, 'it', 'Fantascienza distopica', 'Opere su società future e mondi alternativi.'),
(6, 'de', 'Dystopische Science-Fiction', 'Werke über zukünftige Gesellschaften und Kontrolle.'),

(7, 'es', 'Terror gótico', 'Obras con atmósferas oscuras, misterio y elementos sobrenaturales.'),
(7, 'en', 'Gothic horror', 'Works with dark atmospheres, mystery and supernatural elements.'),
(7, 'fr', 'Horreur gothique', 'Œuvres avec atmosphères sombres et surnaturelles.'),
(7, 'it', 'Horror gotico', 'Opere con atmosfere oscure e soprannaturali.'),
(7, 'de', 'Gothischer Horror', 'Werke mit dunkler Atmosphäre und übernatürlichen Elementen.'),

(8, 'es', 'Suspenso', 'Historias con tensión psicológica, secretos y giros narrativos.'),
(8, 'en', 'Suspense', 'Stories with psychological tension, secrets and narrative twists.'),
(8, 'fr', 'Suspense', 'Histoires avec tension psychologique et secrets.'),
(8, 'it', 'Suspense', 'Storie con tensione psicologica e segreti.'),
(8, 'de', 'Spannung', 'Geschichten mit psychologischer Spannung und Geheimnissen.'),

(9, 'es', 'Revistas académicas', 'Publicaciones periódicas de carácter universitario o científico.'),
(9, 'en', 'Academic journals', 'Periodic university or scientific publications.'),
(9, 'fr', 'Revues académiques', 'Publications universitaires ou scientifiques périodiques.'),
(9, 'it', 'Riviste accademiche', 'Pubblicazioni universitarie o scientifiche periodiche.'),
(9, 'de', 'Akademische Zeitschriften', 'Universitäre oder wissenschaftliche Periodika.'),

(10, 'es', 'Tecnología educativa', 'Publicaciones sobre innovación, aprendizaje y herramientas digitales.'),
(10, 'en', 'Educational technology', 'Publications about innovation, learning and digital tools.'),
(10, 'fr', 'Technologie éducative', 'Publications sur innovation, apprentissage et outils numériques.'),
(10, 'it', 'Tecnologia educativa', 'Pubblicazioni su innovazione, apprendimento e strumenti digitali.'),
(10, 'de', 'Bildungstechnologie', 'Veröffentlichungen über Innovation, Lernen und digitale Werkzeuge.');

-- ============================================================
-- PUBLICACIONES: LIBROS Y REVISTAS
-- ============================================================

INSERT INTO publications (
    id, publication_type, slug, isbn, issn, author, publisher,
    publication_year, pages, language, cover_image_url, price, stock, rating,
    is_featured, is_active
) VALUES
(1, 'BOOK', 'orgullo-y-prejuicio', '978-0141439518', NULL, 'Jane Austen', 'Penguin Classics', 1813, 354, 'Español', '/img/book-1.jpg', 20.85, 15, 5.0, TRUE, TRUE),
(2, 'BOOK', 'cien-anos-de-soledad', '978-0307474728', NULL, 'Gabriel García Márquez', 'Editorial Sudamericana', 1967, 400, 'Español', '/img/book-2.jpg', 24.99, 20, 5.0, TRUE, TRUE),
(3, 'BOOK', 'la-sombra-del-viento', '978-8408172177', NULL, 'Carlos Ruiz Zafón', 'Planeta', 2001, 576, 'Español', '/img/book-3.jpg', 24.99, 18, 5.0, TRUE, TRUE),
(4, 'BOOK', 'la-casa-de-los-espiritus', '978-0553383805', NULL, 'Isabel Allende', 'Plaza & Janés', 1982, 450, 'Español', '/img/book-4.jpg', 24.99, 14, 5.0, TRUE, TRUE),
(5, 'BOOK', 'el-ultimo-secreto', '978-8408290000', NULL, 'Dan Brown', 'Planeta', 2025, 510, 'Español', '/img/book-5.jpg', 30.99, 12, 5.0, TRUE, TRUE),
(6, 'BOOK', '1984', '978-0451524935', NULL, 'George Orwell', 'Secker & Warburg', 1949, 328, 'Español', '/img/book-6.jpg', 16.50, 25, 5.0, TRUE, TRUE),
(7, 'BOOK', 'dracula', '978-0486411095', NULL, 'Bram Stoker', 'Archibald Constable and Company', 1897, 418, 'Español', '/img/book-7.jpg', 21.75, 10, 5.0, TRUE, TRUE),
(8, 'BOOK', 'la-mujer-de-arriba', '978-0000000008', NULL, 'Freida McFadden', 'Bookouture', 2023, 290, 'Español', '/img/book-8.jpg', 8.95, 30, 5.0, TRUE, TRUE),
(9, 'BOOK', 'el-nombre-de-la-rosa', '978-0156001311', NULL, 'Umberto Eco', 'Bompiani', 1980, 512, 'Español', '/img/book-9.jpg', 22.40, 16, 4.8, TRUE, TRUE),
(10, 'BOOK', 'fahrenheit-451', '978-1451673319', NULL, 'Ray Bradbury', 'Ballantine Books', 1953, 256, 'Español', '/img/book-10.jpg', 18.90, 22, 4.7, TRUE, TRUE),
(11, 'MAGAZINE', 'revista-innovacion-universitaria', NULL, 'ISSN-1000-0001', 'Equipo editorial Nexus', 'Nexus Press', 2025, 80, 'Español', '/img/magazine-1.jpg', 7.50, 40, 4.5, FALSE, TRUE),
(12, 'MAGAZINE', 'revista-tecnologia-educativa', NULL, 'ISSN-1000-0002', 'Equipo editorial Nexus', 'Nexus Press', 2025, 95, 'Español', '/img/magazine-2.jpg', 8.25, 35, 4.6, FALSE, TRUE);

-- Traducciones de publicaciones
-- Para simplificar, se cargan traducciones breves en los cinco idiomas.

INSERT INTO publication_translations (publication_id, locale, title, summary, description) VALUES
(1, 'es', 'Orgullo y prejuicio', 'Clásico de la ficción romántica.', 'Orgullo y prejuicio narra la historia de Elizabeth Bennet y su relación con el señor Darcy.'),
(1, 'en', 'Pride and Prejudice', 'A classic of romantic fiction.', 'A story about Elizabeth Bennet, Mr. Darcy, pride, character and appearances.'),
(1, 'fr', 'Orgueil et Préjugés', 'Un classique de la fiction romantique.', 'Une histoire sur Elizabeth Bennet, Darcy, l’orgueil et les apparences.'),
(1, 'it', 'Orgoglio e pregiudizio', 'Un classico della narrativa romantica.', 'Una storia su Elizabeth Bennet, Darcy, orgoglio e apparenze.'),
(1, 'de', 'Stolz und Vorurteil', 'Ein Klassiker der romantischen Literatur.', 'Eine Geschichte über Elizabeth Bennet, Darcy, Stolz und Vorurteile.'),

(2, 'es', 'Cien años de soledad', 'Obra central del realismo mágico.', 'La historia de la familia Buendía en Macondo, marcada por generaciones de amor, memoria y acontecimientos extraordinarios.'),
(2, 'en', 'One Hundred Years of Solitude', 'A major work of magical realism.', 'The story of the Buendía family in Macondo across generations.'),
(2, 'fr', 'Cent ans de solitude', 'Œuvre majeure du réalisme magique.', 'L’histoire de la famille Buendía à Macondo.'),
(2, 'it', 'Cent’anni di solitudine', 'Opera fondamentale del realismo magico.', 'La storia della famiglia Buendía a Macondo.'),
(2, 'de', 'Hundert Jahre Einsamkeit', 'Ein Hauptwerk des magischen Realismus.', 'Die Geschichte der Familie Buendía in Macondo.'),

(3, 'es', 'La sombra del viento', 'Novela de misterio literario.', 'Una novela ambientada en la Barcelona de posguerra, donde un libro olvidado conduce a un misterio fascinante.'),
(3, 'en', 'The Shadow of the Wind', 'A literary mystery novel.', 'A forgotten book leads to a fascinating mystery in post-war Barcelona.'),
(3, 'fr', 'L’Ombre du vent', 'Un roman de mystère littéraire.', 'Un livre oublié mène à un mystère fascinant à Barcelone.'),
(3, 'it', 'L’ombra del vento', 'Un romanzo di mistero letterario.', 'Un libro dimenticato conduce a un mistero affascinante a Barcellona.'),
(3, 'de', 'Der Schatten des Windes', 'Ein literarischer Mystery-Roman.', 'Ein vergessenes Buch führt zu einem faszinierenden Geheimnis.'),

(4, 'es', 'La casa de los espíritus', 'Saga familiar latinoamericana.', 'Saga familiar que mezcla amor, política, memoria y elementos mágicos.'),
(4, 'en', 'The House of the Spirits', 'A Latin American family saga.', 'A family saga combining love, politics, memory and magical elements.'),
(4, 'fr', 'La Maison aux esprits', 'Une saga familiale latino-américaine.', 'Une saga mêlant amour, politique, mémoire et magie.'),
(4, 'it', 'La casa degli spiriti', 'Una saga familiare latinoamericana.', 'Una saga con amore, politica, memoria e magia.'),
(4, 'de', 'Das Geisterhaus', 'Eine lateinamerikanische Familiensaga.', 'Eine Saga über Liebe, Politik, Erinnerung und Magie.'),

(5, 'es', 'El último secreto', 'Thriller de ritmo ágil.', 'Un thriller en el que símbolos, secretos y conspiraciones se cruzan en una investigación intensa.'),
(5, 'en', 'The Last Secret', 'A fast-paced thriller.', 'Symbols, secrets and conspiracies converge in an intense investigation.'),
(5, 'fr', 'Le dernier secret', 'Un thriller rythmé.', 'Symboles, secrets et conspirations dans une enquête intense.'),
(5, 'it', 'L’ultimo segreto', 'Un thriller dal ritmo serrato.', 'Simboli, segreti e cospirazioni in un’indagine intensa.'),
(5, 'de', 'Das letzte Geheimnis', 'Ein rasanter Thriller.', 'Symbole, Geheimnisse und Verschwörungen in einer intensiven Ermittlung.'),

(6, 'es', '1984', 'Clásico de la literatura distópica.', 'Una sociedad vigilada y controlada por un poder absoluto.'),
(6, 'en', '1984', 'A classic dystopian novel.', 'A society under constant surveillance and control.'),
(6, 'fr', '1984', 'Un classique dystopique.', 'Une société surveillée et contrôlée par un pouvoir absolu.'),
(6, 'it', '1984', 'Un classico distopico.', 'Una società sorvegliata e controllata da un potere assoluto.'),
(6, 'de', '1984', 'Ein dystopischer Klassiker.', 'Eine überwachte Gesellschaft unter absoluter Kontrolle.'),

(7, 'es', 'Drácula', 'Clásico del terror gótico.', 'La historia del conde Drácula, una de las obras más emblemáticas del terror clásico.'),
(7, 'en', 'Dracula', 'A classic of gothic horror.', 'The story of Count Dracula, one of the most iconic works of classic horror.'),
(7, 'fr', 'Dracula', 'Un classique de l’horreur gothique.', 'L’histoire du comte Dracula.'),
(7, 'it', 'Dracula', 'Un classico dell’horror gotico.', 'La storia del conte Dracula.'),
(7, 'de', 'Dracula', 'Ein Klassiker des gotischen Horrors.', 'Die Geschichte des Grafen Dracula.'),

(8, 'es', 'La mujer de arriba', 'Historia de tensión psicológica.', 'Una historia de tensión psicológica y secretos ocultos.'),
(8, 'en', 'The Woman Upstairs', 'A psychological suspense story.', 'A story of psychological tension and hidden secrets.'),
(8, 'fr', 'La femme à l’étage', 'Une histoire de suspense psychologique.', 'Une histoire de tension psychologique et de secrets cachés.'),
(8, 'it', 'La donna al piano di sopra', 'Una storia di suspense psicologica.', 'Una storia di tensione psicologica e segreti nascosti.'),
(8, 'de', 'Die Frau im Obergeschoss', 'Eine psychologische Spannungsgeschichte.', 'Eine Geschichte voller psychologischer Spannung und Geheimnisse.'),

(9, 'es', 'El nombre de la rosa', 'Misterio histórico y literario.', 'Una investigación en una abadía medieval llena de secretos.'),
(9, 'en', 'The Name of the Rose', 'A historical and literary mystery.', 'An investigation in a medieval abbey full of secrets.'),
(9, 'fr', 'Le Nom de la rose', 'Un mystère historique et littéraire.', 'Une enquête dans une abbaye médiévale.'),
(9, 'it', 'Il nome della rosa', 'Un mistero storico e letterario.', 'Un’indagine in un’abbazia medievale.'),
(9, 'de', 'Der Name der Rose', 'Ein historisches und literarisches Geheimnis.', 'Eine Ermittlung in einer mittelalterlichen Abtei.'),

(10, 'es', 'Fahrenheit 451', 'Ciencia ficción distópica.', 'Una sociedad donde los libros están prohibidos y son quemados.'),
(10, 'en', 'Fahrenheit 451', 'A dystopian science fiction novel.', 'A society where books are banned and burned.'),
(10, 'fr', 'Fahrenheit 451', 'Un roman dystopique.', 'Une société où les livres sont interdits et brûlés.'),
(10, 'it', 'Fahrenheit 451', 'Un romanzo distopico.', 'Una società in cui i libri sono proibiti e bruciati.'),
(10, 'de', 'Fahrenheit 451', 'Ein dystopischer Science-Fiction-Roman.', 'Eine Gesellschaft, in der Bücher verboten und verbrannt werden.'),

(11, 'es', 'Revista Innovación Universitaria', 'Revista académica sobre vida universitaria.', 'Publicación periódica sobre innovación, educación y cultura universitaria.'),
(11, 'en', 'University Innovation Journal', 'Academic journal on university life.', 'A periodic publication about innovation, education and university culture.'),
(11, 'fr', 'Revue Innovation Universitaire', 'Revue académique sur la vie universitaire.', 'Publication sur innovation, éducation et culture universitaire.'),
(11, 'it', 'Rivista Innovazione Universitaria', 'Rivista accademica sulla vita universitaria.', 'Pubblicazione su innovazione, educazione e cultura universitaria.'),
(11, 'de', 'Zeitschrift Universitäre Innovation', 'Akademische Zeitschrift zum Universitätsleben.', 'Periodische Veröffentlichung über Innovation und Bildung.'),

(12, 'es', 'Revista Tecnología Educativa', 'Revista sobre aprendizaje digital.', 'Publicación sobre tecnología, aprendizaje, innovación docente y recursos digitales.'),
(12, 'en', 'Educational Technology Journal', 'Journal on digital learning.', 'Publication about technology, learning, teaching innovation and digital resources.'),
(12, 'fr', 'Revue Technologie Éducative', 'Revue sur l’apprentissage numérique.', 'Publication sur technologie, apprentissage et innovation pédagogique.'),
(12, 'it', 'Rivista Tecnologia Educativa', 'Rivista sull’apprendimento digitale.', 'Pubblicazione su tecnologia, apprendimento e innovazione didattica.'),
(12, 'de', 'Zeitschrift Bildungstechnologie', 'Zeitschrift über digitales Lernen.', 'Veröffentlichung über Technologie, Lernen und digitale Ressourcen.');

-- Relación publicaciones-categorías

INSERT INTO publication_categories (publication_id, category_id) VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 4),
(5, 5),
(6, 6),
(7, 7),
(8, 8),
(9, 3),
(10, 6),
(11, 9),
(12, 10);

-- ============================================================
-- COMPRAS
-- ============================================================

INSERT INTO purchases (id, user_id, purchase_date, status, total_amount) VALUES
(1, 1, CURRENT_TIMESTAMP - INTERVAL '14 days', 'COMPLETED', 70.83),
(2, 1, CURRENT_TIMESTAMP - INTERVAL '10 days', 'COMPLETED', 46.74),
(3, 2, CURRENT_TIMESTAMP - INTERVAL '7 days', 'COMPLETED', 63.49),
(4, 2, CURRENT_TIMESTAMP - INTERVAL '3 days', 'COMPLETED', 54.39),
(5, 1, CURRENT_TIMESTAMP - INTERVAL '1 days', 'COMPLETED', 91.24);

INSERT INTO purchase_items (purchase_id, publication_id, quantity, unit_price) VALUES
(1, 1, 1, 20.85),
(1, 2, 2, 24.99),
(2, 6, 1, 16.50),
(2, 5, 1, 30.24),
(3, 3, 1, 24.99),
(3, 7, 1, 21.75),
(3, 10, 1, 16.75),
(4, 8, 2, 8.95),
(4, 9, 1, 22.40),
(4, 11, 1, 7.50),
(4, 12, 1, 6.59),
(5, 2, 1, 24.99),
(5, 3, 1, 24.99),
(5, 4, 1, 24.99),
(5, 10, 1, 16.27);

-- ============================================================
-- ESPACIOS DE CO-WORKING
-- ============================================================

INSERT INTO coworking_spaces (
    id, code, floor, capacity, location_detail,
    has_projector, has_whiteboard, has_power_outlets, is_active
) VALUES
(1, 'CW-01', 1, 4, 'Zona norte de la librería', FALSE, TRUE, TRUE, TRUE),
(2, 'CW-02', 1, 6, 'Zona central junto al ventanal', TRUE, TRUE, TRUE, TRUE),
(3, 'CW-03', 1, 2, 'Área silenciosa', FALSE, TRUE, TRUE, TRUE),
(4, 'CW-04', 1, 8, 'Sala colaborativa principal', TRUE, TRUE, TRUE, TRUE),
(5, 'CW-05', 1, 1, 'Puesto individual de concentración', FALSE, FALSE, TRUE, TRUE);

INSERT INTO coworking_space_translations (space_id, locale, name, description) VALUES
(1, 'es', 'Mesa colaborativa norte', 'Espacio para grupos pequeños con tablero y conexión eléctrica.'),
(1, 'en', 'North collaborative table', 'Space for small groups with whiteboard and power outlets.'),
(1, 'fr', 'Table collaborative nord', 'Espace pour petits groupes avec tableau et prises électriques.'),
(1, 'it', 'Tavolo collaborativo nord', 'Spazio per piccoli gruppi con lavagna e prese elettriche.'),
(1, 'de', 'Kollaborationstisch Nord', 'Platz für kleine Gruppen mit Whiteboard und Steckdosen.'),

(2, 'es', 'Sala ventanal', 'Espacio amplio con proyector para reuniones académicas.'),
(2, 'en', 'Window room', 'Large space with projector for academic meetings.'),
(2, 'fr', 'Salle vitrée', 'Grand espace avec projecteur pour réunions académiques.'),
(2, 'it', 'Sala vetrata', 'Ampio spazio con proiettore per riunioni accademiche.'),
(2, 'de', 'Fensterraum', 'Großer Raum mit Projektor für akademische Treffen.'),

(3, 'es', 'Área silenciosa', 'Espacio reducido para trabajo individual o en pareja.'),
(3, 'en', 'Quiet area', 'Small space for individual or pair work.'),
(3, 'fr', 'Zone silencieuse', 'Petit espace pour travail individuel ou en binôme.'),
(3, 'it', 'Area silenziosa', 'Piccolo spazio per lavoro individuale o in coppia.'),
(3, 'de', 'Ruhebereich', 'Kleiner Bereich für Einzel- oder Partnerarbeit.'),

(4, 'es', 'Sala colaborativa principal', 'Sala de mayor capacidad para equipos grandes.'),
(4, 'en', 'Main collaborative room', 'Larger room for big teams.'),
(4, 'fr', 'Salle collaborative principale', 'Salle plus grande pour équipes nombreuses.'),
(4, 'it', 'Sala collaborativa principale', 'Sala ampia per gruppi numerosi.'),
(4, 'de', 'Haupt-Kollaborationsraum', 'Größerer Raum für große Teams.'),

(5, 'es', 'Puesto individual', 'Puesto de concentración para una persona.'),
(5, 'en', 'Individual workstation', 'Focused workstation for one person.'),
(5, 'fr', 'Poste individuel', 'Poste de concentration pour une personne.'),
(5, 'it', 'Postazione individuale', 'Postazione di concentrazione per una persona.'),
(5, 'de', 'Einzelarbeitsplatz', 'Fokussierter Arbeitsplatz für eine Person.');

-- Reservas: activas, finalizadas y canceladas

INSERT INTO coworking_reservations (space_id, user_id, start_time, end_time, status) VALUES
(1, 1, CURRENT_TIMESTAMP - INTERVAL '30 minutes', CURRENT_TIMESTAMP + INTERVAL '90 minutes', 'ACTIVE'),
(2, 2, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '2 hours', 'ACTIVE'),
(3, 1, CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '2 days' + INTERVAL '2 hours', 'FINISHED'),
(4, 2, CURRENT_TIMESTAMP + INTERVAL '1 day', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '3 hours', 'ACTIVE'),
(5, 1, CURRENT_TIMESTAMP - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '1 day' + INTERVAL '1 hour', 'CANCELLED');