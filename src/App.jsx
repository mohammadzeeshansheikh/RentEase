import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import GoogleMapsProvider from './components/maps/GoogleMapsProvider.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CityProvider } from './context/CityContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import PublicLayout from './components/layout/PublicLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import UserRoute from './routes/UserRoute.jsx';

import HomePage from './pages/public/HomePage.jsx';
import ExplorePropertiesPage from './pages/public/ExplorePropertiesPage.jsx';
import PropertyDetailsPage from './pages/public/PropertyDetailsPage.jsx';
import SavedPropertiesPage from './pages/public/SavedPropertiesPage.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import ContactPage from './pages/public/ContactPage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';

import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';

import AdminOverviewPage from './pages/admin/AdminOverviewPage.jsx';
import AdminPropertiesPage from './pages/admin/AdminPropertiesPage.jsx';
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage.jsx';
import AdminRequestsPage from './pages/admin/AdminRequestsPage.jsx';
import AdminReviewsPage from './pages/admin/AdminReviewsPage.jsx';

import UserOverviewPage from './pages/user/UserOverviewPage.jsx';
import UserRequestsPage from './pages/user/UserRequestsPage.jsx';
import UserFavoritesPage from './pages/user/UserFavoritesPage.jsx';
import UserHistoryPage from './pages/user/UserHistoryPage.jsx';
import UserProfilePage from './pages/user/UserProfilePage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <CityProvider>
          <WishlistProvider>
            <GoogleMapsProvider>
              {mapsQuotaExceeded && (
                <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
                  <span>
                    Google Maps Platform quota reached. If you are the app owner, visit{' '}
                    <a
                      href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-amber-950 hover:text-amber-800"
                    >
                      maps developer site
                    </a>{' '}
                    for instructions to update your account.
                  </span>
                </div>
              )}
              <BrowserRouter>
                <ScrollToTop />
              <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/saved" element={<SavedPropertiesPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route element={<ProtectedRoute redirectTo="/register" />}>
                  <Route path="/properties" element={<ExplorePropertiesPage />} />
                  <Route path="/properties/:id" element={<PropertyDetailsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>

            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<DashboardLayout role="ADMIN" />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="properties" element={<AdminPropertiesPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="requests" element={<AdminRequestsPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
              </Route>
            </Route>

            <Route element={<UserRoute />}>
              <Route path="/user" element={<DashboardLayout role="USER" />}>
                <Route index element={<UserOverviewPage />} />
                <Route path="requests" element={<UserRequestsPage />} />
                <Route path="favorites" element={<UserFavoritesPage />} />
                <Route path="history" element={<UserHistoryPage />} />
                <Route path="profile" element={<UserProfilePage />} />
              </Route>
            </Route>
            </Routes>
              </BrowserRouter>
            </GoogleMapsProvider>
          </WishlistProvider>
        </CityProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
