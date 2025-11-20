
export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  content: string;
  keyPoint: string;
  imageDescription: string;
  imageUrl?: string;
}

export interface LessonPlan {
  topic: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedDuration: string;
  introduction: string;
  sections: LessonSection[];
  quiz: QuizQuestion[];
}

export interface HistoryItem {
  id: string;
  topic: string;
  difficulty: string;
  timestamp: number;
  lessonPlan: LessonPlan;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
