import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Course } from '@app/data/types';
import { courseCover, totalLessons } from '@app/data/courses';
import { getInstructor } from '@app/data/categories';
import { formatHours } from '@app/lib/format';
import { PriceTagComponent } from '@app/components/ui/price-tag.component';
import { LevelPillComponent } from '@app/components/ui/level-pill.component';
import { RatingStarsComponent } from '@app/components/ui/rating-stars.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, TranslocoModule, PriceTagComponent, LevelPillComponent, RatingStarsComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (layout() === 'list') {
        <a [routerLink]="['/curso', course().slug]" class="surface-card group flex flex-col gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md sm:flex-row">
          <div class="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:w-56">
            <img [src]="cover()" [alt]="course().title" loading="lazy" class="h-full w-full object-cover" />
          </div>
          <div class="flex flex-1 flex-col">
            <div class="flex items-center gap-2">
              <app-level-pill [level]="course().level" />
              @if (course().bestseller) {
                <span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">{{ t('common.bestseller') }}</span>
              }
            </div>
            <h3 class="mt-2 font-semibold text-heading group-hover:text-brand-600">{{ course().title }}</h3>
            <p class="mt-1 line-clamp-2 text-sm text-muted">{{ course().subtitle }}</p>
            @if (instructor()) { <p class="mt-2 text-xs text-muted">{{ t('common.by') }} {{ instructor()!.name }}</p> }
            <div class="mt-2">
              <ng-container *ngTemplateOutlet="meta; context: { t: t }"></ng-container>
            </div>
            <div class="mt-auto flex items-center justify-between pt-3">
              <app-rating-stars [rating]="course().rating" [count]="course().reviewsCount" [size]="14" [showValue]="true" />
              <app-price-tag [price]="course().price" [priceOld]="course().priceOld" size="sm" />
            </div>
          </div>
        </a>
      } @else {
        <a [routerLink]="['/curso', course().slug]" class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
          <div class="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img [src]="cover()" [alt]="course().title" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            <div class="absolute left-3 top-3 flex flex-col gap-1.5">
              @if (course().isNew) {
                <span class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">{{ t('common.new') }}</span>
              }
              @if (course().bestseller && !course().isNew) {
                <span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">{{ t('common.bestseller') }}</span>
              }
            </div>
            @if (course().price === 0) {
              <span class="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-success-600 shadow-theme-sm backdrop-blur dark:bg-gray-dark/90">{{ t('common.free') }}</span>
            }
          </div>
          <div class="flex flex-1 flex-col p-4">
            <div class="flex items-center justify-between gap-2">
              <app-level-pill [level]="course().level" />
              <app-rating-stars [rating]="course().rating" [size]="13" [showValue]="true" />
            </div>
            <h3 class="mt-2.5 line-clamp-2 font-semibold text-heading group-hover:text-brand-600">{{ course().title }}</h3>
            @if (instructor()) { <p class="mt-1 text-xs text-muted">{{ t('common.by') }} {{ instructor()!.name }}</p> }
            <div class="mt-2.5">
              <ng-container *ngTemplateOutlet="meta; context: { t: t }"></ng-container>
            </div>
            <div class="mt-auto pt-3">
              <app-price-tag [price]="course().price" [priceOld]="course().priceOld" size="sm" />
            </div>
          </div>
        </a>
      }

      <ng-template #meta let-t="t">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span class="inline-flex items-center gap-1"><app-icon name="clock" [size]="13" /> {{ hoursLabel() }}</span>
          <span class="inline-flex items-center gap-1"><app-icon name="list" [size]="13" /> {{ t('course.lessonsCount', { count: lessons() }) }}</span>
        </div>
      </ng-template>
    </ng-container>
  `,
})
export class CourseCardComponent {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly course = input.required<Course>();
  readonly layout = input<'grid' | 'list'>('grid');

  readonly cover = computed(() => courseCover(this.course().slug));
  readonly lessons = computed(() => totalLessons(this.course()));
  readonly instructor = computed(() => getInstructor(this.course().instructorId));
  readonly hoursLabel = computed(() => formatHours(this.course().hours, this.lang()));

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
