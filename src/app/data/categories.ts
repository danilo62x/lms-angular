import type { Category, Instructor } from './types';

export const categories: Category[] = [
  { id: 1, slug: 'desenvolvimento', key: 'dev', icon: 'package', color: 'brand' },
  { id: 2, slug: 'design', key: 'design', icon: 'palette', color: 'success' },
  { id: 3, slug: 'negocios', key: 'business', icon: 'trending-up', color: 'warning' },
  { id: 4, slug: 'marketing', key: 'marketing', icon: 'globe', color: 'error' },
  { id: 5, slug: 'dados', key: 'data', icon: 'chart', color: 'brand' },
  { id: 6, slug: 'fotografia', key: 'photo', icon: 'eye', color: 'success' },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export const instructors: Instructor[] = [
  { id: 1, slug: 'ana-martins', name: 'Ana Martins', key: 'ana', avatar: 'https://i.pravatar.cc/240?img=47', rating: 4.8, students: 38200, courses: 6 },
  { id: 2, slug: 'rafael-souza', name: 'Rafael Souza', key: 'rafael', avatar: 'https://i.pravatar.cc/240?img=12', rating: 4.7, students: 51400, courses: 9 },
  { id: 3, slug: 'beatriz-lima', name: 'Beatriz Lima', key: 'bea', avatar: 'https://i.pravatar.cc/240?img=32', rating: 4.9, students: 27600, courses: 4 },
  { id: 4, slug: 'carlos-nunes', name: 'Carlos Nunes', key: 'carlos', avatar: 'https://i.pravatar.cc/240?img=68', rating: 4.6, students: 19800, courses: 5 },
  { id: 5, slug: 'juliana-reis', name: 'Juliana Reis', key: 'juliana', avatar: 'https://i.pravatar.cc/240?img=45', rating: 4.8, students: 33100, courses: 7 },
];

export function getInstructor(id: number): Instructor | undefined {
  return instructors.find((i) => i.id === id);
}

export function getInstructorBySlug(slug: string): Instructor | undefined {
  return instructors.find((i) => i.slug === slug);
}
