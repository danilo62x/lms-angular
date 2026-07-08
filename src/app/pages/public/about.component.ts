import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <section class="bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
        <div class="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h1 class="text-4xl font-bold text-heading">{{ t('about.title') }}</h1>
          <p class="mt-3 text-lg text-muted">{{ t('about.subtitle') }}</p>
          <p class="mt-6 leading-relaxed text-body">{{ t('about.intro') }}</p>
        </div>
      </section>

      <section class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="surface-card rounded-2xl border p-8 text-center">
          <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <app-icon name="rocket" [size]="28" />
          </span>
          <h2 class="mt-5 text-2xl font-bold text-heading">{{ t('about.missionTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-muted">{{ t('about.missionText') }}</p>
        </div>

        <div class="mt-14">
          <h2 class="text-center text-2xl font-bold text-heading">{{ t('about.values.title') }}</h2>
          <div class="mt-8 grid gap-6 md:grid-cols-3">
            @for (v of values; track v.titleKey) {
              <div class="surface-card rounded-2xl border p-6 text-center">
                <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <app-icon [name]="v.icon" [size]="24" />
                </span>
                <h3 class="mt-4 font-semibold text-heading">{{ t(v.titleKey) }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t(v.descKey) }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <section class="bg-gray-50 dark:bg-gray-900/40">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 class="text-center text-2xl font-bold text-heading">{{ t('about.stats.title') }}</h2>
          <div class="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
            @for (s of stats; track s.labelKey) {
              <div class="surface-card rounded-2xl border p-6 text-center">
                <p class="text-3xl font-bold text-brand-600">{{ s.value }}</p>
                <p class="mt-1 text-sm text-muted">{{ t(s.labelKey) }}</p>
              </div>
            }
          </div>
          <div class="mt-10 text-center">
            <a routerLink="/registro" class="inline-flex h-12 items-center rounded-lg bg-brand-500 px-8 text-sm font-semibold text-white transition hover:bg-brand-600">{{ t('home.cta.button') }}</a>
          </div>
        </div>
      </section>
    </ng-container>
  `,
})
export class AboutPageComponent {
  readonly values = [
    { icon: 'shield-check', titleKey: 'about.values.qualityTitle', descKey: 'about.values.qualityDesc' },
    { icon: 'globe', titleKey: 'about.values.accessTitle', descKey: 'about.values.accessDesc' },
    { icon: 'users', titleKey: 'about.values.communityTitle', descKey: 'about.values.communityDesc' },
  ];
  readonly stats = [
    { value: '54k+', labelKey: 'home.stats.students' },
    { value: '360+', labelKey: 'home.stats.courses' },
    { value: '120+', labelKey: 'home.stats.instructors' },
    { value: '98%', labelKey: 'home.stats.satisfaction' },
  ];

  constructor() {
    usePageTitle('about.title');
  }
}
