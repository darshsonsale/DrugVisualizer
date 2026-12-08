import { createBrowserRouter } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import HomePage from '../pages/HomePage';
import ExplorerPage from '../pages/ExplorerPage';
import LearnPage from '../pages/LearnPage';
import QuizPage from '../pages/QuizPage';
import ReportPage from '../pages/ReportPage';
import ProgressPage from '../pages/ProgressPage';
import AboutPage from '../pages/AboutPage';
import NotFoundPage from '../pages/NotFoundPage';
import AdminContentPage from '../pages/admin/AdminContentPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import LoginPage from '../pages/auth/LoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import { AdminRouteGuard } from '../components/admin/AdminRouteGuard';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'explore',
        element: <ExplorerPage />,
      },
      {
        path: 'learn',
        element: <LearnPage />,
      },
      {
        path: 'quiz',
        element: <QuizPage />,
      },
      {
        path: 'report',
        element: <ReportPage />,
      },
      {
        path: 'progress',
        element: <ProgressPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'about-us',
        element: <AboutPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'signup',
        element: <LoginPage />,
      },
      {
        path: 'forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: 'reset-password',
        element: <ResetPasswordPage />,
      },
      {
        path: 'admin/login',
        element: <AdminLoginPage />,
      },
      {
        path: 'admin/content',
        element: (
          <AdminRouteGuard>
            <AdminContentPage />
          </AdminRouteGuard>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

export default router;
