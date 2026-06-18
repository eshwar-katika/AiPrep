import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ResumeAnalyzer from './components/ResumeAnalyzer';
import MockInterview from './components/MockInterview';
import CodingSimulator from './components/CodingSimulator';
import StudyPlanner from './components/StudyPlanner';
import Login from './components/Login';
import Register from './components/Register';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  // Load auth state from localStorage on startup
  useEffect(() => {
    const cachedToken = localStorage.getItem('aiprep_token');
    const cachedUser = localStorage.getItem('aiprep_user');
    if (cachedToken && cachedUser) {
      setToken(cachedToken);
      setUser(JSON.parse(cachedUser));
    }
  }, []);

  const handleLoginSuccess = (jwtToken: string, userData: any) => {
    localStorage.setItem('aiprep_token', jwtToken);
    localStorage.setItem('aiprep_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('aiprep_token');
    localStorage.removeItem('aiprep_user');
    setToken(null);
    setUser(null);
    setAuthView('login');
  };

  const handleSelectSessionFromHistory = (_sessionId: number) => {
    // Navigate to mock interview
    setActiveTab('mock');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-default)' }}>
      {token ? (
        <>
          {/* Authenticated Layout */}
          <Navbar 
            user={user} 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            onLogout={handleLogout} 
          />
          
          <main className="container flex-1 py-6">
            {activeTab === 'dashboard' && (
              <Dashboard 
                token={token} 
                onNavigate={setActiveTab} 
                onSelectSession={handleSelectSessionFromHistory}
              />
            )}
            {activeTab === 'resume' && (
              <ResumeAnalyzer token={token} />
            )}
            {activeTab === 'mock' && (
              <MockInterview token={token} />
            )}
            {activeTab === 'coding' && (
              <CodingSimulator />
            )}
            {activeTab === 'roadmap' && (
              <StudyPlanner token={token} />
            )}
          </main>

          {/* Footer */}
          <footer 
            className="py-4 text-center" 
            style={{ 
              backgroundColor: 'var(--bg-navbar)', 
              borderTop: '1px solid var(--border-color)'
            }}
          >
            <span className="text-xs text-muted" style={{ fontFamily: 'monospace' }}>
              AI-Powered Interview Prep Platform v1.0.0 • Connected to Local Engine
            </span>
          </footer>
        </>
      ) : (
        /* Unauthenticated Auth flows */
        <main className="container flex-1 flex justify-center align-center animate-fade-in">
          {authView === 'login' ? (
            <Login 
              onLoginSuccess={handleLoginSuccess} 
              onToggleRegister={() => setAuthView('register')} 
            />
          ) : (
            <Register 
              onRegisterSuccess={() => setAuthView('login')} 
              onToggleLogin={() => setAuthView('login')} 
            />
          )}
        </main>
      )}
    </div>
  );
}
