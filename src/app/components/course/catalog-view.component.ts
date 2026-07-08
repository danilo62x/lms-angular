import { ChangeDetectionStrategy, Component, OnInit, computed, input, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Course, SortKey } from '@app/data/types';
import { filterCourses, sortCourses, paginate, type CourseFilters } from '@app/data/query';
import { CourseCardComponent } from './course-card.component';
import { FilterSidebarComponent } from './filter-sidebar.component';
import { SortDropdownComponent } from './sort-dropdown.component';
import { PaginationComponent } from '@app/components/ui/pagination.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const PER_PAGE = 9;

@Component({
  selector: 'app-catalog-view',
  standalone: true,
  imports: [
    TranslocoModule,
    CourseCardComponent,
    FilterSidebarComponent,
    SortDropdownComponent,
    PaginationComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="grid gap-8 lg:grid-cols-[280px_1fr]">
      <div class="hidden lg:block">
        <app-filter-sidebar [filters]="filters()" [hideCategory]="hideCategory()" (change)="patch($event)" (clear)="clear()" />
      </div>

      <div>
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p class="text-sm text-muted">{{ t('catalog.showing', { count: pageItems().length, total: filtered().length }) }}</p>
          <div class="flex items-center gap-2">
            <button type="button" (click)="mobileFilters.set(true)" class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body lg:hidden">
              <app-icon name="sliders" [size]="16" /> {{ t('common.filters') }}
            </button>
            <div class="hidden items-center rounded-lg border border-themed sm:flex">
              <button type="button" (click)="view.set('grid')" [class]="'flex h-10 w-10 items-center justify-center rounded-l-lg ' + (view() === 'grid' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted')" aria-label="Grid">
                <app-icon name="grid" [size]="18" />
              </button>
              <button type="button" (click)="view.set('list')" [class]="'flex h-10 w-10 items-center justify-center rounded-r-lg ' + (view() === 'list' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted')" aria-label="List">
                <app-icon name="list" [size]="18" />
              </button>
            </div>
            <app-sort-dropdown [value]="sort()" (change)="sort.set($event)" />
          </div>
        </div>

        @if (pageItems().length === 0) {
          <app-empty-state icon="search" [title]="t('catalog.empty')" [description]="t('catalog.emptyDesc')" />
        } @else {
          <div [class]="view() === 'grid' ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-4'">
            @for (c of pageItems(); track c.id) {
              <app-course-card [course]="c" [layout]="view()" />
            }
          </div>
        }

        @if (totalPages() > 1) {
          <div class="mt-10">
            <app-pagination [page]="clampedPage()" [totalPages]="totalPages()" (onChange)="page.set($event)" />
          </div>
        }
      </div>

      @if (mobileFilters()) {
        <div class="fixed inset-0 z-[70] lg:hidden">
          <div class="absolute inset-0 bg-gray-900/50" (click)="mobileFilters.set(false)"></div>
          <div class="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-4 dark:bg-gray-dark">
            <div class="mb-3 flex items-center justify-between">
              <h2 class="text-base font-semibold text-heading">{{ t('common.filters') }}</h2>
              <button type="button" (click)="mobileFilters.set(false)" class="text-muted"><app-icon name="x" [size]="22" /></button>
            </div>
            <app-filter-sidebar [filters]="filters()" [hideCategory]="hideCategory()" (change)="patch($event)" (clear)="clear()" />
          </div>
        </div>
      }
    </div>
  `,
})
export class CatalogViewComponent implements OnInit {
  readonly source = input.required<Course[]>();
  readonly initialFilters = input<CourseFilters>({});
  readonly hideCategory = input<boolean>(false);

  readonly filters = signal<CourseFilters>({});
  readonly sort = signal<SortKey>('relevance');
  readonly page = signal(1);
  readonly view = signal<'grid' | 'list'>('grid');
  readonly mobileFilters = signal(false);

  readonly filtered = computed(() => sortCourses(filterCourses(this.source(), this.filters()), this.sort()));
  readonly totalPages = computed(() => Math.ceil(this.filtered().length / PER_PAGE));
  readonly clampedPage = computed(() => Math.min(this.page(), this.totalPages() || 1));
  readonly pageItems = computed(() => paginate(this.filtered(), this.clampedPage(), PER_PAGE));

  ngOnInit() {
    this.filters.set({ ...this.initialFilters() });
  }

  patch(p: Partial<CourseFilters>) {
    this.filters.update((f) => ({ ...f, ...p }));
    this.page.set(1);
  }

  clear() {
    this.filters.set(this.hideCategory() ? { category: this.initialFilters().category } : {});
    this.page.set(1);
  }
}
