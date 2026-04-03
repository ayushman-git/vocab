interface TagProps {
  label: string
  onRemove?: () => void
  onClick?: () => void
  active?: boolean
}

export function Tag({ label, onRemove, onClick, active }: TagProps) {
  return (
    <span
      className={`tag ${active ? 'tag-active' : ''} ${onClick ? 'tag-clickable' : ''}`}
      onClick={onClick}
    >
      {label}
      {onRemove && (
        <button
          className="tag-remove"
          onClick={(e) => { e.stopPropagation(); onRemove() }}
          aria-label={`Remove ${label}`}
        >
          ×
        </button>
      )}
    </span>
  )
}
