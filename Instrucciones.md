Instrucciones para abrir el proyecto Nexus en otro computador

Te comparto la carpeta completa del proyecto. Puedes guardarla en cualquier ubicación de tu computador, por ejemplo:

C:\Proyectos\biblioteca-nexus-next

o:

D:\Universidad\biblioteca-nexus-next

Luego abre esa carpeta en Visual Studio Code.

La raíz correcta del proyecto es donde están estos archivos:

package.json
docker-compose.yml
.env.local
src
db
public

1. Instalar dependencias

Desde la terminal ubicada en esa carpeta, ejecutar:

npm install 2. Levantar Docker

Debe tener Docker Desktop abierto y funcionando.

Luego ejecutar:

docker compose up -d

Eso levantará:

nexus_postgres
nexus_pgadmin 3. Crear tablas y datos

Como la base de datos en Docker se crea nueva en su equipo, debe ejecutar:

docker exec -i nexus_postgres psql -U nexus_user -d nexus_db < db/01_schema.sql

Después:

docker exec -i nexus_postgres psql -U nexus_user -d nexus_db < db/02_seed.sql 4. Ejecutar la app
npm run dev

Abrir:

http://localhost:3000 5. Datos de conexión

La aplicación usa:

DATABASE_URL=postgresql://nexus_user:nexus_password@localhost:5432/nexus_db
APP_URL=http://localhost:3000

Si le compartes la carpeta completa con .env.local, no tiene que crearlo. Solo debe verificar que exista.

6. pgAdmin

Abrir:

http://localhost:5050

Credenciales:

Email: admin@nexus.com
Password: admin123

Para registrar el servidor:

Name: Nexus PostgreSQL
Host: postgres
Port: 5432
Database: nexus_db
Username: nexus_user
Password: nexus_password
Importante

No necesita cambiar la ruta del proyecto en ningún archivo. Puede guardar la carpeta donde quiera, siempre que ejecute los comandos desde la raíz del proyecto.

Solo debe tener cuidado con esto:

No cambiar nombres de contenedores.
No cambiar credenciales.
No borrar la carpeta db.
No borrar docker-compose.yml.
No borrar .env.local.

Si en su equipo ya tiene algo usando el puerto 5432 o 5050, ahí sí podría fallar Docker. En ese caso habría que cambiar los puertos en docker-compose.yml.
