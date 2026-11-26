// ============================================================================
// CASO 1 — MODELADO DOCUMENTAL: PLATAFORMA DE DOMICILIOS (MongoDB)
// Asignatura: Bases de Datos 2 — Universidad El Bosque
// Patrones aplicados:
//   - Subset Pattern (ultimas_resenas embebidas + coleccion resenas)
//   - Computed Pattern (calificacion: suma, total, promedio)
//   - Attribute Pattern (atributos: [{ k, v }] en productos)
//   - Extended Reference Pattern (resumen de cliente/restaurante en pedidos)
// Indices: compuestos, unicos, por atributos y geoespacial (2dsphere)
// ============================================================================
// ============================================================================
// RESTAURANTES
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000001" },
  "nombre": "La Hamburguesería 85",
  "ciudad": "Bogotá",
  "direccion": "Cra 15 #85-20",
  "ubicacion": { "type": "Point", "coordinates": [-74.0485, 4.6697] },
  "cocina": ["hamburguesas", "americana"],
  "activo": true,
  "calificacion": { "suma": 236500, "total": 52000, "promedio": 4.55 },
  "ultimas_resenas": [
    {
      "resena_id": { "$oid": "665f00000000000000000091" },
      "cliente": { "_id": { "$oid": "665f00000000000000000010" }, "nombre": "Laura Gómez" },
      "puntaje": 5,
      "comentario": "Llegó caliente y rápido",
      "fecha": { "$date": "2026-11-02T20:15:00Z" }
    }
  ]
}
// ============================================================================
// PRODUCTOS
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000101" },
  "restaurante_id": { "$oid": "665f00000000000000000001" },
  "nombre": "Hamburguesa BBQ",
  "categoria": "Hamburguesas",
  "precio_base": 28000,
  "disponible": true,
  "atributos": [
    { "k": "tamano", "v": "mediano" },
    { "k": "nivel_picante", "v": 2 },
    { "k": "apto_vegano", "v": false },
    { "k": "adiciones", "v": ["queso extra", "tocineta"] }
  ]
}
// ============================================================================
// CLIENTES
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000010" },
  "nombre": "Laura Gómez",
  "email": "laura@correo.com",
  "telefono": "+57 300 123 4567",
  "direcciones": [
    { "alias": "Casa", "ciudad": "Bogotá", "direccion": "Calle 100 #15-30" }
  ]
}
// ============================================================================
// REPARTIDORES
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000020" },
  "nombre": "Carlos Ruiz",
  "vehiculo": { "tipo": "moto", "placa": "ABC12D" },
  "ciudad": "Bogotá",
  "disponible": true
}
// ============================================================================
// PEDIDOS
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000201" },
  "numero": "PED-000123",
  "fecha": { "$date": "2026-10-20T00:30:00Z" },
  "estado": "entregado",
  "cliente": { "_id": { "$oid": "665f00000000000000000010" }, "nombre": "Laura Gómez" },
  "restaurante": {
    "_id": { "$oid": "665f00000000000000000001" },
    "nombre": "La Hamburguesería 85",
    "ciudad": "Bogotá"
  },
  "repartidor": { "_id": { "$oid": "665f00000000000000000020" }, "nombre": "Carlos Ruiz" },
  "items": [
    {
      "producto_id": { "$oid": "665f00000000000000000101" },
      "nombre": "Hamburguesa BBQ",
      "precio_unitario": 28000,
      "cantidad": 2,
      "opciones": [
        { "k": "adiciones", "v": "tocineta", "precio_extra": 3000 }
      ],
      "subtotal": 62000
    }
  ],
  "subtotal": 62000,
  "costo_envio": 5000,
  "propina": 3000,
  "total": 70000
}
// ============================================================================
// RESENAS
// ============================================================================
{
  "_id": { "$oid": "665f00000000000000000091" },
  "restaurante_id": { "$oid": "665f00000000000000000001" },
  "cliente": { "_id": { "$oid": "665f00000000000000000010" }, "nombre": "Laura Gómez" },
  "pedido_id": { "$oid": "665f00000000000000000201" },
  "puntaje": 5,
  "comentario": "Llegó caliente y rápido",
  "fecha": { "$date": "2026-11-02T20:15:00Z" }
}
// ============================================================================
// INDICES PROPUESTOS
// ============================================================================
// pedidos
db.pedidos.createIndex({ "cliente._id": 1, fecha: -1 })        // consulta (a)
db.pedidos.createIndex({ "restaurante._id": 1, fecha: -1 })    // panel del restaurante
db.pedidos.createIndex({ "repartidor._id": 1, estado: 1 })     // pedidos activos del repartidor

// restaurantes
db.restaurantes.createIndex({ ciudad: 1, "calificacion.promedio": -1 })  // consulta (b)
db.restaurantes.createIndex({ ubicacion: "2dsphere" })                   // búsqueda por cercanía

// resenas
db.resenas.createIndex({ restaurante_id: 1, fecha: -1 })       // paginar el historial completo
db.resenas.createIndex({ pedido_id: 1 }, { unique: true })     // una reseña por pedido

// productos
db.productos.createIndex({ restaurante_id: 1, disponible: 1 }) // menú del restaurante
db.productos.createIndex({ "atributos.k": 1, "atributos.v": 1 }) // filtros por atributo (Attribute)

// clientes / repartidores
db.clientes.createIndex({ email: 1 }, { unique: true })
db.repartidores.createIndex({ ciudad: 1, disponible: 1 })
// ============================================================================
// CONSULTAS
// ============================================================================
//Pedidos de un cliente en el último mes con el total pagado
db.pedidos.find(
  {
    "cliente._id": ObjectId("665f00000000000000000010"),
    fecha: { $gte: ISODate("2026-10-03T00:00:00Z") }
  },
  { numero: 1, fecha: 1, "restaurante.nombre": 1, estado: 1, total: 1 }
).sort({ fecha: -1 })
//Top 5 restaurantes mejor calificados de una ciudad
db.restaurantes.find(
  { ciudad: "Bogotá", activo: true, "calificacion.total": { $gte: 20 } },
  { nombre: 1, "calificacion.promedio": 1, "calificacion.total": 1 }
).sort({ "calificacion.promedio": -1 }).limit(5)
