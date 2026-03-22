function timestampToSeconds(ts) {
  const parts = ts.split(':').map(Number)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

function buildPlainText(summary, videoTitle) {
  const title = videoTitle || 'Video Summary'
  const lines = summary.map(
    (item) => `${item.timestamp} ${item.emoji} ${item.summary}`
  )
  return `${title}\n\n${lines.join('\n')}`
}

function buildMarkdown(summary, videoId, videoTitle) {
  const title = videoTitle || 'Video Summary'
  const lines = summary.map((item) => {
    const seconds = timestampToSeconds(item.timestamp)
    const link = `https://www.youtube.com/watch?v=${videoId}&t=${seconds}s`
    return `- [${item.timestamp}](${link}) ${item.emoji} ${item.summary}`
  })
  return `# ${title}\n\n${lines.join('\n')}\n`
}

export default function ExportBar({ summary, videoId, videoTitle }) {
  if (!summary || summary.length === 0) return null

  const copyToClipboard = async () => {
    const text = buildPlainText(summary, videoTitle)
    await navigator.clipboard.writeText(text)
  }

  const exportMarkdown = () => {
    const md = buildMarkdown(summary, videoId, videoTitle)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${videoTitle || 'summary'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportPdf = () => {
    window.print()
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        onClick={copyToClipboard}
        className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
      >
        Copy to clipboard
      </button>
      <button
        onClick={exportMarkdown}
        className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
      >
        Export .md
      </button>
      <button
        onClick={exportPdf}
        className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
      >
        Export PDF
      </button>
    </div>
  )
}
