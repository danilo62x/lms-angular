import { Injectable, effect, signal } from '@angular/core';
import { getCourse, totalLessons, flatLessons } from '@app/data/courses';

export interface Enrollment {
  courseSlug: string;
  enrolledAt: string;
  /** ids of completed lessons */
  completedLessons: string[];
  /** id of the last viewed lesson, to "continue where you left off" */
  lastLessonId?: string;
  /** quizId -> score (0..100) */
  quizScores: Record<string, number>;
}

const STORAGE_KEY = 'lms-enrollment';

function loadPersisted(): Enrollment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { enrollments?: Enrollment[] }; enrollments?: Enrollment[] };
      return parsed.state?.enrollments ?? parsed.enrollments ?? [];
    }
  } catch {}
  return [];
}

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  readonly enrollments = signal<Enrollment[]>(loadPersisted());

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ enrollments: this.enrollments() }));
      } catch {}
    });
  }

  isEnrolled(courseSlug: string): boolean {
    return this.enrollments().some((e) => e.courseSlug === courseSlug);
  }

  getEnrollment(courseSlug: string): Enrollment | undefined {
    return this.enrollments().find((e) => e.courseSlug === courseSlug);
  }

  enroll(courseSlug: string) {
    if (this.isEnrolled(courseSlug)) return;
    const course = getCourse(courseSlug);
    const first = course ? flatLessons(course)[0]?.id : undefined;
    this.enrollments.update((arr) => [
      ...arr,
      {
        courseSlug,
        enrolledAt: new Date().toISOString(),
        completedLessons: [],
        lastLessonId: first,
        quizScores: {},
      },
    ]);
  }

  unenroll(courseSlug: string) {
    this.enrollments.update((arr) => arr.filter((e) => e.courseSlug !== courseSlug));
  }

  isLessonComplete(courseSlug: string, lessonId: string): boolean {
    return this.getEnrollment(courseSlug)?.completedLessons.includes(lessonId) ?? false;
  }

  markLessonComplete(courseSlug: string, lessonId: string, complete = true) {
    this.enrollments.update((arr) =>
      arr.map((e) => {
        if (e.courseSlug !== courseSlug) return e;
        const has = e.completedLessons.includes(lessonId);
        const completedLessons = complete
          ? has
            ? e.completedLessons
            : [...e.completedLessons, lessonId]
          : e.completedLessons.filter((id) => id !== lessonId);
        return { ...e, completedLessons };
      })
    );
  }

  setLastLesson(courseSlug: string, lessonId: string) {
    this.enrollments.update((arr) =>
      arr.map((e) => (e.courseSlug === courseSlug ? { ...e, lastLessonId: lessonId } : e))
    );
  }

  setQuizScore(courseSlug: string, quizId: string, score: number) {
    this.enrollments.update((arr) =>
      arr.map((e) =>
        e.courseSlug === courseSlug
          ? { ...e, quizScores: { ...e.quizScores, [quizId]: Math.max(e.quizScores[quizId] ?? 0, score) } }
          : e
      )
    );
  }

  completedCount(courseSlug: string): number {
    return this.getEnrollment(courseSlug)?.completedLessons.length ?? 0;
  }

  courseProgress(courseSlug: string): number {
    const course = getCourse(courseSlug);
    if (!course) return 0;
    const total = totalLessons(course);
    if (!total) return 0;
    const done = this.completedCount(courseSlug);
    return Math.round((done / total) * 100);
  }

  isCourseComplete(courseSlug: string): boolean {
    return this.courseProgress(courseSlug) === 100;
  }
}
