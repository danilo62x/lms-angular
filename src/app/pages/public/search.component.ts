import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { courses } from '@app/data/courses';
import { searchCourses } from '@app/data/query';
import { CatalogViewComponent } from '@app/components/course/catalog-view.component';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [TranslocoModule, CatalogViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-heading">
          {{ query() ? t('searchPage.title', { query: query() }) : t('searchPage.titleEmpty') }}
        </h1>
        <p class="mt-2 text-muted">{{ t('searchPage.found', { count: results().length }) }}</p>
      </div>
      <app-catalog-view [source]="results()" />
    </div>
  `,
})
export class SearchPageComponent {
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly results = computed(() => (this.query() ? searchCourses(courses, this.query()) : courses));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.query.set(p.get('q') ?? '');
      this.applyTitle();
    });
    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe(() => this.applyTitle());
  }

  private applyTitle() {
    const q = this.query();
    setLiteralTitle(q ? this.transloco.translate('searchPage.title', { query: q }) : this.transloco.translate('searchPage.titleEmpty'));
  }
}
