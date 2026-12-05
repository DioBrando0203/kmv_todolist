import styles from './SegmentedControl.module.css'

// UI-34: options with a counter, built as a native radio group so arrow keys move between them.
export interface Segment {
  value: string
  label: string
  count?: number
}

interface SegmentedControlProps {
  name: string
  legend: string
  options: Segment[]
  value: string
  onChange: (value: string) => void
}

export function SegmentedControl({ name, legend, options, value, onChange }: SegmentedControlProps) {
  return (
    <fieldset className={styles.group}>
      <legend className="visually-hidden">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            className={styles.input}
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className={styles.face}>
            {option.label}
            {option.count !== undefined && <span className={`${styles.count} tabular`}>{option.count}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
