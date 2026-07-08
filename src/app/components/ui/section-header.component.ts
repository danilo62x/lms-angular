import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-section-header',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex items-end justify-between">
      <h2 class="text-xl font-bold text-heading sm:text-2xl">{{ title() }}</h2>
      @if (linkTo() && linkLabel()) {
        <a [routerLink]="linkTo()" class="text-sm font-medium text-brand-600 transition hover:text-brand-700">
          {{ linkLabel() }} →
        </a>
      }
    </div>
  `,
})
export class SectionHeaderComponent {
  readonly title = input.required<string>();
  readonly linkTo = input<string>('');
  readonly linkLabel = input<string>('');
}
