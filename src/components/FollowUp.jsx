import { useState } from 'react'

export default function FollowUp({ transcript, videoId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  if (!transcript) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input.trim() }
    const updated = [...messages, userMsg]
    setMessages(updated)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, messages: updated })
      })

      const data = await res.json()

      if (res.ok) {
        setMessages([...updated, { role: 'assistant', content: data.answer }])
      } else {
        setMessages([...updated, { role: 'assistant', content: 'Sorry, something went wrong.' }])
      }
    } catch {
      setMessages([...updated, { role: 'assistant', content: 'Failed to get a response.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-8 border-t border-gray-800 pt-6">
      <h3 className="text-lg font-semibold text-gray-300 mb-4">Ask about this video</h3>

      {messages.length > 0 && (
        <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg text-sm ${
                msg.role === 'user'
                  ? 'bg-violet-900/30 border border-violet-800 text-violet-200 ml-8'
                  : 'bg-gray-900 border border-gray-800 text-gray-200 mr-8'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-gray-500 text-sm p-3">
              <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              Thinking…
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about this video…"
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-700 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors text-sm disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-sm font-medium transition-colors"
        >
          Ask
        </button>
      </form>
    </div>
  )
}
