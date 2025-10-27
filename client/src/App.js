import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navigation from './components/Navigation';
import AdminLogin from './components/AdminLogin';
import Events from './pages/Events';
import AddEvent from './pages/AddEvent';
import Music from './pages/Music';
import UploadMusic from './pages/UploadMusic';
import Contact from './pages/Contact';

function ProtectedRoute({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/admin-login" />;
}

function AppRoutes() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Events />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route 
          path="/add-event" 
          element={
            <ProtectedRoute>
              <AddEvent />
            </ProtectedRoute>
          } 
        />
        <Route path="/music" element={<Music />} />
        <Route 
          path="/upload-music" 
          element={
            <ProtectedRoute>
              <UploadMusic />
            </ProtectedRoute>
          } 
        />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
