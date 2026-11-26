-- =====================================================================
-- ARCHIVO DE RESPUESTAS (PARTE 3 Y 4)
-- INTEGRANTES:
-- Samuel Andres Mesa Comaz
-- Juan Felipe Lozada Jara
-- =====================================================================

-- PARTE 4 - 04_RETO

-- ---------------------------------------------------------------------
-- EL TICKET
--
--   De:    Gerencia de Operaciones, Banco Andino
--   Para:  Equipo de Base de Datos
--   Asunto: CRÍTICO — descuadres en transferencias
--
--   "Desde el puente festivo tenemos tres problemas:
--
--    1. La cuenta de compensación no cuadra. Hay días en que el total
--       debitado no coincide con el total acreditado, por montos
--       pequeños pero constantes. Contraloría ya abrió un caso.
--
--    2. Aparecieron transferencias donde al cliente le descontaron la
--       plata y nunca le llegó al destinatario. Otras al revés: llegó
--       al destino sin haber salido del origen. Nadie sabe cuántas son.
--
--    3. El tablero de la Vicepresidencia se demora casi un minuto en
--       abrir, y lo consultan cada media hora.
--
--    Adjunto la secuencia de sentencias que ejecuta el core cada vez
--    que se aplica una transferencia, y la consulta del tablero.
--    Necesitamos un diagnóstico y la corrección."
-- ---------------------------------------------------------------------


-- #####################################################################
-- PIEZA 1 — Lo que ejecuta el core al aplicar una transferencia
--
-- Caso real: la transferencia 950001, de la cuenta 1001 a la 1002,
-- por 300.000 pesos.
--
-- Ejecútelo tal como está y observe qué hace. NO lo corrija todavía.
-- #####################################################################

-- Deje las cuentas en un valor conocido antes de probar
UPDATE cuenta SET saldo = 1000000, version = 0 WHERE id_cuenta IN (1001, 1002);
UPDATE transferencia SET estado = 'REGISTRADA' WHERE id_transferencia = 950001;
COMMIT;

SELECT id_cuenta, saldo FROM cuenta WHERE id_cuenta IN (1001,1002) ORDER BY id_cuenta;


--- inicio de lo que ejecuta el core -----------------------------------

-- 1. Débito del origen: la aplicación lee el saldo...
SELECT saldo FROM cuenta WHERE id_cuenta = 1001;
--> ...guarda ese número, le resta 300.000, y escribe el resultado:
-- Leo el número 1000000 y le resto 200000, escribiendo 800000
UPDATE cuenta SET saldo = 800000 WHERE id_cuenta = 1001;
COMMIT;

-- 2. Crédito del destino: lo mismo al otro lado
SELECT saldo FROM cuenta WHERE id_cuenta = 1002;
--> ...le suma 300.000 y escribe:
UPDATE cuenta SET saldo = 1300000 WHERE id_cuenta = 1002;
COMMIT;

-- 3. Los dos movimientos contables
INSERT INTO movimiento (id_movimiento, id_cuenta, id_transferencia, fecha_mov, tipo, valor)
VALUES (9500001, 1001, 950001, SYSDATE, 'DEBITO', 300000);
COMMIT;

INSERT INTO movimiento (id_movimiento, id_cuenta, id_transferencia, fecha_mov, tipo, valor)
VALUES (9500002, 1002, 950001, SYSDATE, 'CREDITO', 300000);
COMMIT;

-- 4. Y al final marca la transferencia
UPDATE transferencia SET estado = 'APLICADA' WHERE id_transferencia = 950001;
COMMIT;

--- fin de lo que ejecuta el core --------------------------------------

SELECT id_cuenta, saldo FROM cuenta WHERE id_cuenta IN (1001,1002) ORDER BY id_cuenta;
SELECT id_transferencia, estado FROM transferencia WHERE id_transferencia = 950001;


-- #####################################################################
-- PIEZA 2 — La consulta del tablero de la Vicepresidencia
-- #####################################################################

