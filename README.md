En el presente se podrá indagar más acerca de nuestro proyecto. ContrataPlus recae como un aplicativo de contratación para encontrar empleo y adjuntar documentos laborales, por lo que nos dedicaremos a la gestión y recepción de los mismos dentro de la plataforma. 






En el presente instructivo vamos a ver qué aspectos se deben cumplir para poder instalar y ejecutar nuestro proyecto ContrataPlus correctamente.

Paso 1: Requisitos Previos
Hay que asegurarse de tener las siguientes dependencias instaladas:
•	Node.js (v16 o superior) - Descargar aquí: https://nodejs.org/en
•	Docker Desktop (requerido para Supabase local) - Descargar aquí: https://www.docker.com/products/docker-desktop/
Para configurar el mismo véase: https://docs.docker.com/desktop 




Paso 2: Obtener el Código del Proyecto
Para poder descargar el proyecto en sí emplearemos la metodología de archivos directos, por lo que se deberá contar con el descargable .Rar listo para ser ejecutado. Véase dicho archivo aquí: 
https://drive.google.com/drive/folders/1z3WV0T5Mf-Qmdsmtsdf6HXTZJudVMBah




Paso 3: Instalar Dependencias del Frontend
Para éste paso se opta principalmente por emplear el gestor "npm":
npm install

Sin embargo, el proceso puede ser ejecutado empleando Bun, pero no hay un paso a paso específico para dicho gestor:
bun install




Paso 4: Instalación de Supabase CLI
Para poder correr todo el apartado del BackEnd de nuestro proyecto emplearemos Supabase. El proceso para su instalación respectivamente se plantea a continuación, empleando el gestor propio de Node "npx" junto con "npm".

Verificamos que Supabase esté disponible:
npx supabase --help

Instalamos directamente Supabase empleando npm:
npm install supabase --save-dev

Verificamos que la instalación haya finalizado correctamente:
npm supabase –version

Si sale alguna actualización para Supabase, también podremos instalarla con la siguiente línea:
npm update supabase --save-dev

véase: https://supabase.com/docs/guides/local-development/overview 
https://supabase.com/docs 





Paso 5: Inicializar Supabase en tu Proyecto
Habiendo terminado la instalación respectivamente, lo siguiente es inicializar Supabase. Debemos asegurarnos de que Docker Desktop funcione correctamente
npx supabase init

Esto creará una carpeta supabase/ si no existe aún en nuestro proyecto Raíz. .
Además debemos tener en cuenta que para inicializar correctamente Supabase deberemos emplear el gestor de extensiones Node “npx”
Véase: https://supabase.com/docs/guides/local-development/cli/getting-started 




Paso 6: Inicializar Supabase:
Habiendo terminado la instalación vamos a iniciar Supabase:
npx supabase start

Tomará algo de tiempo la primera vez (Supabase descargará imágenes en Docker. Gracias a los comandos dejados anteriormente podremos hacer que Docker descargue lo necesario, incluyendo CLI, en imágenes posteriormente ejecutables e interpretables).

si todo sale según lo planeado, deberíamos poder ver algo así:
"Started supabase local development setup.

         API URL: http://127.0.0.1:54321
     GraphQL URL: http://127.0.0.1:54321/graphql/v1
  S3 Storage URL: http://127.0.0.1:54321/storage/v1/s3
         MCP URL: http://127.0.0.1:54321/mcp
    Database URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
      Studio URL: http://127.0.0.1:54323
     Mailpit URL: http://127.0.0.1:54324
 Publishable key: sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
      Secret key: sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz
   S3 Access Key: 625729a08b95bf1b7ff351a663f3a23c
   S3 Secret Key: 850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907
       S3 Region: local"




Paso 7: Migración de las bases de datos:
Habiendo verificado que todo haya quedado correctamente, y teniendo a la mano la Publishable Key del anterior input, procederemos a migrar las bases de datos del proyecto a Supabase. Tengamos en cuenta que las bases de datos ya existen en "supabase/migrations/":
npx supabase db reset

