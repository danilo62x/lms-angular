import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Course, Lesson } from '@app/data/types';
import { formatDuration } from '@app/lib/format';
import { IconComponent } from '@app/components/ui/icon-base.component';

const TYPE_ICON: Record<string, string> = { video: 'eye', text: 'type', quiz: 'help' };

@Component({
  selector: 'app-curriculum-accordion',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-3">
      @for (module of course.modules; track module.id; let mi = $index) {
        <div class="surface-card overflow-hidden rounded-xl border">
          <button
            type="button"
            (click)="toggle(module.id)"
            class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
          >
            <div class="flex items-center gap-3">
              <app-icon name="chevron-down" [size]="18" [class]="'text-muted transition ' + (isOpen(module.id) ? '' : '-rotate-90')" />
              <div>
                <p class="text-sm font-semibold text-heading">{{ mi + 1 }}. {{ module.title }}</p>
                <p class="text-xs text-muted">{{ module.lessons.length }} {{ t('common.lessons') }} • {{ moduleDuration(module.id) }}</p>
              </div>
            </div>
          </button>
          @if (isOpen(module.id)) {
            <ul class="divide-y divide-themed border-t border-themed">
              @for (lesson of module.lessons; track lesson.id) {
                <li>
                  <button
                    type="button"
                    [disabled]="!isClickable(lesson)"
                    (click)="onLesson(lesson)"
                    [class]="lessonClass(lesson)"
                  >
                    <span [class]="'flex h-6 w-6 shrink-0 items-center justify-center rounded-full ' + (isDone(lesson) ? 'bg-success-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800')">
                      <app-icon [name]="isDone(lesson) ? 'check' : typeIcon(lesson.type)" [size]="13" [strokeWidth]="2.2" />
                    </span>
                    <span [class]="'flex-1 ' + (activeLessonId === lesson.id ? 'font-medium text-brand-600 dark:text-brand-400' : 'text-body')">{{ lesson.title }}</span>
                    @if (lesson.preview && !enrolled) {
                      <span class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">{{ t('course.preview') }}</span>
                    }
                    <span class="text-xs text-muted">{{ duration(lesson.duration) }}</span>
                    @if (!isUnlocked(lesson)) { <app-icon name="lock" [size]="14" class="text-gray-400" /> }
                  </button>
                </li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
})
export class CurriculumAccordionComponent {
  @Input({ required: true })
  set course(c: Course) {
    this._course = c;
    this.open.set(Object.fromEntries(c.modules.map((m, i) => [m.id, i === 0])));
  }
  get course() {
    return this._course;
  }
  private _course!: Course;

  /** if enrolled, all lessons are unlocked */
  @Input() enrolled = false;
  /** set of completed lesson ids (app view) */
  @Input() completed?: Set<string>;
  /** highlight the currently active lesson */
  @Input() activeLessonId?: string;
  /** when bound, lessons become clickable */
  @Input() clickable = false;
  @Output() lessonClick = new EventEmitter<Lesson>();

  private readonly open = signal<Record<string, boolean>>({});

  isOpen(id: string) {
    return !!this.open()[id];
  }
  toggle(id: string) {
    this.open.update((s) => ({ ...s, [id]: !s[id] }));
  }

  isUnlocked(lesson: Lesson) {
    return this.enrolled || !!lesson.preview;
  }
  isDone(lesson: Lesson) {
    return this.completed?.has(lesson.id) ?? false;
  }
  isClickable(lesson: Lesson) {
    return this.isUnlocked(lesson) && this.clickable;
  }
  onLesson(lesson: Lesson) {
    if (this.isClickable(lesson)) this.lessonClick.emit(lesson);
  }

  typeIcon(type: string) {
    return TYPE_ICON[type];
  }
  duration(min: number) {
    return formatDuration(min);
  }
  moduleDuration(moduleId: string) {
    const module = this._course.modules.find((m) => m.id === moduleId);
    const minutes = module ? module.lessons.reduce((s, l) => s + l.duration, 0) : 0;
    return formatDuration(minutes);
  }

  lessonClass(lesson: Lesson) {
    const active = this.activeLessonId === lesson.id;
    const base = 'flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition ';
    if (active) return base + 'bg-brand-50 dark:bg-brand-500/10';
    if (this.isClickable(lesson)) return base + 'hover:bg-gray-50 dark:hover:bg-gray-800/50';
    return base + 'cursor-default';
  }
}
