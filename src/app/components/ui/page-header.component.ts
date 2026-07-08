import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold text-heading">{{ title() }}</h1>
        @if (subtitle()) { <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p> }
      </div>
      <div class="flex items-center gap-2 empty:hidden"><ng-content select="[actions]" /></div>
    </div>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
