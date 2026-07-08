import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import type { Category } from '@app/data/types';
import { courses } from '@app/data/courses';
import { IconComponent } from '@app/components/ui/icon-base.component';

const ACCENT: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
  success: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500',
  warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500',
  error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
};

@Component({
  selector: 'app-category-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      *transloco="let t"
      [routerLink]="['/categoria', category().slug]"
      class="surface-card group flex items-start gap-4 rounded-2xl border p-5 transition hover:shadow-theme-md hover:-translate-y-0.5"
    >
      <span [class]="'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ' + accentClass()">
        <app-icon [name]="category().icon" [size]="24" />
      </span>
      <div>
        <h3 class="font-semibold text-heading group-hover:text-brand-600">{{ t('categories.' + category().key + '.name') }}</h3>
        <p class="mt-0.5 text-sm text-muted">{{ t('categories.' + category().key + '.description') }}</p>
        <p class="mt-2 text-xs font-medium text-brand-600">{{ count() }} {{ t('common.courses').toLowerCase() }}</p>
      </div>
    </a>
  `,
})
export class CategoryCardComponent {
  readonly category = input.required<Category>();
  readonly count = computed(() => courses.filter((c) => c.category === this.category().slug).length);
  readonly accentClass = computed(() => ACCENT[this.category().color] ?? ACCENT['brand']);
}
