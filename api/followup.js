import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { transcript, messages } = req.body

  if (!transcript || !messages || messages.length === 0) {
    return res.status(400).json({ error: 'Missing transcript or messages.' })
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: `You are a helpful assistant answering questions about a YouTube video. Use the transcript below to answer accurately and concisely.

Transcript:
${transcript}`,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content
      }))
    })

    return res.json({ answer: message.content[0].text })
  } catch (err) {
    console.error('Followup error:', err.message)
    return res.status(500).json({ error: 'An error occurred while answering your question.' })
  }
}
