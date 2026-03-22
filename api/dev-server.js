import 'dotenv/config'
import express from 'express'
import summariseHandler from './summarise.js'
import followupHandler from './followup.js'

const app = express()
const PORT = 3000

app.use(express.json())

// Wrap Vercel-style handlers for Express
function wrapHandler(handler) {
  return async (req, res) => {
    try {
      await handler(req, res)
    } catch (err) {
      console.error('Handler error:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' })
      }
    }
  }
}

app.post('/api/summarise', wrapHandler(summariseHandler))
app.post('/api/followup', wrapHandler(followupHandler))

app.listen(PORT, () => {
  console.log(`Dev API server running on http://localhost:${PORT}`)
})
