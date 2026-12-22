<p align="center">
  <img src="assets/ucb.webp" width="92" alt="Escudo de la Universidad Católica Boliviana San Pablo">
</p>

<p align="center">
  <strong>Universidad Católica Boliviana “San Pablo”</strong><br>
  Sede Santa Cruz · Ingeniería de Software
</p>

<h1 align="center">Tienda de Ropa 2.2 · Gestión de sucursales</h1>

<p align="center">
  <strong>Bases de Datos II · Examen final · Primer semestre de 2026</strong><br>
  <strong>Docente</strong> · Ing. Carmen Rosa Marin Salazar<br>
  Adriana Hernández Severich · Karen Liz Landivar Zambrana
</p>

---

**Next.js · React · SQL Server · MongoDB**

Una cadena de tiendas necesita compartir el catálogo y las promociones entre sucursales, pero cada sede tiene sus propias existencias. Este proyecto organiza el trabajo de Central y las sedes en una aplicación web con vistas para dueño, administrador de sede, vendedor y cliente.

> **[Abrir el proyecto completo](Tienda%20de%20Ropa/)**
>
> La rama `main` reúne el código, los scripts y la documentación en la carpeta `Tienda de Ropa`.

[Aplicación web](Tienda%20de%20Ropa/shared-component-system) · [SQL Server](Tienda%20de%20Ropa/SQL) · [MongoDB](Tienda%20de%20Ropa/MongoDB) · [Documentación](Tienda%20de%20Ropa/Documentacion)

## Usuarios y alcance

| Perfil | Responsabilidad en el sistema |
| --- | --- |
| Dueño | Consultar la red de tiendas y revisar la bitácora global. |
| Administrador de sede | Supervisar la operación y las existencias de su sucursal. |
| Vendedor | Preparar ventas y consultar los productos disponibles. |
| Cliente | Consultar el catálogo, valorar productos y recibir recomendaciones. |

La entrega estudia la coordinación entre Central y una sede. La publicación de campañas se procesa mediante una cola, por lo que una actualización puede tardar en aparecer en la sucursal. Las reseñas y la actividad de navegación se gestionan por separado de las ventas.

## Arquitectura distribuida

```mermaid
flowchart TB
    UI["Interfaz web · React"] --> API["Rutas de Next.js"]
    API --> S["Sesión y autorización por rol"]
    S --> C[("SQL Server · Central")]
    S --> L[("SQL Server · Sede")]
    S --> M[("MongoDB · Reseñas y eventos")]
    C -->|Catálogo y campañas| Q["Cola de replicación"]
    Q --> L
    C -. Consulta por servidor vinculado .-> L
```

La cola distribuye cambios hacia la sede. El servidor vinculado permite a Central consultar datos remotos. Son mecanismos distintos y conviene comprobarlos por separado durante la instalación.

## Seguridad y control de acceso

La consulta de la bitácora global muestra cómo se combinan los controles de la aplicación y la base de datos.

| Capa | Control implementado | Evidencia |
| --- | --- | --- |
| Autenticación | El inicio de sesión responde con HTTP 401 si falla la autenticación. | [Ruta de inicio de sesión](Tienda%20de%20Ropa/shared-component-system/app/api/auth/login/route.ts) |
| Navegación | El middleware comprueba la sesión y el rol requerido por la ruta. | [Middleware](Tienda%20de%20Ropa/shared-component-system/middleware.ts) |
| API | La consulta de bitácora requiere el rol `admin-global`. La API comprueba el permiso antes de consultar los datos. | [Bitácora](Tienda%20de%20Ropa/shared-component-system/app/api/owner/bitacora/route.ts) · [Validación de sesión](Tienda%20de%20Ropa/shared-component-system/lib/auth/api.ts) |
| SQL Server | El nivel cliente tiene acceso a la vista de catálogo. El script deniega la lectura directa de la tabla de productos y de la vista de bitácora, además de los ajustes de inventario. | [Permisos por nivel](Tienda%20de%20Ropa/SQL/Seguridad/Seguridad.sql) |
| Auditoría | Un disparador registra cambios sobre datos de personas. | [Trigger de bitácora](Tienda%20de%20Ropa/SQL/Triggers/trg_Bitacora_Persona.sql) |

**Límite de la auditoría.** Si falta un usuario de sesión válido, el disparador de personas busca primero una cuenta activa de nivel 4 y luego otra cuenta activa. En ese caso la bitácora puede atribuir el cambio a una persona distinta de quien lo realizó. Para comprobar la autoría, verifique que la aplicación establezca el identificador de sesión antes de modificar datos.

### Prueba de acceso esperada

En un entorno de prueba, consulte `GET /api/owner/bitacora` con tres sesiones distintas. La respuesta esperada según el código es **401** sin sesión, **403** con un perfil de cliente y **200** con el administrador global si la consulta se completa. Esta comparación permite comprobar la autorización en la API incluso al acceder directamente a la ruta.

