import { useState, useTransition } from 'react';
import { useHabitStatistics } from './hooks';
import { PeriodSelector } from './PeriodSelector';
import type { Period } from './types';
import styles from './HabitStatisticsCard.module.css';

interface HabitStatisticsCardProps {
  habitId: string;
}

const CIRCLE_RADIUS = 38;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

function rateLevel(rate: number): 'high' | 'medium' | 'low' {
  if (rate >= 0.7) return 'high';
  if (rate >= 0.4) return 'medium';
  return 'low';
}

export function HabitStatisticsCard({ habitId }: HabitStatisticsCardProps) {
  const [period, setPeriod] = useState<Period>('7d');
  const [isPending, startTransition] = useTransition();

  const { data, isLoading, isError, error } = useHabitStatistics(habitId, period);

  function handlePeriodChange(next: Period) {
    startTransition(() => setPeriod(next));
  }

  const pct = data ? Math.round(data.completionRate * 100) : 0;
  const level = data ? rateLevel(data.completionRate) : 'low';
  const strokeDashoffset =
    CIRCLE_CIRCUMFERENCE - (CIRCLE_CIRCUMFERENCE * pct) / 100;

  return (
    <section className={styles.card} aria-label="Habit completion statistics">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Completion Statistics</h2>
          {data && <p className={styles.habitName}>{data.habitName}</p>}
        </div>
        <PeriodSelector value={period} onChange={handlePeriodChange} />
      </div>

      {isLoading && (
        <div className={styles.rateSection}>
          <div className={`${styles.skeleton} ${styles.skeletonCircle}`} />
          <div>
            <div className={`${styles.skeleton} ${styles.skeletonText}`} />
            <div
              className={`${styles.skeleton} ${styles.skeletonText}`}
              style={{ marginTop: 8 }}
            />
          </div>
        </div>
      )}

      {isError && (
        <p className={styles.errorText} role="alert">
          Failed to load statistics.{' '}
          {error instanceof Error ? error.message : 'Please try again.'}
        </p>
      )}

      {data && (
        <div style={{ opacity: isPending ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
          <div className={styles.rateSection}>
            <div
              className={styles.rateDisplay}
              role="img"
              aria-label={`Completion rate: ${pct}%`}
            >
              <svg
                className={styles.rateCircle}
                width="96"
                height="96"
                viewBox="0 0 96 96"
              >
                <circle
                  className={styles.rateTrack}
                  cx="48"
                  cy="48"
                  r={CIRCLE_RADIUS}
                />
                <circle
                  className={`${styles.rateFill} ${styles[level]}`}
                  cx="48"
                  cy="48"
                  r={CIRCLE_RADIUS}
                  strokeDasharray={CIRCLE_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <span className={styles.rateLabel} aria-hidden="true">
                {pct}%
              </span>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{data.completedCount}</span>
                <span className={styles.statLabel}>Completed</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{data.scheduledCount}</span>
                <span className={styles.statLabel}>Scheduled</span>
              </div>
            </div>
          </div>

          <p className={styles.periodRange}>
            {data.periodStart} – {data.periodEnd}
          </p>
        </div>
      )}
    </section>
  );
}
