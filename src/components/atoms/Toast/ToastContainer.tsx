import { useToastStore } from '@/store/toastStore'
import Toast from './Toast'
import styles from './Toast.module.css'

export default function ToastContainer() {
  const { items, remove } = useToastStore()

  return (
    <div className={styles.container} aria-label="Notifications">
      {items.map((item) => (
        <Toast key={item.id} {...item} onDismiss={remove} />
      ))}
    </div>
  )
}
