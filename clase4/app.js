import express, { json } from 'express' // require --> CommonJS
import { moviesRouter } from './routes/movies.js'
import { corsMiddleware } from './middlewares/cors.js'

const app = express()
app.use(json()) // middleware que parsea el body de la request si es JSON
app.use(corsMiddleware())
app.disable('x-powered-by') // deshabilita la cabecera X-Powered-By: Express

// todos los recursos que sean movies se identifican con /movies
app.use('/movies', moviesRouter)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
})
