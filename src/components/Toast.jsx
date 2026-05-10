import { CheckCircle, AlertCircle, X } from 'lucide-react'

function Toast({ message, type = 'success', onClose }) {
  const icons = {
    success: <CheckCircle className="text-green-500" size={20} />,
    error: <AlertCircle className="text-red-500" size={20} />,
  }

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
  }

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${bgColors[type]} shadow-lg`}>
        {icons[type]}
        <span className="text-sm font-medium text-gray-700">{message}</span>
        <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

export default Toast