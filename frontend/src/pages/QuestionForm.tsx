import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Loader2, Save, ChevronLeft, Plus, Trash2, Beaker } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface TestCaseForm {
  id?: number;
  input: string;
  expectedOutput: string;
}

const QuestionForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(id ? true : false);
  const [saving, setSaving] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('EASY');
  const [tags, setTags] = useState('');
  const [useDriverValidation, setUseDriverValidation] = useState(false);
  const [testCases, setTestCases] = useState<TestCaseForm[]>([]);
  const [dummyCode, setDummyCode] = useState<Record<string, string>>({
    python: '',
    java: '',
    cpp: ''
  });
  const [driverCode, setDriverCode] = useState<Record<string, string>>({
    python: '',
    java: '',
    cpp: ''
  });

  useEffect(() => {
    if (!user || !user.roles.includes('ROLE_ADMIN')) {
      navigate('/');
      return;
    }
    if (id) {
      fetchQuestion();
    }
  }, [id, user]);

  const fetchQuestion = async () => {
    try {
      const response = await api.get<any>(`/questions/${id}/admin`);
      setTitle(response.data.title);
      setDescription(response.data.description);
      setDifficulty(response.data.difficulty || 'EASY');
      setTags(response.data.tags?.join(', ') || '');
      setUseDriverValidation(response.data.useDriverValidation || false);
      setTestCases(response.data.testCases || []);
      setDummyCode(response.data.dummyCode || { python: '', java: '', cpp: '' });
      setDriverCode(response.data.driverCode || { python: '', java: '', cpp: '' });
      setLoading(false);
    } catch (err) {
      alert('Failed to fetch question');
      navigate('/admin');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const questionData = {
      title,
      description,
      difficulty,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      useDriverValidation,
      testCases: testCases.map(tc => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput
      })),
      dummyCode,
      driverCode,
      allowedLanguages: ['python', 'java', 'cpp'].filter(lang => dummyCode[lang]?.trim() && driverCode[lang]?.trim())
    };

    if (questionData.allowedLanguages.length === 0) {
      alert('At least one language must have both dummy and driver code.');
      setSaving(false);
      return;
    }

    try {
      if (id) {
        await api.put(`/questions/${id}`, questionData);
      } else {
        await api.post('/questions', questionData);
      }
      navigate('/admin');
    } catch (err) {
      alert('Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  const handleCodeChange = (type: 'dummy' | 'driver', lang: string, value: string) => {
    if (type === 'dummy') {
      setDummyCode({ ...dummyCode, [lang]: value });
    } else {
      setDriverCode({ ...driverCode, [lang]: value });
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    type: 'dummy' | 'driver',
    lang: string
  ) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const value = textarea.value;
      const tab = '    ';
      
      const newValue = value.substring(0, start) + tab + value.substring(end);
      
      if (type === 'dummy') {
        setDummyCode({ ...dummyCode, [lang]: newValue });
      } else {
        setDriverCode({ ...driverCode, [lang]: newValue });
      }
      
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + tab.length;
      }, 0);
    }
  };

  const addTestCase = () => {
    setTestCases([...testCases, { input: '', expectedOutput: '' }]);
  };

  const removeTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const updateTestCase = (index: number, field: keyof TestCaseForm, value: string) => {
    const newTestCases = [...testCases];
    newTestCases[index] = { ...newTestCases[index], [field]: value };
    setTestCases(newTestCases);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-muted hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold">{id ? 'Edit Question' : 'Create New Question'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
          <div className="grid gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-muted">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-muted">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-muted">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Array, String, Math"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                id="useDriverValidation"
                checked={useDriverValidation}
                onChange={(e) => setUseDriverValidation(e.target.checked)}
                className="w-4 h-4 rounded border-border bg-background text-accent focus:ring-accent/50"
              />
              <label htmlFor="useDriverValidation" className="text-sm font-medium text-muted cursor-pointer select-none">
                Use Driver Validation (Driver must print "VALID" for success)
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-muted">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none"
                required
              />
            </div>
          </div>
        </div>

        {/* Code Scaffolding */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
          <h2 className="text-xl font-bold">Code Scaffolding</h2>
          {['python', 'java', 'cpp'].map(lang => (
            <div key={lang} className="space-y-4 pt-4 border-t border-border first:border-t-0 first:pt-0">
              <h3 className="font-semibold uppercase text-accent text-sm tracking-widest">{lang}</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium mb-2 text-muted uppercase tracking-wider">Dummy Code (Boilerplate)</label>
                  <textarea
                    value={dummyCode[lang]}
                    onChange={(e) => handleCodeChange('dummy', lang, e.target.value)}
                    onKeyDown={(e) => handleTabKeyDown(e, 'dummy', lang)}
                    rows={6}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none text-sm font-mono"
                    placeholder={`e.g. def solution():\n  pass`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2 text-muted uppercase tracking-wider">Driver Code (Wrapper)</label>
                  <textarea
                    value={driverCode[lang]}
                    onChange={(e) => handleCodeChange('driver', lang, e.target.value)}
                    onKeyDown={(e) => handleTabKeyDown(e, 'driver', lang)}
                    rows={6}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none text-sm font-mono"
                    placeholder={`e.g. // USER_CODE\nprint(solution())`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Beaker className="w-5 h-5 text-accent" />
              <h2 className="text-xl font-bold">Test Cases</h2>
            </div>
            <button
              type="button"
              onClick={addTestCase}
              className="flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-sm font-semibold hover:bg-accent/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Test Case
            </button>
          </div>

          <div className="grid gap-4">
            {testCases.map((tc, index) => (
              <div key={index} className="bg-card border border-border rounded-xl p-6 relative group">
                <button
                  type="button"
                  onClick={() => removeTestCase(index)}
                  className="absolute top-4 right-4 p-2 text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted">Input</label>
                    <textarea
                      value={tc.input}
                      onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted">Expected Output</label>
                    <textarea
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCase(index, 'expectedOutput', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
            {testCases.length === 0 && (
              <div className="py-10 text-center border border-dashed border-border rounded-xl text-muted">
                No test cases added yet.
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-accent text-white rounded-lg font-bold hover:bg-accent/90 disabled:opacity-50 transition-all shadow-xl shadow-accent/20"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {id ? 'Update Question' : 'Create Question'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;