EXPLAIN PLAN FOR
SELECT s.ciudad,
       COUNT(DISTINCT t.id_transferencia)  AS operaciones,
       ROUND(SUM(t.valor))                 AS valor_total,
       ROUND(AVG(t.valor))                 AS ticket
  FROM transferencia t
  JOIN cuenta        c ON c.id_cuenta   = t.cuenta_origen
  JOIN sucursal      s ON s.id_sucursal = c.id_sucursal
 WHERE TO_CHAR(t.fecha_transf, 'YYYY-MM') = '2026-03'
   AND t.estado = 'APLICADA'
 GROUP BY s.ciudad
 ORDER BY valor_total DESC;

SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY(format => 'BASIC +COST +ROWS'));

-- #####################################################################
-- LO QUE HAY QUE ENTREGAR
-- #####################################################################
--
-- A. DIAGNÓSTICO: ARCHIVO .PDF (RESPUESTAS Y EVIDENCIAS DE REPRODUCCIÓN DE ERRORES)

-- B. CORRECCIÓN  
SELECT id_cuenta, saldo
  FROM cuenta
 WHERE id_cuenta IN (1001, 1002)
 ORDER BY id_cuenta
   FOR UPDATE;

UPDATE cuenta
   SET saldo = saldo - 300000
 WHERE id_cuenta = 1001;
-- Acá debe mencionar "1 fila afectadas.". Si no aparece ("0 filas afectadas"), es donde se tiene que evaluar que está pasando.
-- Nota no se es necesario verificar el saldo antes de hacer la actualización
-- porque en el setup se usa CHECK ck_cta_saldo (saldo >= 0) que ya existe en la tabla.
UPDATE cuenta
   SET saldo = saldo + 300000
 WHERE id_cuenta = 1002;
--> Igual que el punto anterior.

INSERT INTO movimiento (id_movimiento, id_cuenta, id_transferencia, fecha_mov, tipo, valor)
VALUES (9500001, 1001, 950001, SYSDATE, 'DEBITO', 300000);

INSERT INTO movimiento (id_movimiento, id_cuenta, id_transferencia, fecha_mov, tipo, valor)
VALUES (9500002, 1002, 950001, SYSDATE, 'CREDITO', 300000);

UPDATE transferencia
   SET estado = 'APLICADA'
 WHERE id_transferencia = 950001
   AND estado = 'REGISTRADA';
-- De igual forma, revisar las filas actualizadas. Además, acá también es un punto de control, puesto que indica
-- Si existe algún error o algo así.
-- Hacer solo un COMMIT (o si algo de los pasos anteriores despertó dudas, ROLLBACK)
COMMIT;

-- C. OPTIMIZACIÓN DE LA CONSULTA: EVIDENCIAS Y EXPLICACIÓN EN EL ARCHIVO .PDF
CREATE INDEX idx_transf_tablero_comp ON transferencia (fecha_transf, estado, cuenta_origen, valor);
EXEC DBMS_STATS.GATHER_TABLE_STATS(USER, 'TRANSFERENCIA', cascade => TRUE);

EXPLAIN PLAN FOR
SELECT s.ciudad,
       COUNT(DISTINCT t.id_transferencia)  AS operaciones,
       ROUND(SUM(t.valor))                 AS valor_total,
       ROUND(AVG(t.valor))                 AS ticket
  FROM transferencia t
  JOIN cuenta        c ON c.id_cuenta   = t.cuenta_origen
  JOIN sucursal      s ON s.id_sucursal = c.id_sucursal
 WHERE t.fecha_transf >= DATE '2026-03-01'
   AND t.fecha_transf <  DATE '2026-04-01'
   AND t.estado = 'APLICADA'
 GROUP BY s.ciudad
 ORDER BY valor_total DESC;

SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY(format => 'BASIC +COST +ROWS'));

-- D. UNA RECOMENDACIÓN: ARCHIVO .PDF
