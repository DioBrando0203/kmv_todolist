import logo from '../assets/kmv-logo.png'
import styles from './BrandLogo.module.css'

// The KMV logo has white letters, so it always sits on the dark plate (UI-25, --color-brand-plate).
interface BrandLogoProps {
  alt: string
  size?: 'sm' | 'md' | 'lg'
}

export function BrandLogo({ alt, size = 'md' }: BrandLogoProps) {
  return (
    <span className={`${styles.plate} ${styles[size]}`}>
      <img src={logo} alt={alt} width={300} height={100} className={styles.image} />
    </span>
  )
}
