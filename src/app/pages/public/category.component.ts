import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { courses } from '@app/data/courses';
import { getCategory } from '@app/data/categories';
import type { CourseFilters } from '@app/data/query';
import { CatalogViewComponent } from '@app/components/course/catalog-view.component';
import { BreadcrumbComponent, type Crumb } from '@app/components/ui/breadcrumb.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [TranslocoModule, CatalogViewComponent, BreadcrumbComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!category()) {
        <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <app-empty-state icon="search" [title]="t('catalog.empty')" [description]="t('catalog.emptyDesc')" />
        </div>
      } @else {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <app-breadcrumb [items]="crumbs(t)" />
          <div class="mb-8 mt-4">
            <h1 class="text-3xl font-bold text-heading">{{ t('category.coursesIn', { name: name(t) }) }}</h1>
            <p class="mt-2 text-muted">{{ t('categories.' + category()!.key + '.description') }}</p>
          </div>
          <app-catalog-view [source]="courses" [initialFilters]="filters()" [hideCategory]="true" />
        </div>
      }
    </ng-container>
  `,
})
export class CategoryPageComponent {
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  readonly courses = courses;
  readonly slug = signal(this.route.snapshot.paramMap.get('slug') ?? '');
  readonly category = computed(() => getCategory(this.slug()));
  readonly filters = computed<CourseFilters>(() => ({ category: this.slug() }));

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.slug.set(p.get('slug') ?? '');
      this.applyTitle();
    });
    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe(() => this.applyTitle());
  }

  private applyTitle() {
    const cat = this.category();
    const name = cat ? this.transloco.translate('categories.' + cat.key + '.name') : this.slug();
    setLiteralTitle(name);
  }

  name(t: (k: string) => string) {
    const cat = this.category();
    return cat ? t('categories.' + cat.key + '.name') : this.slug();
  }

  crumbs(t: (k: string) => string): Crumb[] {
    return [
      { label: t('brand'), href: '/', icon: 'home' },
      { label: t('common.categories') },
      { label: this.name(t) },
    ];
  }
}
