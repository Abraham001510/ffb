/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BecomeMentorPage, BecomeTutorPage } from './pages/ApplicationPages';
import { LoginPage, SignUpPage } from './pages/AuthPages';
import { CbtPracticePage } from './pages/CbtPracticePage';
import { CommunityPage } from './pages/CommunityPage';
import { ContactPage } from './pages/ContactPage';
import { FindTutorPage } from './pages/FindTutorPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LearningResourcesPage } from './pages/LearningResourcesPage';
import { MentorshipPage } from './pages/MentorshipPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TutorMentorDashboardPage } from './pages/TutorMentorDashboardPage';

function AppRoutes() {
  const { path } = useRouter();
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;

  switch (normalized) {
    case '/':
      return <HomePage />;
    case '/about':
      return <AboutPage />;
    case '/how-it-works':
      return <HowItWorksPage />;
    case '/find-tutor':
      return <FindTutorPage />;
    case '/resources':
      return <LearningResourcesPage />;
    case '/cbt':
      return <CbtPracticePage />;
    case '/mentorship':
      return <MentorshipPage />;
    case '/community':
      return <CommunityPage />;
    case '/become-tutor':
      return <BecomeTutorPage />;
    case '/become-mentor':
      return <BecomeMentorPage />;
    case '/contact':
      return <ContactPage />;
    case '/login':
      return <LoginPage />;
    case '/signup':
      return <SignUpPage />;
    case '/dashboard':
      return <StudentDashboardPage />;
    case '/tutor-dashboard':
    case '/mentor-dashboard':
      return <TutorMentorDashboardPage />;
    case '/admin':
      return <AdminDashboardPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
            <Navbar />
            <main className="flex-1">
              <AppRoutes />
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
