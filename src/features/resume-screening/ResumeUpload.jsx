import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { parseResumeText } from '../../lib/resumeParser.js';
import { calculateResumeScore } from '../../lib/semanticMatcher.js';
import { Upload, FileText, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import './resume.css';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function ResumeUpload() {
  const { requiredSkills, setResumeData, setScore, addTranscript, setCurrentRound } = useApp();
  const navigate = useNavigate();

  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const processResumeFile = async (selectedFile) => {
    if (selectedFile.type !== 'application/pdf') {
      setError('Only PDF resumes are supported at this stage.');
      return;
    }

    setFile(selectedFile);
    setLoading(true);
    setError('');

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }

      if (!fullText.trim()) {
        throw new Error('No readable text found in PDF. Make sure it is not scanned/image-only.');
      }

      // Parse text into structured data
      const parsedData = parseResumeText(fullText);
      
      // Calculate scores based on job role config requirements
      const analysis = calculateResumeScore(parsedData, requiredSkills);

      const resumeResult = {
        ...parsedData,
        analysis,
      };

      setResumeData(resumeResult);
      setScore('resume', analysis.score);
      addTranscript({
        round: 'resume',
        type: 'evaluation',
        title: 'Resume Screening Complete',
        data: {
          score: analysis.score,
          matchedSkills: analysis.matched,
          missingSkills: analysis.missing,
          recommendation: analysis.recommendation,
        }
      });

      setCurrentRound('resume');
      navigate('/resume-analysis');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error processing the PDF file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processResumeFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processResumeFile(e.target.files[0]);
    }
  };

  return (
    <div className="resume-upload-container animate-fadeIn">
      <div className="setup-header text-center">
        <h1 className="gradient-text">Screen Candidate Resume</h1>
        <p className="text-secondary">Upload a structured PDF resume to check alignment with requirements and match skills.</p>
      </div>

      <div className="upload-wrapper card glass-card mt-xl">
        <div 
          className={`dropzone ${isDragging ? 'dragging' : ''} ${loading ? 'loading' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !loading && fileInputRef.current.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".pdf" 
            style={{ display: 'none' }}
            disabled={loading}
          />

          {loading ? (
            <div className="upload-status flex flex-col items-center justify-center gap-md">
              <RefreshCw size={48} className="animate-spin text-primary" />
              <h3>Analyzing Resume...</h3>
              <p className="text-secondary text-sm">Extracting text elements and analyzing skills match.</p>
            </div>
          ) : file ? (
            <div className="upload-status flex flex-col items-center justify-center gap-md">
              <CheckCircle size={48} className="color-success" />
              <h3>{file.name}</h3>
              <p className="text-secondary text-sm">Successfully processed PDF details.</p>
            </div>
          ) : (
            <div className="upload-status flex flex-col items-center justify-center gap-md">
              <Upload size={48} className="text-tertiary" />
              <h3>Drag & Drop PDF Resume</h3>
              <p className="text-secondary text-sm">or click to browse from files</p>
              <span className="file-info text-tertiary text-xs">Maximum size 10MB. Standard structured PDFs only.</span>
            </div>
          )}
        </div>

        {error && (
          <div className="upload-error flex items-center gap-sm mt-md p-md">
            <AlertCircle size={20} className="color-danger" />
            <span className="text-sm">{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
