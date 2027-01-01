import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { APP_ROUTES } from './lib/router';

/**
 * The route table comes from `APP_ROUTES`, which is derived from `ROUTES`.
 * Deriving it matters: the previous hand-written list of numbered lazy pages broke
 * silently whenever a route was inserted, because every index after it shifted.
 */
const router = createBrowserRouter(
  [
    {
      path: '/',
      element: (
        <ErrorBoundary>
          <Layout />
        </ErrorBoundary>
      ),
      children: APP_ROUTES.map((route) => {
        if (route.kind === 'index') return { index: true as const, element: <route.element /> };
        if (route.kind === 'alias')
          return { path: route.path, element: <Navigate to={`/${route.to}`} replace /> };
        return { path: route.path, element: <route.element /> };
      }),
    },
  ],
  { basename: import.meta.env.BASE_URL }
);

export function App() {
  return <RouterProvider router={router} />;
}