Esto creará todas las tablas a emplear para nuestro proyecto, además de los Buckets donde los documentos se almacenarán y las políticas de cada tabla. 



Paso 8: Configuración de las variables del Entorno:
Las bases de datos ya quedaron migradas a Supabase para su posterior manejo. Lo siguiente es configurar nuestro entorno para que 
las variables locales que conectan Supabase con nuestro proyecto se relacionen bien. Para esto vamos a crear un archivo ".env" en nuestro proyecto:
type nul > .env


En éste archivo vamos a añadir la siguiente información:
VITE_SUPABASE_PROJECT_ID="local"
VITE_SUPABASE_PUBLISHABLE_KEY=”[llave publicable]”
VITE_SUPABASE_URL=http://localhost:54321

Para obtener las claves exactas podemos usar:
supabase status




Paso 9: Iniciación del Frontend:
Teniendo nuestro entorno configurado, lo siguiente es ejecutarlo para verificar que funcione correctamente:
npm run dev

o si se emplea Bun:
bun run dev

Listo! El proyecto funcionará correctamente, solo será cuestión de crear usuarios de prueba con sus respectivos permisos en la tabla "user_roles".



Paso 10: visualización del Dashboard:
Teniendo el proyecto corriendo, debemos poder gestionar la información entrante. Para esto podemos usar el gestor de Supabase CLI Dashboard, al cuál podemos acceder empleando la siguiente dirección URL:
http://localhost:54323

Además, para simular correos electrónicos entrantes, vamos a emplear la dirección a continuación:
http://localhost:54324



Paso 11 (Adicional): Flujo de trabajo diario.
Para simplificar los pasos anteriores, al haber aplicado todo correctamente el proyecto quedó perfectamente funcional, por lo que ahora deberemos seguir el siguiente paso a paso cada vez que se quiera iniciar correctamente el sistema:

# 1. Iniciar Supabase (cada vez que enciendas tu PC)
npx supabase start

# 2. Iniciar frontend
npm run dev

# 3. Desarrollar tu aplicación

# 4. Al terminar, detener servicios (opcional)
supabase stop






COMANDOS ÚTILES PARA SUPABASE:
# Ver estado de servicios
supabase status

# Detener servicios
supabase stop

# Reiniciar y resetear base de datos
supabase db reset

# Ver logs en tiempo real
supabase logs

# Crear una nueva migración
supabase migration new nombre_migracion

# Ejecutar query SQL
supabase db execute -f archivo.sql


De la misma forma, para gestionar nuestro Dashboard de Supabase podemos emplear la siguiente URL:
http://localhost:54323/project/default


05/12/2025 (Incidente luego de la presentación fallida):
Cabe destacar que a partir de la última actualización de Supabase, un container opcional "vector" no se ejecuta correctamente, por lo que durante todo el flujo de carga de nuestro programa, éste container (más específicamente "supabase_vector_ContrataPlus_V1") no carga y al momento de finalizar con "supabase stop" el mismo se queda sin realizar ninguna acción, ocasionando un error de carga de recursos y orden de los containers. Sin cerrar dicho contenedor, no seremos capaces de volver a iniciarlizar nuestro proyecto después empleando "supabase start" por lo que nuestra única opción hasta la fecha es acceder a Docker Desktop y eliminar manualmente éste container, para que nuestro proyecto pueda tanto iniciarse como detenerse correctamente, sin volve a afectar el flujo de funcionamiento de nuestro proyecto. Para futuras referencias, se debe encontrar la raíz de éste comportamiento y corregirlo para o hacer que el container "vector" cargue y se cierre correctamente, o evitar que el mismo se genere en primera instancia para que no afecte al resto de contenedores. Al ser un contenedor opcional, su eliminación permanente no significará que el desempeño de Supabase se vea afectado, ya que no se cuenta con cargas Vectoriales de parte de Docker. 
Dicho ésto, por el momento nuestra única solución es eliminar manualmente dicho contenedor hasta que se llegue a una compilación y depuración del fallo respectivamente. 
