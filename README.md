# Tienda de Ropa 2.2 · Gestión de sucursales

**Next.js · React · SQL Server · MongoDB**

Una cadena de tiendas necesita compartir el catálogo y las promociones entre sucursales, pero cada sede tiene sus propias existencias. Este proyecto organiza el trabajo de Central y las sedes en una aplicación web con vistas para dueño, administrador de sede, vendedor y cliente.

> **[Abrir el proyecto completo](Tienda%20de%20Ropa/)**
>
> La rama `main` reúne el código, los scripts y la documentación en la carpeta `Tienda de Ropa`.

[Aplicación web](Tienda%20de%20Ropa/shared-component-system) · [SQL Server](Tienda%20de%20Ropa/SQL) · [MongoDB](Tienda%20de%20Ropa/MongoDB) · [Documentación](Tienda%20de%20Ropa/Documentacion)

## Una misma prenda en dos sedes

Imaginá que Central habilita una promoción para una chaqueta. Una sucursal tiene tres unidades y otra tiene ocho. Las dos necesitan recibir las condiciones de la campaña y seguir mostrando su propia disponibilidad.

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

Para trabajar con el código de la entrega, cloná la rama `main`.

```bash
git clone --branch main https://github.com/AHS-Hernandez/Tienda-Ropa-2.2.git
cd "Tienda-Ropa-2.2/Tienda de Ropa/shared-component-system"
pnpm install
```

El [manifiesto de la aplicación](Tienda%20de%20Ropa/shared-component-system/package.json) declara Next.js 16.2.6 y React 19. Usá una versión compatible de Node.js y pnpm.

1. Prepará las bases de prueba según la [implementación de SQL Server](Tienda%20de%20Ropa/Documentacion/02-implementacion-sql.md) y la [guía de MongoDB](Tienda%20de%20Ropa/MongoDB/README.md).
2. Copiá [`.env.example`](Tienda%20de%20Ropa/shared-component-system/.env.example) como `.env.local` en la carpeta de la aplicación. Completá las conexiones para tu entorno y mantené las credenciales fuera de Git.
3. Ejecutá `pnpm dev` y abrí la dirección local que indique la terminal. Para comprobar el flujo entre dos sedes también se necesitan las conexiones entre los servidores.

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
