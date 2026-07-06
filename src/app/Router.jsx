import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout.jsx';
import RecruiterSetup from '../features/recruiter-setup/RecruiterSetup.jsx';
import ResumeUpload from '../features/resume-screening/ResumeUpload.jsx';
import ResumeAnalysis from '../features/resume-screening/ResumeAnalysis.jsx';
import CommunicationRound from '../features/communication/CommunicationRound.jsx';
import TechnicalRound from '../features/technical-interview/TechnicalRound.jsx';
import CodingChallenge from '../features/technical-interview/CodingChallenge.jsx';
import MCQRound from '../features/mcq-assessment/MCQRound.jsx';
import HRRound from '../features/hr-interview/HRRound.jsx';
import FinalReport from '../features/scoring/FinalReport.jsx';
import Dashboard from '../features/dashboard/Dashboard.jsx';
import CandidateDetail from '../features/dashboard/CandidateDetail.jsx';
import LandingPage from '../features/landing/LandingPage.jsx';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<Layout />}>
        <Route path="/setup" element={<RecruiterSetup />} />
        <Route path="/resume-upload" element={<ResumeUpload />} />
        <Route path="/resume-analysis" element={<ResumeAnalysis />} />
        <Route path="/communication" element={<CommunicationRound />} />
        <Route path="/technical" element={<TechnicalRound />} />
        <Route path="/coding" element={<CodingChallenge />} />
        <Route path="/mcq" element={<MCQRound />} />
        <Route path="/hr" element={<HRRound />} />
        <Route path="/report" element={<FinalReport />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/candidate/:id" element={<CandidateDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
