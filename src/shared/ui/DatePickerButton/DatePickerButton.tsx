import { useRef } from 'react'
import { Calendar } from 'lucide-react'

interface DatePickerButtonProps {
  value: string
  onChange: (next: string) => void
  label?: string
  className?: string
}

export function DatePickerButton({
  value,
  onChange,
  label,
  className = '',
}: DatePickerButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const open = () => {
    const input = inputRef.current
    if (!input) return
    const withShowPicker = input as HTMLInputElement & { showPicker?: () => void }
    if (typeof withShowPicker.showPicker === 'function') {
      withShowPicker.showPicker()
    } else {
      input.focus()
      input.click()
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={open}
        className={`inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-muted ${className}`}
      >
        <Calendar size={16} />
        {label ?? value}
      </button>

      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value)
        }}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}