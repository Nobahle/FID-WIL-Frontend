import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { StudentDashboard } from './components/StudentDashboard';
import { BusinessDashboard } from './components/BusinessDashboard';
import { CoordinatorDashboard } from './components/CoordinatorDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LandingPage } from './components/LandingPage';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'register' | 'dashboard'>('landing');
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    // Check for existing session
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setAccessToken(storedToken);
      setUser(JSON.parse(storedUser));
      setCurrentView('dashboard');
    }
  }, []);

  const handleLogin = (token: string, userData: any) => {
    setAccessToken(token);
    setUser(userData);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setCurrentView('landing');
  };

  const handleRegisterSuccess = () => {
    setCurrentView('login');
  };

  if (currentView === 'landing') {
    return (
      <>
        <LandingPage 
          onLogin={() => setCurrentView('login')}
          onRegister={() => setCurrentView('register')}
        />
        <Toaster />
      </>
    );
  }

  if (currentView === 'login') {
    return (
      <>
        <LoginPage 
          onLoginSuccess={handleLogin}
          onNavigateToRegister={() => setCurrentView('register')}
          onBack={() => setCurrentView('landing')}
        />
        <Toaster />
      </>
    );
  }

  if (currentView === 'register') {
    return (
      <>
        <RegisterPage 
          onRegisterSuccess={handleRegisterSuccess}
          onNavigateToLogin={() => setCurrentView('login')}
          onBack={() => setCurrentView('landing')}
        />
        <Toaster />
      </>
    );
  }

  if (currentView === 'dashboard' && user) {
    if (user.role === 'student') {
      return (
        <>
          <StudentDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} />
          <Toaster />
        </>
      );
    }
    
    if (user.role === 'business') {
      return (
        <>
          <BusinessDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} />
          <Toaster />
        </>
      );
    }
    
    if (user.role === 'wil_coordinator') {
      return (
        <>
          <CoordinatorDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} />
          <Toaster />
        </>
      );
    }
    
    if (user.role === 'admin') {
      return (
        <>
          <AdminDashboard user={user} accessToken={accessToken!} onLogout={handleLogout} />
          <Toaster />
        </>
      );
    }
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p>Loading...</p>
        </div>
      </div>
      <Toaster />
    </>
  );
}
