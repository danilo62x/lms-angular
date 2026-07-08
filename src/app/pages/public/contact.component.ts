import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <h1 class="text-3xl font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div class="surface-card rounded-2xl border p-6 md:p-8">
          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
            <div class="grid gap-5 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ t('contact.name') }}</label>
                <input formControlName="name" [class]="control('name')" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-heading">{{ t('contact.email') }}</label>
                <input type="email" formControlName="email" [class]="control('email')" />
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('contact.subject') }}</label>
              <input formControlName="subject" [class]="control('subject')" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-heading">{{ t('contact.message') }}</label>
              <textarea formControlName="message" rows="5" [class]="control('message')"></textarea>
            </div>
            <button type="submit" [disabled]="submitting" class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60">
              <app-icon name="mail" [size]="16" />
              {{ submitting ? t('contact.sending') : t('contact.send') }}
            </button>
          </form>
        </div>

        <aside class="surface-card h-fit rounded-2xl border p-6">
          <h2 class="text-base font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
          <ul class="mt-5 space-y-5">
            @for (it of info; track it.labelKey) {
              <li class="flex items-start gap-3">
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <app-icon [name]="it.icon" [size]="18" />
                </span>
                <div>
                  <p class="text-xs text-muted">{{ t(it.labelKey) }}</p>
                  <p class="text-sm font-medium text-heading">{{ it.value }}</p>
                </div>
              </li>
            }
          </ul>
        </aside>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private fb = inject(FormBuilder);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  submitting = false;
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  readonly info = [
    { icon: 'mail', labelKey: 'contact.emailLabel', value: 'contato@eduwave.com' },
    { icon: 'phone', labelKey: 'contact.phoneLabel', value: '+55 (11) 4000-0000' },
    { icon: 'map-pin', labelKey: 'contact.addressLabel', value: 'Av. Paulista, 1000 — São Paulo, SP' },
  ];

  constructor() {
    usePageTitle('contact.title');
  }

  control(name: string) {
    const c = this.form.get(name);
    const invalid = !!c && c.invalid && c.touched;
    const base = 'focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted disabled:opacity-50 ';
    return base + (invalid ? 'border-error-500' : 'border-themed');
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    setTimeout(() => {
      this.ui.notifySuccess(this.transloco.translate('contact.success'));
      this.form.reset();
      this.submitting = false;
    }, 500);
  }
}
