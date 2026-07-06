import { useNavigate } from 'react-router-dom';
import { Sparkles, Brain, FileText, MessageSquare, Code2, ClipboardList, Users, BarChart3, ArrowRight, Zap, Shield, ChevronRight } from 'lucide-react';
import './landing.css';

const features = [
  { icon: FileText, title: 'Resume Screening', desc: 'AI-powered semantic matching of skills, experience, and projects against job requirements', color: '#818cf8' },
  { icon: MessageSquare, title: 'Communication', desc: 'Evaluate clarity, structure, and depth of candidate responses', color: '#2dd4bf' },
  { icon: Brain, title: 'Technical Interview', desc: 'Adaptive difficulty with conceptual and problem-solving questions', color: '#a78bfa' },
  { icon: Code2, title: 'Live Coding', desc: 'In-browser code editor with sandboxed test execution and approach evaluation', color: '#fbbf24' },
  { icon: ClipboardList, title: 'MCQ Assessment', desc: 'English, logical reasoning, and quantitative aptitude evaluation', color: '#e879f9' },
  { icon: Users, title: 'HR Interview', desc: 'Behavioral assessment with STAR method analysis', color: '#34d399' },
];

const stats = [
  { value: '8', label: 'Assessment Modules' },
  { value: '200+', label: 'Question Bank' },
  { value: '6', label: 'Scoring Dimensions' },
  { value: '100%', label: 'Explainable AI' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <div className="mesh-background" />

      {/* Decorative orbs */}
      <div className="landing-orb landing-orb-1" />
      <div className="landing-orb landing-orb-2" />
      <div className="landing-orb landing-orb-3" />

      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <div className="logo-icon"><Sparkles size={20} /></div>
          <span className="logo-text">Hire<span className="gradient-text">AI</span></span>
        </div>
        <div className="landing-nav-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
            <BarChart3 size={16} /> Dashboard
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/setup')}>
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="hero-badge animate-fadeInDown">
          <Zap size={14} />
          <span>AI-Powered Recruitment Platform</span>
        </div>
        <h1 className="hero-title animate-fadeInUp">
          Hire Smarter with
          <span className="gradient-text"> Intelligent</span>
          <br />Interview Evaluation
        </h1>
        <p className="hero-subtitle animate-fadeInUp delay-1">
          End-to-end recruitment pipeline that screens resumes, conducts adaptive interviews,
          evaluates coding skills, and generates comprehensive candidate reports — all powered by AI.
        </p>
        <div className="hero-actions animate-fadeInUp delay-2">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/setup')}>
            Start Interviewing <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/dashboard')}>
            <BarChart3 size={18} /> View Dashboard
          </button>
        </div>

        {/* Stats */}
        <div className="hero-stats animate-fadeInUp delay-3">
          {stats.map((stat, i) => (
            <div key={i} className="stat-item">
              <span className="stat-value gradient-text">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 className="section-title">
          Complete <span className="gradient-text">Assessment Suite</span>
        </h2>
        <p className="section-subtitle">
          Six integrated modules that evaluate every aspect of a candidate
        </p>
        <div className="features-grid">
          {features.map((feat, i) => (
            <div key={i} className={`feature-card glass-card animate-fadeInUp delay-${i + 1}`}>
              <div className="feature-icon" style={{ background: `${feat.color}20`, color: feat.color }}>
                <feat.icon size={24} />
              </div>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="landing-how">
        <h2 className="section-title">
          How It <span className="gradient-text-secondary">Works</span>
        </h2>
        <div className="how-steps">
          {[
            { step: '01', title: 'Configure', desc: 'Set up job role, required skills, and interview rounds' },
            { step: '02', title: 'Upload Resume', desc: 'AI extracts and matches candidate profile' },
            { step: '03', title: 'Interview', desc: 'Adaptive rounds evaluate technical & soft skills' },
            { step: '04', title: 'Get Results', desc: 'Comprehensive scoring with actionable insights' },
          ].map((item, i) => (
            <div key={i} className={`how-step animate-fadeInUp delay-${i + 1}`}>
              <div className="step-number gradient-text">{item.step}</div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
              {i < 3 && <ChevronRight size={20} className="step-arrow" />}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta animate-fadeInUp">
        <div className="cta-card glass-card">
          <Shield size={40} className="cta-icon" />
          <h2>Bias-Free Evaluation</h2>
          <p>
            HireAI evaluates candidates purely on skills, knowledge, and communication quality.
            No demographic, accent, or personality-based judgments. Fully explainable scoring.
          </p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/setup')}>
            Start Your First Interview <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <footer className="landing-footer">
        <p>HireAI — AI-Powered Recruitment Platform • Built for fair and intelligent hiring</p>
      </footer>
    </div>
  );
}
