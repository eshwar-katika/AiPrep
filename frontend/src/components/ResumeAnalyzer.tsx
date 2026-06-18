import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  History,
  FileText
} from 'lucide-react';
import axios from 'axios';

interface ResumeAnalyzerProps {
  token: string;
}

interface ResumeReport {
  id: number;
  fileName: string;
  atsScore: number;
  analysis: {
    atsScore: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  uploadedAt: string;
}

export default function ResumeAnalyzer({ token }: ResumeAnalyzerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ResumeReport | null>(null);
  const [history, setHistory] = useState<ResumeReport[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:8080/resume/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        setFile(null);
        return;
      }
      setFile(selected);
      setError(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setReport(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8080/resume/upload', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setReport(res.data);
      fetchHistory();
      setFile(null);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to parse resume. Ensure it is a valid PDF and the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectReport = (selectedReport: ResumeReport) => {
    setReport(selectedReport);
    setError(null);
  };

  const getAtsColor = (score: number) => {
    if (score >= 80) return '#22c55e'; // Green
    if (score >= 60) return '#eab308'; // Orange
    return '#f43f5e'; // Red
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Resume <span style={{ color: 'var(--primary)' }}>Critique & ATS Analyzer</span>
        </h1>
        <p className="text-secondary">
          Upload your resume in PDF format to evaluate match accuracy, skills, and layout optimization.
        </p>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          <span>{error}</span>
        </div>
      )}

      {/* Grid container: Left (Upload/History) + Right (Analysis) */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* Left Span-4 Column */}
        <div className="span-4 grid gap-6" style={{ gridColumn: 'span 4 / span 4' }}>
          
          {/* Upload Card */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 className="mb-4" style={{ fontSize: '1.1rem' }}>Upload Resume</h3>
            
            <form onSubmit={handleUpload}>
              <div
                style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: '10px',
                  padding: '32px 16px',
                  textAlign: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  cursor: 'pointer',
                  marginBottom: '16px',
                  transition: 'border-color var(--transition-fast), background-color var(--transition-fast)'
                }}
                className="hover-border-glow"
                onClick={() => document.getElementById('resume-file-input')?.click()}
              >
                <input
                  type="file"
                  id="resume-file-input"
                  style={{ display: 'none' }}
                  accept=".pdf"
                  onChange={handleFileChange}
                />
                <UploadCloud size={36} className="text-secondary mb-2" style={{ opacity: 0.6 }} />
                <div className="text-sm font-semibold mb-1" style={{ wordBreak: 'break-all' }}>
                  {file ? file.name : 'Select resume file (PDF)'}
                </div>
                <div className="text-xs text-muted">
                  Max size: 5MB
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={!file || loading}
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
                    <span>Analyzing...</span>
                  </div>
                ) : (
                  'Analyze Resume'
                )}
              </button>
            </form>
          </div>

          {/* History Card */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 className="mb-4" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <History size={18} /> Scan History
            </h3>
            
            {history.length === 0 ? (
              <p className="text-sm text-secondary" style={{ fontStyle: 'italic', padding: '8px 0' }}>
                No past resumes scanned.
              </p>
            ) : (
              <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {history.map((item, idx) => {
                  const scoreColor = getAtsColor(item.atsScore);
                  return (
                    <div key={item.id}>
                      <div 
                        style={{ 
                          padding: '10px 8px',
                          borderRadius: '6px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                        className="hover-bg-helper"
                        onClick={() => handleSelectReport(item)}
                      >
                        <span className="text-sm font-semibold" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
                          {item.fileName}
                        </span>
                        <span 
                          className="badge" 
                          style={{ 
                            background: scoreColor + '15', 
                            color: scoreColor, 
                            borderColor: scoreColor + '30',
                            borderWidth: '1px',
                            borderStyle: 'solid',
                            fontFamily: 'monospace'
                          }}
                        >
                          {item.atsScore}%
                        </span>
                      </div>
                      {idx < history.length - 1 && (
                        <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '2px 0' }}></div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Span-8 Column */}
        <div className="span-8" style={{ gridColumn: 'span 8 / span 8' }}>
          {report ? (
            <div className="card" style={{ padding: '32px', background: 'rgba(12, 13, 20, 0.5)' }}>
              
              {/* Report Header */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '24px', marginBottom: '24px' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <FileText size={22} style={{ color: 'var(--primary)' }} /> Analysis Report
                  </h2>
                  <p className="text-xs text-secondary">
                    Document: {report.fileName} • Scanned: {new Date(report.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                
                {/* Circular ATS Gauge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  
                  {/* Custom SVG gauge */}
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
                        stroke={getAtsColor(report.atsScore)}
                        strokeWidth="3.5"
                        strokeDasharray={`${report.atsScore}, 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div style={{ position: 'absolute', fontSize: '0.85rem', fontWeight: 800 }}>
                      {report.atsScore}%
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-secondary font-semibold">ATS Match</div>
                    <div className="text-xs text-muted mt-0.5">
                      Rating: {report.atsScore >= 80 ? 'Excellent' : report.atsScore >= 60 ? 'Satisfactory' : 'Needs Work'}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', marginBottom: '24px' }}></div>

              {/* Strengths & Weaknesses Column Grid */}
              <div className="grid grid-2 mb-6">
                
                {/* Strengths Card */}
                <div className="card" style={{ padding: '20px', border: '1px solid rgba(34,197,94,0.15)', background: 'rgba(34,197,94,0.02)', display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ fontSize: '0.95rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <CheckCircle2 size={18} /> Key Strengths
                  </h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {report.analysis.strengths.map((str, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>•</span>
                        <span className="text-sm text-secondary">{str}</span>
                      </li>
                    ))}
                    {report.analysis.strengths.length === 0 && (
                      <p className="text-sm text-muted" style={{ fontStyle: 'italic' }}>No strengths identified.</p>
                    )}
                  </ul>
                </div>

                {/* Weaknesses Card */}
                <div className="card" style={{ padding: '20px', border: '1px solid rgba(244,63,94,0.15)', background: 'rgba(244,63,94,0.02)', display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ fontSize: '0.95rem', color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <XCircle size={18} /> Gaps / Weaknesses
                  </h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {report.analysis.weaknesses.map((weak, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'start', gap: '8px' }}>
                        <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>•</span>
                        <span className="text-sm text-secondary">{weak}</span>
                      </li>
                    ))}
                    {report.analysis.weaknesses.length === 0 && (
                      <p className="text-sm text-muted" style={{ fontStyle: 'italic' }}>No gaps identified.</p>
                    )}
                  </ul>
                </div>

              </div>

              {/* Actionable Suggestions */}
              <div className="card" style={{ padding: '20px', border: '1px solid rgba(234,179,8,0.15)', background: 'rgba(234,179,8,0.02)' }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <Lightbulb size={18} /> Optimization Suggestions
                </h4>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {report.analysis.suggestions.map((sug, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'start', gap: '8px' }}>
                      <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>▸</span>
                      <span className="text-sm text-secondary">{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ) : (
            <div 
              style={{ 
                border: '2px dashed var(--border-color)', 
                borderRadius: '16px', 
                padding: '64px 24px', 
                textAlign: 'center', 
                backgroundColor: 'rgba(0,0,0,0.1)',
                minHeight: '380px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <FileText size={60} style={{ color: 'var(--border-color)', opacity: 0.5 }} />
              <h3 className="text-secondary" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                Awaiting Resume File
              </h3>
              <p className="text-sm text-muted" style={{ maxWidth: '300px' }}>
                Upload a PDF resume on the left or select an analysis report from your scan history list.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
