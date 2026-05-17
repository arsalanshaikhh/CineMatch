import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import Input from '@/components/atoms/Input'
import InviteCodeDisplay from '@/components/molecules/InviteCodeDisplay'
import { useCouple } from './useCouple'
import type { PairingMode } from './types'
import styles from './PairingPage.module.css'

interface PairingPageProps {
  userId: string
}

export default function PairingPage({ userId }: PairingPageProps) {
  const [mode, setMode] = useState<PairingMode>('choose')
  const [joinCode, setJoinCode] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const navigate = useNavigate()
  const { couple, isLoading, partnerId, createCouple, joinCouple } = useCouple(userId)

  const handleCreate = useCallback(async () => {
    setFormError(null)
    if (!couple) {
      const err = await createCouple()
      if (err) { setFormError(err); return }
    }
    setMode('create')
  }, [couple, createCouple])

  const handleJoin = useCallback(async () => {
    if (!joinCode.trim()) return
    setFormError(null)
    const err = await joinCouple(joinCode.trim())
    if (err) { setFormError(err); return }
    navigate('/filter')
  }, [joinCode, joinCouple, navigate])

  const handleCopyCode = useCallback(() => {
    if (!couple) return
    navigator.clipboard.writeText(couple.invite_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [couple])

  const handleCopyLink = useCallback(() => {
    if (!couple) return
    const link = `${window.location.origin}?invite=${couple.invite_code}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [couple])

  const isConnected = couple?.status === 'active' && partnerId !== null

  if (isConnected && couple) {
    return (
      <div className={`${styles.page} grain`}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <h1 className={`${styles.heading} display`}>You're Paired!</h1>
            <p className={styles.subheading}>Your partner has joined. Time to find your movie.</p>
          </div>

          <div className={styles.card}>
            <div className={styles.connectedBanner}>
              <div className={styles.connectedDot} />
              <span className={styles.connectedText}>Partner connected</span>
            </div>
            <Button
              icon={<Icon name="film" size={16} />}
              onClick={() => navigate('/filter')}
            >
              Set Filters & Start
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.page} grain`}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={`${styles.heading} display`}>Find Your Match</h1>
          <p className={styles.subheading}>
            Pair with your partner to start swiping together.
          </p>
        </div>

        <div className={styles.card}>
          {mode === 'choose' && (
            <div className={styles.choiceGrid}>
              <button className={styles.choiceBtn} onClick={handleCreate} disabled={isLoading}>
                <div className={styles.choiceBtnIcon}>
                  <Icon name="copy" size={22} color="var(--color-brand-bright)" />
                </div>
                <span className={styles.choiceBtnLabel}>Create Session</span>
              </button>
              <button className={styles.choiceBtn} onClick={() => setMode('join')} disabled={isLoading}>
                <div className={styles.choiceBtnIcon}>
                  <Icon name="user" size={22} color="var(--color-accent-base)" />
                </div>
                <span className={styles.choiceBtnLabel}>Join Session</span>
              </button>
            </div>
          )}

          {mode === 'create' && couple && (
            <>
              <button className={styles.backBtn} onClick={() => setMode('choose')}>
                <Icon name="arrow-left" size={14} />
                Back
              </button>
              <div className={styles.partnerSection}>
                <span className={styles.sectionLabel}>Share this code with your partner</span>
                <InviteCodeDisplay
                  code={couple.invite_code}
                  onCopy={handleCopyCode}
                  onCopyLink={handleCopyLink}
                />
                {copied && (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', textAlign: 'center' }}>
                    Copied!
                  </p>
                )}
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-disabled)', textAlign: 'center' }}>
                Waiting for your partner to join…
              </p>
            </>
          )}

          {mode === 'join' && (
            <>
              <button className={styles.backBtn} onClick={() => { setMode('choose'); setFormError(null) }}>
                <Icon name="arrow-left" size={14} />
                Back
              </button>
              <div className={styles.inputGroup}>
                <Input
                  label="Invite Code"
                  placeholder="XXXXXXXX"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  error={formError ?? undefined}
                  style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'var(--font-mono)' }}
                />
                <Button
                  onClick={handleJoin}
                  loading={isLoading}
                  icon={<Icon name="check" size={16} />}
                  disabled={joinCode.length < 8}
                >
                  Join Session
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
