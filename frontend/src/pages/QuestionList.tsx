import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import type { Question, PageResponse } from '../types';
import { Search, ChevronLeft, ChevronRight, Tag, Loader2, BookOpen } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const QuestionList = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const size = 10;

  useEffect(() => {
    fetchQuestions();
    fetchTags();
  }, [page, selectedTag]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const response = await api.get<PageResponse<Question>>('/questions', {
        params: {
          query,
          tag: selectedTag,
          page,
          size
        }
      });
      setQuestions(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (err: any) {
      setError('Failed to fetch questions. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await api.get<string[]>('/questions/tags');
      setTags(response.data);
    } catch (err) {
      console.error('Failed to fetch tags', err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchQuestions();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'HARD': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-muted bg-muted/10 border-muted/20';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Questions</h1>
          <p className="text-muted">Choose a challenge and start coding.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search questions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            />
          </div>
          <button 
            type="submit"
            className="px-6 py-2 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => {
              setSelectedTag(selectedTag === tag ? '' : tag);
              setPage(0);
            }}
            className={cn(
              "px-4 py-1.5 rounded-full border text-xs font-medium transition-all",
              selectedTag === tag 
                ? "bg-accent border-accent text-white shadow-lg shadow-accent/20" 
                : "border-border text-muted hover:border-accent/50 hover:text-foreground"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="w-10 h-10 text-accent animate-spin" />
          <p className="text-muted animate-pulse">Loading challenges...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-500/5 border border-red-500/20 rounded-xl text-red-500">
          {error}
        </div>
      ) : (
        <div className="grid gap-4">
          {questions.length > 0 ? (
            <>
              {questions.map((question) => (
                <Link 
                  key={question.id}
                  to={`/questions/${question.id}`}
                  className="group block p-6 bg-card border border-border rounded-xl hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/5 transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-accent" />
                        <h3 className="text-xl font-bold group-hover:text-accent transition-colors">
                          {question.title}
                        </h3>
                      </div>
                      <p className="text-muted text-sm line-clamp-2 leading-relaxed">
                        {question.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {question.tags.map(tag => (
                          <span key={tag} className="flex items-center gap-1.5 px-3 py-1 bg-accent/5 border border-accent/10 rounded-full text-[10px] font-bold text-accent uppercase tracking-wider">
                            <Tag className="w-2.5 h-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest",
                      getDifficultyColor(question.difficulty)
                    )}>
                      {question.difficulty}
                    </span>
                  </div>
                </Link>
              ))}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-8">
                  <button
                    onClick={() => setPage(prev => Math.max(0, prev - 1))}
                    disabled={page === 0}
                    className="p-2 border border-border rounded-lg hover:bg-card disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-medium">
                    Page <span className="text-accent">{page + 1}</span> of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(prev => Math.min(totalPages - 1, prev + 1))}
                    disabled={page === totalPages - 1}
                    className="p-2 border border-border rounded-lg hover:bg-card disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center border border-dashed border-border rounded-xl">
              <p className="text-muted">No questions found matching your criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionList;
