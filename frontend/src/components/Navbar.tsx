import { useState } from 'react';
import { 
  BrainCircuit, 
  LayoutDashboard, 
  FileText, 
  GraduationCap, 
  Terminal, 
  BookOpen, 
  LogOut
} from 'lucide-react';

interface NavbarProps {
  user: any;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export default function Navbar({ user, activeTab, onTabChange, onLogout }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleLogoutClick = () => {
    setDropdownOpen(false);
    onLogout();
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        
        {/* Logo and Brand */}
        <div className="logo-container">
          <div className="logo-icon-box">
            <BrainCircuit size={20} />
          </div>
          <span className="logo-text">
            Ai<span className="logo-accent">Prep</span>
          </span>
        </div>

        {/* Tab Controls for Navigation */}
        <div className="nav-tabs">
          <button 
            className={`nav-tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => onTabChange('dashboard')}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>
          
          <button 
            className={`nav-tab-button ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => onTabChange('resume')}
          >
            <FileText size={16} />
            <span>Resume Hub</span>
          </button>

          <button 
            className={`nav-tab-button ${activeTab === 'mock' ? 'active' : ''}`}
            onClick={() => onTabChange('mock')}
          >
            <GraduationCap size={16} />
            <span>Mock Interview</span>
          </button>

          <button 
            className={`nav-tab-button ${activeTab === 'coding' ? 'active' : ''}`}
            onClick={() => onTabChange('coding')}
          >
            <Terminal size={16} />
            <span>Code Arena</span>
          </button>

          <button 
            className={`nav-tab-button ${activeTab === 'roadmap' ? 'active' : ''}`}
            onClick={() => onTabChange('roadmap')}
          >
            <BookOpen size={16} />
            <span>Study Planner</span>
          </button>
        </div>

        {/* Profile Avatar Control */}
        <div className="user-menu-container">
          <div className="user-info-text mb-1" style={{ display: 'block' }}>
            <div className="text-sm font-bold">{user?.name || 'Candidate'}</div>
            <div className="text-xs text-secondary">{user?.role || 'Student'}</div>
          </div>

          <div 
            className="avatar" 
            onClick={toggleDropdown}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : 'C'}
          </div>

          {/* Custom Dropdown Menu */}
          <div className={`dropdown-menu ${dropdownOpen ? 'show' : ''}`}>
            <div className="dropdown-item-header">
              <div className="text-sm font-semibold text-primary">{user?.name || 'Candidate'}</div>
              <div className="text-xs text-secondary" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
            
            <button 
              className="dropdown-item danger"
              onClick={handleLogoutClick}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

      </div>
    </nav>
  );
}
