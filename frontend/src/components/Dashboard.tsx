import { useState, useEffect } from 'react';
import { 
  FileText, 
  ClipboardList, 
  BarChart2, 
  Calendar,
  ChevronRight,
  TrendingUp,
  GraduationCap
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar
} from 'recharts';
import axios from 'axios';

interface DashboardProps {
  token: string;
  onNavigate: (tab: string) => void;
  onSelectSession: (sessionId: number) => void;
}

interface DashboardStats {
  totalResumes: number;
  latestAtsScore: number;
  totalInterviews: number;
  averageScore: number;
  skillGraph: Record<string, number>;
}

export default function Dashboard({ token, onNavigate, onSelectSession }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchHistory();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:8080/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:8080/interview/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data.slice(0, 5)); // show latest 5
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  // Convert skillGraph map into chart-friendly format
  const chartData = stats?.skillGraph 
    ? Object.entries(stats.skillGraph).map(([subject, value]) => ({ subject, value, fullMark: 100 }))
    : [];

  return (
    <div className="animate-fade-in">
      
      {/* Welcome Header */}
      <div className="mb-6">
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Your <span style={{ color: 'var(--primary)' }}>Preparation Dashboard</span>
        </h1>
        <p className="text-secondary">
          Track your skills analytics, resume critiques, and mock interview performance.
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-4 mb-6">
        
        {/* ATS Score Card */}
        <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(168, 85, 247, 0.1)', borderRadius: '10px', color: 'var(--primary)', display: 'flex', alignItems: 'center' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="text-xs text-secondary uppercase letter-spacing-1">Latest ATS Score</div>
            <div className="text-xl font-bold">
              {stats?.latestAtsScore ? `${stats.latestAtsScore}%` : 'N/A'}
            </div>
          </div>
        </div>

        {/* Resumes Uploaded Card */}
        <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '10px', color: '#6366f1', display: 'flex', alignItems: 'center' }}>
            <ClipboardList size={24} />
          </div>
          <div>
            <div className="text-xs text-secondary uppercase letter-spacing-1">Resumes Reviewed</div>
            <div className="text-xl font-bold">{stats?.totalResumes || 0}</div>
          </div>
        </div>

        {/* Interviews Completed */}
        <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: '10px', color: 'var(--success)', display: 'flex', alignItems: 'center' }}>
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="text-xs text-secondary uppercase letter-spacing-1">Mock Interviews</div>
            <div className="text-xl font-bold">{stats?.totalInterviews || 0}</div>
          </div>
        </div>

        {/* Average Grade Card */}
        <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(234, 179, 8, 0.1)', borderRadius: '10px', color: 'var(--warning)', display: 'flex', alignItems: 'center' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-xs text-secondary uppercase letter-spacing-1">Average Score</div>
            <div className="text-xl font-bold">
              {stats?.averageScore ? `${stats.averageScore}/10` : '0.0/10'}
            </div>
          </div>
        </div>

      </div>

      {/* Main Analysis Sections */}
      <div className="grid grid-2">
        
        {/* Left: Skill Graph */}
        <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart2 size={20} style={{ color: 'var(--primary)' }} /> Dynamic Skill Profile
          </h3>
          <p className="text-sm text-secondary mb-4">
            Calculated based on your score metrics in mock interview questions.
          </p>

          <div style={{ flexGrow: 1, minHeight: '280px', width: '100%' }}>
            {chartData.length === 0 ? (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <p className="text-sm text-muted">Complete mock interviews to generate your skill profile.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                  <PolarGrid stroke="#2c2e3d" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280' }} />
                  <Radar 
                    name="Skills" 
                    dataKey="value" 
                    stroke="var(--primary)" 
                    fill="var(--primary)" 
                    fillOpacity={0.25} 
                  />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right: Mock History Log & Quick links */}
        <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={20} style={{ color: 'var(--primary)' }} /> Recent Activity Log
          </h3>

          {history.length === 0 ? (
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '16px', padding: '24px 0' }}>
              <p className="text-sm text-secondary" style={{ fontStyle: 'italic' }}>
                No mock interviews recorded yet.
              </p>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => onNavigate('mock')}
              >
                Start Your First Mock
              </button>
            </div>
          ) : (
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {history.map((sess, idx) => {
                  const scoreColor = sess.score >= 7.5 ? 'var(--success)' : sess.score >= 5.0 ? 'var(--warning)' : 'var(--error)';
                  const scoreBg = sess.score >= 7.5 ? 'var(--success-bg)' : sess.score >= 5.0 ? 'var(--warning-bg)' : 'var(--error-bg)';
                  return (
                    <div key={sess.id}>
                      <div 
                        style={{ 
                          padding: '12px 8px',
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                        onClick={() => onSelectSession(sess.id)}
                        className="hover-bg-helper"
                      >
                        <div>
                          <div className="text-sm font-semibold">{sess.targetRole}</div>
                          <div className="text-xs text-secondary mt-1">
                            Difficulty: {sess.difficulty} • Level: {sess.experienceLevel}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span 
                            className="badge" 
                            style={{ 
                              background: scoreBg, 
                              color: scoreColor, 
                              borderColor: 'transparent',
                              fontFamily: 'monospace' 
                            }}
                          >
                            {sess.score}/10
                          </span>
                          <ChevronRight size={16} className="text-secondary" />
                        </div>
                      </div>
                      {idx < history.length - 1 && (
                        <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 0' }}></div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-primary flex-1"
                  onClick={() => onNavigate('mock')}
                >
                  Take Mock Interview
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary flex-1"
                  onClick={() => onNavigate('resume')}
                >
                  Analyze New Resume
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
