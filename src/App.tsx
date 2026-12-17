import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminLayout } from './components/layout/AdminLayout';
import './App.css';

// Root Pages
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { AccessRestrictedPage } from './pages/access-restricted/AccessRestrictedPage';
import { ErrorPage } from './pages/errors/ErrorPage';

// SFS Pages
import { SFSOverviewPage } from './pages/sfs/SFSOverviewPage';
import { SFSBlueprintsPage } from './pages/sfs/SFSBlueprintsPage';
import { SFSEditBlueprintPage } from './pages/sfs/SFSEditBlueprintPage';
import { SFSUploadBlueprintPage } from './pages/sfs/SFSUploadBlueprintPage';
import { SFSCategoriesPage } from './pages/sfs/SFSCategoriesPage';
import { SFSUploadCategoryPage } from './pages/sfs/SFSUploadCategoryPage';
import { SFSUsersPage } from './pages/sfs/SFSUsersPage';
import { SFSNotificationsPage } from './pages/sfs/SFSNotificationsPage';
import { SFSLogsPage } from './pages/sfs/SFSLogsPage';
import { SFSEarningsPage } from './pages/sfs/SFSEarningsPage';

// SkilTrix Pages
import { SkiltrixOverviewPage } from './pages/skiltrix/SkiltrixOverviewPage';
import { SkiltrixInternshipsPage } from './pages/skiltrix/SkiltrixInternshipsPage';
import { SkiltrixCoursesPage } from './pages/skiltrix/SkiltrixCoursesPage';
import { SkiltrixVideosPage } from './pages/skiltrix/SkiltrixVideosPage';
import { SkiltrixCommentsPage } from './pages/skiltrix/SkiltrixCommentsPage';
import { SkiltrixCompaniesPage } from './pages/skiltrix/SkiltrixCompaniesPage';
import { SkiltrixLanguagesPage } from './pages/skiltrix/SkiltrixLanguagesPage';
import { SkiltrixUsersPage } from './pages/skiltrix/SkiltrixUsersPage';
import { SkiltrixSubmissionsPage } from './pages/skiltrix/SkiltrixSubmissionsPage';
import { SkiltrixAiKnowledgePage } from './pages/skiltrix/SkiltrixAiKnowledgePage';
import { SkiltrixEcosystemPage } from './pages/skiltrix/SkiltrixEcosystemPage';
import { SkiltrixCompilerPricingPage } from './pages/skiltrix/SkiltrixCompilerPricingPage';
import { SkiltrixCodingAssessmentsPage } from './pages/skiltrix/SkiltrixCodingAssessmentsPage';
import { SkiltrixRoadmapsPage } from './pages/skiltrix/SkiltrixRoadmapsPage';

// SkilTrix CMS Course Builder Pages
import { CmsCoursesListPage } from './pages/skiltrix/cms/CmsCoursesListPage';
import { CmsPagesListPage } from './pages/skiltrix/cms/CmsPagesListPage';
import { CmsPageBuilderPage } from './pages/skiltrix/cms/CmsPageBuilderPage';
import { CmsMediaLibraryPage } from './pages/skiltrix/cms/CmsMediaLibraryPage';
import { CmsNavigationManagerPage } from './pages/skiltrix/cms/CmsNavigationManagerPage';

// SonicOra Pages
import { SonicoraOverviewPage } from './pages/sonicora/SonicoraOverviewPage';
import { SonicoraMovieUploadPage } from './pages/sonicora/SonicoraMovieUploadPage';
import { SonicoraSongUploadPage } from './pages/sonicora/SonicoraSongUploadPage';
import { SonicoraHeroUploadPage } from './pages/sonicora/SonicoraHeroUploadPage';

// Transport Hub & Krishi
import { TransportHubPage } from './pages/transport_hub/TransportHubPage';
import {
  TransportStationsPage,
  TransportTrainsPage,
  TransportOperatingDaysPage,
  TransportAccommodationsPage,
  TransportTrainAccommodationsPage,
  TransportStopsPage,
} from './pages/transport_hub/TransportModelPages';
import { KrishiPage } from './pages/krishi/KrishiPage';

