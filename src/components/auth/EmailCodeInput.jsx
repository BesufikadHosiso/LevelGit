import { forwardRef, useId } from 'react'

const EmailCodeInput = forwardRef(function EmailCodeInput(
  { value, onChange, disabled = false, onComplete, onClearError },
  ref,
) {
  const generatedId = useId()
  const digits = String(value || '').replace(/\\D/g, '').slice(0, 6)

  const update = (raw) => {
    const next = raw.replace(/\\D/g, '').slice(0, 6)
    onChange(next)
    onClearError?.()
    if (next.length === 6) onComplete?.(next)
  }

  return (
    <div className="email-code-field" onClick={() => ref?.current?.focus()}>
      <div className="email-code-cells" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className={`email-code-cell${index === digits.length && digits.length < 6 ? ' is-current' : ''}`}
          >
            {digits[index] || ''}
          </span>
        ))}
      </div>
      <input
        ref={ref}
        id={generatedId}
        className="email-code-native"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={12}
        value={value}
        disabled={disabled}
        aria-label="6-digit email verification code"
        onChange={(event) => update(event.target.value)}
        onPaste={(event) => {
          event.preventDefault()
          update(event.clipboardData.getData('text'))
        }}
        onKeyDown={(event) => {
          if (event.key === ' ') event.preventDefault()
        }}
      />
    </div>
  )
})

export default EmailCodeInput
