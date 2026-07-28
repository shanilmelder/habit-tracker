import { useState, useTransition } from 'react';
import { useStatisticsSummary } from './hooks';
import { PeriodSelector } from './PeriodSelector';
import type { HabitStatistics, Period } from './types';
import styles from './StatisticsSummaryCard.module.css';

function rateLevel(rate: number): 'high' | 'medium' | 'low' {
  if (rate >= 0.7) return 'high';
  if (rate >= 0.4) return 'medium';
  return 'low';
}

function formatPct(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

function HabitRateRow({ habit }: { habit: HabitStatistics }) {
  const level = rateLevel(habit.completionRate);
  const pct = Math.round(habit.completionRate * 100);
  return (
    <li className={styles.habitRow}>
      <span className={styles.habitName} title={habit.habitName}>
        {habit.habitName}
      </span>
      <div className={styles.habitRateBar}>
        <div className={styles.barTrack} aria-hidden="true">
          <div
            className={`${styles.barFill} ${styles[level]}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={styles.habitRateText}>{formatPct(habit.completionRate)}</span>
      </div>
    </li>
  );
}

export function StatisticsSummaryCard() {
  const [period, setPeriod] = useState<Period>('7d');
  const [isPending, startTransition] = useTransition();

  const { data, isLoading, isError, error } = useStatisticsSummary(period);

  function handlePeriodChange(next: Period) {
    startTransition(() => setPeriod(next));
  }

  return (
    <section className={styles.card} aria-label="Completion statistics summary">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Completion Statistics</h2>
          <p className={styles.subtitle}>
            {data
              ? `${data.habitCount} active habit${data.habitCount !== 1 ? 's' : ''}`
              : ' '}
          </p>
        </div>
        <PeriodSelector value={period} onChange={handlePeriodChange} />
      </div>

      {isLoading && (
        <>
          <div className={`${styles.skeleton} ${styles.skeletonRate}`} />
          <div className={`${styles.skeleton} ${styles.skeletonText}`} />
        </>
      )}

      {isError && (
        <p className={styles.errorText} role="alert">
          Failed to load statistics.{' '}
          {error instanceof Error ? error.message : 'Please try again.'}
        </p>
      )}

      {data && (
        <div style={{ opacity: isPending ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
          <div className={styles.overallRate}>
            <span
              className={styles.rateValue}
              aria-live="polite"
              aria-label={`Overall completion rate: ${formatPct(data.overallCompletionRate)}`}
            >
              {formatPct(data.overallCompletionRate)}
            </span>
            <span className={styles.rateMeta}>overall completion</span>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{data.totalCompleted}</span>
              <span className={styles.statLabel}>Completed</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{data.totalScheduled}</span>
              <span className={styles.statLabel}>Scheduled</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{data.habitCount}</span>
              <span className={styles.statLabel}>Habits</span>
            </div>
          </div>

          {data.habits.length > 0 && (
            <>
              <hr className={styles.divider} />
              <p className={styles.habitListTitle}>Per-habit breakdown</p>
              <ul className={styles.habitList} aria-label="Per-habit completion rates">
                {data.habits.map((habit) => (
                  <HabitRateRow key={habit.habitId} habit={habit} />
                ))}
              </ul>
            </>
          )}

          {data.habits.length === 0 && (
            <p className={styles.empty}>No active habits to display.</p>
          )}
        </div>
      )}
    </section>
  );
}
