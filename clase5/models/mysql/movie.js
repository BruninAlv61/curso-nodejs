import mysql from 'mysql2/promise'

const config = {
  host: 'localhost',
  user: 'root',
  port: 3306,
  password: '',
  database: 'moviesdb'
}

const connection = await mysql.createConnection(config)

export class MovieModel {
  static async getAll ({ genre }) {
    if (genre) {
      const lowerCaseGenre = genre.toLowerCase()

      // Obtener el ID del género
      const [genres] = await connection.query(
        'SELECT id, name FROM genre WHERE LOWER(name) = ?', [lowerCaseGenre]
      )

      if (genres.length === 0) return [] // No se encontró el género

      const [{ id: genreId }] = genres

      // Obtener los IDs de las películas relacionadas con ese género
      const [ids] = await connection.query(
        'SELECT BIN_TO_UUID(movie_id) AS movieId FROM movie_genres WHERE genre_id = ?', [genreId]
      )

      if (ids.length === 0) return [] // No hay películas asociadas

      // Transformar los IDs en un array simple
      const idsArray = ids.map(idObject => idObject.movieId)

      // Construir la consulta para obtener las películas por sus IDs
      const placeholders = idsArray.map(() => '?').join(', ')
      const [movies] = await connection.query(
          `SELECT BIN_TO_UUID(movie.id) AS id, movie.title, movie.year, movie.director, movie.duration, movie.poster, movie.rate
           FROM movie
           WHERE BIN_TO_UUID(movie.id) IN (${placeholders})`, idsArray
      )

      return movies
    }

    // Si no se especifica un género, obtener todas las películas
    const [movies] = await connection.query(
      'SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, poster, rate FROM movie;'
    )
    return movies
  }

  static async getById ({ id }) {
    const [movies] = await connection.query(
      `SELECT BIN_TO_UUID(id) id, title, year, director, duration, poster, rate FROM movie
      WHERE id = UUID_TO_BIN(?)`, [id])
    if (movies.length === 0) return null

    return movies[0]
  }

  static async create ({ input }) {
    const {
      genre,
      title,
      year,
      duration,
      director,
      rate,
      poster
    } = input

    const [uuidResult] = await connection.query('SELECT UUID() uuid;')
    const [{ uuid }] = uuidResult

    try {
      // Insertar la película en la tabla `movie`
      await connection.query(
          `INSERT INTO movie (id, title, year, director, duration, poster, rate)
           VALUES (UUID_TO_BIN(?), ?, ?, ?, ?, ?, ?)`,
          [uuid, title, year, director, duration, poster, rate]
      )

      // Obtener los IDs de los géneros
      const placeholders = genre.map(() => '?').join(', ')
      const [genreIds] = await connection.query(
          `SELECT id FROM genre WHERE LOWER(name) IN (${placeholders})`,
          genre.map(g => g.toLowerCase())
      )

      // Relacionar la película con los géneros en `movie_genres`
      if (genreIds.length > 0) {
        const insertGenrePromises = genreIds.map(({ id }) =>
          connection.query(
            'INSERT INTO movie_genres (movie_id, genre_id) VALUES (UUID_TO_BIN(?), ?)',
            [uuid, id]
          )
        )
        await Promise.all(insertGenrePromises)
      }
    } catch (error) {
      throw new Error('Error al crear la película')
    }

    // Recuperar la película recién insertada
    const [movies] = await connection.query(
        `SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, poster, rate FROM movie
         WHERE id = UUID_TO_BIN(?)`,
        [uuid]
    )
    return movies[0]
  }

  static async delete ({ id }) {
    try {
      await connection.query(
        'DELETE FROM movie WHERE id = UUID_TO_BIN(?)', [id]
      )
      await connection.query(
        'DELETE FROM movie_genres WHERE movie_id = UUID_TO_BIN(?)', [id]
      )
    } catch (error) {
      throw new Error('Error al eliminar la película')
    }
  }

  static async update ({ id, input }) {
    const { genre, title, year, duration, director, rate, poster } = input

    try {
      // Actualizar los datos de la película en la tabla `movie`
      await connection.query(
        `UPDATE movie
         SET title = ?, year = ?, director = ?, duration = ?, poster = ?, rate = ?
         WHERE id = UUID_TO_BIN(?)`,
        [title, year, director, duration, poster, rate, id]
      )

      // Eliminar las relaciones anteriores de géneros
      await connection.query(
        'DELETE FROM movie_genres WHERE movie_id = UUID_TO_BIN(?)', [id]
      )

      // Buscar los IDs de los géneros proporcionados
      const placeholders = genre.map(() => '?').join(', ')
      const [genreIds] = await connection.query(
        `SELECT id FROM genre WHERE LOWER(name) IN (${placeholders})`,
        genre.map((g) => g.toLowerCase())
      )

      // Si no se encuentran géneros, terminar aquí
      if (genreIds.length === 0) return

      // Relacionar la película con los géneros encontrados
      const insertGenrePromises = genreIds.map(({ id: genreId }) =>
        connection.query(
          'INSERT INTO movie_genres (movie_id, genre_id) VALUES (UUID_TO_BIN(?), ?)',
          [id, genreId]
        )
      )

      await Promise.all(insertGenrePromises)
    } catch (error) {
      console.error('Error al actualizar la película:', error)
      throw new Error('Error al actualizar la película')
    }
  }
}
