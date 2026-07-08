import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Output, computed, inject, input, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { SortKey } from '@app/data/types';
import { IconComponent } from '@app/components/ui/icon-base.component';

const OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'relevance', label: 'catalog.sort.relevance' },
  { key: 'popular', label: 'catalog.sort.popular' },
  { key: 'newest', label: 'catalog.sort.newest' },
  { key: 'rating', label: 'catalog.sort.rating' },
  { key: 'price-asc', label: 'catalog.sort.priceAsc' },
  { key: 'price-desc', label: 'catalog.sort.priceDesc' },
];

@Component({
  selector: 'app-sort-dropdown',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="relative">
      <button
        type="button"
        (click)="open.set(!open()); $event.stopPropagation()"
        class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body transition hover:text-heading"
      >
        <span class="text-muted">{{ t('catalog.sortBy') }}:</span>
        <span class="text-heading">{{ t(current().label) }}</span>
        <app-icon name="chevron-down" [size]="16" class="text-muted" />
      </button>
      @if (open()) {
        <div class="surface-card absolute right-0 z-20 mt-2 w-52 rounded-xl border py-1 shadow-theme-lg">
          @for (o of options; track o.key) {
            <button
              type="button"
              (click)="select(o.key)"
              [class]="
                'flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ' +
                (o.key === value() ? 'font-medium text-brand-600' : 'text-body')
              "
            >
              {{ t(o.label) }}
              @if (o.key === value()) { <app-icon name="check" [size]="14" /> }
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class SortDropdownComponent {
  private host = inject(ElementRef<HTMLElement>);
  readonly value = input<SortKey>('relevance');
  @Output() change = new EventEmitter<SortKey>();

  readonly options = OPTIONS;
  readonly open = signal(false);
  readonly current = computed(() => OPTIONS.find((o) => o.key === this.value()) ?? OPTIONS[0]);

  select(key: SortKey) {
    this.change.emit(key);
    this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    if (!this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
}
