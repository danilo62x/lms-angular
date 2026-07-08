import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { getQuiz, getCourse } from '@app/data/courses';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { ProgressBarComponent } from '@app/components/ui/progress-bar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-quiz-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, EmptyStateComponent, ProgressBarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!quiz()) {
        <app-empty-state icon="help" [title]="t('quiz.notFound')">
          <a routerLink="/app/meus-cursos" class="text-sm font-medium text-brand-600">{{ t('quiz.backToCourse') }}</a>
        </app-empty-state>
      } @else if (submitted()) {
        <!-- Result view -->
        <div class="mx-auto max-w-2xl">
          <div class="surface-card rounded-2xl border p-8 text-center">
            <span [class]="'mx-auto flex h-20 w-20 items-center justify-center rounded-full ' + (passed() ? 'bg-success-50 text-success-600 dark:bg-success-500/15' : 'bg-warning-50 text-warning-600 dark:bg-warning-500/15')">
              <app-icon [name]="passed() ? 'shield-check' : 'refresh'" [size]="40" />
            </span>
            <h1 class="mt-5 text-2xl font-bold text-heading">{{ t('quiz.resultTitle') }}</h1>
            <p class="mt-1 text-sm text-muted">{{ passed() ? t('quiz.passed') : t('quiz.failed') }}</p>
            <p [class]="'mt-6 text-5xl font-bold ' + (passed() ? 'text-success-600' : 'text-warning-600')">{{ result().score }}%</p>
            <p class="mt-2 text-sm text-muted">{{ t('quiz.correctCount', { correct: result().correct, total: total() }) }}</p>

            <div class="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" (click)="retry()" class="flex h-10 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body hover:text-heading">
                <app-icon name="refresh" [size]="16" /> {{ t('quiz.retry') }}
              </button>
              @if (course()) {
                <a [routerLink]="['/app/curso', course()!.slug, 'aula', firstLessonId()]" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('quiz.backToCourse') }}
                </a>
              }
            </div>
          </div>

          <!-- Review -->
          <div class="mt-6 space-y-4">
            <h2 class="text-lg font-semibold text-heading">{{ t('quiz.review') }}</h2>
            @for (q of quiz()!.questions; track q.id; let qi = $index) {
              <div class="surface-card rounded-2xl border p-5">
                <div class="flex items-start gap-2">
                  <span [class]="'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ' + (answers()[q.id] === q.answer ? 'bg-success-500' : 'bg-error-500')">
                    <app-icon [name]="answers()[q.id] === q.answer ? 'check' : 'x'" [size]="13" [strokeWidth]="2.4" />
                  </span>
                  <p class="font-medium text-heading">{{ qi + 1 }}. {{ q.prompt }}</p>
                </div>
                <ul class="mt-3 space-y-2 pl-8">
                  @for (o of q.options; track o.id) {
                    <li [class]="optionClass(o.id, q.answer, answers()[q.id])">
                      {{ o.text }}
                      @if (o.id === q.answer) { <span class="ml-2 text-xs font-semibold">({{ t('quiz.correctAnswer') }})</span> }
                      @if (o.id === answers()[q.id] && o.id !== q.answer) { <span class="ml-2 text-xs font-semibold">({{ t('quiz.yourAnswer') }})</span> }
                    </li>
                  }
                </ul>
                @if (q.explanation) { <p class="mt-3 pl-8 text-xs text-muted">{{ q.explanation }}</p> }
              </div>
            }
          </div>
        </div>
      } @else {
        <!-- Question view -->
        <div class="mx-auto max-w-2xl">
          <div class="mb-5">
            <div class="flex items-center justify-between">
              <h1 class="text-lg font-bold text-heading">{{ quiz()!.title }}</h1>
              <span class="text-sm text-muted">{{ t('quiz.question', { current: current() + 1, total: total() }) }}</span>
            </div>
            <div class="mt-3">
              <app-progress-bar [value]="questionProgress()" size="sm" />
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-6">
            <p class="text-lg font-semibold text-heading">{{ question().prompt }}</p>
            <ul class="mt-5 space-y-3">
              @for (o of question().options; track o.id) {
                <li>
                  <button
                    type="button"
                    (click)="select(o.id)"
                    [class]="
                      'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ' +
                      (selected() === o.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300')
                    "
                  >
                    <span [class]="'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ' + (selected() === o.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-muted')">
                      {{ o.id.toUpperCase() }}
                    </span>
                    <span [class]="selected() === o.id ? 'font-medium text-heading' : 'text-body'">{{ o.text }}</span>
                  </button>
                </li>
              }
            </ul>
          </div>

          <div class="mt-5 flex items-center justify-between">
            <button type="button" [disabled]="current() === 0" (click)="prev()" class="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:text-heading disabled:opacity-40">
              <app-icon name="chevron-left" [size]="16" /> {{ t('quiz.previous') }}
            </button>
            @if (isLast()) {
              <button type="button" [disabled]="!selected()" (click)="finish()" class="flex h-10 items-center gap-2 rounded-lg bg-success-500 px-5 text-sm font-medium text-white hover:bg-success-600 disabled:opacity-40">
                <app-icon name="check" [size]="16" /> {{ t('quiz.finish') }}
              </button>
            } @else {
              <button type="button" [disabled]="!selected()" (click)="nextQuestion()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-40">
                {{ t('quiz.next') }} <app-icon name="chevron-right" [size]="16" />
              </button>
            }
          </div>
        </div>
      }
    </ng-container>
  `,
})
export class QuizPageComponent {
  private route = inject(ActivatedRoute);
  private enrollment = inject(EnrollmentService);

  readonly id = signal(this.route.snapshot.paramMap.get('id') ?? '');
  readonly current = signal(0);
  readonly answers = signal<Record<string, string>>({});
  readonly submitted = signal(false);

  readonly quiz = computed(() => getQuiz(this.id()));
  readonly course = computed(() => {
    const q = this.quiz();
    return q ? getCourse(q.courseSlug) : undefined;
  });
  readonly total = computed(() => this.quiz()?.questions.length ?? 0);
  readonly question = computed(() => this.quiz()!.questions[this.current()]);
  readonly selected = computed(() => this.answers()[this.question()?.id]);
  readonly isLast = computed(() => this.current() === this.total() - 1);
  readonly questionProgress = computed(() => Math.round(((this.current() + 1) / this.total()) * 100));

  readonly result = computed(() => {
    const q = this.quiz();
    if (!q) return { correct: 0, score: 0 };
    const correct = q.questions.filter((qq) => this.answers()[qq.id] === qq.answer).length;
    return { correct, score: Math.round((correct / q.questions.length) * 100) };
  });
  readonly passed = computed(() => this.result().score >= (this.quiz()?.passScore ?? 60));
  readonly firstLessonId = computed(() => this.course()?.modules[0].lessons[0].id ?? '');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.id.set(p.get('id') ?? '');
      this.applyTitle();
    });
  }

  private applyTitle() {
    setLiteralTitle(this.quiz()?.title ?? '');
  }

  select(optionId: string) {
    const qid = this.question().id;
    this.answers.update((a) => ({ ...a, [qid]: optionId }));
  }

  prev() {
    this.current.update((c) => c - 1);
  }
  nextQuestion() {
    this.current.update((c) => c + 1);
  }

  finish() {
    this.submitted.set(true);
    const c = this.course();
    const q = this.quiz();
    if (c && q) this.enrollment.setQuizScore(c.slug, q.id, this.result().score);
    window.scrollTo({ top: 0 });
  }

  retry() {
    this.answers.set({});
    this.current.set(0);
    this.submitted.set(false);
  }

  optionClass(optionId: string, answer: string, userAns: string | undefined) {
    const base = 'rounded-lg border px-3 py-2 text-sm ';
    if (optionId === answer) return base + 'border-success-300 bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-500';
    if (optionId === userAns) return base + 'border-error-300 bg-error-50 text-error-600 dark:bg-error-500/10';
    return base + 'border-themed text-body';
  }
}
