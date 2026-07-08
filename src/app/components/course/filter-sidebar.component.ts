import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { categories } from '@app/data/categories';
import type { CourseFilters } from '@app/data/query';
import { IconComponent } from '@app/components/ui/icon-base.component';

const LEVELS = ['beginner', 'intermediate', 'advanced'];

@Component({
  selector: 'app-filter-sidebar',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside *transloco="let t" class="surface-card rounded-2xl border p-5">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="flex items-center gap-2 text-base font-semibold text-heading">
          <app-icon name="sliders" [size]="18" /> {{ t('common.filters') }}
        </h2>
        <button type="button" (click)="clear.emit()" class="text-xs font-medium text-brand-600 hover:text-brand-700">{{ t('catalog.filters.clearAll') }}</button>
      </div>

      @if (!hideCategory) {
        <div class="border-b border-themed py-5 first:pt-0 last:border-0">
          <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('catalog.filters.category') }}</h3>
          <div class="space-y-2.5">
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <input type="checkbox" [checked]="!filters.category" (change)="change.emit({ category: undefined })" class="h-4 w-4 rounded border-themed accent-brand-500" />
              {{ t('common.viewAll') }}
            </label>
            @for (c of categories; track c.slug) {
              <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
                <input type="checkbox" [checked]="filters.category === c.slug" (change)="change.emit({ category: filters.category === c.slug ? undefined : c.slug })" class="h-4 w-4 rounded border-themed accent-brand-500" />
                {{ t('categories.' + c.key + '.name') }}
              </label>
            }
          </div>
        </div>
      }

      <div class="border-b border-themed py-5 last:border-0">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('catalog.filters.level') }}</h3>
        <div class="space-y-2.5">
          @for (lvl of levels; track lvl) {
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <input type="checkbox" [checked]="(filters.levels ?? []).includes(lvl)" (change)="toggleArray('levels', lvl)" class="h-4 w-4 rounded border-themed accent-brand-500" />
              {{ t('level.' + lvl) }}
            </label>
          }
        </div>
      </div>

      <div class="border-b border-themed py-5 last:border-0">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('catalog.filters.price') }}</h3>
        <div class="space-y-2.5">
          <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
            <input type="checkbox" [checked]="(filters.pricing ?? []).includes('free')" (change)="toggleArray('pricing', 'free')" class="h-4 w-4 rounded border-themed accent-brand-500" />
            {{ t('catalog.filters.free') }}
          </label>
          <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
            <input type="checkbox" [checked]="(filters.pricing ?? []).includes('paid')" (change)="toggleArray('pricing', 'paid')" class="h-4 w-4 rounded border-themed accent-brand-500" />
            {{ t('catalog.filters.paid') }}
          </label>
        </div>
      </div>

      <div class="border-b border-themed py-5 last:border-0">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('catalog.filters.rating') }}</h3>
        <div class="space-y-2.5">
          @for (r of ratings; track r) {
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <input type="radio" name="rating" [checked]="filters.minRating === r" (change)="change.emit({ minRating: filters.minRating === r ? undefined : r })" class="h-4 w-4 border-themed accent-brand-500" />
              <span class="flex items-center gap-1">
                <app-icon name="star" [size]="14" class="text-warning-400" />
                {{ t('catalog.filters.ratingMin', { n: r }) }}
              </span>
            </label>
          }
        </div>
      </div>

      <div class="border-b border-themed py-5 last:border-0">
        <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('catalog.filters.duration') }}</h3>
        <div class="space-y-2.5">
          @for (d of durations; track d.label) {
            <label class="flex cursor-pointer items-center gap-2.5 text-sm text-body">
              <input type="radio" name="duration" [checked]="filters.maxHours === d.value" (change)="change.emit({ maxHours: d.value })" class="h-4 w-4 border-themed accent-brand-500" />
              {{ t(d.label) }}
            </label>
          }
        </div>
      </div>
    </aside>
  `,
})
export class FilterSidebarComponent {
  @Input({ required: true }) filters: CourseFilters = {};
  @Input() hideCategory = false;
  @Output() change = new EventEmitter<Partial<CourseFilters>>();
  @Output() clear = new EventEmitter<void>();

  readonly categories = categories;
  readonly levels = LEVELS;
  readonly ratings = [4.5, 4, 3.5];
  readonly durations: { label: string; value: number | undefined }[] = [
    { label: 'catalog.filters.anyDuration', value: undefined },
    { label: 'catalog.filters.short', value: 8 },
    { label: 'catalog.filters.medium', value: 20 },
    { label: 'catalog.filters.long', value: 999 },
  ];

  toggleArray(key: 'levels' | 'pricing', value: string) {
    const arr = this.filters[key] ?? [];
    this.change.emit({ [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value] });
  }
}
