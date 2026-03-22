import { useState, useCallback } from 'react'
import UrlInput from './components/UrlInput'
import SummaryView from './components/SummaryView'
import FollowUp from './components/FollowUp'
import History from './components/History'
import ExportBar from './components/ExportBar'

function extractVideoId(url) {
  try {
    const trimmed = url.trim()
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)
    if (shortMatch) return shortMatch[1]
    const longMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/)
    if (longMatch) return longMatch[1]
    const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)
    if (embedMatch) return embedMatch[1]
    return null
  } catch {
    return null
  }
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem('tldw_history') || '[]')
  } catch {
    return []
  }
}

function saveToHistory(entry) {
  const history = getHistory()
  const filtered = history.filter(h => h.videoId !== entry.videoId)
  filtered.unshift(entry)
  localStorage.setItem('tldw_history', JSON.stringify(filtered.slice(0, 50)))
}

export default function App() {
  const [summary, setSummary] = useState(null)
  const [videoId, setVideoId] = useState(null)
  const [videoTitle, setVideoTitle] = useState('')
  const [transcript, setTranscript] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [history, setHistory] = useState(getHistory)

  const handleSubmit = useCallback(async (url) => {
    const id = extractVideoId(url)
    if (!id) {
      setError('Invalid YouTube URL. Please paste a valid link.')
      return
    }

    setLoading(true)
    setError('')
    setSummary(null)
    setVideoId(id)
    setVideoTitle('')
    setTranscript('')

    try {
      const res = await fetch('/api/summarise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: id })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setLoading(false)
        return
      }

      setSummary(data.summary)
      setVideoId(data.videoId)
      setVideoTitle(data.title || '')
      setTranscript(data.transcript || '')

      const entry = {
        videoId: data.videoId,
        title: data.title || 'Untitled Video',
        thumbnail: `https://img.youtube.com/vi/${data.videoId}/mqdefault.jpg`,
        url,
        summary: data.summary,
        savedAt: new Date().toISOString()
      }
      saveToHistory(entry)
      setHistory(getHistory())
    } catch {
      setError('Failed to connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadFromHistory = useCallback((entry) => {
    setSummary(entry.summary)
    setVideoId(entry.videoId)
    setVideoTitle(entry.title)
    setTranscript('')
    setError('')
    setHistoryOpen(false)
  }, [])

  const deleteHistoryItem = useCallback((videoId) => {
    const updated = getHistory().filter(h => h.videoId !== videoId)
    localStorage.setItem('tldw_history', JSON.stringify(updated))
    setHistory(updated)
  }, [])

  const clearHistory = useCallback(() => {
    localStorage.removeItem('tldw_history')
    setHistory([])
  }, [])

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="no-print border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-violet-400">TL;DW</span>
            <span className="text-gray-500 text-sm font-normal ml-2 hidden sm:inline">Too Long; Didn't Watch</span>
          </h1>
          <button
            onClick={() => setHistoryOpen(!historyOpen)}
            className="text-sm px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            History {history.length > 0 && <span className="text-violet-400 ml-1">({history.length})</span>}
          </button>
        </div>
      </header>

      {/* History Drawer */}
      {historyOpen && (
        <History
          history={history}
          onSelect={loadFromHistory}
          onDelete={deleteHistoryItem}
          onClearAll={clearHistory}
          onClose={() => setHistoryOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Empty state */}
        {!summary && !loading && !error && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">⏩</p>
            <h2 className="text-2xl font-bold mb-2">Paste a YouTube link, get the gist.</h2>
            <p className="text-gray-400 mb-8">Timestamped summaries powered by AI — so you can skip the fluff.</p>
          </div>
        )}

        <div className="no-print">
          <UrlInput onSubmit={handleSubmit} loading={loading} />
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-red-900/30 border border-red-800 text-red-300 text-sm">
            {error}
          </div>
        )}

        {summary && videoId && (
          <>
            {/* Video info */}
            <div className="mt-6 flex items-start gap-4 p-4 rounded-lg bg-gray-900/50 border border-gray-800">
              <img
                src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                alt="Video thumbnail"
                className="w-32 sm:w-40 rounded-lg flex-shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-semibold text-lg leading-snug line-clamp-2">
                  {videoTitle || 'YouTube Video'}
                </h3>
                <a
                  href={`https://www.youtube.com/watch?v=${videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-violet-400 hover:text-violet-300 mt-1 inline-block"
                >
                  Watch on YouTube ↗
                </a>
              </div>
            </div>

            <div className="no-print">
              <ExportBar summary={summary} videoId={videoId} videoTitle={videoTitle} />
            </div>

            <SummaryView summary={summary} videoId={videoId} />

            <div className="no-print">
              <FollowUp transcript={transcript} videoId={videoId} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}
