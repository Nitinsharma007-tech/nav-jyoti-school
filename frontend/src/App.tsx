import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { TopBar } from './components/common/TopBar';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ScrollToTop } from './components/common/ScrollToTop';
import { ScrollProgressBar } from './components/common/MotionPrimitives';
import { SchoolSettingsProvider } from './context/SchoolSettingsContext';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { DirectorMessagePage } from './pages/DirectorMessagePage';
import { PrincipalMessagePage } from './pages/PrincipalMessagePage';
import { VisionMissionPage } from './pages/VisionMissionPage';
import { FacultyPage } from './pages/FacultyPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AnnualCalendarPage } from './pages/AnnualCalendarPage';
import { MeritoriousStudentsPage } from './pages/MeritoriousStudentsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { AdmissionProcedurePage } from './pages/AdmissionProcedurePage';
import { AdmissionEnquiryPage } from './pages/AdmissionEnquiryPage';
import { NewsNoticesPage } from './pages/NewsNoticesPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsConditionsPage } from './pages/TermsConditionsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <SchoolSettingsProvider>
    <MotionConfig reducedMotion="user">
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!isAdminRoute && <ScrollProgressBar />}
      
      {/* Show Public Header only on non-admin routes */}
      {!isAdminRoute && (
        <>
          <TopBar />
          <Navbar />
        </>
      )}

      {/* Main Page Body */}
      <main className="flex-1">
        <Routes>
          {/* Main Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* About Us Inner Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/director-message" element={<DirectorMessagePage />} />
          <Route path="/principal-message" element={<PrincipalMessagePage />} />
          <Route path="/vision-mission" element={<VisionMissionPage />} />
          <Route path="/faculty" element={<FacultyPage />} />

          {/* Academics */}
          <Route path="/academics" element={<AcademicsPage />} />
          <Route path="/academics/annual-calendar" element={<AnnualCalendarPage />} />
          <Route path="/academics/achievers" element={<MeritoriousStudentsPage />} />

          {/* Facilities */}
          <Route path="/facilities" element={<FacilitiesPage />} />

          {/* Admissions */}
          <Route path="/admissions/procedure" element={<AdmissionProcedurePage />} />
          <Route path="/admissions/enquiry" element={<AdmissionEnquiryPage />} />

          {/* News & Events */}
          <Route path="/news" element={<NewsNoticesPage />} />
          <Route path="/events" element={<EventsPage />} />

          {/* Gallery */}
          <Route path="/gallery" element={<GalleryPage />} />

          {/* Contact */}
          <Route path="/contact" element={<ContactPage />} />

          {/* Legal Pages */}
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-conditions" element={<TermsConditionsPage />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Show Public Footer only on non-admin routes */}
      {!isAdminRoute && <Footer />}
    </div>
    </MotionConfig>
    </SchoolSettingsProvider>
  );
};

export function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
