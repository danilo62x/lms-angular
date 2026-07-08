import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *transloco="let t"
      class="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 text-center dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"
    >
      <p class="text-8xl font-bold text-brand-500">404</p>
      <h1 class="mt-4 text-2xl font-bold text-heading">{{ t('notFound.title') }}</h1>
      <p class="mt-2 max-w-md text-muted">{{ t('notFound.subtitle') }}</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a routerLink="/" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="home" [size]="16" /> {{ t('notFound.home') }}
        </a>
        <a routerLink="/cursos" class="flex h-11 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:text-heading">
          <app-icon name="search" [size]="16" /> {{ t('notFound.browse') }}
        </a>
      </div>
    </div>
  `,
})
export class NotFoundPageComponent {
  constructor() {
    setLiteralTitle('404');
  }
}