// Database Manager
import { DatabaseManagerPage } from './pages/database/DatabaseManagerPage';

// Logs Module
import { LogsPage } from './pages/logs/LogsPage';

// Users Module
import { UsersPage } from './pages/users/UsersPage';
import { ContactRequestsPage } from './pages/contacts/ContactRequestsPage';
import { AccountsManagementPage } from './pages/accounts/AccountsManagementPage';
import { AdminNotificationsPage } from './pages/notifications/AdminNotificationsPage';

// User Profile Module
import { UserProfilePage } from './pages/user_profile/UserProfilePage';
import { UserLogActivityPage } from './pages/user_profile/UserLogActivityPage';
import { AuthCallback } from './auth/Callback';

const RequirePrivilege: React.FC<{
  privilege?: string;
  privilegesAny?: string[];
  children: React.ReactElement;
}> = ({ privilege, privilegesAny, children }) => {
  const { isLoading, hasPrivilege, hasAnyPrivilege } = useAuth();
  if (isLoading) return null;
  if (privilege && !hasPrivilege(privilege)) {
    return <Navigate to="/access-restricted" replace />;
  }
  if (privilegesAny && !hasAnyPrivilege(privilegesAny)) {
    return <Navigate to="/access-restricted" replace />;
  }
  return children;
};

