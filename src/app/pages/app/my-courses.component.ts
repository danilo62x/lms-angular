import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { getCourse, courseCover, totalLessons } from '@app/data/courses';
import { getInstructor } from '@app/data/categories';
import { PageHeaderComponent } from '@app/components/ui/page-header.component';
import { ProgressBarComponent } from '@app/components/ui/progress-bar.component';
import { LevelPillComponent } from '@app/components/ui/level-pill.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

type Filter = 'all' | 'inProgress' | 'completed';

@Component({
  selector: 'app-my-courses-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    ProgressBarComponent,
    LevelPillComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('myCourses.title')" [subtitle]="t('myCourses.subtitle')" />

      <div class="mb-6 flex gap-1 border-b border-themed">
        @for (tab of tabs; track tab.key) {
          <button
            type="button"
            (click)="filter.set(tab.key)"
            [class]="
              '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ' +
              (filter() === tab.key ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:text-body')
            "
          >
            {{ t('myCourses.' + tab.key) }}
          </button>
        }
      </div>

      @if (items().length === 0) {
        <app-empty-state icon="package" [title]="t('myCourses.empty')" [description]="t('myCourses.emptyDesc')">
          <a routerLink="/cursos" class="inline-flex h-10 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">{{ t('dashboard.browseCourses') }}</a>
        </app-empty-state>
      } @else {
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          @for (item of items(); track item.course.id) {
            <div class="surface-card flex flex-col overflow-hidden rounded-2xl border">
              <a [routerLink]="['/curso', item.course.slug]" class="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img [src]="cover(item.course.slug)" [alt]="item.course.title" class="h-full w-full object-cover" />
                @if (item.progress === 100) {
                  <span class="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">
                    <app-icon name="check" [size]="12" /> {{ t('myCourses.completed') }}
                  </span>
                }
              </a>
              <div class="flex flex-1 flex-col p-4">
                <app-level-pill [level]="item.course.level" />
                <h3 class="mt-2 line-clamp-2 font-semibold text-heading">{{ item.course.title }}</h3>
                @if (instructor(item.course.instructorId)) { <p class="mt-1 text-xs text-muted">{{ t('common.by') }} {{ instructor(item.course.instructorId)!.name }}</p> }
                <div class="mt-3">
                  <app-progress-bar [value]="item.progress" [showLabel]="true" [label]="t('myCourses.lessonsDone', { done: completedCount(item.course.slug), total: total(item.course) })" />
                </div>
                <button
                  type="button"
                  (click)="goToLesson(item.course.slug, item.enrollment.lastLessonId)"
                  [class]="
                    'mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition ' +
                    (item.progress === 100 ? 'border border-themed text-body hover:text-heading' : 'bg-brand-500 text-white hover:bg-brand-600')
                  "
                >
                  <app-icon [name]="item.progress === 100 ? 'refresh' : 'arrow-right'" [size]="16" />
                  {{ item.progress === 100 ? t('myCourses.review') : t('myCourses.continue') }}
                </button>
              </div>
            </div>
          }
        </div>
      }
    </ng-container>
  `,
})
export class MyCoursesPageComponent {
  private enrollment = inject(EnrollmentService);
  private router = inject(Router);

  readonly filter = signal<Filter>('all');
  readonly tabs: { key: Filter }[] = [{ key: 'all' }, { key: 'inProgress' }, { key: 'completed' }];

  readonly items = computed(() => {
    const f = this.filter();
    return this.enrollment
      .enrollments()
      .map((e) => ({ enrollment: e, course: getCourse(e.courseSlug), progress: this.enrollment.courseProgress(e.courseSlug) }))
      .filter((x): x is { enrollment: typeof x.enrollment; course: NonNullable<typeof x.course>; progress: number } => !!x.course)
      .filter((x) => (f === 'all' ? true : f === 'completed' ? x.progress === 100 : x.progress < 100));
  });

  constructor() {
    usePageTitle('myCourses.title');
  }

  cover(slug: string) {
    return courseCover(slug);
  }
  instructor(id: number) {
    return getInstructor(id);
  }
  completedCount(slug: string) {
    return this.enrollment.completedCount(slug);
  }
  total(course: ReturnType<typeof getCourse>) {
    return course ? totalLessons(course) : 0;
  }

  goToLesson(slug: string, lessonId?: string) {
    if (lessonId) this.router.navigate(['/app/curso', slug, 'aula', lessonId]);
  }
}