Antes de desplegar el proyecto, revise los permisos de los servidores vinculados y reemplace los valores de ejemplo con la configuración de cada entorno. El perfil de mayor nivel recibe permisos amplios de control sobre varios esquemas. Resérvelo para las operaciones administrativas.

## Una misma prenda en dos sedes

Suponga que Central habilita una promoción para una chaqueta. Una sucursal tiene tres unidades y otra tiene ocho. Las dos necesitan recibir las condiciones de la campaña y seguir mostrando su propia disponibilidad.

| Momento | Qué hace el sistema | Qué se espera comprobar |
| --- | --- | --- |
| Central publica la promoción | Una cola distribuye los cambios de catálogo y campañas. | Al procesarse la cola, las sedes reciben la promoción. |
| Una sede vende una unidad | La operación se registra en el inventario local. | Si vende la primera sede, quedan dos unidades allí y ocho en la otra. |
| Central consulta la red | Los servidores vinculados permiten consultar información de las sedes. | El administrador puede distinguir el stock de cada sucursal. |
| El cliente deja una reseña | MongoDB almacena la valoración asociada al producto. | Se conserva la referencia al catálogo que administra SQL Server. |

Las cantidades ilustran el recorrido y sirven como ejemplo de prueba.

## Cómo se reparten los datos

- **SQL Server** mantiene el catálogo, las operaciones de venta y los movimientos de inventario. La [guía de transacciones](Tienda%20de%20Ropa/Documentacion/04-transacciones-concurrencia.md) explica cómo se coordinan las operaciones simultáneas.
- **MongoDB** guarda reseñas en `resenas` y eventos de navegación en `eventos`. La colección `feed_cliente` reúne recomendaciones personalizadas. El [módulo NoSQL](Tienda%20de%20Ropa/MongoDB/README.md) detalla el orden de preparación de las colecciones.

## Cómo abrir la aplicación

Para trabajar con el código de la entrega, clone la rama `main`.

```bash
git clone --branch main https://github.com/AHS-Hernandez/Tienda-Ropa-2.2.git
cd "Tienda-Ropa-2.2/Tienda de Ropa/shared-component-system"
pnpm install
```

El [manifiesto de la aplicación](Tienda%20de%20Ropa/shared-component-system/package.json) declara Next.js 16.2.6 y React 19. Utilice una versión compatible de Node.js y pnpm.

1. Prepare las bases de prueba según la [implementación de SQL Server](Tienda%20de%20Ropa/Documentacion/02-implementacion-sql.md) y la [guía de MongoDB](Tienda%20de%20Ropa/MongoDB/README.md).
2. Copie [`.env.example`](Tienda%20de%20Ropa/shared-component-system/.env.example) como `.env.local` en la carpeta de la aplicación. Complete las conexiones para su entorno y mantenga las credenciales fuera de Git.
3. Ejecute `pnpm dev` y abra la dirección local que indique la terminal. Para comprobar el flujo entre dos sedes también se necesitan las conexiones entre los servidores.

## Guía de lectura

| Para entender… | Documentación |
| --- | --- |
| Las entidades y sus relaciones | [01 · Modelado](Tienda%20de%20Ropa/Documentacion/01-modelado.md) |
| La estructura de la base relacional | [02 · Implementación SQL](Tienda%20de%20Ropa/Documentacion/02-implementacion-sql.md) |
| El rendimiento de las consultas | [03 · Optimización](Tienda%20de%20Ropa/Documentacion/03-optimizacion-rendimiento.md) |
| Las operaciones simultáneas | [04 · Transacciones y concurrencia](Tienda%20de%20Ropa/Documentacion/04-transacciones-concurrencia.md) |
| Las reseñas y recomendaciones | [05 · Módulo NoSQL](Tienda%20de%20Ropa/Documentacion/05-modulo-nosql.md) |
| Las condiciones que debe cumplir cada operación | [06 · Reglas de negocio](Tienda%20de%20Ropa/Documentacion/06-reglas-negocio.md) |

[Informe de MongoDB](Tienda%20de%20Ropa/Documentacion/Documentacion_NoSQL_MongoDB_.docx) · [Presentación del módulo](Tienda%20de%20Ropa/Documentacion/Presentacion_NoSQL_MongoDB.pptx)

<details>
<summary>Apuntes de Bases de Datos II</summary>

| Integrante | Enlace |
| --- | --- |
| Karen Landivar | <https://app.notion.com/p/Bases-de-Datos-II-d4da7085fbaf8205a52701b8abe7a2a4?source=copy_link> |
| Adriana Hernández | <https://app.notion.com/p/Base-de-Datos-II-307e524ad19d81c9a9acf6f1c29e0bf3?source=copy_link> |

</details>
