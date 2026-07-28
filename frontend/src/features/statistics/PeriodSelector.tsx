import { type Period, PERIOD_LABELS, ALL_PERIODS } from './types';
import styles from './PeriodSelector.module.css';

interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period) => void;
}

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Statistics period"
      className={styles.group}
    >
      {ALL_PERIODS.map((period) => (
        <button
          key={period}
          role="radio"
          aria-checked={value === period}
          className={`${styles.button}${value === period ? ` ${styles.active}` : ''}`}
          onClick={() => onChange(period)}
        >
          {PERIOD_LABELS[period]}
        </button>
      ))}
    </div>
  );
}
