import type { InputHTMLAttributes, ReactNode } from 'react'

import styles from './Checkbox.module.css'

// UI-33: native checkbox with its label on the right; 24 px target inside a 32 px row.
interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={`${styles.checkbox} ${className ?? ''}`}>
      <input type="checkbox" className={styles.input} {...rest} />
      <span>{label}</span>
    </label>
  )
}

/** Fieldset with a visible legend for a group of checkboxes. */
export function CheckboxGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      {children}
    </fieldset>
  )
}
