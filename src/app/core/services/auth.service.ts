import { Injectable, computed, effect, signal } from '@angular/core';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  headline?: string;
  bio?: string;
}

/** Suggested demo account shown on the login screen. Any email/password works. */
export const DEMO_CREDENTIALS = { email: 'aluno@cursos.com', password: 'demo123' };

const STORAGE_KEY = 'lms-auth';

function loadPersisted(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { user?: User | null }; user?: User | null };
      return parsed.state?.user ?? parsed.user ?? null;
    }
  } catch {}
  return null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(loadPersisted());
  readonly isAuthenticated = computed(() => this.user() !== null);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: this.user() }));
      } catch {}
    });
  }

  // Mock auth: any non-empty email/password logs in.
  async login(email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!email || !password) return false;
    const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Aluno';
    const name = raw.charAt(0).toUpperCase() + raw.slice(1);
    this.user.set({
      id: 1,
      name,
      email,
      avatar: 'https://i.pravatar.cc/240?img=15',
      headline: 'Estudante',
      bio: '',
    });
    return true;
  }

  async register(name: string, email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!name || !email || !password) return false;
    this.user.set({ id: 1, name, email, avatar: 'https://i.pravatar.cc/240?img=15', headline: 'Estudante', bio: '' });
    return true;
  }

  logout() {
    this.user.set(null);
  }

  updateProfile(patch: Partial<User>) {
    const user = this.user();
    if (!user) return;
    this.user.set({ ...user, ...patch });
  }
}
