export interface Achievement {
  id: string;
  /** i18n key fragment achievements.<key> / .<key>Desc */
  key: string;
  icon: string;
  /** predicate over the learner's aggregate stats */
  unlocked: (s: AchievementStats) => boolean;
}

export interface AchievementStats {
  enrolledCount: number;
  completedLessons: number;
  completedCourses: number;
  hasPerfectQuiz: boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'firstCourse', key: 'firstCourse', icon: 'rocket', unlocked: (s) => s.enrolledCount >= 1 },
  { id: 'fastLearner', key: 'fastLearner', icon: 'zap', unlocked: (s) => s.completedLessons >= 5 },
  { id: 'weekStreak', key: 'weekStreak', icon: 'trending-up', unlocked: (s) => s.completedLessons >= 10 },
  { id: 'firstCertificate', key: 'firstCertificate', icon: 'shield-check', unlocked: (s) => s.completedCourses >= 1 },
  { id: 'quizMaster', key: 'quizMaster', icon: 'star', unlocked: (s) => s.hasPerfectQuiz },
];
