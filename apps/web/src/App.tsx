import '@/styles/theme.css';
import '@/styles/brand.css';

import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuthStore } from '@/stores/authStore';

import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import DiscoverPage from '@/pages/DiscoverPage';
import MatchesPage from '@/pages/MatchesPage';
import MessagesPage from '@/pages/MessagesPage';
import ChatPage from '@/pages/ChatPage';
import BookingsPage from '@/pages/BookingsPage';
import BookingDetailPage from '@/pages/BookingDetailPage';
import NewBookingPage from '@/pages/NewBookingPage';
import DogProfilesPage from '@/pages/DogProfilesPage';
import OwnerProfilePage from '@/pages/OwnerProfilePage';
import NotificationsPage from '@/pages/NotificationsPage';
import WalkerDashboard from '@/pages/WalkerDashboard';
import WalkerBookingsPage from '@/pages/WalkerBookingsPage';
import WalkerSchedulePage from '@/pages/WalkerSchedulePage';
import WalkerProfilePage from '@/pages/WalkerProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';

function RootRedirect() {
  const currentUser = useAuthStore(s => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'walker') return <Navigate to="/walker/dashboard" replace />;
  return <Navigate to="/discover" replace />;
}

export default function App() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Owner routes */}
        <Route path="/discover" element={
          <ProtectedRoute requiredRole="owner"><DiscoverPage /></ProtectedRoute>
        } />
        <Route path="/matches" element={
          <ProtectedRoute requiredRole="owner"><MatchesPage /></ProtectedRoute>
        } />
        <Route path="/dogs" element={
          <ProtectedRoute requiredRole="owner"><DogProfilesPage /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute requiredRole="owner"><OwnerProfilePage /></ProtectedRoute>
        } />
        <Route path="/bookings" element={
          <ProtectedRoute><BookingsPage /></ProtectedRoute>
        } />
        <Route path="/bookings/new" element={
          <ProtectedRoute requiredRole="owner"><NewBookingPage /></ProtectedRoute>
        } />
        <Route path="/bookings/:id" element={
          <ProtectedRoute><BookingDetailPage /></ProtectedRoute>
        } />

        {/* Shared routes */}
        <Route path="/messages" element={
          <ProtectedRoute><MessagesPage /></ProtectedRoute>
        } />
        <Route path="/messages/:id" element={
          <ProtectedRoute><ChatPage /></ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute><NotificationsPage /></ProtectedRoute>
        } />

        {/* Walker routes */}
        <Route path="/walker/dashboard" element={
          <ProtectedRoute requiredRole="walker"><WalkerDashboard /></ProtectedRoute>
        } />
        <Route path="/walker/bookings" element={
          <ProtectedRoute requiredRole="walker"><WalkerBookingsPage /></ProtectedRoute>
        } />
        <Route path="/walker/schedule" element={
          <ProtectedRoute requiredRole="walker"><WalkerSchedulePage /></ProtectedRoute>
        } />
        <Route path="/walker/profile" element={
          <ProtectedRoute requiredRole="walker"><WalkerProfilePage /></ProtectedRoute>
        } />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </>
  );
}
