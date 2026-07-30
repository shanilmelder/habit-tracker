import { useTodayDashboard } from './hooks';
import { HabitRow } from './HabitRow';
import styles from './TodayDashboard.module.css';

function formatDateLabel(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export function TodayDashboard() {
  const { data, isLoading, isError, error } = useTodayDashboard();

  const completedCount = data?.habits.filter((h) => h.completedToday).length ?? 0;
  const totalCount = data?.habits.length ?? 0;

  return (
    <section className={styles.section} aria-label="Today's habits">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Today's Habits</h2>
          {data && (
            <p className={styles.dateLabel}>{formatDateLabel(data.date)}</p>
          )}
        </div>
        {data && totalCount > 0 && (
          <div
            className={styles.progressBadge}
            aria-label={`${completedCount} of ${totalCount} completed`}
          >
            <span className={styles.progressCount}>
              {completedCount}
              <span className={styles.progressTotal}>/{totalCount}</span>
            </span>
          </div>
        )}
      </div>

      {isLoading && (
        <ul className={styles.list} aria-busy="true">
          {[1, 2, 3].map((i) => (
            <li key={i} className={styles.skeletonRow}>
              <div className={`${styles.skeleton} ${styles.skeletonBtn}`} />
              <div className={styles.skeletonInfo}>
                <div className={`${styles.skeleton} ${styles.skeletonName}`} />
                <div className={`${styles.skeleton} ${styles.skeletonCat}`} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {isError && (
        <p className={styles.errorText} role="alert">
          Failed to load habits.{' '}
          {error instanceof Error ? error.message : 'Please try again.'}
        </p>
      )}

      {data && data.habits.length === 0 && (
        <p className={styles.empty}>No habits scheduled for today.</p>
      )}

      {data && data.habits.length > 0 && (
        <ul className={styles.list}>
          {data.habits.map((habit) => (
            <HabitRow key={habit.id} habit={habit} />
          ))}
        </ul>
      )}
    </section>
  );
}
