import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { getCourse, courses, courseCover, totalLessons, flatLessons } from '@app/data/courses';
import { getInstructor } from '@app/data/categories';
import { formatHours, formatDate, formatCompact } from '@app/lib/format';
import { AuthService } from '@app/core/services/auth.service';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { UiService } from '@app/core/services/ui.service';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { LevelPillComponent } from '@app/components/ui/level-pill.component';
import { PriceTagComponent } from '@app/components/ui/price-tag.component';
import { CurriculumAccordionComponent } from '@app/components/course/curriculum-accordion.component';
import { CourseCardComponent } from '@app/components/course/course-card.component';
import { SectionHeaderComponent } from '@app/components/ui/section-header.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-course-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    BreadcrumbComponent,
    TabsComponent,
    RatingStarsComponent,
    LevelPillComponent,
    PriceTagComponent,
    CurriculumAccordionComponent,
    CourseCardComponent,
    SectionHeaderComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!course()) {
        <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <app-empty-state icon="search" [title]="t('catalog.empty')" [description]="t('catalog.emptyDesc')" />
        </div>
      } @else {
        <!-- hero band -->
        <section class="bg-gradient-to-br from-gray-900 to-gray-800 text-white dark:from-gray-950 dark:to-gray-900">
          <div class="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
            <div class="lg:col-span-2">
              <app-breadcrumb [items]="crumbs(t)" />
              <div class="mt-4 flex flex-wrap items-center gap-2">
                <app-level-pill [level]="course()!.level" />
                @if (course()!.bestseller) {
                  <span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">{{ t('common.bestseller') }}</span>
                }
              </div>
              <h1 class="mt-3 text-3xl font-bold sm:text-4xl">{{ course()!.title }}</h1>
              <p class="mt-3 max-w-2xl text-lg text-gray-300">{{ course()!.subtitle }}</p>
              <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-300">
                <app-rating-stars [rating]="course()!.rating" [size]="16" [showValue]="true" [count]="course()!.reviewsCount" />
                <span class="flex items-center gap-1.5"><app-icon name="users" [size]="15" /> {{ compact(course()!.students) }} {{ t('common.students') }}</span>
                <span class="flex items-center gap-1.5"><app-icon name="clock" [size]="15" /> {{ hours(course()!.hours) }}</span>
                @if (instructor()) { <span>{{ t('common.by') }} <span class="font-medium text-white">{{ instructor()!.name }}</span></span> }
              </div>
            </div>
          </div>
        </section>

        <div class="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
          <!-- main -->
          <div class="lg:col-span-2">
            <app-tabs [tabs]="tabItems(t)" [value]="tab()" (onChange)="tab.set($event)">
              @switch (tab()) {
                @case (0) {
                  <div class="space-y-8">
                    <div>
                      <h3 class="text-lg font-semibold text-heading">{{ t('course.whatYouLearn') }}</h3>
                      <ul class="mt-4 grid gap-3 sm:grid-cols-2">
                        @for (item of course()!.whatYouLearn; track item) {
                          <li class="flex items-start gap-2.5 text-sm text-body">
                            <app-icon name="check" [size]="18" class="mt-0.5 shrink-0 text-success-500" />
                            {{ item }}
                          </li>
                        }
                      </ul>
                    </div>
                    <div>
                      <h3 class="text-lg font-semibold text-heading">{{ t('course.description') }}</h3>
                      <p class="mt-3 leading-relaxed text-body">{{ course()!.description }}</p>
                    </div>
                    <div>
                      <h3 class="text-lg font-semibold text-heading">{{ t('course.requirements') }}</h3>
                      <ul class="mt-3 space-y-2">
                        @for (r of course()!.requirements; track r) {
                          <li class="flex items-start gap-2.5 text-sm text-body">
                            <app-icon name="chevron-right" [size]="16" class="mt-0.5 shrink-0 text-muted" />
                            {{ r }}
                          </li>
                        }
                      </ul>
                    </div>
                  </div>
                }
                @case (1) {
                  <div>
                    <p class="mb-4 text-sm text-muted">{{ t('course.curriculumSummary', { modules: course()!.modules.length, lessons: lessons(), hours: hours(course()!.hours) }) }}</p>
                    <app-curriculum-accordion [course]="course()!" [enrolled]="enrolled()" />
                  </div>
                }
                @case (2) {
                  @if (instructor()) {
                    <div class="flex flex-col gap-5 sm:flex-row">
                      <img [src]="instructor()!.avatar" [alt]="instructor()!.name" class="h-24 w-24 rounded-2xl object-cover" />
                      <div>
                        <h3 class="text-lg font-semibold text-heading">{{ instructor()!.name }}</h3>
                        <p class="text-sm text-brand-600">{{ t('instructors.' + instructor()!.key + '.headline') }}</p>
                        <div class="mt-3 flex flex-wrap gap-4 text-sm text-muted">
                          <span class="flex items-center gap-1.5"><app-icon name="star" [size]="15" class="text-warning-400" /> {{ instructor()!.rating }}</span>
                          <span class="flex items-center gap-1.5"><app-icon name="users" [size]="15" /> {{ compact(instructor()!.students) }} {{ t('common.students') }}</span>
                          <span class="flex items-center gap-1.5"><app-icon name="package" [size]="15" /> {{ t('instructors.coursesCount', { count: instructor()!.courses }) }}</span>
                        </div>
                        <p class="mt-4 leading-relaxed text-body">{{ t('instructors.' + instructor()!.key + '.bio') }}</p>
                      </div>
                    </div>
                  }
                }
                @case (3) {
                  <div>
                    <div class="flex flex-col items-center gap-2 rounded-2xl border border-themed bg-gray-50 p-6 text-center dark:bg-gray-900/40 sm:flex-row sm:gap-6 sm:text-left">
                      <div>
                        <p class="text-4xl font-bold text-heading">{{ course()!.rating.toFixed(1) }}</p>
                        <app-rating-stars [rating]="course()!.rating" [size]="18" />
                        <p class="mt-1 text-xs text-muted">{{ t('course.basedOn', { count: course()!.reviewsCount }) }}</p>
                      </div>
                    </div>
                    <ul class="mt-6 space-y-5">
                      @for (r of course()!.reviews; track $index) {
                        <li class="border-b border-themed pb-5 last:border-0">
                          <div class="flex items-center justify-between">
                            <p class="text-sm font-semibold text-heading">{{ r.author }}</p>
                            <span class="text-xs text-muted">{{ date(r.date) }}</span>
                          </div>
                          <app-rating-stars [rating]="r.rating" [size]="14" class="mt-1" />
                          <p class="mt-2 text-sm text-body">{{ r.comment }}</p>
                        </li>
                      }
                    </ul>
                  </div>
                }
              }
            </app-tabs>
          </div>

          <!-- sticky purchase card -->
          <aside class="lg:-mt-44">
            <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-lg lg:sticky lg:top-24">
              <div class="relative aspect-video bg-gray-100 dark:bg-gray-800">
                <img [src]="cover()" [alt]="course()!.title" class="h-full w-full object-cover" />
                <span class="absolute inset-0 flex items-center justify-center bg-gray-900/30">
                  <span class="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-brand-600">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="ml-0.5"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                  </span>
                </span>
              </div>
              <div class="p-5">
                <app-price-tag [price]="course()!.price" [priceOld]="course()!.priceOld" size="lg" [showBadge]="true" />

                @if (enrolled()) {
                  <button type="button" (click)="goToCourse()" class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-success-500 text-sm font-semibold text-white transition hover:bg-success-600">
                    <app-icon name="check" [size]="18" /> {{ t('course.continueCourse') }}
                  </button>
                } @else {
                  <button type="button" (click)="handleEnroll()" class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600">
                    <app-icon name="rocket" [size]="18" /> {{ course()!.price === 0 ? t('course.enrollFree') : t('course.enroll') }}
                  </button>
                }

                @if (!auth.isAuthenticated() && !enrolled()) {
                  <p class="mt-2 text-center text-xs text-muted">{{ t('course.loginToEnroll') }}</p>
                }

                <div class="mt-6 space-y-3">
                  <p class="text-sm font-semibold text-heading">{{ t('course.includes') }}</p>
                  @for (it of includes(t); track it.text) {
                    <div class="flex items-center gap-2.5 text-sm text-body">
                      <app-icon [name]="it.icon" [size]="16" class="text-muted" /> {{ it.text }}
                    </div>
                  }
                  <p class="pt-2 text-xs text-muted">{{ t('course.lastUpdated', { date: date(course()!.updatedAt) }) }}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <!-- related -->
        @if (related().length > 0) {
          <section class="bg-gray-50 dark:bg-gray-900/40">
            <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
              <app-section-header [title]="t('course.related')" />
              <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                @for (c of related(); track c.id) { <app-course-card [course]="c" /> }
              </div>
              <div class="mt-6 text-center">
                <a routerLink="/cursos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }} →</a>
              </div>
            </div>
          </section>
        }
      }
    </ng-container>
  `,
})
export class CoursePageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  auth = inject(AuthService);
  private enrollment = inject(EnrollmentService);
  private ui = inject(UiService);
  private lang = signal(this.transloco.getActiveLang());

  readonly slug = signal(this.route.snapshot.paramMap.get('slug') ?? '');
  readonly tab = signal(0);

  readonly course = computed(() => getCourse(this.slug()));
  readonly instructor = computed(() => {
    const c = this.course();
    return c ? getInstructor(c.instructorId) : undefined;
  });
  readonly lessons = computed(() => (this.course() ? totalLessons(this.course()!) : 0));
  readonly cover = computed(() => (this.course() ? courseCover(this.course()!.slug) : ''));
  readonly related = computed(() => {
    const c = this.course();
    if (!c) return [];
    return courses.filter((x) => x.category === c.category && x.id !== c.id).slice(0, 4);
  });
  readonly enrolled = computed(() => {
    const c = this.course();
    // track enrollments signal for reactivity
    this.enrollment.enrollments();
    return c ? this.enrollment.isEnrolled(c.slug) : false;
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.slug.set(p.get('slug') ?? '');
      this.tab.set(0);
      this.applyTitle();
    });
    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe((l) => {
      this.lang.set(l);
      this.applyTitle();
    });
  }

  private applyTitle() {
    setLiteralTitle(this.course()?.title ?? '');
  }

  compact(n: number) {
    return formatCompact(n, this.lang());
  }
  hours(h: number) {
    return formatHours(h, this.lang());
  }
  date(iso: string) {
    return formatDate(iso, this.lang());
  }

  tabItems(t: (k: string) => string): TabItem[] {
    return [
      { label: t('course.tabs.overview'), icon: 'info' },
      { label: t('course.tabs.curriculum'), icon: 'list' },
      { label: t('course.tabs.instructor'), icon: 'user' },
      { label: t('course.tabs.reviews'), icon: 'star' },
    ];
  }

  crumbs(t: (k: string) => string): Crumb[] {
    return [
      { label: t('brand'), href: '/', icon: 'home' },
      { label: t('common.courses'), href: '/cursos' },
      { label: this.course()!.title },
    ];
  }

  includes(t: (k: string, p?: Record<string, unknown>) => string) {
    const c = this.course()!;
    return [
      { icon: 'clock', text: t('course.totalHours', { hours: this.hours(c.hours) }) },
      { icon: 'list', text: t('course.lessonsCount', { count: this.lessons() }) },
      { icon: 'download', text: t('course.downloadable') },
      { icon: 'globe', text: t('course.lifetimeAccess') },
      { icon: 'shield-check', text: t('course.certificate') },
    ];
  }

  handleEnroll() {
    const c = this.course()!;
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { redirect: `/curso/${c.slug}` } });
      return;
    }
    this.enrollment.enroll(c.slug);
    this.ui.notifySuccess(this.transloco.translate('course.enrolledToast'));
  }

  goToCourse() {
    const c = this.course()!;
    const first = flatLessons(c)[0];
    const last = this.enrollment.getEnrollment(c.slug)?.lastLessonId ?? first?.id;
    if (last) this.router.navigate(['/app/curso', c.slug, 'aula', last]);
  }
}
