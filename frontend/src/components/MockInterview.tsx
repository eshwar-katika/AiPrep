import { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Mic, 
  MicOff, 
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Star,
  Settings
} from 'lucide-react';
import axios from 'axios';

interface MockInterviewProps {
  token: string;
}

interface Question {
  category: string;
  difficulty: string;
  question: string;
}

interface Evaluation {
  score: number;
  strengths: string[];
  improvements: string[];
}

export default function MockInterview({ token }: MockInterviewProps) {
  // Config states
  const [role, setRole] = useState('Java Full Stack Developer');
  const [experience, setExperience] = useState('Fresher');
  const [difficulty, setDifficulty] = useState('Medium');
  const [phase, setPhase] = useState<'config' | 'questions_loading' | 'active' | 'evaluation' | 'completed'>('config');

  // Session states
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active review
  const [lastEvaluation, setLastEvaluation] = useState<Evaluation | null>(null);
  const [historyAnswers, setHistoryAnswers] = useState<any[]>([]);
  
  // Voice states
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Auto-speak question on transition
  useEffect(() => {
    if (phase === 'active' && questions[currentIdx]) {
      speakText(questions[currentIdx].question);
    }
  }, [phase, currentIdx]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith('en-')) || voices[0];
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleVoiceDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setAnswer(prev => prev + (prev ? " " : "") + transcript);
      };

      recognition.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    }
  };

  const startInterview = async () => {
    setPhase('questions_loading');
    setError(null);
    setHistoryAnswers([]);
    setCurrentIdx(0);

    try {
      // 1. Fetch AI generated questions
      const qRes = await axios.post('http://localhost:8080/interview/questions', 
        { role, experience, difficulty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuestions(qRes.data);

      // 2. Start session entry
      const sRes = await axios.post('http://localhost:8080/interview/start',
        { role, experience, difficulty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessionId(sRes.data.id);

      setPhase('active');
    } catch (err: any) {
      console.error(err);
      setError('Failed to configure mock session. Ensure backend is running.');
      setPhase('config');
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim() || sessionId === null) return;

    setSubmitting(true);
    setError(null);

    // Stop speech recognition if listening
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    try {
      const activeQuestion = questions[currentIdx].question;
      const res = await axios.post('http://localhost:8080/interview/submit-answer', {
        sessionId,
        question: activeQuestion,
        answer
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const { evaluation } = res.data;
      setLastEvaluation(evaluation);
      
      setHistoryAnswers(prev => [...prev, {
        question: activeQuestion,
        answer,
        score: evaluation.score,
        evaluation
      }]);

      setPhase('evaluation');
    } catch (err: any) {
      console.error(err);
      setError('Error submitting response. Please try typing it again.');
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    setAnswer('');
    setLastEvaluation(null);
    
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setPhase('active');
    } else {
      setPhase('completed');
    }
  };

  const getOverallScore = () => {
    if (historyAnswers.length === 0) return 0;
    const sum = historyAnswers.reduce((acc, curr) => acc + curr.score, 0);
    return Math.round((sum / historyAnswers.length) * 10) / 10;
  };

  return (
    <div className="animate-fade-in" style={{ padding: '8px 0' }}>
      
      {/* 1. CONFIGURATION VIEW */}
      {phase === 'config' && (
        <div className="card" style={{ maxWidth: '500px', margin: '32px auto 0', padding: '32px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ padding: '8px', backgroundColor: 'rgba(168, 85, 247, 0.1)', color: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
              <Settings size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Configure Mock Interview</h2>
              <p className="text-xs text-secondary">Set your interview target and difficulty</p>
            </div>
          </div>

          {error && <div className="alert alert-error mb-4">{error}</div>}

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
              <span className="input-helper">Helpful for tailored question profiling</span>
            </div>

            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select
                className="input-field select-field"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              >
                <option value="Fresher">Fresher (Entry Level)</option>
                <option value="Intermediate">Intermediate (1-4 years)</option>
                <option value="Senior">Senior (5+ years)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select
                className="input-field select-field"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full mt-2"
              onClick={startInterview}
            >
              Launch Mock Session
            </button>
          </div>
        </div>
      )}

      {/* 2. LOADING STATE */}
      {phase === 'questions_loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '12px' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '4px' }}></div>
          <div className="text-sm font-semibold">AI is generating custom interview questions...</div>
          <div className="text-xs text-secondary">Tailoring Technical, DSA, and HR questions based on your config.</div>
        </div>
      )}

      {/* 3. ACTIVE INTERVIEW INTERFACE */}
      {phase === 'active' && questions[currentIdx] && (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          
          {/* Progress bar info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="text-xs text-secondary">
              Question <strong>{currentIdx + 1}</strong> of <strong>{questions.length}</strong>
            </span>
            <span className="badge badge-primary">
              {questions[currentIdx].category}
            </span>
          </div>
          
          <div className="progress-container mb-6">
            <div 
              className="progress-fill" 
              style={{ width: `${(currentIdx / questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: '24px' }}>
            
            {/* Question Panel */}
            <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '16px', marginBottom: '24px' }}>
              <div style={{ flexGrow: 1 }}>
                <div className="text-xs text-secondary uppercase font-bold letter-spacing-1 mb-1">
                  Question:
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 600, lineHeight: 1.4 }}>
                  {questions[currentIdx].question}
                </h3>
              </div>
              <button 
                type="button"
                className="btn-icon" 
                onClick={() => speakText(questions[currentIdx].question)}
                style={{ flexShrink: 0, padding: '12px', border: '1px solid var(--border-color)', color: 'var(--secondary)' }}
              >
                <Volume2 size={20} />
              </button>
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '24px 0' }}></div>

            {/* Answer Panel */}
            {error && <div className="alert alert-error mb-4">{error}</div>}
            
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <textarea
                className="input-field textarea-field"
                rows={6}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your explanation here. Feel free to use voice dictation!"
                disabled={submitting}
                style={{ paddingRight: '56px' }}
              />
              
              {/* Mic Icon Overlay */}
              <button
                type="button"
                onClick={toggleVoiceDictation}
                disabled={submitting}
                className="btn-icon"
                style={{
                  position: 'absolute',
                  right: '16px',
                  bottom: '16px',
                  backgroundColor: isListening ? 'rgba(244, 63, 94, 0.2)' : 'rgba(0,0,0,0.6)',
                  border: `1px solid ${isListening ? 'var(--error)' : 'var(--border-color)'}`,
                  color: isListening ? 'var(--error)' : 'var(--primary)'
                }}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={submitAnswer}
              disabled={submitting || !answer.trim()}
            >
              {submitting ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
                  <span>Evaluating answer...</span>
                </div>
              ) : (
                'Submit Answer'
              )}
            </button>
          </div>
        </div>
      )}

      {/* 4. EVALUATION TRANSITION PHASE */}
      {phase === 'evaluation' && lastEvaluation && (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h2 className="mb-4" style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={22} style={{ color: 'var(--primary)' }} /> Question Review
          </h2>

          <div className="card" style={{ padding: '32px' }}>
            
            {/* Score Display */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
              <div 
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  backgroundColor: lastEvaluation.score >= 7 ? 'var(--success-bg)' : 'var(--warning-bg)',
                  color: lastEvaluation.score >= 7 ? 'var(--success)' : 'var(--warning)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `2px solid ${lastEvaluation.score >= 7 ? 'var(--success)' : 'var(--warning)'}`
                }}
              >
                <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>{lastEvaluation.score}</span>
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Inference Score Grade</h3>
                <p className="text-xs text-secondary mt-0.5">
                  Rating: {lastEvaluation.score >= 8 ? 'Excellent response' : lastEvaluation.score >= 5 ? 'Good start, add more details' : 'Needs work'}
                </p>
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '24px 0' }}></div>

            {/* Strengths & Improvements */}
            <div className="grid grid-2 mb-6">
              
              <div className="card" style={{ padding: '20px', border: '1px solid rgba(34,197,94,0.15)', background: 'rgba(34,197,94,0.02)' }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <CheckCircle2 size={16} /> Good Explanations
                </h4>
                {lastEvaluation.strengths.map((str, i) => (
                  <p key={i} className="text-sm text-secondary mb-2" style={{ paddingLeft: '8px', borderLeft: '2px solid var(--success)' }}>
                    {str}
                  </p>
                ))}
              </div>
              
              <div className="card" style={{ padding: '20px', border: '1px solid rgba(234,179,8,0.15)', background: 'rgba(234,179,8,0.02)' }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <HelpCircle size={16} /> Recommended Improvements
                </h4>
                {lastEvaluation.improvements.map((imp, i) => (
                  <p key={i} className="text-sm text-secondary mb-2" style={{ paddingLeft: '8px', borderLeft: '2px solid var(--warning)' }}>
                    {imp}
                  </p>
                ))}
              </div>

            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={nextQuestion}
            >
              {currentIdx < questions.length - 1 ? 'Proceed to Next Question' : 'View Session Summary'}
            </button>
          </div>
        </div>
      )}

      {/* 5. SESSION SUMMARY REPORT */}
      {phase === 'completed' && (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div className="card text-center" style={{ padding: '32px' }}>
            
            <div className="mb-6">
              <Star size={48} style={{ color: 'var(--warning)', fill: 'var(--warning)', marginBottom: '8px' }} />
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Mock Completed!</h2>
              <p className="text-sm text-secondary">Overall Session Grading Review</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
              <div 
                style={{ 
                  padding: '16px 36px',
                  borderRadius: '12px',
                  border: '1px solid rgba(168, 85, 247, 0.2)',
                  backgroundColor: 'rgba(168, 85, 247, 0.03)',
                  textAlign: 'center'
                }}
              >
                <div className="text-xs text-secondary uppercase font-bold letter-spacing-1">Overall Score</div>
                <div className="text-2xl font-bold" style={{ color: 'var(--primary)', marginTop: '4px' }}>
                  {getOverallScore()}/10
                </div>
              </div>
            </div>

            <h3 className="text-left mb-2" style={{ fontSize: '1.1rem' }}>Forensic Breakdown</h3>
            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '12px 0 24px' }}></div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }} className="text-left">
              {historyAnswers.map((item, idx) => (
                <div key={idx} style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                    <div className="text-sm font-semibold" style={{ flexGrow: 1 }}>
                      Q{idx + 1}: {item.question}
                    </div>
                    <span className="badge badge-secondary" style={{ flexShrink: 0, fontFamily: 'monospace' }}>
                      {item.score}/10
                    </span>
                  </div>
                  <p className="text-sm text-secondary" style={{ fontStyle: 'italic', marginTop: '12px', paddingLeft: '8px', borderLeft: '2px solid rgba(255,255,255,0.15)' }}>
                    &ldquo;{item.answer}&rdquo;
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => setPhase('config')}
            >
              Exit Mock Interview Booth
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
