import { lazy } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ROUTES, ALIASES } from './routes';

/** Route-level code splitting driven by the shared route table. */
const lazyPage = (index: number) => lazy(ROUTES[index].load);

const HomePage = lazyPage(0);
const ProceduresPage = lazyPage(1);
const ProcedureDetailPage = lazyPage(2);
const TherapyPage = lazyPage(3);
const PreparationPage = lazyPage(4);
const SafetyPage = lazyPage(5);
const FaqPage = lazyPage(6);
const SearchPage = lazyPage(7);
const LocationsPage = lazyPage(8);
const PracticalPage = lazyPage(9);
const ContactPage = lazyPage(10);
const UpdatesPage = lazyPage(11);
const UpdateDetailPage = lazyPage(12);
const VacanciesPage = lazyPage(13);
const AboutPage = lazyPage(14);
const PrivacyPage = lazyPage(15);
const KnowledgeBasePage = lazyPage(16);
const IsotopeReferencePage = lazyPage(17);
const AcademyPage = lazyPage(18);
const CasesPage = lazyPage(19);
const CaseDetailPage = lazyPage(20);
const IsotopeLabPage = lazyPage(21);
const QuizPage = lazyPage(22);
const NotFoundPage = lazyPage(23);

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <Layout />
      </ErrorBoundary>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'onderzoeken', element: <ProceduresPage /> },
      { path: 'onderzoeken/:slug', element: <ProcedureDetailPage /> },
      { path: 'therapie', element: <TherapyPage /> },
      { path: 'voorbereiding', element: <PreparationPage /> },
      { path: 'veiligheid', element: <SafetyPage /> },
      { path: 'faq', element: <FaqPage /> },
      { path: 'zoeken', element: <SearchPage /> },
      { path: 'locaties', element: <LocationsPage /> },
      { path: 'praktisch', element: <PracticalPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'updates', element: <UpdatesPage /> },
      { path: 'updates/:id', element: <UpdateDetailPage /> },
      { path: 'vacatures', element: <VacanciesPage /> },
      { path: 'over', element: <AboutPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'kennisbank', element: <KnowledgeBasePage /> },
      { path: 'kennisbank/isotopen', element: <IsotopeReferencePage /> },
      { path: 'academie', element: <AcademyPage /> },
      { path: 'academie/casussen', element: <CasesPage /> },
      { path: 'academie/casussen/:id', element: <CaseDetailPage /> },
      { path: 'academie/isotopen', element: <IsotopeLabPage /> },
      { path: 'academie/quiz', element: <QuizPage /> },
      ...ALIASES.map((alias) => ({
        path: alias.path,
        element: <Navigate to={`/${alias.to}`} replace />,
      })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
