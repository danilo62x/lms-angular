import type { Course, SortKey } from './types';
import { getInstructor } from './categories';

export interface CourseFilters {
  query?: string;
  category?: string;
  levels?: string[];
  /** 'free' | 'paid' */
  pricing?: string[];
  minRating?: number;
  /** maximum total hours */
  maxHours?: number;
}

export function searchCourses(list: Course[], query: string): Course[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((c) => {
    const instructor = getInstructor(c.instructorId);
    return (
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      (instructor?.name.toLowerCase().includes(q) ?? false)
    );
  });
}

export function filterCourses(list: Course[], f: CourseFilters): Course[] {
  let out = list;
  if (f.query) out = searchCourses(out, f.query);
  if (f.category) out = out.filter((c) => c.category === f.category);
  if (f.levels && f.levels.length) out = out.filter((c) => f.levels!.includes(c.level));
  if (f.pricing && f.pricing.length) {
    out = out.filter((c) => {
      const isFree = c.price === 0;
      return (f.pricing!.includes('free') && isFree) || (f.pricing!.includes('paid') && !isFree);
    });
  }
  if (f.minRating != null) out = out.filter((c) => c.rating >= f.minRating!);
  if (f.maxHours != null) out = out.filter((c) => c.hours <= f.maxHours!);
  return out;
}

export function sortCourses(list: Course[], sort: SortKey): Course[] {
  const out = [...list];
  switch (sort) {
    case 'popular':
      return out.sort((a, b) => b.students - a.students);
    case 'newest':
      return out.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating);
    case 'price-asc':
      return out.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return out.sort((a, b) => b.price - a.price);
    case 'relevance':
    default:
      return out.sort(
        (a, b) => Number(b.bestseller) - Number(a.bestseller) || b.rating - a.rating || b.students - a.students
      );
  }
}

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage;
  return list.slice(start, start + perPage);
}
