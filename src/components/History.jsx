export default function History({ history, onSelect, onDelete, onClearAll, onClose }) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm bg-gray-900 border-l border-gray-800 h-full overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-4 flex items-center justify-between">
          <h2 className="font-semibold text-lg">History</h2>
          <div className="flex gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearAll}
                className="text-xs px-2 py-1 rounded bg-red-900/50 text-red-400 hover:bg-red-900 transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-200 text-xl leading-none px-1"
            >
              &times;
            </button>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="text-gray-500 text-sm p-4">No summaries yet.</p>
        ) : (
          <div className="p-2 space-y-1">
            {history.map((item) => (
              <div
                key={item.videoId}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer transition-colors group"
                onClick={() => onSelect(item)}
              >
                <img
                  src={item.thumbnail}
                  alt=""
                  className="w-20 rounded flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium line-clamp-2 leading-snug">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(item.savedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(item.videoId)
                  }}
                  className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-lg leading-none flex-shrink-0"
                  title="Delete"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
