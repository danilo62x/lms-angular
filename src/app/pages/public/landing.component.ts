import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { courses } from '@app/data/courses';
import { categories, instructors } from '@app/data/categories';
import { formatCompact } from '@app/lib/format';
import { CourseCardComponent } from '@app/components/course/course-card.component';
import { CategoryCardComponent } from '@app/components/course/category-card.component';
import { SectionHeaderComponent } from '@app/components/ui/section-header.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const TESTIMONIALS = [
  { name: 'Fernanda Alves', role: 'Desenvolvedora Front-end', text: 'Os cursos da EduWave me deram a base que eu precisava para mudar de carreira. Hoje trabalho como dev!', avatar: 'https://i.pravatar.cc/120?img=20' },
  { name: 'Marcos Vinícius', role: 'Product Manager', text: 'Conteúdo direto ao ponto e muito prático. Apliquei o que aprendi já na semana seguinte.', avatar: 'https://i.pravatar.cc/120?img=33' },
  { name: 'Patrícia Gomes', role: 'Designer', text: 'A flexibilidade de estudar no meu ritmo fez toda a diferença. Recomendo demais!', avatar: 'https://i.pravatar.cc/120?img=49' },
];

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, CourseCardComponent, CategoryCardComponent, SectionHeaderComponent, RatingStarsComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
        <div class="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div>
        <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="zap" [size]="14" /> {{ t('home.hero.badge') }}
            </span>
            <h1 class="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{{ t('home.hero.title') }}</h1>
            <p class="mt-5 max-w-lg text-lg text-muted">{{ t('home.hero.subtitle') }}</p>

            <form (ngSubmit)="submitSearch()" class="mt-8 max-w-lg">
              <div class="relative">
                <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="search" [size]="20" /></span>
                <input type="search" [(ngModel)]="query" name="q" [placeholder]="t('home.hero.searchPlaceholder')" class="h-14 w-full rounded-full border border-themed bg-white pl-12 pr-32 text-sm text-body shadow-theme-sm outline-none focus:border-brand-300 focus-ring dark:bg-gray-dark" />
                <button type="submit" class="absolute right-2 top-2 h-10 rounded-full bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('common.search') }}</button>
              </div>
            </form>

            <div class="mt-6 flex flex-wrap gap-3">
              <a routerLink="/cursos" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {{ t('home.hero.ctaPrimary') }} <app-icon name="arrow-right" [size]="16" />
              </a>
              <a routerLink="/cursos" [queryParams]="{ free: 1 }" class="flex h-11 items-center rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:text-heading">{{ t('home.hero.ctaSecondary') }}</a>
            </div>
          </div>

          <div class="relative hidden lg:block">
            <div class="grid grid-cols-2 gap-4">
              @for (c of featured().slice(0, 2); track c.id; let i = $index) {
                <div [class]="i === 1 ? 'mt-8' : ''">
                  <app-course-card [course]="c" />
                </div>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Stats -->
      <section class="border-b border-themed bg-white dark:bg-gray-dark">
        <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          @for (s of stats(); track s.labelKey) {
            <div class="flex items-center gap-3">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <app-icon [name]="s.icon" [size]="24" />
              </span>
              <div>
                <p class="text-2xl font-bold text-heading">{{ s.value }}</p>
                <p class="text-sm text-muted">{{ t(s.labelKey) }}</p>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Categories -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <app-section-header [title]="t('categories.title')" linkTo="/cursos" [linkLabel]="t('common.viewAll')" />
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (c of categories; track c.id) { <app-category-card [category]="c" /> }
        </div>
      </section>

      <!-- Featured -->
      <section class="bg-gray-50 dark:bg-gray-900/40">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <app-section-header [title]="t('home.featured')" linkTo="/cursos" [linkLabel]="t('home.featuredLink')" />
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            @for (c of featured(); track c.id) { <app-course-card [course]="c" /> }
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.howItWorks.title') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.howItWorks.subtitle') }}</p>
        </div>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          @for (s of steps; track s.titleKey; let i = $index) {
            <div class="surface-card relative rounded-2xl border p-6 text-center">
              <span class="absolute right-5 top-4 text-4xl font-bold text-brand-100 dark:text-brand-500/20">{{ i + 1 }}</span>
              <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <app-icon [name]="s.icon" [size]="28" />
              </span>
              <h3 class="mt-5 font-semibold text-heading">{{ t(s.titleKey) }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t(s.descKey) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Popular -->
      <section class="bg-gray-50 dark:bg-gray-900/40">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <app-section-header [title]="t('home.popular')" linkTo="/cursos" [linkLabel]="t('common.viewAll')" />
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            @for (c of popular; track c.id) { <app-course-card [course]="c" /> }
          </div>
        </div>
      </section>

      <!-- Instructors -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('instructors.title') }}</h2>
          <p class="mt-2 text-muted">{{ t('instructors.subtitle') }}</p>
        </div>
        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          @for (ins of instructors; track ins.id) {
            <div class="surface-card rounded-2xl border p-5 text-center">
              <img [src]="ins.avatar" [alt]="ins.name" class="mx-auto h-20 w-20 rounded-full object-cover" />
              <h3 class="mt-3 font-semibold text-heading">{{ ins.name }}</h3>
              <p class="text-xs text-muted">{{ t('instructors.' + ins.key + '.headline') }}</p>
              <div class="mt-2 flex items-center justify-center gap-1 text-xs text-muted">
                <app-icon name="star" [size]="13" class="text-warning-400" /> {{ ins.rating }}
                <span>•</span>
                {{ compact(ins.students) }} {{ t('common.students') }}
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Testimonials -->
      <section class="bg-gray-50 dark:bg-gray-900/40">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="text-center">
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.testimonials.title') }}</h2>
            <p class="mt-2 text-muted">{{ t('home.testimonials.subtitle') }}</p>
          </div>
          <div class="mt-10 grid gap-5 md:grid-cols-3">
            @for (tst of testimonials; track tst.name) {
              <div class="surface-card rounded-2xl border p-6">
                <app-rating-stars [rating]="5" [size]="16" />
                <p class="mt-4 text-sm leading-relaxed text-body">“{{ tst.text }}”</p>
                <div class="mt-5 flex items-center gap-3">
                  <img [src]="tst.avatar" [alt]="tst.name" class="h-11 w-11 rounded-full object-cover" />
                  <div>
                    <p class="text-sm font-semibold text-heading">{{ tst.name }}</p>
                    <p class="text-xs text-muted">{{ tst.role }}</p>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="relative overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center text-white sm:px-12">
          <div class="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>
          <h2 class="text-3xl font-bold">{{ t('home.cta.title') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-white/90">{{ t('home.cta.subtitle') }}</p>
          <a routerLink="/registro" class="mt-7 inline-flex h-12 items-center rounded-lg bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-gray-100">{{ t('home.cta.button') }}</a>
        </div>
      </section>
    </ng-container>
  `,
})
export class LandingPageComponent {
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  query = '';
  readonly categories = categories;
  readonly instructors = instructors;
  readonly testimonials = TESTIMONIALS;

  readonly featured = computed(() => courses.filter((c) => c.featured).slice(0, 4));
  readonly popular = [...courses].sort((a, b) => b.students - a.students).slice(0, 8);

  readonly stats = computed(() => [
    { value: formatCompact(courses.length * 30, this.lang()), labelKey: 'home.stats.courses', icon: 'package' },
    { value: '54k+', labelKey: 'home.stats.students', icon: 'users' },
    { value: '120+', labelKey: 'home.stats.instructors', icon: 'user' },
    { value: '98%', labelKey: 'home.stats.satisfaction', icon: 'heart' },
  ]);

  readonly steps = [
    { icon: 'search', titleKey: 'home.howItWorks.step1Title', descKey: 'home.howItWorks.step1Desc' },
    { icon: 'eye', titleKey: 'home.howItWorks.step2Title', descKey: 'home.howItWorks.step2Desc' },
    { icon: 'shield-check', titleKey: 'home.howItWorks.step3Title', descKey: 'home.howItWorks.step3Desc' },
  ];

  constructor() {
    usePageTitle();
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  compact(n: number) {
    return formatCompact(n, this.lang());
  }

  submitSearch() {
    const q = this.query.trim();
    if (q) this.router.navigate(['/busca'], { queryParams: { q } });
    else this.router.navigate(['/cursos']);
  }
}
