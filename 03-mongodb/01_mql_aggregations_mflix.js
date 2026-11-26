// ============================================================================
// TALLER MQL Y AGGREGATION PIPELINES — MONGODB (sample_mflix)
// Asignatura: Bases de Datos 2 — Universidad El Bosque
// Autores: Novoa & Samuel Andrés Mesa Comas
// Contenido: Consultas find (Parte A), Aggregation Framework (Parte B),
//            clasificación con $switch/$out, DML e índices con explain (Parte C)
// ============================================================================
// ============================================================================
// PARTE A
// ============================================================================

// Punto A.1
db.movies.find(
  {
    genres: "Drama",
    year: { $gte: 2000, $lte: 2010 },
    "imdb.rating": { $gte: 8 }
  },
  {
    _id: 0,
    title: 1,
    year: 1,
    "imdb.rating": 1
  }
).sort({ "imdb.rating": -1 }).limit(10);

// Para el conteo
db.movies.countDocuments({
  genres: "Drama",
  year: { $gte: 2000, $lte: 2010 },
  "imdb.rating": { $gte: 8 }
});

// Punto A.2
db.movies.find(
  {
    cast: "Tom Hanks",
    directors: { $ne: "Steven Spielberg" }
  },
  {
    _id: 0,
    title: 1,
    year: 1,
    directors: 1,
    cast: 1
  }
).sort({ year: 1 });

// Punto A.3
db.movies.find(
  {
    genres: {
      $size: 3,
      $all: ["Comedy", "Romance"]
    }
  },
  {
    _id: 0,
    title: 1,
    genres: 1
  }
);

// Punto A.4
db.movies.find(
  {
    $or: [
      { rated: { $exists: false } },
      { rated: { $in: ["UNRATED", "NOT RATED"] } }
    ]
  },
  {
    _id: 0,
    title: 1,
    rated: 1
  }
);

// Punto A.5
db.movies.find(
  {
    title: { $regex: /^The.*Man$/i }
  },
  {
    _id: 0,
    title: 1,
    year: 1
  }
);

// ============================================================================
// PARTE B
// ============================================================================

// Punto B.6
db.movies.aggregate([
  {
    $match: {
      "imdb.rating": { $ne: "", $type: "number" },
      genres: { $exists: true, $ne: [] }
    }
  },
  { $unwind: "$genres" },
  {
    $group: {
      _id: "$genres",
      totalPeliculas: { $sum: 1 },
      ratingPromedio: { $avg: "$imdb.rating" },
      ratingMaximo: { $max: "$imdb.rating" }
    }
  },
  { $match: { totalPeliculas: { $gt: 500 } } },
  {
    $project: {
      totalPeliculas: 1,
      ratingPromedio: { $round: ["$ratingPromedio", 2] },
      ratingMaximo: 1
    }
  },
  { $sort: { ratingPromedio: -1 } }
]);

// Punto B.7
db.movies.aggregate([
  {
    $match: {
      "imdb.rating": { $gte: 7.5, $type: "number" },
      directors: { $exists: true, $ne: [] }
    }
  },
  { $unwind: "$directors" },
  {
    $group: {
      _id: "$directors",
      cantidad: { $sum: 1 },
      titulos: { $push: "$title" }
    }
  },
  { $match: { cantidad: { $gte: 5 } } },
  {
    $project: {
      _id: 0,
      director: "$_id",
      cantidad: 1,
      titulos: { $slice: ["$titulos", 3] }
    }
  },
  { $sort: { cantidad: -1 } },
  { $limit: 5 }
]);

// Punto B.8
db.movies.aggregate([
  {
    $match: {
      year: { $gte: 1950, $type: "number" }
    }
  },
  {
    $project: {
      decada: {
        $concat: [
          { $toString: { $subtract: ["$year", { $mod: ["$year", 10] }] } },
          "s"
        ]
      }
    }
  },
  {
    $group: {
      _id: "$decada",
      cantidad: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
]);

// Punto B.9
db.comments.aggregate([
  {
    $group: {
      _id: "$movie_id",
      numComentarios: { $sum: 1 }
    }
  },
  { $sort: { numComentarios: -1 } },
  { $limit: 10 },
  {
    $lookup: {
      from: "movies",
      localField: "_id",
      foreignField: "_id",
      as: "pelicula"
    }
  },
  { $unwind: "$pelicula" },
  {
    $project: {
      _id: 0,
      title: "$pelicula.title",
      year: "$pelicula.year",
      numComentarios: 1
    }
  }
]);

// Punto B.10
db.comments.aggregate([
  {
    $group: {
      _id: "$email",
      totalComentarios: { $sum: 1 },
      primerComentario: { $min: "$date" },
      ultimoComentario: { $max: "$date" }
    }
  },
  { $match: { totalComentarios: { $gt: 250 } } },
  { $sort: { totalComentarios: -1 } }
]);

// ============================================================================
// PARTE C
// ============================================================================

// Punto C.11
db.movies.aggregate([
  { $match: { year: 2015 } },
  {
    $project: {
      _id: 0,
      titulo: "$title",
      generos: "$genres",
      rating: "$imdb.rating",
      categoria: {
        $switch: {
          branches: [
            {
              case: {
                $and: [
                  { $isNumber: "$imdb.rating" },
                  { $gte: ["$imdb.rating", 7.5] }
                ]
              },
              then: "Alta"
            },
            {
              case: {
                $and: [
                  { $isNumber: "$imdb.rating" },
                  { $gte: ["$imdb.rating", 6] }
                ]
              },
              then: "Media"
            }
          ],
          default: "Baja"
        }
      }
    }
  },
  { $out: "peliculas_pareja" }
]);

// Verificacion
db.peliculas_pareja.find().limit(5);

// Punto C.12
db.peliculas_pareja.updateMany(
  { categoria: "Media" },
  {
    $set: { revisado: true },
    $inc: { rating: 0.1 }
  }
);

// Punto C.13
db.peliculas_pareja.deleteMany({ categoria: "Baja" });

//Punto C.14

//Creacion del indice
db.movies.createIndex({ genres: 1, "imdb.rating": -1, year: 1 });

db.movies.find(
  {
    genres: "Drama",
    year: { $gte: 2000, $lte: 2010 },
    "imdb.rating": { $gte: 8 }
  },
  {
    _id: 0,
    title: 1,
    year: 1,
    "imdb.rating": 1
  }
).sort({ "imdb.rating": -1 }).limit(10).explain("executionStats");
