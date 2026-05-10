import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { Question, PageResponse } from '../types';
import { Plus, Edit, Trash2, LayoutDashboard, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !user.roles.includes('ROLE_ADMIN')) {
      navigate('/');
      return;
    }
    fetchQuestions();
  }, [user]);

  const fetchQuestions = async () => {
    try {
      const response = await api.get<PageResponse<Question>>('/questions', {
        params: { size: 100 } // Get a lot for management
      });
      setQuestions(response.data.content);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch questions');
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      setQuestions(questions.filter(q => q.id !== id));
    } catch (err) {
      alert('Failed to delete question');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/10 rounded-lg">
            <LayoutDashboard className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted text-sm">Manage questions and platform content</p>
          </div>
        </div>
        <Link 
          to="/admin/questions/new" 
          className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20"
        >
          <Plus className="w-4 h-4" />
          Create Question
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-accent/5 border-b border-border">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Title</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Difficulty</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Tags</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {questions.map((question) => (
                <tr key={question.id} className="hover:bg-accent/5 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-semibold group-hover:text-accent transition-colors">{question.title}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-widest ${
                      question.difficulty === 'EASY' ? 'text-green-400 border-green-400/20' :
                      question.difficulty === 'MEDIUM' ? 'text-yellow-400 border-yellow-400/20' :
                      'text-red-400 border-red-400/20'
                    }`}>
                      {question.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {question.tags.map(tag => (
                        <span key={tag} className="text-[10px] bg-muted/10 px-1.5 py-0.5 rounded text-muted uppercase">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link 
                        to={`/admin/questions/${question.id}/edit`}
                        className="p-2 hover:bg-accent/10 rounded-lg text-muted hover:text-accent transition-all"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => handleDelete(question.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-muted hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {questions.length === 0 && (
          <div className="py-20 text-center text-muted">
            No questions found. Click "Create Question" to get started.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
