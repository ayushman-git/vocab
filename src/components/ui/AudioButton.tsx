import { useRef, useState } from 'react'

interface AudioButtonProps {
  url: string
  className?: string
}

export function AudioButton({ url, className = '' }: AudioButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  function play() {
    if (!audioRef.current) {
      audioRef.current = new Audio(url)
      audioRef.current.onended = () => setPlaying(false)
      audioRef.current.onerror = () => setPlaying(false)
    }
    audioRef.current.currentTime = 0
    audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }

  return (
    <button
      className={`audio-btn ${playing ? 'audio-btn-playing' : ''} ${className}`}
      onClick={play}
      title="Play pronunciation"
      aria-label="Play pronunciation"
      type="button"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 5.343a1 1 0 011.414 0A9.972 9.972 0 0118 10a9.972 9.972 0 01-1.929 5.858 1 1 0 01-1.556-1.26A7.977 7.977 0 0016 10a7.977 7.977 0 00-1.343-4.343 1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0114.5 10a5.983 5.983 0 01-.757 2.929 1 1 0 01-1.414-1.414A3.987 3.987 0 0013 10a3.987 3.987 0 00-.493-1.93 1 1 0 010-1.414l.321.515z"/>
      </svg>
    </button>
  )
}
