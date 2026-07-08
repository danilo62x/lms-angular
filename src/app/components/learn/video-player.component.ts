import { ChangeDetectionStrategy, Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { courseCover, SAMPLE_VIDEO } from '@app/data/courses';
import { IconComponent } from '@app/components/ui/icon-base.component';

/**
 * Lesson video placeholder. Uses a public sample MP4 with a picsum poster.
 * Falls back to a styled "play" overlay until the user starts playback.
 */
@Component({
  selector: 'app-video-player',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (!isVideo()) {
        <div class="surface-card rounded-2xl border p-6 md:p-10">
          <article class="prose-sm max-w-none">
            <h2 class="text-xl font-bold text-heading">{{ title() }}</h2>
            <p class="mt-4 leading-relaxed text-body">{{ t('player.lessonContentText') }}</p>
            <p class="mt-4 leading-relaxed text-body">{{ t('player.lessonContentText') }}</p>
          </article>
        </div>
      } @else {
        <div class="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <video #video class="h-full w-full" [poster]="poster()" [controls]="started()" preload="none" [src]="sampleVideo"></video>
          @if (!started()) {
            <button
              type="button"
              (click)="play()"
              class="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/40 text-white transition hover:bg-gray-900/50"
            >
              <span class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur transition group-hover:scale-105">
                <span class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" class="ml-1"><polygon points="6 4 20 12 6 20 6 4" /></svg>
                </span>
              </span>
              <span class="mt-4 max-w-sm px-4 text-center text-sm font-medium">{{ title() }}</span>
              <span class="mt-1 flex items-center gap-1 text-xs text-white/70">
                <app-icon name="info" [size]="13" /> {{ t('player.videoNote') }}
              </span>
            </button>
          }
        </div>
      }
    </ng-container>
  `,
})
export class VideoPlayerComponent {
  readonly courseSlug = input.required<string>();
  readonly title = input.required<string>();
  readonly isVideo = input<boolean>(true);

  readonly sampleVideo = SAMPLE_VIDEO;
  readonly started = signal(false);
  readonly poster = computed(() => courseCover(this.courseSlug(), 1280, 720));

  private video = viewChild<ElementRef<HTMLVideoElement>>('video');

  play() {
    this.started.set(true);
    setTimeout(() => this.video()?.nativeElement.play().catch(() => {}), 0);
  }
}
