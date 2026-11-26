# Taller de MongoDB — MQL, Aggregation Pipelines y Modelado NoSQL

Ejercicios de **Bases de Datos 2** (Universidad El Bosque) enfocados en consultas con MongoDB Query Language (MQL), pipelines de agregación, análisis de planes de ejecución con `explain("executionStats")` y patrones de modelado documental.

## Archivos incluidos

| Archivo | Tema | Detalle |
| :--- | :--- | :--- |
| [`01_mql_aggregations_mflix.js`](./01_mql_aggregations_mflix.js) | MQL, Agregaciones e Índices | Consultas sobre `sample_mflix` (`movies` y `comments`): filtros con `$all`/`$size`/`$regex`, pipelines con `$unwind`, `$group`, `$lookup` optimizado, `$switch` + `$out`, actualizaciones masivas e índice compuesto con `explain("executionStats")`. |
| [`02_modelado_domicilios.js`](./02_modelado_domicilios.js) | Modelado Documental (Caso 1) | Modelo de plataforma de domicilios aplicando **Subset**, **Computed**, **Attribute** y **Extended Reference Pattern**, más índice geoespacial `2dsphere`. |
| [`03_modelado_red_social.js`](./03_modelado_red_social.js) | Modelado Documental (Caso 3) | Modelo de red social aplicando **Outlier Pattern** (`followers_overflow`), **Subset Pattern**, documentos polimórficos e índices compuestos orientados por la regla **ESR** *(nota: los ObjectId de ejemplo fueron normalizados a hexadecimal válido de 24 caracteres)*. |

## Patrones y notas técnicas

- **Regla ESR (Equality, Sort, Range):** al diseñar índices compuestos para consultas con filtro de igualdad, ordenamiento y rango (como el historial de pedidos o el *feed* de publicaciones), el orden de las claves determina si MongoDB evita ordenamientos en memoria (`SORT` stage).
- **Optimización de `$lookup`:** en el punto B.9 de `01_mql_aggregations_mflix.js`, primero se agrupa, ordena y limita (`$limit: 10`) sobre `comments` antes de ejecutar el `$lookup` contra `movies`, reduciendo los cruces a solo 10 documentos.

## Cómo ejecutar en `mongosh`

1. Para `01_mql_aggregations_mflix.js`, carga el dataset de ejemplo `sample_mflix` en MongoDB Atlas o local:
   ```bash
   mongosh "mongodb://localhost:27017/sample_mflix" 01_mql_aggregations_mflix.js
   ```
2. Los archivos `02_modelado_domicilios.js` y `03_modelado_red_social.js` contienen documentos de ejemplo (formato EJSON) junto con las sentencias `createIndex` y `find` para probar en una base de datos de práctica.
