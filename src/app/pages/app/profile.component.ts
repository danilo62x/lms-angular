import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { LANGUAGES } from '@app/core/transloco-loader';
import { PageHeaderComponent } from '@app/components/ui/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    AvatarComponent,
    SwitchToggleComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('profile.title')" [subtitle]="t('profile.subtitle')" />
      <app-tabs [tabs]="tabItems(t)" [value]="tab()" (onChange)="tab.set($event)">
        @switch (tab()) {
          @case (0) {
            <div class="surface-card rounded-2xl border p-6">
              <h3 class="text-base font-semibold text-heading">{{ t('profile.personalInfo') }}</h3>
              <div class="mt-5 flex items-center gap-4">
                <app-avatar [src]="auth.user()?.avatar" [name]="auth.user()?.name" size="xl" />
                <div>
                  <p class="font-semibold text-heading">{{ auth.user()?.name }}</p>
                  <p class="text-sm text-muted">{{ auth.user()?.email }}</p>
                </div>
              </div>
              <div class="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.name') }}</label>
                  <input [(ngModel)]="name" [class]="inputClass" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.headline') }}</label>
                  <input [(ngModel)]="headline" [class]="inputClass" />
                </div>
              </div>
              <div class="mt-5">
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.bio') }}</label>
                <textarea [(ngModel)]="bio" rows="4" [placeholder]="t('profile.bioPlaceholder')" class="w-full rounded-lg border border-themed bg-transparent p-3.5 text-sm text-body outline-none focus:border-brand-300 focus-ring"></textarea>
              </div>
              <button type="button" (click)="saveProfile(t)" class="mt-5 flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                <app-icon name="check" [size]="16" /> {{ t('profile.saveProfile') }}
              </button>
            </div>
          }
          @case (1) {
            <div class="space-y-5">
              <div class="surface-card rounded-2xl border p-6">
                <h3 class="text-base font-semibold text-heading">{{ t('profile.accountSettings') }}</h3>
                <div class="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.email') }}</label>
                    <input [value]="auth.user()?.email ?? ''" readonly [class]="inputClass + ' opacity-70'" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.language') }}</label>
                    <select [ngModel]="activeLang()" (ngModelChange)="setLang($event)" [class]="inputClass">
                      @for (l of languages; track l.code) { <option [value]="l.code">{{ l.label }}</option> }
                    </select>
                  </div>
                </div>
                <div class="mt-5 flex items-center justify-between rounded-xl border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('profile.theme') }}</p>
                    <p class="text-xs text-muted">{{ t('profile.themeDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="ui.darkMode()" (change)="ui.setDarkMode($event)" />
                </div>
              </div>

              <div class="surface-card rounded-2xl border p-6">
                <h3 class="text-base font-semibold text-heading">{{ t('profile.changePassword') }}</h3>
                <div class="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.currentPassword') }}</label>
                    <input type="password" placeholder="••••••••" [class]="inputClass" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('profile.newPassword') }}</label>
                    <input type="password" placeholder="••••••••" [class]="inputClass" />
                  </div>
                </div>
                <button type="button" (click)="notify(t('profile.savedAccount'))" class="mt-5 flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('profile.updatePassword') }}
                </button>
              </div>
            </div>
          }
          @case (2) {
            <div class="surface-card rounded-2xl border p-6">
              <h3 class="text-base font-semibold text-heading">{{ t('profile.notificationsTitle') }}</h3>
              <ul class="mt-5 divide-y divide-themed">
                @for (it of notifItems; track it.key) {
                  <li class="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t(it.titleKey) }}</p>
                      <p class="text-xs text-muted">{{ t(it.descKey) }}</p>
                    </div>
                    <app-switch-toggle [checked]="notifs()[it.key]" (change)="setNotif(it.key, $event)" />
                  </li>
                }
              </ul>
              <button type="button" (click)="notify(t('profile.savedNotifications'))" class="mt-5 flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
                <app-icon name="check" [size]="16" /> {{ t('common.save') }}
              </button>
            </div>
          }
        }
      </app-tabs>
    </ng-container>
  `,
})
export class ProfilePageComponent {
  auth = inject(AuthService);
  ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly languages = LANGUAGES;
  readonly inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body outline-none focus:border-brand-300 focus-ring';

  readonly tab = signal(0);
  readonly activeLang = signal(this.transloco.getActiveLang());
  name = this.auth.user()?.name ?? '';
  headline = this.auth.user()?.headline ?? '';
  bio = this.auth.user()?.bio ?? '';

  readonly notifs = signal<Record<string, boolean>>({ newCourses: true, promotions: false, progress: true, comments: true });

  readonly notifItems = [
    { key: 'newCourses', titleKey: 'profile.notifyNewCourses', descKey: 'profile.notifyNewCoursesDesc' },
    { key: 'promotions', titleKey: 'profile.notifyPromotions', descKey: 'profile.notifyPromotionsDesc' },
    { key: 'progress', titleKey: 'profile.notifyProgress', descKey: 'profile.notifyProgressDesc' },
    { key: 'comments', titleKey: 'profile.notifyComments', descKey: 'profile.notifyCommentsDesc' },
  ];

  constructor() {
    usePageTitle('profile.title');
    this.transloco.langChanges$.subscribe((l) => this.activeLang.set(l));
  }

  tabItems(t: (k: string) => string): TabItem[] {
    return [
      { label: t('profile.tabs.profile'), icon: 'user' },
      { label: t('profile.tabs.account'), icon: 'settings' },
      { label: t('profile.tabs.notifications'), icon: 'bell' },
    ];
  }

  setLang(code: string) {
    this.transloco.setActiveLang(code);
    try {
      localStorage.setItem('lang', code);
    } catch {}
  }

  setNotif(key: string, value: boolean) {
    this.notifs.update((n) => ({ ...n, [key]: value }));
  }

  saveProfile(t: (k: string) => string) {
    this.auth.updateProfile({ name: this.name, headline: this.headline, bio: this.bio });
    this.notify(t('profile.savedProfile'));
  }

  notify(msg: string) {
    this.ui.notifySuccess(msg);
  }
}
