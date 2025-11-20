import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { LessonPlan, ChatMessage } from '../types';
import { Clock, BookOpen, GraduationCap, ArrowLeft, ChevronDown, Lightbulb, ImageIcon, Download, Copy, Check, MessageCircle, Send, User, Bot } from 'lucide-react';
import { QuizComponent } from './QuizComponent';
import { Button } from './Button';
import { askLessonQuestion } from '../services/geminiService';

interface LessonViewProps {
  lesson: LessonPlan;
  onBack: () => void;
}

// Custom Code Block Component with Copy Feature
const CodeBlock = ({ children, className }: { children?: React.ReactNode; className?: string }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'text';
  const codeContent = String(children || '').replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-lg overflow-hidden border border-slate-700 bg-slate-900 shadow-lg">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <span className="text-xs font-mono text-slate-400 lowercase">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-sm font-mono text-slate-200 leading-relaxed">
          <code>{children}</code>
        </pre>
      </div>
    </div>
  );
};

export const LessonView: React.FC<LessonViewProps> = ({ lesson, onBack }) => {
  const [activeSection, setActiveSection] = useState<number | null>(0);
  
  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const toggleSection = (index: number) => {
    setActiveSection(activeSection === index ? null : index);
  };

  // Scroll to bottom of chat when history updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: chatInput };
    const updatedHistory = [...chatHistory, userMessage];
    
    setChatHistory(updatedHistory);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await askLessonQuestion(lesson, chatHistory, userMessage.content);
      const aiMessage: ChatMessage = { role: 'model', content: response };
      setChatHistory([...updatedHistory, aiMessage]);
    } catch (error) {
      console.error("Failed to ask question", error);
      const errorMessage: ChatMessage = { role: 'model', content: "I'm sorry, I encountered an error while trying to answer your question. Please try again." };
      setChatHistory([...updatedHistory, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const downloadLesson = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${lesson.title} - AI Teacher Notes</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 2rem; background: #f9fafb; }
          .container { background: white; padding: 3rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; }
          h1 { color: #111; font-size: 2.5rem; margin-bottom: 0.5rem; line-height: 1.2; }
          h2 { color: #1f2937; font-size: 1.5rem; margin-bottom: 1rem; border-bottom: 2px solid #e5e7eb; padding-bottom: 0.5rem; margin-top: 2rem; }
          h3 { color: #374151; font-size: 1.2rem; margin-top: 1.5rem; margin-bottom: 0.5rem; }
          .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #eee; padding-bottom: 1rem; }
          .intro { font-size: 1.1rem; color: #4b5563; border-left: 4px solid #6366f1; padding-left: 1.5rem; margin-bottom: 3rem; font-style: italic; }
          .section { margin-bottom: 3rem; }
          .image-container { margin: 1.5rem 0; border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
          img { width: 100%; height: auto; display: block; }
          .content { white-space: pre-wrap; font-family: inherit; margin-bottom: 1.5rem; }
          
          /* Code Blocks */
          pre { background: #1e293b; color: #f1f5f9; padding: 1.5rem; border-radius: 8px; overflow-x: auto; font-family: monospace; margin: 1.5rem 0; }
          code { font-family: monospace; background: #f1f5f9; padding: 0.2em 0.4em; border-radius: 4px; font-size: 0.9em; }
          pre code { background: transparent; padding: 0; color: inherit; }

          /* Tables */
          table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; font-size: 0.95rem; }
          th { background: #f8fafc; text-align: left; font-weight: 600; color: #475569; padding: 0.75rem 1rem; border-bottom: 2px solid #e2e8f0; }
          td { padding: 0.75rem 1rem; border-bottom: 1px solid #e2e8f0; color: #334155; }
          tr:last-child td { border-bottom: none; }
          tr:hover { background-color: #f8fafc; }

          .key-point { background: #fffbeb; border: 1px solid #fcd34d; padding: 1.25rem; border-radius: 8px; color: #92400e; margin-top: 1.5rem; }
          .key-point strong { display: block; font-size: 0.75rem; text-transform: uppercase; margin-bottom: 0.5rem; letter-spacing: 0.05em; color: #b45309; }
          
          .quiz { margin-top: 4rem; border-top: 2px dashed #e5e7eb; padding-top: 3rem; page-break-before: always; }
          .question { background: #f8fafc; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #e2e8f0; }
          .options { list-style-type: none; padding: 0; margin-top: 1rem; }
          .options li { padding: 0.5rem 0; padding-left: 1.5rem; position: relative; }
          .options li:before { content: "•"; position: absolute; left: 0; color: #cbd5e1; }
          .answer { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e2e8f0; font-size: 0.9rem; color: #059669; font-weight: 600; }
          
          @media print {
            body { background: white; padding: 0; }
            .container { box-shadow: none; border: none; padding: 0; }
            .quiz { page-break-before: always; }
            pre { white-space: pre-wrap; border: 1px solid #ddd; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>${lesson.title}</h1>
          <div class="meta">
            Topic: ${lesson.topic} • Level: ${lesson.difficulty} • Duration: ${lesson.estimatedDuration}
          </div>
          
          <div class="intro">
            ${lesson.introduction}
          </div>

          ${lesson.sections.map((section, i) => `
            <div class="section">
              <h2>${i + 1}. ${section.heading}</h2>
              
              ${section.imageUrl ? `
                <div class="image-container">
                  <img src="${section.imageUrl}" alt="${section.heading}" />
                </div>
              ` : ''}

              <div class="content">
                ${section.content
                  .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                  .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                  .replace(/\*\*(.*)\*\*/gim, '<b>$1</b>')
                  .replace(/\*(.*)\*/gim, '<i>$1</i>')
                  .replace(/`([^`]+)`/gim, '<code>$1</code>')
                }
              </div>

              <div class="key-point">
                <strong>Key Takeaway</strong>
                ${section.keyPoint}
              </div>
            </div>
          `).join('')}

          <div class="quiz">
            <h2>Knowledge Check</h2>
            ${lesson.quiz.map((q, i) => `
              <div class="question">
                <p><strong>Q${i + 1}:</strong> ${q.question}</p>
                <ul class="options">
                  ${q.options.map(opt => `<li>${opt}</li>`).join('')}
                </ul>
                <p class="answer">Answer: ${q.options[q.correctAnswerIndex]}<br/><span style="font-weight:normal; color:#475569">${q.explanation}</span></p>
              </div>
            `).join('')}
          </div>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
      <div className="flex justify-between items-center mb-6">
        <Button variant="ghost" onClick={onBack} className="-ml-2 text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </Button>
        <Button variant="outline" onClick={downloadLesson} className="text-indigo-600 border-indigo-100 hover:bg-indigo-50">
          <Download className="w-4 h-4 mr-2" /> Download Notes
        </Button>
      </div>

      {/* Header */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mb-8">
        <div className="flex flex-wrap gap-3 mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase
            ${lesson.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : 
              lesson.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' : 
              'bg-red-100 text-red-700'}`}>
            {lesson.difficulty}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold flex items-center">
            <Clock className="w-3 h-3 mr-1" /> {lesson.estimatedDuration}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4 leading-tight">{lesson.title}</h1>
        <p className="text-lg text-slate-600 leading-relaxed border-l-4 border-indigo-500 pl-4 italic">
          {lesson.introduction}
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-6 mb-12">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center">
          <BookOpen className="w-5 h-5 mr-2 text-indigo-600" />
          Core Concepts
        </h2>
        
        {lesson.sections.map((section, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md">
            <button 
              onClick={() => toggleSection(index)}
              className="w-full px-6 py-5 flex justify-between items-center bg-white hover:bg-slate-50 text-left focus:outline-none"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold mr-4 text-sm">
                  {index + 1}
                </div>
                <h3 className="text-lg font-semibold text-slate-800">{section.heading}</h3>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${activeSection === index ? 'transform rotate-180' : ''}`} />
            </button>
            
            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${activeSection === index ? 'max-h-[3000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="px-6 pb-8 pt-2">
                
                {section.imageUrl && (
                  <div className="mb-6 rounded-xl overflow-hidden border border-slate-100 shadow-sm bg-slate-50">
                    <img 
                      src={section.imageUrl} 
                      alt={`Illustration for ${section.heading}`}
                      className="w-full h-auto object-cover max-h-[400px]"
                      loading="lazy"
                    />
                    <div className="px-4 py-2 text-xs text-slate-400 bg-slate-50 border-t border-slate-100 flex items-center">
                      <ImageIcon className="w-3 h-3 mr-1.5" />
                      AI generated illustration
                    </div>
                  </div>
                )}

                <div className="prose prose-slate max-w-none prose-headings:text-slate-800 prose-p:text-slate-600 prose-a:text-indigo-600 prose-li:text-slate-600">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code: ({node, inline, className, children, ...props}: any) => {
                        if (inline) {
                          return <code className="bg-slate-100 text-indigo-600 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>{children}</code>;
                        }
                        return <CodeBlock className={className}>{children}</CodeBlock>;
                      },
                      table: ({node, ...props}) => (
                        <div className="overflow-x-auto my-6 rounded-lg border border-slate-200 shadow-sm">
                          <table className="min-w-full divide-y divide-slate-200" {...props} />
                        </div>
                      ),
                      thead: ({node, ...props}) => (
                        <thead className="bg-slate-50" {...props} />
                      ),
                      th: ({node, ...props}) => (
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider" {...props} />
                      ),
                      tbody: ({node, ...props}) => (
                        <tbody className="bg-white divide-y divide-slate-200" {...props} />
                      ),
                      tr: ({node, ...props}) => (
                        <tr className="hover:bg-slate-50 transition-colors" {...props} />
                      ),
                      td: ({node, ...props}) => (
                        <td className="px-6 py-4 text-sm text-slate-600 leading-relaxed" {...props} />
                      ),
                    }}
                  >
                    {section.content}
                  </ReactMarkdown>
                </div>
                
                {section.keyPoint && (
                  <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start">
                    <Lightbulb className="w-5 h-5 text-amber-500 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1 block">Key Takeaway</span>
                      <p className="text-amber-900 text-sm font-medium leading-relaxed">{section.keyPoint}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ask the Teacher Chat Section */}
      <div className="mb-12 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center text-white">
            <MessageCircle className="w-5 h-5 mr-2" />
            <h3 className="font-semibold">Ask the Teacher</h3>
          </div>
          <span className="text-xs text-indigo-100 font-medium bg-white/20 px-2 py-1 rounded">AI Assistant</span>
        </div>
        
        <div className="p-6 bg-slate-50">
          <div className="mb-6 text-center">
            <p className="text-slate-500 text-sm">
              Confused about a topic? Need more examples? <br/>
              Ask a question below and I'll explain it based on this lesson!
            </p>
          </div>

          <div className="space-y-4 mb-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
             {chatHistory.map((msg, idx) => (
               <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`flex items-start max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 
                     ${msg.role === 'user' ? 'bg-slate-200 text-slate-600 ml-2' : 'bg-indigo-100 text-indigo-600 mr-2'}`}>
                     {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                   </div>
                   <div className={`p-3 rounded-2xl text-sm shadow-sm leading-relaxed
                     ${msg.role === 'user' 
                       ? 'bg-white text-slate-800 rounded-tr-none border border-slate-200' 
                       : 'bg-indigo-600 text-white rounded-tl-none'}`}>
                     <ReactMarkdown>{msg.content}</ReactMarkdown>
                   </div>
                 </div>
               </div>
             ))}
             {isChatLoading && (
               <div className="flex justify-start">
                  <div className="flex items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 mr-2 flex items-center justify-center mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-indigo-600 p-3 rounded-2xl rounded-tl-none flex space-x-1 items-center h-10">
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
               </div>
             )}
             <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type your question here..."
              className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              disabled={isChatLoading}
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || isChatLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Quiz Section */}
      <div className="mb-12">
        <div className="flex items-center mb-6">
          <div className="bg-indigo-600 text-white p-2 rounded-lg mr-3">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Quiz Time</h2>
            <p className="text-slate-500">Test your understanding of today's lesson</p>
          </div>
        </div>
        
        <QuizComponent 
          questions={lesson.quiz} 
          onReset={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
        />
      </div>
    </div>
  );
};
