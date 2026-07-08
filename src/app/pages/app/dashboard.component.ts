import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { getCourse, courses, courseCover, totalLessons } from '@app/data/courses';
import { getInstructor } from '@app/data/categories';
import { ACHIEVEMENTS } from '@app/data/achievements';
import { PageHeaderComponent } from '@app/components/ui/page-header.component';
import { KpiCardComponent } from '@app/components/ui/kpi-card.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { ProgressBarComponent } from '@app/components/ui/progress-bar.component';
import { CourseCardComponent } from '@app/components/course/course-card.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const WEEK_DAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const WEEK_MINUTES = [25, 40, 0, 60, 35, 80, 50];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    ProgressBarComponent,
    CourseCardComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.enrolled')" [value]="enrollmentCount()" icon="package" accent="brand" />
        <app-kpi-card [title]="t('dashboard.kpis.inProgress')" [value]="inProgress()" icon="clock" accent="warning" />
        <app-kpi-card [title]="t('dashboard.kpis.completed')" [value]="completedCourses()" icon="shield-check" accent="success" />
        <app-kpi-card [title]="t('dashboard.kpis.hours')" [value]="hoursStudied() + 'h'" icon="trending-up" accent="brand" />
      </div>

      <div class="mt-5 grid gap-5 xl:grid-cols-3">
        <!-- Continue learning -->
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.continueLearning') }}</h3>
          @if (continueCard().length === 0) {
            <app-empty-state icon="package" [title]="t('dashboard.continueEmpty')">
              <a routerLink="/cursos" class="inline-flex h-10 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">{{ t('dashboard.browseCourses') }}</a>
            </app-empty-state>
          } @else {
            <ul class="mt-4 space-y-4">
              @for (item of continueCard(); track item.course.id) {
                <li>
                  <button type="button" (click)="goToLesson(item.course.slug, item.enrollment.lastLessonId)" class="flex w-full items-center gap-4 rounded-xl border border-themed p-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <img [src]="cover(item.course.slug)" [alt]="item.course.title" class="h-16 w-24 shrink-0 rounded-lg object-cover" />
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-semibold text-heading">{{ item.course.title }}</p>
                      @if (instructor(item.course.instructorId)) { <p class="text-xs text-muted">{{ t('common.by') }} {{ instructor(item.course.instructorId)!.name }}</p> }
                      <div class="mt-2">
                        <app-progress-bar [value]="progress(item.course.slug)" size="sm" [showLabel]="true" [label]="t('myCourses.lessonsDone', { done: completedCount(item.course.slug), total: total(item.course) })" />
                      </div>
                    </div>
                    <span class="hidden shrink-0 items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-xs font-medium text-white sm:flex">
                      <app-icon name="arrow-right" [size]="14" /> {{ t('myCourses.continue') }}
                    </span>
                  </button>
                </li>
              }
            </ul>
          }
        </div>

        <!-- Achievements -->
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.achievements') }}</h3>
          <ul class="mt-4 space-y-3">
            @for (a of achievements; track a.id) {
              <li [class]="'flex items-center gap-3 rounded-xl border border-themed p-3 ' + (a.unlocked(stats()) ? '' : 'opacity-50')">
                <span [class]="'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ' + (a.unlocked(stats()) ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-800')">
                  <app-icon [name]="a.unlocked(stats()) ? a.icon : 'lock'" [size]="20" />
                </span>
                <div class="min-w-0">
                  <p class="text-sm font-medium text-heading">{{ t('achievements.' + a.key) }}</p>
                  <p class="truncate text-xs text-muted">{{ a.unlocked(stats()) ? t('achievements.' + a.key + 'Desc') : t('achievements.locked') }}</p>
                </div>
              </li>
            }
          </ul>
        </div>
      </div>

      <!-- Activity chart -->
      <div class="mt-5 grid gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-semibold text-heading">{{ t('dashboard.activityTitle') }}</h3>
              <p class="text-xs text-muted">{{ t('dashboard.activitySubtitle') }}</p>
            </div>
          </div>
          <app-apex-chart type="area" [series]="[{ name: t('dashboard.kpis.hours'), data: weekMinutes }]" [options]="activityOptions" [height]="260" />
        </div>

        <div class="surface-card flex flex-col rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.weeklyGoal') }}</h3>
          <div class="mt-6 flex flex-1 flex-col items-center justify-center">
            <app-apex-chart type="radialBar" [series]="[goalPercent]" [options]="goalOptions(t)" [height]="220" />
            <p class="text-sm text-muted">{{ t('dashboard.goalProgress', { done: totalMinutes, goal: 300 }) }}</p>
          </div>
        </div>
      </div>

      <!-- Recommended -->
      <div class="mt-8">
        <h3 class="mb-4 text-lg font-semibold text-heading">{{ t('dashboard.recommended') }}</h3>
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          @for (c of recommended(); track c.id) { <app-course-card [course]="c" /> }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private enrollment = inject(EnrollmentService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  readonly achievements = ACHIEVEMENTS;
  readonly weekDays = WEEK_DAYS;
  readonly weekMinutes = WEEK_MINUTES;
  readonly totalMinutes = WEEK_MINUTES.reduce((a, b) => a + b, 0);
  readonly goalPercent = Math.min(100, Math.round((this.totalMinutes / 300) * 100));

  readonly activityOptions: ApexOptions = {
    chart: { type: 'area', sparkline: { enabled: false } },
    xaxis: { categories: WEEK_DAYS },
    yaxis: { labels: { formatter: (v) => `${Math.round(v)}m` } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
  };

  readonly enrollmentCount = computed(() => this.enrollment.enrollments().length);

  readonly enrolledCourses = computed(() =>
    this.enrollment
      .enrollments()
      .map((e) => ({ enrollment: e, course: getCourse(e.courseSlug) }))
      .filter((x): x is { enrollment: typeof x.enrollment; course: NonNullable<typeof x.course> } => !!x.course)
  );

  readonly completedLessons = computed(() => this.enrollment.enrollments().reduce((s, e) => s + e.completedLessons.length, 0));
  readonly completedCourses = computed(() => this.enrollment.enrollments().filter((e) => this.enrollment.courseProgress(e.courseSlug) === 100).length);
  readonly inProgress = computed(
    () =>
      this.enrollment.enrollments().filter((e) => {
        const p = this.enrollment.courseProgress(e.courseSlug);
        return p > 0 && p < 100;
      }).length
  );
  readonly hoursStudied = computed(() => ((this.completedLessons() * 8) / 60).toFixed(1));

  readonly stats = computed(() => ({
    enrolledCount: this.enrollmentCount(),
    completedLessons: this.completedLessons(),
    completedCourses: this.completedCourses(),
    hasPerfectQuiz: false,
  }));

  readonly recommended = computed(() =>
    courses
      .filter((c) => !this.enrollment.enrollments().some((e) => e.courseSlug === c.slug))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4)
  );

  readonly continueCard = computed(() => this.enrolledCourses().filter((x) => this.enrollment.courseProgress(x.course.slug) < 100).slice(0, 3));

  constructor() {
    usePageTitle('dashboard.title');
  }

  cover(slug: string) {
    return courseCover(slug);
  }
  instructor(id: number) {
    return getInstructor(id);
  }
  progress(slug: string) {
    return this.enrollment.courseProgress(slug);
  }
  completedCount(slug: string) {
    return this.enrollment.completedCount(slug);
  }
  total(course: ReturnType<typeof getCourse>) {
    return course ? totalLessons(course) : 0;
  }

  goalOptions(t: (k: string) => string): ApexOptions {
    return {
      plotOptions: { radialBar: { hollow: { size: '62%' }, dataLabels: { value: { fontSize: '22px', fontWeight: 700 }, name: { show: false } } } },
      labels: [t('dashboard.weeklyGoal')],
      colors: ['#465fff'],
    };
  }

  goToLesson(slug: string, lessonId?: string) {
    if (lessonId) this.router.navigate(['/app/curso', slug, 'aula', lessonId]);
  }
}
