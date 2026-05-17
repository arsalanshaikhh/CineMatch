import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@/components/atoms/Icon'
import AuthForm from '@/components/organisms/AuthForm'
import { useAuth } from './useAuth'
import type { AuthTab } from './types'
import styles from './AuthPage.module.css'

export default function AuthPage() {
  const [tab, setTab] = useState<AuthTab>('signin')
  const [error, setError] = useState<string | null>(null)
  const { signIn, signUp, isLoading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (data: { email: string; password: string; username?: string }) => {
    setError(null)
    let err: string | null = null

    if (tab === 'signin') {
      err = await signIn({ email: data.email, password: data.password })
    } else {
      err = await signUp({ email: data.email, password: data.password, username: data.username ?? '' })
    }

    if (err) {
      setError(err)
    } else {
      navigate('/pair')
    }
  }

  const handleTabChange = (next: AuthTab) => {
    setTab(next)
    setError(null)
  }

  return (
    <div className={`${styles.page} grain`}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden="true">
            <Icon name="film" size={32} color="white" />
          </div>
          <h1 className={`${styles.title} display`}>CineMatch</h1>
          <p className={styles.subtitle}>Find movies you both love.</p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Authentication mode">
          <button
            role="tab"
            aria-selected={tab === 'signin'}
            className={`${styles.tab} ${tab === 'signin' ? styles.tabActive : ''}`}
            onClick={() => handleTabChange('signin')}
          >
            Sign In
          </button>
          <button
            role="tab"
            aria-selected={tab === 'signup'}
            className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
            onClick={() => handleTabChange('signup')}
          >
            Create Account
          </button>
        </div>

        <AuthForm
          mode={tab}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={error ?? undefined}
        />

        <p className={styles.footer}>
          By continuing you agree to our Terms of Service<br />and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
