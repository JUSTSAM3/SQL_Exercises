-- =====================================================================
-- ARCHIVO DE RESPUESTAS (PARTE 3 Y 4)
-- INTEGRANTES:
-- Samuel Andres Mesa Comaz
-- Juan Felipe Lozada Jara
-- =====================================================================

-- #####################################################################
-- EJERCICIO 3.6 — PIVOT y LISTAGG
-- #####################################################################

-- MODELO (resuelto) — valor transferido por canal y trimestre, en columnas
SELECT *
  FROM (SELECT canal,
               'T' || TO_CHAR(fecha_transf,'Q') AS trimestre,
               valor
          FROM transferencia
         WHERE fecha_transf >= DATE '2026-01-01'
           AND fecha_transf <  DATE '2027-01-01'
           AND estado = 'APLICADA')
 PIVOT (ROUND(SUM(valor)) FOR trimestre IN ('T1' AS t1, 'T2' AS t2,
                                            'T3' AS t3, 'T4' AS t4))
 ORDER BY canal;
 
--  La sentencia anterior no ejecutaba, por lo cual se implementó la siguiente:
SELECT canal,
       ROUND(t1) AS t1,
       ROUND(t2) AS t2,
       ROUND(t3) AS t3,
       ROUND(t4) AS t4
  FROM (SELECT canal,
               'T' || TO_CHAR(fecha_transf, 'Q') AS trimestre,
               valor
          FROM transferencia
         WHERE fecha_transf >= DATE '2026-01-01'
           AND fecha_transf <  DATE '2027-01-01'
           AND estado = 'APLICADA')
 PIVOT (SUM(valor) FOR trimestre IN ('T1' AS t1,
                                     'T2' AS t2,
                                     'T3' AS t3,
                                     'T4' AS t4))
 ORDER BY canal;

-- MODELO (resuelto) — los 10 clientes con más saldo y qué productos tienen
SELECT cl.id_cliente, cl.nombre, cl.segmento,
       ROUND(SUM(c.saldo)) AS saldo_total,
       COUNT(*)            AS cuentas,
       LISTAGG(DISTINCT p.nombre, ', ')
         WITHIN GROUP (ORDER BY p.nombre) AS productos
  FROM cliente cl
  JOIN cuenta  c ON c.id_cliente  = cl.id_cliente
  JOIN catalogo_producto p ON p.id_producto = c.id_producto
 WHERE c.estado = 'ACTIVA'
 GROUP BY cl.id_cliente, cl.nombre, cl.segmento
 ORDER BY saldo_total DESC
 FETCH FIRST 10 ROWS WITH TIES;

--  ESCRIBA 3.5 — Un informe de "clientes en fuga": clientes
--  PREFERENCIAL cuya última transferencia tiene más de 120 días,
--  mostrando cuántos días llevan inactivos, su saldo total y cuántos
--  productos tienen contratados.

WITH ultima_transf AS (
  SELECT cu.id_cliente, MAX(t.fecha_transf) AS ultima_fecha
    FROM cuenta cu
    JOIN transferencia t ON t.cuenta_origen = cu.id_cuenta
   WHERE t.estado = 'APLICADA'
   GROUP BY cu.id_cliente
)
SELECT cl.id_cliente,
       cl.nombre,
       ut.ultima_fecha,
       TRUNC(SYSDATE - ut.ultima_fecha)     AS dias_inactivo,
       ROUND(SUM(cu.saldo))                 AS saldo_total,
       COUNT(DISTINCT cu.id_producto)       AS productos_contratados
  FROM cliente cl
  JOIN cuenta  cu ON cu.id_cliente = cl.id_cliente
  LEFT JOIN ultima_transf ut ON ut.id_cliente = cl.id_cliente
 WHERE cl.segmento = 'PREFERENCIAL'
   AND cu.estado = 'ACTIVA'
   AND (ut.ultima_fecha IS NULL OR ut.ultima_fecha < SYSDATE - 120)
 GROUP BY cl.id_cliente, cl.nombre, ut.ultima_fecha
 ORDER BY dias_inactivo DESC NULLS FIRST;
