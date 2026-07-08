import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const COLORS: Record<string, string> = {
  brand: 'bg-brand-500',
  success: 'bg-success-500',
};

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full">
      @if (showLabel()) {
        <div class="mb-1.5 flex items-center justify-between text-xs">
          @if (label()) { <span class="text-muted">{{ label() }}</span> }
          <span class="font-medium text-heading">{{ pct() }}%</span>
        </div>
      }
      <div [class]="'w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ' + height()">
        <div [class]="'h-full rounded-full transition-all duration-500 ' + barColor()" [style.width.%]="pct()"></div>
      </div>
    </div>
  `,
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly size = input<'sm' | 'md'>('md');
  readonly color = input<'brand' | 'success'>('brand');
  readonly showLabel = input<boolean>(false);
  readonly label = input<string>('');

  readonly pct = computed(() => Math.max(0, Math.min(100, this.value())));
  readonly height = computed(() => (this.size() === 'sm' ? 'h-1.5' : 'h-2.5'));
  readonly barColor = computed(() => (this.pct() === 100 ? COLORS['success'] : COLORS[this.color()]));
}
