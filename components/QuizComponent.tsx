import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle, XCircle, RefreshCcw, Trophy } from 'lucide-react';
import { Button } from './Button';

interface QuizComponentProps {
  questions: QuizQuestion[];
  onReset: () => void;
}

export const QuizComponent: React.FC<QuizComponentProps> = ({ questions, onReset }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === currentQuestion.correctAnswerIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 text-center animate-fade-in">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-yellow-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">Quiz Completed!</h3>
        <p className="text-slate-500 mb-6">You scored {score} out of {questions.length}</p>
        
        <div className="w-full bg-slate-100 rounded-full h-4 mb-8 overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${percentage >= 70 ? 'bg-green-500' : 'bg-indigo-500'}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-center gap-4">
           <Button variant="outline" onClick={onReset} icon={<RefreshCcw className="w-4 h-4"/>}>
             Review Lesson
           </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-semibold text-slate-700">Knowledge Check</h3>
        <span className="text-sm font-medium text-slate-400">
          Question {currentQuestionIndex + 1} / {questions.length}
        </span>
      </div>
      
      <div className="p-6 sm:p-8">
        <h4 className="text-lg font-medium text-slate-900 mb-6">{currentQuestion.question}</h4>
        
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            let optionClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex justify-between items-center ";
            
            if (isAnswered) {
              if (index === currentQuestion.correctAnswerIndex) {
                optionClass += "border-green-500 bg-green-50 text-green-900";
              } else if (index === selectedOption) {
                optionClass += "border-red-500 bg-red-50 text-red-900";
              } else {
                optionClass += "border-slate-100 text-slate-400 opacity-60";
              }
            } else {
              optionClass += "border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-700";
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={isAnswered}
                className={optionClass}
              >
                <span className="font-medium">{option}</span>
                {isAnswered && index === currentQuestion.correctAnswerIndex && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
                {isAnswered && index === selectedOption && index !== currentQuestion.correctAnswerIndex && (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-6 animate-fade-in">
            <div className="bg-blue-50 p-4 rounded-lg mb-6 text-blue-800 text-sm">
              <span className="font-bold block mb-1">Explanation:</span>
              {currentQuestion.explanation}
            </div>
            <div className="flex justify-end">
              <Button onClick={handleNext}>
                {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
