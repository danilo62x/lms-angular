import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { discountPercent, formatPrice } from '@app/lib/format';

const SIZES: Record<string, string> = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-3xl',
};

@Component({
  selector: 'app-price-tag',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (price() === 0) {
        <span [class]="'font-bold text-success-600 dark:text-success-500 ' + sizeClass()">{{ t('common.free') }}</span>
      } @else {
        <div class="flex flex-wrap items-baseline gap-2">
          <span [class]="'font-bold text-heading ' + sizeClass()">{{ formatted() }}</span>
          @if (priceOld() && priceOld()! > price()) {
            <span class="text-sm text-muted line-through">{{ formattedOld() }}</span>
          }
          @if (showBadge() && pct() > 0) {
            <span class="rounded-full bg-error-50 px-2 py-0.5 text-xs font-semibold text-error-600 dark:bg-error-500/15 dark:text-error-500">
              -{{ pct() }}%
            </span>
          }
        </div>
      }
    </ng-container>
  `,
})
export class PriceTagComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly price = input.required<number>();
  readonly priceOld = input<number | undefined>(undefined);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly showBadge = input<boolean>(false);

  readonly sizeClass = computed(() => SIZES[this.size()]);
  readonly pct = computed(() => discountPercent(this.price(), this.priceOld()));
  readonly formatted = computed(() => formatPrice(this.price(), this.lang()));
  readonly formattedOld = computed(() => formatPrice(this.priceOld() ?? 0, this.lang()));

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
