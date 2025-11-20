
import React, { useEffect, useState } from 'react';
import { BrainCircuit, Sparkles, BookOpen, PenTool, GraduationCap } from 'lucide-react';

export const LoadingView: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Analyzing topic...');

  useEffect(() => {
    // Simulate progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        // Slow down as it gets higher to account for variable API times
        const increment = prev < 50 ? 5 : prev < 80 ? 2 : 0.5;
        if (prev >= 95) return prev;
        return prev + increment;
      });
    }, 200);

    // Cycle through text states
    const textStates = [
      'Analyzing topic...',
      'Structuring lesson plan...',
      'Drafting comprehensive notes...',
      'Generating explanations...',
      'Creating quiz questions...',
      'Sketching illustrations...',
      'Finalizing content...'
    ];
    
    let textIndex = 0;
    const textInterval = setInterval(() => {
      textIndex = (textIndex + 1) % textStates.length;
      setLoadingText(textStates[textIndex]);
    }, 2500);

    return () => {
      clearInterval(interval);
      clearInterval(textInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 text-center relative overflow-hidden">
        {/* Background gradient bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="relative mb-8 pt-4">
           <div className="w-24 h-24 mx-auto bg-indigo-50 rounded-full flex items-center justify-center relative">
             <BrainCircuit className="w-12 h-12 text-indigo-600 animate-pulse" />
             {/* Orbiting icon animation */}
             <div className="absolute inset-0 animate-spin-slow">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center border border-indigo-100">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
             </div>
           </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-3">Crafting your lesson</h2>
        <p className="text-slate-500 mb-8 h-6 font-medium animate-pulse">{loadingText}</p>

        {/* Progress Bar */}
        <div className="relative w-full bg-slate-100 rounded-full h-4 mb-6 overflow-hidden border border-slate-200">
          <div 
            className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 transition-all duration-300 ease-out rounded-full relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
          </div>
        </div>
        
        <div className="flex justify-between px-4 text-xs font-medium text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3"/> Research</span>
          <span className="flex items-center gap-1"><PenTool className="w-3 h-3"/> Write</span>
          <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3"/> Review</span>
        </div>
      </div>
      
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};
