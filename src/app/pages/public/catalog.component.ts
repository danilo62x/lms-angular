import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { courses } from '@app/data/courses';
import type { CourseFilters } from '@app/data/query';
import { CatalogViewComponent } from '@app/components/course/catalog-view.component';

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  imports: [TranslocoModule, CatalogViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-heading">{{ t('catalog.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('catalog.subtitle') }}</p>
      </div>
      <app-catalog-view [source]="courses" [initialFilters]="initialFilters" />
    </div>
  `,
})
export class CatalogPageComponent {
  private route = inject(ActivatedRoute);
  readonly courses = courses;
  readonly initialFilters: CourseFilters =
    this.route.snapshot.queryParamMap.get('free') === '1' ? { pricing: ['free'] } : {};

  constructor() {
    usePageTitle('catalog.title');
  }
}
