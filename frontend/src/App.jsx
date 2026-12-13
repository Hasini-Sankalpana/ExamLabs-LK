import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { ROLES } from './lib/roles';
import ProtectedRoute from './routes/ProtectedRoute';
import SiteLayout from './layouts/SiteLayout';
import StudentLayout from './layouts/StudentLayout';
import Loader from './components/Loader/Loader';

// Public pages
import Home from './pages/Home/Home';
const AboutUs = lazy(() => import('./pages/AboutUs/AboutUs'));
const Contact = lazy(() => import('./pages/Contact/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy/PrivacyPolicy'));
const Subjects = lazy(() => import('./pages/Subjects/Subjects'));
const Subject = lazy(() => import('./pages/Subject/Subject'));

// Signed-in pages
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Exams = lazy(() => import('./pages/Exams/Exams'));
const GetExam = lazy(() => import('./pages/GetExam/GetExam'));
const Favorites = lazy(() => import('./pages/Favorites/Favorites'));
const Settings = lazy(() => import('./pages/Settings/Settings'));

// Admin panel: loaded only when an admin opens it.
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const AdminOverview = lazy(() => import('./admin/pages/Overview/Overview'));
const AdminContentForm = lazy(() => import('./admin/pages/ContentForm/ContentForm'));
const AdminContentList = lazy(() => import('./admin/pages/ContentList/ContentList'));

export default function App() {
  return (
    <Suspense fallback={<Loader fullPage />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="aboutus" element={<AboutUs />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="subjects/:subject" element={<Subject />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<StudentLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="exams" element={<Exams />} />
            <Route path="exams/:id" element={<GetExam />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="admin" element={<ProtectedRoute role={ROLES.ADMIN} />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="content" element={<AdminContentList />} />
            <Route path="content/new" element={<AdminContentForm />} />
            <Route path="content/:id/edit" element={<AdminContentForm />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
