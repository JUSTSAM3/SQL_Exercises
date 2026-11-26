// ============================================================================
// CASO 3 — MODELADO DOCUMENTAL: RED SOCIAL UNIVERSITARIA (MongoDB)
// Asignatura: Bases de Datos 2 — Universidad El Bosque
// Patrones aplicados:
//   - Outlier Pattern (seguidores embebidos + tiene_seguidores_extra + followers_overflow)
//   - Subset Pattern (comentarios_recientes en posts + coleccion comments)
//   - Documentos polimorficos (contenido segun tipo de publicacion)
// Indices propuestos segun regla ESR (Equality, Sort, Range)
// ============================================================================
// ============================================================================
// USERS
// ============================================================================
{
  "_id": { "$oid": "60d5ec49f1b2c3d4e5f60001" },
  "nombre": "Universidad El Bosque",
  "tipo_cuenta": "institucional",
  "siguiendo": [
    { "$oid": "60d5ec49f1b2c3d4e5f60002" }
  ],
  "seguidores": [
    { "$oid": "60d5ec49f1b2c3d4e5f600a1" },
    { "$oid": "60d5ec49f1b2c3d4e5f600a2" }
  ],
  "tiene_seguidores_extra": true
}
// ============================================================================
// POSTS
// ============================================================================
{
  "_id": { "$oid": "60d5ec49f1b2c3d4e5f60123" },
  "user_id": { "$oid": "60d5ec49f1b2c3d4e5f60001" },
  "fecha": { "$date": "2026-11-03T10:00:00Z" },
  "tipo": "imagen",
  "contenido": {
    "url_imagen": "https://img.universidad.edu/evento.jpg",
    "filtro": "normal"
  },
  "interacciones_totales": 1542,
  "comentarios_recientes": [
    {
      "user_id": { "$oid": "60d5ec49f1b2c3d4e5f600a1" },
      "texto": "¡Excelente evento!",
      "fecha": { "$date": "2026-11-03T10:05:00Z" }
    }
  ]
}
// ============================================================================
// COMMENTS
// ============================================================================
{
  "_id": { "$oid": "60d5ec49f1b2c3d4e5f6c999" },
  "post_id": { "$oid": "60d5ec49f1b2c3d4e5f60123" },
  "user_id": { "$oid": "60d5ec49f1b2c3d4e5f600a2" },
  "texto": "Me gustaría asistir, ¿dónde me inscribo?",
  "fecha": { "$date": "2026-11-03T11:00:00Z" }
}
// ============================================================================
// FOLLOWERS_OVERFLOW
// ============================================================================
{
  "_id": { "$oid": "60d5ec49f1b2c3d4e5f60111" },
  "user_id": { "$oid": "60d5ec49f1b2c3d4e5f60001" },
  "follower_id": { "$oid": "60d5ec49f1b2c3d4e5f600b5" }
}
// ============================================================================
// INDICES PROPUESTOS
// ============================================================================
// posts
db.posts.createIndex({ user_id: 1, fecha: -1 })                  // consulta (a) - Feed (Regla ESR: Equality, Sort)
db.posts.createIndex({ fecha: -1, interacciones_totales: -1 })   // consulta (b) - Tendencias (Regla ESR: Range, Sort)
// ============================================================================
// CONSULTAS
// ============================================================================
//Feed con las 20 publicaciones más recientes de las cuentas que sigue un estudiante
db.posts.find(
  {
    user_id: { $in: [ObjectId("60d5ec49f1b2c3d4e5f60001"), ObjectId("60d5ec49f1b2c3d4e5f60002")] }
  }
).sort({ fecha: -1 }).limit(20)
//Publicaciones con más interacciones de la semana
db.posts.find(
  {
    fecha: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
  }
).sort({ interacciones_totales: -1 }).limit(10)
