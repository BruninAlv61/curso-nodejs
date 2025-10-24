const express = require('express')
const crypto = require('node:crypto')
const { validatePlayer } = require('./schemas/players')
const players = require('./players.json')

const app = express()
app.disable('x-powered-by')

app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Hola Mundo!' })
})

app.get('/players', (req, res) => {
  const { team } = req.query
  if (team) {
    const filteredPlayers = players.filter(player => player.team.toLowerCase() === team.toLowerCase())
    return res.json(filteredPlayers)
  }
  res.json(players)
})

app.get('/players/:id', (req, res) => {
  const { id } = req.params
  const player = players.find(player => player.id === id)
  if (player) return res.json(player)

  res.status(404).json({ message: 'Player not found' })
})

app.post('/players', (req, res) => {
  const result = validatePlayer(req.body)

  if (result.error) {
    return res.status(400).json({ error: JSON.parse(result.error.message) })
  }

  const newPlayer = {
    id: crypto.randomUUID(),
    ...result.data
  }

  players.push(newPlayer)
  res.status(201).json(newPlayer)
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
})
