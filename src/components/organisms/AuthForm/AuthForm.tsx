import { useState } from 'react'
import type { SignInPayload, SignUpPayload } from '@/types/app'
import Button from '@/components/atoms/Button'
import Input from '@/components/atoms/Input'
import styles from './AuthForm.module.css'

export interface AuthFormProps {
  mode: 'signin' | 'signup'
  onSubmit: (payload: SignInPayload | SignUpPayload) => Promise<void>
  isLoading: boolean
  error?: string | null
}

export default function AuthForm({ mode, onSubmit, isLoading, error }: AuthFormProps) {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload: SignInPayload | SignUpPayload =
      mode === 'signup'
        ? { email, password, username }
        : { email, password }
    await onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {mode === 'signup' && (
        <Input
          label="Username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="your_name"
          required
          minLength={2}
          maxLength={30}
          autoComplete="username"
        />
      )}
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
        autoComplete="email"
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        required
        minLength={6}
        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
        error={error ?? undefined}
      />
      <Button type="submit" loading={isLoading} size="lg">
        {mode === 'signin' ? 'Sign In' : 'Create Account'}
      </Button>
    </form>
  )
}
