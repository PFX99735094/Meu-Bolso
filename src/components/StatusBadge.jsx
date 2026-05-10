function StatusBadge({ status }) {
  const styles = {
    'A Receber': 'bg-blue-50 text-blue-600',
    'Pago': 'bg-green-50 text-green-600',
    'Atrasado': 'bg-red-50 text-red-600',
  }

  const dotColors = {
    'A Receber': 'bg-blue-500',
    'Pago': 'bg-green-500',
    'Atrasado': 'bg-red-500',
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-50 text-gray-600'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status] || 'bg-gray-500'}`} />
      {status}
    </span>
  )
}

export default StatusBadge