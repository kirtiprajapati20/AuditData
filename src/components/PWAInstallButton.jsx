import { usePWAInstall } from '../hooks/usePWAInstall'

export default function PWAInstallButton({ className = '' }) {
  const { isInstallable, install } = usePWAInstall()

  if (!isInstallable) {
    return null
  }

  return (
    <button
      onClick={install}
      className={`px-3 py-2 bg-green-500 text-white rounded-5 hover:bg-green-600 transition-colors text-sm font-medium flex items-center gap-2 ${className}`}
      aria-label="Install App"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
          clipRule="evenodd"
        />
      </svg>
      {/* Install App */}
    </button>
  )
}

