import { createBrowserRouter, RouterProvider, Outlet, useParams } from 'react-router-dom';
import { StatisticsSummaryCard, HabitStatisticsCard } from './features/statistics';
import { TodayDashboard } from './features/habits';

function DashboardPage() {
  return (
    <main style={{ padding: '1.5rem', maxWidth: 960, margin: '0 auto' }}>
      <h1>Dashboard</h1>
      <TodayDashboard />
      <div style={{ marginTop: '1.5rem' }}>
        <StatisticsSummaryCard />
      </div>
    </main>
  );
}

function HabitDetailPage() {
  const { habitId } = useParams<{ habitId: string }>();
  return (
    <main style={{ padding: '1.5rem', maxWidth: 960, margin: '0 auto' }}>
      <h1>Habit Detail</h1>
      <HabitStatisticsCard habitId={habitId!} />
    </main>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Outlet />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'habits/:habitId', element: <HabitDetailPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
