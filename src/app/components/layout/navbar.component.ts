import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { categories } from '@app/data/categories';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { LanguageSwitcherComponent } from '@app/components/ui/language-switcher.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, TranslocoModule, IconComponent, LanguageSwitcherComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header *transloco="let t" class="surface-header sticky top-0 z-40 border-b border-themed">
      <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <button
          type="button"
          (click)="mobileOpen.set(!mobileOpen())"
          class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden"
          aria-label="Menu"
        >
          <app-icon [name]="mobileOpen() ? 'x' : 'menu'" [size]="22" />
        </button>

        <a routerLink="/" class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white shadow-theme-md">E</span>
          <span class="hidden text-lg font-bold text-heading sm:block">{{ t('brand') }}</span>
        </a>

        <!-- categories dropdown -->
        <div class="relative hidden lg:block" #catRef>
          <button
            type="button"
            (click)="catOpen.set(!catOpen())"
            class="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-body transition hover:text-heading"
          >
            <app-icon name="grid" [size]="16" />
            {{ t('common.categories') }}
            <app-icon name="chevron-down" [size]="14" />
          </button>
          @if (catOpen()) {
            <div class="surface-card absolute left-0 z-30 mt-2 w-64 rounded-xl border p-2 shadow-theme-lg">
              @for (c of categories; track c.slug) {
                <a
                  [routerLink]="['/categoria', c.slug]"
                  (click)="catOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-body transition hover:bg-gray-50 hover:text-brand-600 dark:hover:bg-gray-800"
                >
                  <app-icon [name]="c.icon" [size]="18" class="text-brand-500" />
                  {{ t('categories.' + c.key + '.name') }}
                </a>
              }
            </div>
          }
        </div>

        <!-- search -->
        <form (ngSubmit)="submitSearch()" class="hidden flex-1 lg:block">
          <div class="relative mx-auto max-w-md">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="search" [size]="18" /></span>
            <input
              type="search"
              [(ngModel)]="query"
              name="q"
              [placeholder]="t('common.searchPlaceholder')"
              class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
        </form>

        <nav class="ml-auto hidden items-center gap-1 lg:flex">
          <a routerLink="/cursos" routerLinkActive="text-brand-600" [routerLinkActiveOptions]="{ exact: false }" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">{{ t('common.courses') }}</a>
          <a routerLink="/sobre" routerLinkActive="text-brand-600" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">{{ t('common.about') }}</a>
          <a routerLink="/contato" routerLinkActive="text-brand-600" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">{{ t('common.contact') }}</a>
        </nav>

        <div class="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-2">
          <button
            type="button"
            (click)="ui.toggleDarkMode()"
            [attr.aria-label]="t('common.theme')"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <app-icon [name]="ui.darkMode() ? 'sun' : 'moon'" [size]="18" />
          </button>
          <app-language-switcher />

          @if (auth.isAuthenticated()) {
            <a routerLink="/app" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="dashboard" [size]="16" />
              <span class="hidden sm:inline">{{ t('common.myCourses') }}</span>
            </a>
          } @else {
            <a routerLink="/login" class="hidden h-10 items-center rounded-lg px-3 text-sm font-medium text-body transition hover:text-heading sm:flex">{{ t('common.login') }}</a>
            <a routerLink="/registro" class="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">{{ t('common.register') }}</a>
          }
        </div>
      </div>

      @if (mobileOpen()) {
        <div class="surface-card border-t border-themed lg:hidden">
          <div class="space-y-4 px-4 py-4 sm:px-6">
            <form (ngSubmit)="submitSearch()">
              <div class="relative">
                <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="search" [size]="18" /></span>
                <input
                  type="search"
                  [(ngModel)]="query"
                  name="qm"
                  [placeholder]="t('common.searchPlaceholder')"
                  class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body outline-none dark:bg-gray-900"
                />
              </div>
            </form>
            <nav class="flex flex-col gap-1">
              <a routerLink="/cursos" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.courses') }}</a>
              @for (c of categories; track c.slug) {
                <a [routerLink]="['/categoria', c.slug]" (click)="mobileOpen.set(false)" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  <app-icon [name]="c.icon" [size]="18" class="text-brand-500" />
                  {{ t('categories.' + c.key + '.name') }}
                </a>
              }
              <a routerLink="/sobre" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.about') }}</a>
              <a routerLink="/contato" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.contact') }}</a>
              @if (!auth.isAuthenticated()) {
                <a routerLink="/login" (click)="mobileOpen.set(false)" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.login') }}</a>
              }
            </nav>
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  ui = inject(UiService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  readonly categories = categories;
  query = '';
  readonly mobileOpen = signal(false);
  readonly catOpen = signal(false);

  submitSearch() {
    const q = this.query.trim();
    if (q) this.router.navigate(['/busca'], { queryParams: { q } });
    this.mobileOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    // close categories dropdown when clicking outside the header
    if (!this.host.nativeElement.contains(e.target as Node)) this.catOpen.set(false);
  }
}
