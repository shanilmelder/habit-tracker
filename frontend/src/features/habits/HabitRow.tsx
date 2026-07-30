import { useToggleCompletion } from './hooks';
import type { TodayHabit } from './types';
import styles from './HabitRow.module.css';

interface HabitRowProps {
  habit: TodayHabit;
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 10l4.5 4.5L16 6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HabitRow({ habit }: HabitRowProps) {
  const { mutate, isPending, isError } = useToggleCompletion();

  function handleToggle() {
    mutate({ habitId: habit.id, currentlyCompleted: habit.completedToday });
  }

  return (
    <li className={`${styles.row} ${habit.completedToday ? styles.rowCompleted : ''}`}>
      <button
        type="button"
        className={`${styles.toggleBtn} ${habit.completedToday ? styles.toggleBtnCompleted : ''} ${isPending ? styles.toggleBtnPending : ''}`}
        onClick={handleToggle}
        disabled={isPending}
        aria-label={
          habit.completedToday
            ? `Mark "${habit.name}" incomplete`
            : `Mark "${habit.name}" complete`
        }
        aria-pressed={habit.completedToday}
      >
        {habit.completedToday && <CheckIcon />}
        {isPending && <span className={styles.spinner} aria-hidden="true" />}
      </button>

      <div className={styles.info}>
        <span className={`${styles.name} ${habit.completedToday ? styles.nameCompleted : ''}`}>
          {habit.name}
        </span>
        {habit.category && (
          <span className={styles.category}>{habit.category.name}</span>
        )}
        {isError && (
          <span role="alert" className={styles.errorMsg}>
            Failed to save — please try again
          </span>
        )}
      </div>

      {habit.currentStreak > 0 && (
        <div
          className={styles.streak}
          aria-label={`${habit.currentStreak} day streak`}
        >
          <span className={styles.streakCount}>{habit.currentStreak}</span>
          <span className={styles.streakLabel} aria-hidden="true">
            {habit.currentStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      )}
    </li>
  );
}