const ADMIN_ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard | Ascentracore Admin',
  '/access-restricted': 'Access Restricted | Ascentracore Admin',
  '/error': 'Error | Ascentracore Admin',
  '/auth/callback': 'Signing In... | Ascentracore Admin',
  '/sfs': 'SFS Overview | Ascentracore Admin',
  '/sfs/blueprints': 'SFS Blueprints | Ascentracore Admin',
  '/sfs/planets': 'Planets & Worlds — SFS | Ascentracore Admin',
  '/sfs/mods': 'Mods — SFS | Ascentracore Admin',
  '/sfs/edit_bp': 'Edit Blueprint — SFS | Ascentracore Admin',
  '/sfs/upload_bp': 'Upload Blueprint — SFS | Ascentracore Admin',
  '/sfs/categories': 'Categories — SFS | Ascentracore Admin',
  '/sfs/upload_category': 'Upload Category — SFS | Ascentracore Admin',
  '/sfs/users': 'SFS Users | Ascentracore Admin',
  '/sfs/notifications': 'Push Notifications — SFS | Ascentracore Admin',
  '/sfs/logs': 'SFS System Logs | Ascentracore Admin',
  '/sfs/earnings': 'SFS Earnings & Ad Reports | Ascentracore Admin',
  '/skiltrix': 'SkilTrix Overview | Ascentracore Admin',
  '/skiltrix/internships': 'Internships — SkilTrix | Ascentracore Admin',
  '/skiltrix/courses': 'Courses — SkilTrix | Ascentracore Admin',
  '/skiltrix/videos': 'Lecture Videos — SkilTrix | Ascentracore Admin',
  '/skiltrix/comments': 'Comments — SkilTrix | Ascentracore Admin',
  '/skiltrix/companies': 'Companies Directory — SkilTrix | Ascentracore Admin',
  '/skiltrix/languages': 'Programming Languages — SkilTrix | Ascentracore Admin',
  '/skiltrix/users': 'SkilTrix Users | Ascentracore Admin',
  '/skiltrix/submissions': 'Candidate Submissions — SkilTrix | Ascentracore Admin',
  '/skiltrix/ai-knowledge': 'AI Knowledge Base — SkilTrix | Ascentracore Admin',
  '/skiltrix/compiler-pricing': 'Compiler Pricing — SkilTrix | Ascentracore Admin',
  '/skiltrix/coding-assessments': 'Coding Assessments — SkilTrix | Ascentracore Admin',
  '/skiltrix/roadmaps': 'Learning Roadmaps — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms': 'CMS Courses — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/courses': 'CMS Courses — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/pages': 'CMS Course Pages — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/pages/create': 'Create CMS Page — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/media': 'CMS Media Library — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/navigation': 'Course Navigation Hierarchy — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/drafts': 'Draft Course Pages — SkilTrix | Ascentracore Admin',
  '/skiltrix/cms/published': 'Published Course Pages — SkilTrix | Ascentracore Admin',
  '/sonicora': 'SonicOra Overview | Ascentracore Admin',
  '/sonicora/movie_upload': 'Upload Movie — SonicOra | Ascentracore Admin',
  '/sonicora/song_upload': 'Upload Song — SonicOra | Ascentracore Admin',
  '/sonicora/hero_upload': 'Hero Banner — SonicOra | Ascentracore Admin',
  '/transport-hub': 'Transport Hub Overview | Ascentracore Admin',
  '/transport-hub/stations': 'Stations — Transport Hub | Ascentracore Admin',
  '/transport-hub/trains': 'Trains — Transport Hub | Ascentracore Admin',
  '/transport-hub/operating-days': 'Operating Days — Transport Hub | Ascentracore Admin',
  '/transport-hub/accommodations': 'Accommodations — Transport Hub | Ascentracore Admin',
  '/transport-hub/train-accommodations': 'Train Accommodations — Transport Hub | Ascentracore Admin',
  '/transport-hub/stops': 'Train Stops — Transport Hub | Ascentracore Admin',
  '/krishi': 'Krishi Management | Ascentracore Admin',
  '/database': 'Database Manager | Ascentracore Admin',
  '/logs': 'System Logs & Telemetry | Ascentracore Admin',
  '/logs/errors': 'Error Incidents — System Logs | Ascentracore Admin',
  '/logs/total-activity': 'Total Activity — System Logs | Ascentracore Admin',
  '/users': 'Users Directory | Ascentracore Admin',
  '/accounts': 'Admin Accounts & Privileges | Ascentracore Admin',
  '/accounts/admins': 'Admin Accounts & Privileges | Ascentracore Admin',
  '/notifications': 'Notifications & Work Assignments | Ascentracore Admin',
  '/contacts': 'Contact Inquiries | Ascentracore Admin',
  '/inquiries': 'Contact Inquiries | Ascentracore Admin',
  '/profile': 'Your Profile | Ascentracore Admin',
  '/profile/log-activity': 'Your Log Activity | Ascentracore Admin',
};

