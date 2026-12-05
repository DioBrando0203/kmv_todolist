import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

import styles from './IconButton.module.css'

// UI-53: square button with only an icon. The label is mandatory: it becomes aria-label and title.
interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  icon: ReactNode
  size?: 'sm' | 'lg'
  ref?: Ref<HTMLButtonElement>
}

export function IconButton({ label, icon, size = 'sm', className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[size]} ${className ?? ''}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      {icon}
    </button>
  )
}
