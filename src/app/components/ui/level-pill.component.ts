import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Level } from '@app/data/types';

const STYLES: Record<Level, string> = {
  beginner: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  intermediate: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
  advanced: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
};

@Component({
  selector: 'app-level-pill',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ' + styleClass()"
    >
      {{ t('level.' + level()) }}
    </span>
  `,
})
export class LevelPillComponent {
  readonly level = input.required<Level>();
  readonly styleClass = computed(() => STYLES[this.level()]);
}
