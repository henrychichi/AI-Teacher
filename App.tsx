
import React, { useState, useEffect } from 'react';
import { generateLesson } from './services/geminiService';
import { LessonPlan, HistoryItem } from './types';
import { LessonView } from './components/LessonView';
import { HistoryView } from './components/HistoryView';
import { LoadingView } from './components/LoadingView';
import { Button } from './components/Button';
import { Search, BookOpen, Sparkles, BrainCircuit, ArrowRight, GraduationCap, History } from 'lucide-react';

type ViewState = 'home' | 'lesson' | 'history';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [isLoading, setIsLoading] = useState(false);
  const [lesson, setLesson] = useState<LessonPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>('home');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('ai-teacher-history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (newLesson: LessonPlan) => {
    // Create a copy of the lesson plan without the base64 images to save space in localStorage
    // LocalStorage has a size limit (usually ~5MB)
    const lessonForStorage = {
      ...newLesson,
      sections: newLesson.sections.map(section => ({
        ...section,
        imageUrl: undefined // Strip the image data
      }))
    };

    const newItem: HistoryItem = {
      id: Date.now().toString(),
      topic: newLesson.topic,
      difficulty: newLesson.difficulty,
      timestamp: Date.now(),
      lessonPlan: lessonForStorage
    };

    const updatedHistory = [newItem, ...history].slice(0, 20); // Keep last 20 items
    setHistory(updatedHistory);
    localStorage.setItem('ai-teacher-history', JSON.stringify(updatedHistory));
  };

  const removeFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem('ai-teacher-history', JSON.stringify(updatedHistory));
  };

  const suggestedTopics = [
    "Photosynthesis",
    "The French Revolution",
    "Introduction to Python",
    "How Quantum Computing works",
    "Basics of Economics"
  ];

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim()) return;

    setIsLoading(true);
    setError(null);
    
    // Just reset lesson view locally, don't switch view yet until success
    setLesson(null);

    try {
      const data = await generateLesson(topic, difficulty);
      setLesson(data);
      saveToHistory(data);
      setView('lesson');
    } catch (err) {
      setError("Something went wrong while generating your lesson. Please check your connection and try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const selectTopic = (t: string) => {
    setTopic(t);
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setLesson(item.lessonPlan);
    setView('lesson');
  };

  // Render based on current view state
  if (view === 'lesson' && lesson) {
    return <LessonView lesson={lesson} onBack={() => setView('home')} />;
  }

  if (view === 'history') {
    return (
      <HistoryView 
        history={history} 
        onSelect={handleHistorySelect} 
        onDelete={removeFromHistory}
        onBack={() => setView('home')} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {isLoading && <LoadingView />}

      {/* Navbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              AI Teacher
            </span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-500 items-center">
            <button onClick={() => setView('home')} className="hover:text-indigo-600 transition-colors">Home</button>
            <button onClick={() => setView('history')} className="hover:text-indigo-600 transition-colors flex items-center">
              <History className="w-4 h-4 mr-1" />
              History
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="w-full max-w-3xl text-center space-y-8">
          <div className="space-y-4 animate-fade-in-up">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
              Master any topic <br className="hidden sm:block" />
              <span className="text-indigo-600">in seconds.</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
              Your personalized AI tutor. Enter a subject, and get a structured, interactive lesson plan tailored just for you.
            </p>
          </div>

          {/* Input Section */}
          <div className="bg-white p-2 rounded-2xl shadow-xl border border-slate-100 max-w-2xl mx-auto transform transition-all hover:shadow-2xl">
            <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-11 pr-4 py-4 rounded-xl border-transparent bg-transparent text-slate-900 placeholder-slate-400 focus:border-transparent focus:ring-0 sm:text-lg"
                  placeholder="What do you want to learn today?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-center gap-2 px-2 sm:px-0">
                 <select 
                    className="bg-slate-50 border-none text-slate-600 text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 py-3 px-3 cursor-pointer outline-none"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    disabled={isLoading}
                 >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                 </select>
                 <Button 
                  type="submit" 
                  className="w-full sm:w-auto h-full py-3 sm:py-0 rounded-xl"
                  isLoading={isLoading}
                  disabled={!topic.trim()}
                  icon={!isLoading ? <Sparkles className="w-4 h-4" /> : undefined}
                 >
                   {isLoading ? 'Thinking...' : 'Start Learning'}
                 </Button>
              </div>
            </form>
          </div>

          {/* Suggestions */}
          <div className="pt-8 animate-fade-in">
            <p className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">Try these examples</p>
            <div className="flex flex-wrap justify-center gap-3">
              {suggestedTopics.map((t) => (
                <button
                  key={t}
                  onClick={() => selectTopic(t)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md transition-all duration-200 flex items-center"
                >
                  {t}
                  <ArrowRight className="w-3 h-3 ml-1 opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-6 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Feature Grid (Optional decoration) */}
        {!isLoading && !lesson && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full max-w-5xl px-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-blue-600">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Structured Lessons</h3>
              <p className="text-sm text-slate-500">Get well-organized content broken down into easy-to-digest sections.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
               <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-purple-600">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">AI Powered</h3>
              <p className="text-sm text-slate-500">Leveraging Gemini 2.5 Flash for instant, accurate, and engaging explanations.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
               <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-green-600">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Self Assessment</h3>
              <p className="text-sm text-slate-500">Test your knowledge immediately with interactive quizzes at the end.</p>
            </div>
          </div>
        )}

      </main>
      
      <footer className="bg-white border-t border-slate-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} AI Teacher. Powered by Google Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
