const z = require('zod')

const playerSchema = z.object({
  name: z.string(
    {
      invalid_type_error: 'Player name must be a string',
      required_error: 'Player name is required'
    }
  ),
  lastname: z.string(
    {
      invalid_type_error: 'Player lastname must be a string',
      required_error: 'Player lastname is required'
    }
  ),
  position: z.array(
    z.enum(['ARQ', 'DEF', 'LD', 'LI', 'MCC', 'MC', 'MCO', 'ED', 'EI', 'DC', 'DEL']),
    {
      invalid_type_error: 'Player position must be an array of strings',
      required_error: 'Player position is required'
    }
  ),
  team: z.string(
    {
      invalid_type_error: 'Player team must be a string',
      required_error: 'Player team is required'
    }
  ),
  foot: z.enum(['Right', 'Left', 'Both']),
  age: z.number().int().min(16).max(55),
  nationality: z.string(
    {
      invalid_type_error: 'Nationality must be a string',
      required_error: 'Player must have a nationality'
    }
  ),
  height: z.number().min(1.40).max(2.10)
})

const validatePlayer = (player) => {
  return playerSchema.safeParse(player)
}

module.exports = {
  validatePlayer
}
