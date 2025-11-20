
import React from 'react';
import { HistoryItem } from '../types';
import { Clock, ArrowRight, Trash2, Calendar, ArrowLeft } from 'lucide-react';
import { Button } from './Button';

interface HistoryViewProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onBack: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ history, onSelect, onDelete, onBack }) => {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Button variant="ghost" onClick={onBack} className="mb-6 -ml-2 text-slate-500 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Learning History</h1>
        <p className="text-slate-500">Review your past lessons and quizzes.</p>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No history yet</h3>
          <p className="text-slate-500 mb-6">Generate your first lesson to see it here!</p>
          <Button onClick={onBack}>Start Learning</Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase
                    ${item.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : 
                      item.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' : 
                      'bg-red-100 text-red-700'}`}>
                    {item.difficulty}
                  </span>
                  <div className="flex items-center text-xs text-slate-400">
                    <Calendar className="w-3 h-3 mr-1" />
                    {formatDate(item.timestamp)}
                    <span className="mx-1">•</span>
                    {formatTime(item.timestamp)}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {item.topic}
                </h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                  {item.lessonPlan.title}
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <Button 
                  variant="ghost" 
                  className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2"
                  onClick={(e) => onDelete(item.id, e)}
                  title="Delete from history"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-indigo-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
