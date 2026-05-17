import React from 'react'
import { cn } from '@/utils/cn'
import styles from './Input.module.css'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  icon?: React.ReactNode
  onClear?: () => void
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, icon, onClear, className, id, ...props }, ref) => {
    const inputId = id ?? `input-${label?.toLowerCase().replace(/\s+/g, '-')}`
    return (
      <div className={cn(styles.wrapper, error && styles.hasError, className)}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={styles.field}>
          {icon && <span className={styles.iconLeft} aria-hidden="true">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={cn(styles.input, !!icon && styles.withIcon, !!onClear && styles.withClear)}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            {...props}
          />
          {onClear && props.value && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={onClear}
              aria-label="Clear input"
              tabIndex={-1}
            >
              ×
            </button>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className={styles.error} role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className={styles.hint}>
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
