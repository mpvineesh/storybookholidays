import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout.jsx';
import RequireAuth from '@/components/RequireAuth.jsx';
import LoginPage from '@/pages/LoginPage.jsx';
import DashboardPage from '@/pages/DashboardPage.jsx';
import PackagesPage from '@/pages/PackagesPage.jsx';
import DestinationsPage from '@/pages/DestinationsPage.jsx';
import HotelsPage from '@/pages/HotelsPage.jsx';
import BlogsPage from '@/pages/BlogsPage.jsx';
import RegionsPage from '@/pages/RegionsPage.jsx';
import RegionContentPage from '@/pages/RegionContentPage.jsx';
import AboutContentPage from '@/pages/AboutContentPage.jsx';
import HomeContentPage from '@/pages/HomeContentPage.jsx';
import InquiriesPage from '@/pages/InquiriesPage.jsx';
import TestimonialsPage from '@/pages/TestimonialsPage.jsx';
import TeamMembersPage from '@/pages/TeamMembersPage.jsx';

const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route
      element={
        <RequireAuth>
          <AdminLayout />
        </RequireAuth>
      }
    >
      <Route index element={<DashboardPage />} />
      <Route path="/packages" element={<PackagesPage />} />
      <Route path="/destinations" element={<DestinationsPage />} />
      <Route path="/hotels" element={<HotelsPage />} />
      <Route path="/blog" element={<BlogsPage />} />
      <Route path="/regions" element={<RegionsPage />} />
      <Route path="/region-content" element={<RegionContentPage />} />
      <Route path="/home-content" element={<HomeContentPage />} />
      <Route path="/about-content" element={<AboutContentPage />} />
      <Route path="/testimonials" element={<TestimonialsPage />} />
      <Route path="/team" element={<TeamMembersPage />} />
      <Route path="/inquiries" element={<InquiriesPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
