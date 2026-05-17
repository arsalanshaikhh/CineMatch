import Icon from '@/components/atoms/Icon'
import Button from '@/components/atoms/Button'
import styles from './InviteCodeDisplay.module.css'

export interface InviteCodeDisplayProps {
  code: string
  onCopy: () => void
  onCopyLink: () => void
}

export default function InviteCodeDisplay({ code, onCopy, onCopyLink }: InviteCodeDisplayProps) {
  return (
    <div className={styles.wrapper}>
      <p className={styles.label}>Share this code with your partner</p>
      <div className={styles.codeBlock}>
        <span className={styles.code}>{code.toUpperCase()}</span>
        <button
          type="button"
          className={styles.copyBtn}
          onClick={onCopy}
          aria-label="Copy code"
          title="Copy code"
        >
          <Icon name="copy" size={18} />
        </button>
      </div>
      <Button
        variant="ghost"
        size="sm"
        fullWidth={false}
        icon={<Icon name="link" size={14} />}
        onClick={onCopyLink}
      >
        Copy invite link
      </Button>
    </div>
  )
}
