function timestampToSeconds(ts) {
  const parts = ts.split(':').map(Number)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

export default function SummaryView({ summary, videoId }) {
  if (!summary || summary.length === 0) return null

  return (
    <div className="mt-6 space-y-3">
      <h2 className="text-lg font-semibold text-gray-300 mb-4">Summary</h2>
      {summary.map((item, i) => {
        const seconds = timestampToSeconds(item.timestamp)
        const ytUrl = `https://www.youtube.com/watch?v=${videoId}&t=${seconds}s`

        return (
          <div
            key={i}
            className="summary-item flex gap-3 p-3 rounded-lg bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors"
          >
            <a
              href={ytUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 text-sm font-mono text-violet-400 hover:text-violet-300 mt-0.5 min-w-[3.5rem]"
              title={`Jump to ${item.timestamp}`}
            >
              {item.timestamp}
            </a>
            <span className="text-lg flex-shrink-0 mt-0.5">{item.emoji}</span>
            <p className="text-gray-200 text-sm leading-relaxed">{item.summary}</p>
          </div>
        )
      })}
    </div>
  )
}
