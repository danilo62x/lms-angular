import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { getCourse, flatLessons, totalLessons } from '@app/data/courses';
import type { FlatLesson } from '@app/data/types';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { UiService } from '@app/core/services/ui.service';
import { VideoPlayerComponent } from '@app/components/learn/video-player.component';
import { CurriculumAccordionComponent } from '@app/components/course/curriculum-accordion.component';
import { ProgressBarComponent } from '@app/components/ui/progress-bar.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const COMMENTS = [
  { name: 'Lucas P.', text: 'Excelente explicação! Ficou bem claro.', time: 'Há 2 dias' },
  { name: 'Marina S.', text: 'Tive uma dúvida no minuto 5, alguém pode ajudar?', time: 'Há 1 semana' },
];
const RESOURCES = ['resourceSlides', 'resourceCode', 'resourceCheatsheet'];

@Component({
  selector: 'app-lesson-player-page',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    FormsModule,
    RouterLink,
    TranslocoModule,
    VideoPlayerComponent,
    CurriculumAccordionComponent,
    ProgressBarComponent,
    TabsComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!course() || !lesson()) {
        <app-empty-state icon="search" [title]="t('quiz.notFound')">
          <a routerLink="/app/meus-cursos" class="text-sm font-medium text-brand-600">{{ t('player.backToCourse') }}</a>
        </app-empty-state>
      } @else {
        <div class="grid gap-6 lg:grid-cols-[1fr_360px]">
          <!-- Main -->
          <div class="min-w-0">
            <div class="mb-3 flex items-center justify-between">
              <p class="text-sm text-muted">{{ t('player.lessonOf', { current: index() + 1, total: lessons().length }) }}</p>
              <button type="button" (click)="sidebarOpen.set(true)" class="flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body lg:hidden">
                <app-icon name="list" [size]="16" /> {{ t('player.curriculum') }}
              </button>
            </div>

            <app-video-player [courseSlug]="course()!.slug" [title]="lesson()!.title" [isVideo]="lesson()!.type !== 'text'" />

            <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 class="text-xl font-bold text-heading">{{ lesson()!.title }}</h1>
              <button
                type="button"
                (click)="toggleComplete(t)"
                [class]="
                  'flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition ' +
                  (done() ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' : 'bg-brand-500 text-white hover:bg-brand-600')
                "
              >
                <app-icon name="check" [size]="16" /> {{ done() ? t('player.completed') : t('player.markComplete') }}
              </button>
            </div>

            <div class="mt-3 flex items-center justify-between gap-2">
              <button type="button" [disabled]="!prev()" (click)="goToLesson(prev()?.id)" class="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:text-heading disabled:opacity-40">
                <app-icon name="chevron-left" [size]="16" /> {{ t('player.previous') }}
              </button>
              <button type="button" [disabled]="!next()" (click)="goToLesson(next()?.id)" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40">
                {{ t('player.next') }} <app-icon name="chevron-right" [size]="16" />
              </button>
            </div>

            <div class="surface-card mt-6 rounded-2xl border p-5">
              <app-tabs [tabs]="tabItems(t)" [value]="tab()" (onChange)="tab.set($event)">
                @switch (tab()) {
                  @case (0) {
                    <div class="space-y-3 text-body">
                      <h3 class="text-lg font-semibold text-heading">{{ lesson()!.title }}</h3>
                      <p class="leading-relaxed">{{ course()!.description }}</p>
                      @if (lesson()!.type === 'quiz' && lesson()!.quizId) {
                        <a [routerLink]="['/app/quiz', lesson()!.quizId]" class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                          <app-icon name="help" [size]="16" /> {{ t('player.startQuiz') }}
                        </a>
                      }
                    </div>
                  }
                  @case (1) {
                    <div>
                      <textarea [(ngModel)]="notes" rows="6" [placeholder]="t('player.notesPlaceholder')" class="w-full rounded-lg border border-themed bg-transparent p-3.5 text-sm text-body outline-none focus:border-brand-300 focus-ring"></textarea>
                      <button type="button" (click)="notify(t('player.notesSaved'))" class="mt-3 flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                        <app-icon name="check" [size]="16" /> {{ t('player.saveNotes') }}
                      </button>
                    </div>
                  }
                  @case (2) {
                    <ul class="space-y-2">
                      @for (r of resources; track r) {
                        <li>
                          <a href="#" class="flex items-center gap-3 rounded-lg border border-themed p-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <app-icon name="download" [size]="18" class="text-brand-500" />
                            {{ t('player.' + r) }}
                          </a>
                        </li>
                      }
                    </ul>
                  }
                  @case (3) {
                    <div>
                      <textarea rows="3" [placeholder]="t('player.commentPlaceholder')" class="w-full rounded-lg border border-themed bg-transparent p-3.5 text-sm text-body outline-none focus:border-brand-300 focus-ring"></textarea>
                      <button type="button" class="mt-3 flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                        <app-icon name="mail" [size]="16" /> {{ t('player.postComment') }}
                      </button>
                      <ul class="mt-6 space-y-4">
                        @for (c of comments; track c.name) {
                          <li class="flex gap-3">
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">{{ c.name[0] }}</span>
                            <div>
                              <p class="text-sm font-medium text-heading">{{ c.name }} <span class="ml-1 text-xs font-normal text-muted">{{ c.time }}</span></p>
                              <p class="text-sm text-body">{{ c.text }}</p>
                            </div>
                          </li>
                        }
                      </ul>
                    </div>
                  }
                }
              </app-tabs>
            </div>
          </div>

          <!-- Desktop sidebar -->
          <div class="hidden lg:block">
            <ng-container *ngTemplateOutlet="sidebar; context: { t: t }"></ng-container>
          </div>

          <!-- Mobile sidebar drawer -->
          @if (sidebarOpen()) {
            <div class="fixed inset-0 z-[70] lg:hidden">
              <div class="absolute inset-0 bg-gray-900/50" (click)="sidebarOpen.set(false)"></div>
              <div class="absolute inset-y-0 right-0 w-96 max-w-[90%] bg-white p-3 dark:bg-gray-dark">
                <button type="button" (click)="sidebarOpen.set(false)" class="mb-2 ml-auto flex text-muted"><app-icon name="x" [size]="22" /></button>
                <ng-container *ngTemplateOutlet="sidebar; context: { t: t }"></ng-container>
              </div>
            </div>
          }
        </div>

        <ng-template #sidebar let-t="t">
          <div class="surface-card flex h-full flex-col rounded-2xl border">
            <div class="border-b border-themed p-4">
              <a [routerLink]="['/curso', course()!.slug]" class="flex items-center gap-2 text-sm font-medium text-muted hover:text-brand-600">
                <app-icon name="arrow-left" [size]="16" /> {{ t('player.backToCourse') }}
              </a>
              <h2 class="mt-3 font-semibold text-heading">{{ course()!.title }}</h2>
              <div class="mt-3">
                <app-progress-bar [value]="progress()" size="sm" [showLabel]="true" [label]="t('myCourses.lessonsDone', { done: completedCount(), total: total() })" />
              </div>
            </div>
            <div class="flex-1 overflow-y-auto p-3">
              <app-curriculum-accordion [course]="course()!" [enrolled]="true" [completed]="completedSet()" [activeLessonId]="lesson()!.id" [clickable]="true" (lessonClick)="goToLesson($event.id)" />
            </div>
          </div>
        </ng-template>
      }
    </ng-container>
  `,
})
export class LessonPlayerPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private enrollment = inject(EnrollmentService);
  private ui = inject(UiService);

  readonly slug = signal(this.route.snapshot.paramMap.get('slug') ?? '');
  readonly lessonId = signal(this.route.snapshot.paramMap.get('id') ?? '');
  readonly tab = signal(0);
  notes = '';
  readonly sidebarOpen = signal(false);

  readonly comments = COMMENTS;
  readonly resources = RESOURCES;

  readonly course = computed(() => getCourse(this.slug()));
  readonly lessons = computed(() => {
    const c = this.course();
    return c ? flatLessons(c) : [];
  });
  readonly index = computed(() => this.lessons().findIndex((l) => l.id === this.lessonId()));
  readonly lesson = computed(() => this.lessons()[this.index()]);
  readonly prev = computed((): FlatLesson | undefined => this.lessons()[this.index() - 1]);
  readonly next = computed((): FlatLesson | undefined => this.lessons()[this.index() + 1]);

  readonly done = computed(() => {
    const c = this.course();
    const l = this.lesson();
    this.enrollment.enrollments();
    return c && l ? this.enrollment.isLessonComplete(c.slug, l.id) : false;
  });
  readonly completedSet = computed(() => {
    const c = this.course();
    this.enrollment.enrollments();
    return new Set(c ? this.enrollment.getEnrollment(c.slug)?.completedLessons ?? [] : []);
  });
  readonly progress = computed(() => {
    const c = this.course();
    this.enrollment.enrollments();
    return c ? this.enrollment.courseProgress(c.slug) : 0;
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.slug.set(p.get('slug') ?? '');
      this.lessonId.set(p.get('id') ?? '');
      this.tab.set(0);
      this.syncEnrollment();
      this.applyTitle();
    });
    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe(() => this.applyTitle());
  }

  private syncEnrollment() {
    const c = this.course();
    if (!c) return;
    if (!this.enrollment.isEnrolled(c.slug)) this.enrollment.enroll(c.slug);
    const l = this.lesson();
    if (l) this.enrollment.setLastLesson(c.slug, l.id);
  }

  private applyTitle() {
    setLiteralTitle(this.lesson()?.title ?? this.course()?.title ?? '');
  }

  completedCount() {
    const c = this.course();
    return c ? this.enrollment.completedCount(c.slug) : 0;
  }
  total() {
    const c = this.course();
    return c ? totalLessons(c) : 0;
  }

  tabItems(t: (k: string) => string): TabItem[] {
    return [
      { label: t('player.tabs.content'), icon: 'list' },
      { label: t('player.tabs.notes'), icon: 'edit' },
      { label: t('player.tabs.resources'), icon: 'download' },
      { label: t('player.tabs.comments'), icon: 'mail' },
    ];
  }

  toggleComplete(t: (k: string) => string) {
    const c = this.course();
    const l = this.lesson();
    if (!c || !l) return;
    const wasDone = this.done();
    this.enrollment.markLessonComplete(c.slug, l.id, !wasDone);
    if (!wasDone) this.ui.notifySuccess(t('player.markedComplete'));
  }

  goToLesson(lessonId?: string) {
    const c = this.course();
    if (!c || !lessonId) return;
    this.router.navigate(['/app/curso', c.slug, 'aula', lessonId]);
    this.sidebarOpen.set(false);
  }

  notify(msg: string) {
    this.ui.notifySuccess(msg);
  }
}
