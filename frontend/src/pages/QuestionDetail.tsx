import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SubmissionStatus, type Question, type Submission, type TestCaseResult } from '../types';
import { Loader2, Play, Send, ChevronLeft, Terminal, AlertCircle, CheckCircle2, XCircle, Clock, Lock, PlayCircle } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DEFAULT_CODE: Record<string, string> = {
  python: 'def solution():\n    # Write your code here\n    pass',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}',
  cpp: '#include <iostream>\n\nint main() {\n    // Write your code here\n    return 0;\n}'
};

const QuestionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [question, setQuestion] = useState<Question | null>(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [detailedResults, setDetailedResults] = useState<TestCaseResult[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuestion();
  }, [id]);

  useEffect(() => {
    if (language && question) {
      const dummy = question.dummyCode ? question.dummyCode[language] : null;
      setCode(dummy || DEFAULT_CODE[language] || '');
    }
  }, [language, question]);

  const fetchQuestion = async () => {
    try {
      const response = await api.get<Question>(`/questions/${id}`);
      setQuestion(response.data);
      setLoading(false);
    } catch (err) {
      setError('Question not found');
      setLoading(false);
    }
  };

  const handleSubmit = async (type: 'RUN' | 'SUBMIT') => {
    if (!question || !user) return;
    setSubmitting(true);
    setSubmission(null);
    setDetailedResults([]);
    try {
      const response = await api.post<Submission>('/submissions', {
        questionId: question.id,
        code,
        language,
        type
      });
      pollSubmission(response.data.id);
    } catch (err) {
      setError(`Failed to ${type.toLowerCase()} code`);
      setSubmitting(false);
    }
  };

  const pollSubmission = async (submissionId: number) => {
    const interval = setInterval(async () => {
      try {
        const response = await api.get<Submission>(`/submissions/${submissionId}`);
        if (response.data.status !== SubmissionStatus.PENDING) {
          setSubmission(response.data);
          if (response.data.detailedResultsJson) {
            setDetailedResults(JSON.parse(response.data.detailedResultsJson));
          }
          setSubmitting(false);
          clearInterval(interval);
        }
      } catch (err) {
        clearInterval(interval);
        setSubmitting(false);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
        <p className="text-muted animate-pulse">Loading question...</p>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Question not found</h2>
        <button onClick={() => navigate('/questions')} className="text-accent hover:underline">
          Back to questions
        </button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col gap-4">
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/questions')}
          className="flex items-center gap-2 text-muted hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Questions
        </button>
        <div className="flex items-center gap-4">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            <option value="python">Python 3</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handleSubmit('RUN')}
              disabled={submitting || !user}
              className="flex items-center gap-2 px-4 py-1.5 bg-card border border-border text-foreground rounded-lg font-semibold hover:bg-accent/5 disabled:opacity-50 transition-all"
            >
              {submitting && submission?.type === 'RUN' ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
              Run
            </button>
            <button 
              onClick={() => handleSubmit('SUBMIT')}
              disabled={submitting || !user}
              className="flex items-center gap-2 px-6 py-1.5 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 disabled:opacity-50 disabled:grayscale transition-all shadow-lg shadow-accent/20"
            >
              {submitting && submission?.type === 'SUBMIT' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {user ? 'Submit' : 'Login to Submit'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Description Panel */}
        <div className="w-1/3 bg-card border border-border rounded-xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border bg-accent/5 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-accent" />
            <span className="font-bold text-sm uppercase tracking-wider">Description</span>
          </div>
          <div className="p-6 overflow-y-auto space-y-6">
            <h2 className="text-2xl font-bold">{question.title}</h2>
            <div className="flex gap-2">
              <span className={cn(
                "px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-widest",
                question.difficulty === 'EASY' ? 'text-green-400 border-green-400/20' :
                question.difficulty === 'MEDIUM' ? 'text-yellow-400 border-yellow-400/20' :
                'text-red-400 border-red-400/20'
              )}>
                {question.difficulty}
              </span>
              {question.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-muted/10 border border-border rounded text-[10px] font-medium text-muted uppercase">
                  {tag}
                </span>
              ))}
            </div>
            <div className="prose prose-invert max-w-none">
              <p className="text-muted leading-relaxed whitespace-pre-wrap">
                {question.description}
              </p>
            </div>
          </div>
        </div>

        {/* Editor Panel */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden relative">
          {!user && (
            <div className="absolute inset-0 z-10 bg-background/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-4 text-center p-6">
              <div className="p-4 bg-accent/10 rounded-full">
                <Lock className="w-8 h-8 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Authentication Required</h3>
                <p className="text-muted text-sm max-w-xs mx-auto">
                  Please log in to your account to write and submit code for this challenge.
                </p>
              </div>
              <Link 
                to="/login" 
                className="px-8 py-2 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20"
              >
                Sign In
              </Link>
            </div>
          )}
          <div className="flex-1 bg-card border border-border rounded-xl overflow-hidden relative">
            <Editor
              height="100%"
              theme="vs-dark"
              language={language === 'python' ? 'python' : language}
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                padding: { top: 20 },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                readOnly: !user
              }}
            />
          </div>

          {/* Result Panel */}
          <div className="h-1/3 bg-card border border-border rounded-xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-border bg-accent/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-accent" />
                <span className="font-bold text-sm uppercase tracking-wider">Result</span>
              </div>
              {submission && (
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-muted">
                    <Clock className="w-3.5 h-3.5" />
                    {submission.executionTime}ms
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 overflow-y-auto">
              {!submission && !submitting && (
                <div className="h-full flex flex-col items-center justify-center text-muted gap-2">
                  <Play className="w-8 h-8 opacity-20" />
                  <p className="text-sm">Run your code to see the results</p>
                </div>
              )}
              
              {submitting && (
                <div className="flex items-center gap-3 text-accent animate-pulse">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="font-semibold">Processing your solution...</span>
                </div>
              )}

              {submission && (
                <div className="space-y-6">
                  <div className={cn(
                    "flex items-center gap-3 p-4 rounded-lg border",
                    submission.status === SubmissionStatus.ACCEPTED 
                      ? "bg-green-500/10 border-green-500/20 text-green-400"
                      : "bg-red-500/10 border-red-500/20 text-red-400"
                  )}>
                    {submission.status === SubmissionStatus.ACCEPTED ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <XCircle className="w-6 h-6" />
                    )}
                    <div>
                      <h4 className="font-bold text-lg">{submission.status.replace('_', ' ')}</h4>
                      <p className="text-sm opacity-80">
                        {submission.status === SubmissionStatus.ACCEPTED 
                          ? `Congratulations! ${submission.type === 'RUN' ? 'All test cases passed.' : 'Your solution passed all test cases.'}`
                          : `Your solution did not pass. ${submission.type === 'RUN' ? 'Check the details below.' : 'Keep trying!'}`}
                      </p>
                    </div>
                  </div>

                  {detailedResults.length > 0 && (
                    <div className="space-y-4">
                      <h5 className="font-bold text-sm uppercase tracking-wider text-muted">Test Case Details</h5>
                      {detailedResults.map((result, idx) => (
                        <div key={idx} className="bg-background border border-border rounded-lg overflow-hidden">
                          <div className={cn(
                            "px-4 py-2 text-xs font-bold flex items-center justify-between",
                            result.status === SubmissionStatus.ACCEPTED ? "bg-green-500/5 text-green-400" : "bg-red-500/5 text-red-400"
                          )}>
                            <span>CASE {idx + 1}</span>
                            <span>{result.status}</span>
                          </div>
                          <div className="p-4 space-y-3 text-xs font-mono">
                            <div>
                              <p className="text-muted mb-1 uppercase text-[10px] font-bold">Input</p>
                              <pre className="bg-card p-2 rounded border border-border overflow-x-auto whitespace-pre-wrap">{result.input}</pre>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-muted mb-1 uppercase text-[10px] font-bold">Expected</p>
                                <pre className="bg-card p-2 rounded border border-border overflow-x-auto whitespace-pre-wrap">{result.expectedOutput}</pre>
                              </div>
                              <div>
                                <p className="text-muted mb-1 uppercase text-[10px] font-bold">Actual</p>
                                <pre className={cn(
                                  "bg-card p-2 rounded border border-border overflow-x-auto whitespace-pre-wrap",
                                  result.status !== SubmissionStatus.ACCEPTED && "text-red-400"
                                )}>{result.actualOutput || (result.error ? `Error: ${result.error}` : 'No output')}</pre>
                              </div>
                            </div>
                            {result.debugOutput && (
                              <div className="mt-3">
                                <p className="text-muted mb-1 uppercase text-[10px] font-bold">Stdout (Debug Log)</p>
                                <pre className="bg-card p-2 rounded border border-border overflow-x-auto whitespace-pre-wrap text-amber-200/90 bg-amber-500/5 border-amber-500/10">{result.debugOutput}</pre>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionDetail;
