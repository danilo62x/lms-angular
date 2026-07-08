export type Level = 'beginner' | 'intermediate' | 'advanced';
export type LessonType = 'video' | 'text' | 'quiz';

export interface Category {
  id: number;
  slug: string;
  /** i18n key fragment used as categories.<key>.name / .description */
  key: string;
  icon: string;
  color: string;
}

export interface Instructor {
  id: number;
  slug: string;
  name: string;
  /** i18n key fragment for instructors.<key>.* (headline/bio) */
  key: string;
  avatar: string;
  rating: number;
  students: number;
  courses: number;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  /** option id of the correct answer */
  answer: string;
  explanation?: string;
}

export interface Lesson {
  id: string;
  title: string;
  /** minutes */
  duration: number;
  type: LessonType;
  /** free preview available to anonymous users */
  preview?: boolean;
  /** for type === 'quiz', the quiz id this lesson links to */
  quizId?: string;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: Level;
  instructorId: number;
  /** price in BRL; 0 === free */
  price: number;
  priceOld?: number;
  rating: number;
  reviewsCount: number;
  students: number;
  /** total hours */
  hours: number;
  language: string;
  updatedAt: string;
  featured?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  whatYouLearn: string[];
  requirements: string[];
  modules: Module[];
  reviews: Review[];
}

export type SortKey = 'relevance' | 'popular' | 'newest' | 'rating' | 'price-asc' | 'price-desc';

export interface Quiz {
  id: string;
  courseSlug: string;
  title: string;
  questions: QuizQuestion[];
  passScore: number;
}

/** A lesson flattened with its module context, used by the player navigation. */
export interface FlatLesson extends Lesson {
  moduleId: string;
  moduleTitle: string;
}
