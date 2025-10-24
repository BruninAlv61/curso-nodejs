const z = require('zod')

const movieSchema = z.object({
  title: z.string({
    invalid_type_error: 'Movie title must be a string',
    required_error: 'Movie title is required'
  }),
  genre: z.array(
    z.enum(['action', 'adventure', 'comedy', 'drama', 'horror', 'sci-fi', 'thriller']),
    {
      invalid_type_error: 'Movie genre must be an array of strings',
      required_error: 'Movie genre is required'
    }
  ),
  year: z.number().int().min(1900).max(2025),
  director: z.string(),
  duration: z.number().int().positive(),
  rate: z.number().min(0).max(10).default(5.5),
  poster: z.string().url({
    message: 'Movie poster must be a valid URL'
  })
})

const validateMovie = (object) => {
  return movieSchema.safeParse(object)
}

const validatePartialMovie = (object) => {
  return movieSchema.partial().safeParse(object)
}

module.exports = {
  validateMovie,
  validatePartialMovie
}
