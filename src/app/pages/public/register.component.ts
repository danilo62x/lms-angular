import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { AuthShellComponent } from './auth-shell.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslocoModule, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell *transloco="let t" [title]="t('auth.registerTitle')" [subtitle]="t('auth.registerSubtitle')" [hasFooter]="true">
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-heading" for="name">{{ t('auth.name') }}</label>
          <input id="name" formControlName="name" placeholder="João Silva" [class]="control('name')" />
          @if (invalid('name')) { <p class="text-xs text-error-500">{{ t('auth.name') }}</p> }
        </div>
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-heading" for="email">{{ t('auth.email') }}</label>
          <input id="email" type="email" formControlName="email" placeholder="seu@email.com" [class]="control('email')" />
          @if (invalid('email')) { <p class="text-xs text-error-500">{{ t('auth.email') }}</p> }
        </div>
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-heading" for="password">{{ t('auth.password') }}</label>
          <input id="password" type="password" formControlName="password" placeholder="••••••••" [class]="control('password')" />
          @if (invalid('password')) { <p class="text-xs text-error-500">{{ t('auth.password') }}</p> }
        </div>
        <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" formControlName="accept" class="h-4 w-4 rounded border-themed accent-brand-500" />
          {{ t('auth.acceptTerms') }}
        </label>
        <button type="submit" [disabled]="form.invalid || submitting" class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:opacity-60">
          {{ submitting ? t('auth.registering') : t('auth.registerCta') }}
        </button>
      </form>

      <ng-container authFooter>
        {{ t('auth.hasAccount') }}
        <a routerLink="/login" class="font-medium text-brand-500 hover:text-brand-600">{{ t('auth.loginLink') }}</a>
      </ng-container>
    </app-auth-shell>
  `,
})
export class RegisterPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  submitting = false;
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    accept: [false, [Validators.requiredTrue]],
  });

  constructor() {
    usePageTitle('auth.registerTitle');
  }

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }

  control(name: string) {
    const base = 'focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted disabled:opacity-50 ';
    return base + (this.invalid(name) ? 'border-error-500' : 'border-themed');
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    const { name, email, password } = this.form.getRawValue();
    const ok = await this.auth.register(name, email, password);
    this.submitting = false;
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.registerSuccess'));
      this.router.navigateByUrl('/app');
    }
  }
}
