import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { EnrollmentService } from '@app/core/services/enrollment.service';
import { UiService } from '@app/core/services/ui.service';
import { getCourse } from '@app/data/courses';
import { getInstructor } from '@app/data/categories';
import { formatDate } from '@app/lib/format';
import { PageHeaderComponent } from '@app/components/ui/page-header.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-certificates-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    EmptyStateComponent,
    ModalComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('certificates.title')" [subtitle]="t('certificates.subtitle')" />

      @if (completed().length === 0) {
        <app-empty-state icon="shield-check" [title]="t('certificates.empty')" [description]="t('certificates.emptyDesc')">
          <a routerLink="/app/meus-cursos" class="inline-flex h-10 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">{{ t('appNav.myCourses') }}</a>
        </app-empty-state>
      } @else {
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          @for (item of completed(); track item.course.id) {
            <div class="surface-card overflow-hidden rounded-2xl border">
              <div class="relative flex h-32 items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                <app-icon name="shield-check" [size]="48" class="opacity-90" />
                <span class="absolute right-3 top-3 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium backdrop-blur">{{ t('common.featured') }}</span>
              </div>
              <div class="p-4">
                <h3 class="line-clamp-2 font-semibold text-heading">{{ item.course.title }}</h3>
                <p class="mt-1 text-xs text-muted">{{ t('certificates.completedOn', { date: date(item.enrolledAt) }) }}</p>
                <div class="mt-4 flex gap-2">
                  <button type="button" (click)="viewSlug.set(item.course.slug)" class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-xs font-medium text-white hover:bg-brand-600">
                    <app-icon name="eye" [size]="14" /> {{ t('certificates.view') }}
                  </button>
                  <button type="button" (click)="downloadToast()" class="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body hover:text-heading">
                    <app-icon name="download" [size]="14" />
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <app-modal [open]="!!viewCourse()" size="xl" (close)="viewSlug.set(null)">
        @if (viewCourse(); as vc) {
          <div class="rounded-xl border-4 border-double border-brand-200 bg-white p-8 text-center dark:border-brand-500/30 dark:bg-gray-dark">
            <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white">
              <app-icon name="shield-check" [size]="28" />
            </span>
            <p class="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">{{ t('brand') }}</p>
            <h2 class="mt-3 text-2xl font-bold text-heading">{{ t('certificates.certTitle') }}</h2>
            <p class="mt-6 text-sm text-muted">{{ t('certificates.certIntro') }}</p>
            <p class="mt-1 text-xl font-bold text-heading">{{ auth.user()?.name }}</p>
            <p class="mt-4 text-sm text-muted">{{ t('certificates.certCompleted') }}</p>
            <p class="mt-1 text-lg font-semibold text-brand-600">{{ vc.title }}</p>
            <div class="mt-8 flex items-center justify-between border-t border-themed pt-5 text-xs text-muted">
              <span>{{ t('certificates.certIssued', { date: now() }) }}</span>
              <span>{{ instructorName(vc.instructorId) }}</span>
              <span>{{ t('certificates.certId') }}: {{ certId(vc.slug) }}</span>
            </div>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class CertificatesPageComponent {
  auth = inject(AuthService);
  private enrollment = inject(EnrollmentService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly viewSlug = signal<string | null>(null);

  readonly completed = computed(() =>
    this.enrollment
      .enrollments()
      .filter((e) => this.enrollment.courseProgress(e.courseSlug) === 100)
      .map((e) => ({ course: getCourse(e.courseSlug), enrolledAt: e.enrolledAt }))
      .filter((x): x is { course: NonNullable<typeof x.course>; enrolledAt: string } => !!x.course)
  );

  readonly viewCourse = computed(() => (this.viewSlug() ? getCourse(this.viewSlug()!) : null));

  constructor() {
    usePageTitle('certificates.title');
  }

  date(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }
  now() {
    return formatDate(new Date().toISOString(), this.transloco.getActiveLang());
  }
  instructorName(id: number) {
    return getInstructor(id)?.name ?? '';
  }
  certId(slug: string) {
    return `EW-${slug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)}-2026`;
  }
  downloadToast() {
    this.ui.notify(this.transloco.translate('certificates.downloadToast'), 'info');
  }
}