const AdminRouteTitle: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (ADMIN_ROUTE_TITLES[clean]) {
      document.title = ADMIN_ROUTE_TITLES[clean];
    } else if (clean.startsWith('/skiltrix/cms/pages/')) {
      document.title = 'Edit CMS Page — SkilTrix | Ascentracore Admin';
    } else {
      document.title = 'Admin | Ascentracore Solutions';
    }
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AdminRouteTitle />
          <Routes>
            {/* Standalone full-screen pages */}
            <Route path="/access-restricted" element={<AccessRestrictedPage />} />
            <Route path="/error" element={<ErrorPage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Admin App Shell with Topbar & Collapsible Dynamic Sidebars */}
            <Route element={<AdminLayout />}>
              {/* Main Admin Dashboard */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/notifications" element={<AdminNotificationsPage />} />

              {/* SFS Module Routes */}
              <Route path="/sfs" element={<RequirePrivilege privilege="can_manage_sfs"><SFSOverviewPage /></RequirePrivilege>} />
              <Route path="/sfs/blueprints" element={<RequirePrivilege privilege="can_manage_sfs"><SFSBlueprintsPage /></RequirePrivilege>} />
              <Route path="/sfs/planets" element={<RequirePrivilege privilege="can_manage_sfs"><SFSBlueprintsPage filterType="planet" pageTitle="Planets & Worlds" /></RequirePrivilege>} />
              <Route path="/sfs/mods" element={<RequirePrivilege privilege="can_manage_sfs"><SFSBlueprintsPage filterType="mod" pageTitle="Mods" /></RequirePrivilege>} />
              <Route path="/sfs/edit_bp" element={<RequirePrivilege privilege="can_manage_sfs"><SFSEditBlueprintPage /></RequirePrivilege>} />
              <Route path="/sfs/upload_bp" element={<RequirePrivilege privilege="can_manage_sfs"><SFSUploadBlueprintPage /></RequirePrivilege>} />
              <Route path="/sfs/categories" element={<RequirePrivilege privilege="can_manage_sfs"><SFSCategoriesPage /></RequirePrivilege>} />
              <Route path="/sfs/upload_category" element={<RequirePrivilege privilege="can_manage_sfs"><SFSUploadCategoryPage /></RequirePrivilege>} />
              <Route path="/sfs/users" element={<RequirePrivilege privilege="can_manage_sfs"><SFSUsersPage /></RequirePrivilege>} />
              <Route path="/sfs/notifications" element={<RequirePrivilege privilege="can_manage_sfs"><SFSNotificationsPage /></RequirePrivilege>} />
              <Route path="/sfs/logs" element={<RequirePrivilege privilege="can_manage_sfs"><SFSLogsPage /></RequirePrivilege>} />
              <Route path="/sfs/earnings" element={<RequirePrivilege privilege="can_manage_sfs"><SFSEarningsPage /></RequirePrivilege>} />

              {/* SkilTrix Module Routes */}
              <Route path="/skiltrix" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixOverviewPage /></RequirePrivilege>} />
              <Route path="/skiltrix/internships" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixInternshipsPage /></RequirePrivilege>} />
              <Route path="/skiltrix/courses" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixCoursesPage /></RequirePrivilege>} />
              <Route path="/skiltrix/videos" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixVideosPage /></RequirePrivilege>} />
              <Route path="/skiltrix/comments" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixCommentsPage /></RequirePrivilege>} />
              <Route path="/skiltrix/companies" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixCompaniesPage /></RequirePrivilege>} />
              <Route path="/skiltrix/languages" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixLanguagesPage /></RequirePrivilege>} />
              <Route path="/skiltrix/users" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixUsersPage /></RequirePrivilege>} />
              <Route path="/skiltrix/submissions" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixSubmissionsPage /></RequirePrivilege>} />
              <Route path="/skiltrix/ai-knowledge" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixAiKnowledgePage /></RequirePrivilege>} />
              <Route path="/skiltrix/ecosystem" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixEcosystemPage /></RequirePrivilege>} />
              <Route path="/skiltrix/compiler-pricing" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixCompilerPricingPage /></RequirePrivilege>} />
              <Route path="/skiltrix/coding-assessments" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixCodingAssessmentsPage /></RequirePrivilege>} />
              <Route path="/skiltrix/roadmaps" element={<RequirePrivilege privilegesAny={['can_manage_skiltrix', 'can_manage_courses']}><SkiltrixRoadmapsPage /></RequirePrivilege>} />

              {/* SkilTrix CMS Course Builder Routes */}
              <Route path="/skiltrix/cms" element={<RequirePrivilege privilege="can_manage_cms"><CmsCoursesListPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/courses" element={<RequirePrivilege privilege="can_manage_cms"><CmsCoursesListPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/pages" element={<RequirePrivilege privilege="can_manage_cms"><CmsPagesListPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/pages/create" element={<RequirePrivilege privilege="can_manage_cms"><CmsPageBuilderPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/pages/:pageId" element={<RequirePrivilege privilege="can_manage_cms"><CmsPageBuilderPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/media" element={<RequirePrivilege privilege="can_manage_cms"><CmsMediaLibraryPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/navigation" element={<RequirePrivilege privilege="can_manage_cms"><CmsNavigationManagerPage /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/drafts" element={<RequirePrivilege privilege="can_manage_cms"><CmsPagesListPage initialStatusFilter="draft" pageTitle="Draft Course Pages" /></RequirePrivilege>} />
              <Route path="/skiltrix/cms/published" element={<RequirePrivilege privilege="can_manage_cms"><CmsPagesListPage initialStatusFilter="published" pageTitle="Published Course Pages" /></RequirePrivilege>} />

              {/* SonicOra Module Routes */}
              <Route path="/sonicora" element={<RequirePrivilege privilege="can_manage_sonicora"><SonicoraOverviewPage /></RequirePrivilege>} />
              <Route path="/sonicora/movie_upload" element={<RequirePrivilege privilege="can_manage_sonicora"><SonicoraMovieUploadPage /></RequirePrivilege>} />
              <Route path="/sonicora/song_upload" element={<RequirePrivilege privilege="can_manage_sonicora"><SonicoraSongUploadPage /></RequirePrivilege>} />
              <Route path="/sonicora/hero_upload" element={<RequirePrivilege privilege="can_manage_sonicora"><SonicoraHeroUploadPage /></RequirePrivilege>} />

              {/* Transport Hub & Krishi Routes */}
              <Route path="/transport-hub" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportHubPage /></RequirePrivilege>} />
              <Route path="/transport-hub/stations" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportStationsPage /></RequirePrivilege>} />
              <Route path="/transport-hub/trains" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportTrainsPage /></RequirePrivilege>} />
              <Route path="/transport-hub/operating-days" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportOperatingDaysPage /></RequirePrivilege>} />
              <Route path="/transport-hub/accommodations" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportAccommodationsPage /></RequirePrivilege>} />
              <Route path="/transport-hub/train-accommodations" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportTrainAccommodationsPage /></RequirePrivilege>} />
              <Route path="/transport-hub/stops" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><TransportStopsPage /></RequirePrivilege>} />
              <Route path="/krishi" element={<RequirePrivilege privilegesAny={['can_manage_admins', 'can_manage_database']}><KrishiPage /></RequirePrivilege>} />

              {/* Database Manager Routes */}
              <Route path="/database" element={<RequirePrivilege privilege="can_manage_database"><DatabaseManagerPage /></RequirePrivilege>} />

              {/* Logs Module Routes */}
              <Route path="/logs" element={<RequirePrivilege privilege="can_view_logs"><LogsPage /></RequirePrivilege>} />
              <Route path="/logs/errors" element={<RequirePrivilege privilege="can_view_logs"><LogsPage /></RequirePrivilege>} />
              <Route path="/logs/total-activity" element={<RequirePrivilege privilege="can_view_logs"><LogsPage /></RequirePrivilege>} />

              {/* Users Directory Routes */}
              <Route path="/users" element={<RequirePrivilege privilege="can_manage_users"><UsersPage /></RequirePrivilege>} />

              {/* Accounts & Admin Privileges Module */}
              <Route path="/accounts" element={<RequirePrivilege privilege="can_manage_admins"><AccountsManagementPage /></RequirePrivilege>} />
              <Route path="/accounts/admins" element={<RequirePrivilege privilege="can_manage_admins"><AccountsManagementPage /></RequirePrivilege>} />

              {/* Contact Requests & Inquiries Routes */}
              <Route path="/contacts" element={<RequirePrivilege privilege="can_manage_inquiries"><ContactRequestsPage /></RequirePrivilege>} />
              <Route path="/inquiries" element={<RequirePrivilege privilege="can_manage_inquiries"><ContactRequestsPage /></RequirePrivilege>} />

              {/* User Profile & Audit Trail Routes */}
              <Route path="/profile" element={<UserProfilePage />} />
              <Route path="/profile/log-activity" element={<UserLogActivityPage />} />

              {/* 404 Fallback within layout */}
              <Route path="*" element={<ErrorPage code={404} title="404 - Page Not Found" message="The requested admin page does not exist." />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
