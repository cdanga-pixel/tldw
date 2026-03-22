import { useState, useEffect } from 'react'

const funMessages = [
  'Watching so you don\'t have to…',
  'Taking notes…',
  'Skipping the ads…',
  'Rewinding for you…',
  'Finding the good parts…',
  'Summarising the waffle…',
]

export default function UrlInput({ onSubmit, loading }) {
  const [url, setUrl] = useState('')
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    if (!loading) return
    const interval = setInterval(() => {
      setMessageIndex(i => (i + 1) % funMessages.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [loading])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (url.trim() && !loading) {
      onSubmit(url)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube URL…"
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 font-medium transition-colors whitespace-nowrap"
        >
          {loading ? 'Working…' : 'Summarise'}
        </button>
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-3 text-gray-400 text-sm">
          <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          <span className="animate-pulse">{funMessages[messageIndex]}</span>
        </div>
      )}
    </form>
  )
}
