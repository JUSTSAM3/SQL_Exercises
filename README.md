# SQL, PL/SQL & MongoDB Exercises — Bases de Datos 2

Repositorio técnico de ejercicios y talleres desarrollados en la asignatura **Bases de Datos 2** (Ingeniería de Sistemas — Universidad El Bosque) por **Samuel Andrés Mesa Comas**.


---

## Estructura del repositorio

```text
SQL_Exercises/
├── README.md
├── 01-sql-avanzado/
│   ├── 01_ranking_y_porcentajes.sql
│   ├── 02_series_tiempo_promedio_movil.sql
│   ├── 03_correlacionada_vs_analitica.sql
│   ├── 04_jerarquias_cte_recursiva.sql
│   ├── 05_merge_cierre_mensual.sql
│   ├── 06_pivot_listagg_clientes_fuga.sql
│   └── 07_reto_concurrencia_y_optimizacion.sql
├── 02-plsql/
│   ├── 01_procedimientos.sql
│   ├── 02_funciones.sql
│   ├── 03_cursores.sql
│   ├── 04_excepciones.sql
│   ├── 05_triggers.sql
│   └── 06_caso_integrador.sql
├── 03-mongodb/
│   ├── README.md
│   ├── 01_mql_aggregations_mflix.js
│   ├── 02_modelado_domicilios.js
│   └── 03_modelado_red_social.js
└── talleres-completos/
    ├── EVIDENCIAS_TALLER- Felipe Lozada- SamuelMesa.sql
    └── TALLER_PLSQL_GRUPO_2.sql
```

---

## 1. SQL Avanzado (Oracle) — [`01-sql-avanzado/`](./01-sql-avanzado)

| Archivo | Tema principal | Conceptos clave |
| :--- | :--- | :--- |
| [`01_ranking_y_porcentajes.sql`](./01-sql-avanzado/01_ranking_y_porcentajes.sql) | Ranking dentro de grupos | `ROW_NUMBER`, `DENSE_RANK`, `RATIO_TO_REPORT` sobre total de familia antes de filtrar Top 3 |
| [`02_series_tiempo_promedio_movil.sql`](./01-sql-avanzado/02_series_tiempo_promedio_movil.sql) | Series de tiempo | Acumulado anual, `LAG`, variación porcentual y promedio móvil de 3 meses (`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`) |
| [`03_correlacionada_vs_analitica.sql`](./01-sql-avanzado/03_correlacionada_vs_analitica.sql) | Comparación de planes | Subconsulta correlacionada vs. `ROW_NUMBER() OVER` con `DBMS_XPLAN.DISPLAY` |
| [`04_jerarquias_cte_recursiva.sql`](./01-sql-avanzado/04_jerarquias_cte_recursiva.sql) | Consultas jerárquicas | CTE recursiva (`WITH ... UNION ALL`) vs. `CONNECT BY` y agregación por línea de negocio |
| [`05_merge_cierre_mensual.sql`](./01-sql-avanzado/05_merge_cierre_mensual.sql) | Cierre mensual | `MERGE INTO` con cláusula `WHERE` condicional y detección de cuentas excluidas |
| [`06_pivot_listagg_clientes_fuga.sql`](./01-sql-avanzado/06_pivot_listagg_clientes_fuga.sql) | Reportes analíticos | `PIVOT`, `LISTAGG(DISTINCT ...)`, `FETCH FIRST ... WITH TIES` y clientes inactivos (>120 días) |
| [`07_reto_concurrencia_y_optimizacion.sql`](./01-sql-avanzado/07_reto_concurrencia_y_optimizacion.sql) | Reto Banco Andino | Atomicidad transaccional con `SELECT ... FOR UPDATE`, `CHECK` y consulta *sargable* con índice compuesto |

---

## 2. PL/SQL (Oracle) — [`02-plsql/`](./02-plsql)

| Archivo | Módulo | Objetos implementados |
| :--- | :--- | :--- |
| [`01_procedimientos.sql`](./02-plsql/01_procedimientos.sql) | Procedimientos almacenados | `SP_REGISTRAR_PRODUCTO`, `SP_AJUSTAR_STOCK` (`FOR UPDATE`), `SP_CREAR_PEDIDO` |
| [`02_funciones.sql`](./02-plsql/02_funciones.sql) | Funciones | `FN_STOCK_DISPONIBLE`, `FN_CUPO_DISPONIBLE`, `FN_CALCULAR_DESCUENTO` y uso desde `SELECT` |
| [`03_cursores.sql`](./02-plsql/03_cursores.sql) | Cursores y carga masiva | Cursores explícitos, parametrizados, `FOR UPDATE / WHERE CURRENT OF`, `SYS_REFCURSOR`, `BULK COLLECT / FORALL` |
| [`04_excepciones.sql`](./02-plsql/04_excepciones.sql) | Manejo de excepciones | `NO_DATA_FOUND`, `TOO_MANY_ROWS`, `RAISE_APPLICATION_ERROR`, `PRAGMA EXCEPTION_INIT`, `PRAGMA AUTONOMOUS_TRANSACTION` (`SP_REGISTRAR_ERROR`) |
| [`05_triggers.sql`](./02-plsql/05_triggers.sql) | Disparadores (Triggers) | `BEFORE INSERT`, `AFTER UPDATE WHEN`, prevención de tabla mutante con `COMPOUND TRIGGER`, `INSTEAD OF` sobre vistas |
| [`06_caso_integrador.sql`](./02-plsql/06_caso_integrador.sql) | Caso integrador | Paquete `PKG_VENTAS.SP_FACTURAR_PEDIDO` con `SAVEPOINT`, bloqueo ordenado y composición de funciones/triggers |

---

## 3. MongoDB (MQL y Modelado NoSQL) — [`03-mongodb/`](./03-mongodb)

| Archivo | Tema | Conceptos clave |
| :--- | :--- | :--- |
| [`01_mql_aggregations_mflix.js`](./03-mongodb/01_mql_aggregations_mflix.js) | MQL y Agregaciones | `find`, `$unwind`, `$group`, `$lookup`, `$switch`, `$out`, índice compuesto y `explain("executionStats")` |
| [`02_modelado_domicilios.js`](./03-mongodb/02_modelado_domicilios.js) | Modelado Caso 1 | Patrones *Subset*, *Computed*, *Attribute*, *Extended Reference* e índice `2dsphere` |
| [`03_modelado_red_social.js`](./03-mongodb/03_modelado_red_social.js) | Modelado Caso 3 | *Outlier Pattern*, *Subset Pattern*, documentos polimórficos e índices ESR |

Más detalles de ejecución en [`03-mongodb/README.md`](./03-mongodb/README.md).

---

## Notas de ejecución

- **Oracle SQL / PL/SQL:** ejecutar primero el esquema base correspondiente en **Oracle SQL Developer** (o SQL*Plus) y habilitar `SET SERVEROUTPUT ON SIZE UNLIMITED` antes de correr los bloques de prueba.
- **MongoDB:** ejecutar en `mongosh` (para `01_mql_aggregations_mflix.js` se requiere la base de datos de muestra `sample_mflix`).
