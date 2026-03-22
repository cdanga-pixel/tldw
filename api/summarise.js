import { fetchTranscript } from 'youtube-transcript/dist/youtube-transcript.esm.js'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

function formatTimestamp(ms) {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

async function fetchVideoTitle(videoId) {
  try {
    const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    return data.title || null
  } catch {
    return null
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { videoId } = req.body

  if (!videoId) {
    return res.status(400).json({ error: 'Missing videoId.' })
  }

  try {
    // Fetch transcript using youtube-transcript
    let items
    try {
      items = await fetchTranscript(videoId, { lang: 'en' })
    } catch {
      // Retry without language preference (falls back to default/auto-generated)
      try {
        items = await fetchTranscript(videoId)
      } catch (err) {
        console.error('Transcript fetch error:', err.message)
        return res.status(400).json({ error: 'No transcript available for this video.' })
      }
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No transcript available for this video.' })
    }

    // Format transcript — each item has: text, duration (ms), offset (ms), lang
    const transcript = items
      .map((item) => {
        const ts = formatTimestamp(item.offset)
        return `[${ts}] ${item.text}`
      })
      .join('\n')

    // Fetch video title
    const title = await fetchVideoTitle(videoId)

    // Call Claude
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: `You are a video summarisation assistant. You will be given a YouTube video transcript with timestamps.

Return ONLY a JSON array. No markdown, no explanation, no preamble. Each item must have exactly:
- "timestamp": segment start time as "M:SS" or "H:MM:SS"
- "emoji": one emoji matching the segment content
- "summary": one clear, concise sentence

Aim for one item per 2–4 minutes. Use judgment based on topic changes and content density.

Example:
[
  { "timestamp": "0:00", "emoji": "🎯", "summary": "The host introduces the topic and outlines what the video covers." },
  { "timestamp": "3:24", "emoji": "🔬", "summary": "A detailed explanation of how the core mechanism works." }
]`,
      messages: [
        {
          role: 'user',
          content: `Here is the transcript:\n\n${transcript}\n\nSummarise this video.`
        }
      ]
    })

    const responseText = message.content[0].text.trim()

    let summary
    try {
      summary = JSON.parse(responseText)
    } catch {
      const match = responseText.match(/\[[\s\S]*\]/)
      if (match) {
        summary = JSON.parse(match[0])
      } else {
        return res.status(500).json({ error: 'Failed to parse summary from AI response.' })
      }
    }

    return res.json({
      summary,
      videoId,
      title: title || '',
      transcript
    })
  } catch (err) {
    console.error('Summarise error:', err.message)
    return res.status(500).json({ error: 'An error occurred while generating the summary.' })
  }
}
