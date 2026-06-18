import { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Flag
} from 'lucide-react';
import axios from 'axios';

interface StudyPlannerProps {
  token: string;
}

interface WeekPlan {
  title: string;
  topics: string[];
}

interface PlanReport {
  id: number;
  targetRole: string;
  currentLevel: string;
  content: Record<string, WeekPlan>;
  createdAt: string;
}

export default function StudyPlanner({ token }: StudyPlannerProps) {
  const [role, setRole] = useState('Java Full Stack Developer');
  const [level, setLevel] = useState('Intermediate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanReport | null>(null);
  
  // Local state to keep track of completed topics
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchLatestPlan();
  }, []);

  const fetchLatestPlan = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/studyplan/latest', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && res.data.id) {
        setPlan(res.data);
      }
    } catch (err) {
      console.error("Error fetching latest plan:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('http://localhost:8080/studyplan/generate', {
        targetRole: role,
        currentLevel: level
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlan(res.data);
      setCompletedTopics({});
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to generate study plan. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTopic = (topicKey: string) => {
    setCompletedTopics(prev => ({
      ...prev,
      [topicKey]: !prev[topicKey]
    }));
  };

  const getCompletionPercentage = () => {
    if (!plan) return 0;
    let total = 0;
    let completed = 0;

    Object.values(plan.content).forEach(week => {
      week.topics.forEach(topic => {
        total++;
        if (completedTopics[topic]) {
          completed++;
        }
      });
    });

    return total === 0 ? 0 : Math.round((completed / total) * 100);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Personalized <span style={{ color: 'var(--primary)' }}>Preparation Roadmap</span>
        </h1>
        <p className="text-secondary">
          Generate an AI-customized week-by-week study plan to master your target role.
        </p>
      </div>

      {error && <div className="alert alert-error mb-6">{error}</div>}

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '50vh', gap: '12px' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '4px' }}></div>
          <div className="text-sm font-semibold">Assembling roadmap syllabus...</div>
        </div>
      )}

      {!loading && !plan && (
        <div className="card" style={{ maxWidth: '500px', margin: '32px auto 0', padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ padding: '8px', backgroundColor: 'rgba(168, 85, 247, 0.1)', color: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
              <BookOpen size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Create Study Plan</h2>
              <p className="text-xs text-secondary">Formulate custom weekly roadmap modules</p>
            </div>
          </div>

          <form onSubmit={handleGenerate}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">Target Role</label>
                <input
                  type="text"
                  className="input-field"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Java Full Stack Developer, React Engineer"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Current Level</label>
                <select
                  className="input-field select-field"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="Beginner">Beginner (No past experience)</option>
                  <option value="Intermediate">Intermediate (Have basic concepts)</option>
                  <option value="Advanced">Advanced (Deep knowledge)</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full mt-2"
              >
                Generate Plan
              </button>
            </div>
          </form>
        </div>
      )}

      {!loading && plan && (
        <div className="grid grid-cols-12 gap-6">
          
          {/* Left: Metadata & Progress Card */}
          <div className="span-4" style={{ gridColumn: 'span 4 / span 4', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div className="card" style={{ padding: '24px' }}>
              <h3 className="mb-2" style={{ fontSize: '1.1rem' }}>Active Goal</h3>
              <div className="text-lg font-bold" style={{ color: 'var(--primary)', marginBottom: '4px' }}>
                {plan.targetRole}
              </div>
              <p className="text-xs text-secondary mb-4">
                Level: {plan.currentLevel} • Started: {new Date(plan.createdAt).toLocaleDateString()}
              </p>
              
              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '16px 0' }}></div>

              {/* Progress Stats */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px' }}>
                <div style={{ position: 'relative', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="56" height="56" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="var(--secondary)"
                      strokeWidth="3.5"
                      strokeDasharray={`${getCompletionPercentage()}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div style={{ position: 'absolute', fontSize: '0.85rem', fontWeight: 800 }}>
                    {getCompletionPercentage()}%
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold">Syllabus Coverage</div>
                  <div className="text-xs text-secondary mt-0.5">Check off topics as you study!</div>
                </div>
              </div>
            </div>

            {/* Reset button card */}
            <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
              <p className="text-sm text-secondary mb-4">
                Want to target a different role or experience level?
              </p>
              <button 
                type="button" 
                className="btn btn-secondary btn-full"
                onClick={() => setPlan(null)}
              >
                Change Goal Plan
              </button>
            </div>

          </div>

          {/* Right: Week Roadmap Timeline */}
          <div className="span-8" style={{ gridColumn: 'span 8 / span 8', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {Object.entries(plan.content).map(([weekKey, weekData]) => (
              <div 
                key={weekKey}
                className="card"
                style={{ padding: '24px', background: 'rgba(12, 13, 20, 0.5)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <Flag size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    {weekData.title}
                  </h3>
                </div>
                
                <div style={{ height: '1px', backgroundColor: 'var(--border-color)', marginBottom: '16px' }}></div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {weekData.topics.map((topic, i) => (
                    <label 
                      key={i} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'start', 
                        gap: '10px', 
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <input 
                        type="checkbox" 
                        checked={!!completedTopics[topic]} 
                        onChange={() => handleToggleTopic(topic)}
                        style={{ 
                          accentColor: 'var(--secondary)', 
                          width: '16px', 
                          height: '16px', 
                          marginTop: '3px',
                          cursor: 'pointer' 
                        }}
                      />
                      <span 
                        style={{ 
                          textDecoration: completedTopics[topic] ? 'line-through' : 'none',
                          color: completedTopics[topic] ? 'var(--text-secondary)' : 'var(--text-primary)',
                          transition: 'all 0.2s',
                          fontSize: '0.9rem',
                          lineHeight: '1.4'
                        }}
                      >
                        {topic}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}
