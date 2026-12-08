import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { gsap } from 'gsap';

import { prefersReducedMotion } from '../shared/motion';

type SlideVisual = 'connect' | 'transfer' | 'split' | 'wallet';

interface OnboardingSlide {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  visual: SlideVisual;
  alt: string;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: 'onboarding.page.html',
  styleUrls: ['onboarding.page.scss'],
  imports: [IonContent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingPage {
  private readonly track = viewChild.required<ElementRef<HTMLDivElement>>('track');

  protected readonly slides: OnboardingSlide[] = [
    {
      id: 'connect',
      eyebrow: 'Messaging meets payments',
      title: 'Talk, link up, and send funds.',
      body: 'Chatto combines daily messaging and routine payments into one streamlined app.',
      visual: 'connect',
      alt: 'Floating speech bubbles paired with a digital wallet card',
    },
    {
      id: 'transfer',
      eyebrow: 'Instant chat transfers',
      title: 'Transfer money right inside a thread.',
      body: 'Pick a chat, type in the sum, double-check the info, and send safely.',
      visual: 'transfer',
      alt: 'Confirmation of a transfer sent to Amina within a chat thread',
    },
    {
      id: 'split',
      eyebrow: 'Easy group settling',
      title: 'Collect, get paid, and stay on the go.',
      body: 'Request funds, divide group bills, and track status updates right where you chat.',
      visual: 'split',
      alt: 'A group lunch share shown as settled',
    },
    {
      id: 'wallet',
      eyebrow: 'All your daily essentials',
      title: 'Everything runs on Chatto.',
      body: 'Message friends, pay bills, ask for cash, browse shops, reach businesses, and handle your day-to-day digital life in one hub.',
      visual: 'wallet',
      alt: 'Wallet balance display with an incoming payment alert',
    },
  ];

  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private motion?: ReturnType<typeof gsap.context>;
  private pendingAnimation?: ReturnType<typeof gsap.delayedCall>;

  protected readonly activeIndex = signal(0);
  protected readonly isLast = computed(() => this.activeIndex() === this.slides.length - 1);

  constructor() {
    afterNextRender(() => this.initMotion());
    this.destroyRef.onDestroy(() => {
      this.pendingAnimation?.kill();
      this.motion?.revert();
    });
  }

  protected onScroll(event: Event): void {
    const track = event.target as HTMLElement;

    if (!track.clientWidth) {
      return;
    }

    const index = Math.min(this.slides.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));

    if (index !== this.activeIndex()) {
      this.activeIndex.set(index);
      this.scheduleAnimation(index);
    }
  }

  protected goTo(index: number): void {
    const track = this.track().nativeElement;
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
    this.activeIndex.set(index);
    this.scheduleAnimation(index, 0.36);
  }

  protected next(): void {
    this.goTo(Math.min(this.slides.length - 1, this.activeIndex() + 1));
  }

  protected start(): void {
    void this.router.navigateByUrl('/register');
  }

  private initMotion(): void {
    if (prefersReducedMotion()) {
      return;
    }

    this.motion = gsap.context(() => {
      const orbs = gsap.utils.toArray<HTMLElement>('.scene .orb', this.host.nativeElement);

      orbs.forEach((orb, index) => {
        gsap.to(orb, {
          x: index % 2 === 0 ? 12 : -10,
          y: index % 2 === 0 ? -14 : 10,
          scale: 1.05,
          duration: 6.5 + index * 1.4,
          delay: index * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      this.animateSlide(0, true);
    }, this.host.nativeElement);
  }

  private scheduleAnimation(index: number, delay = 0.18): void {
    if (!this.motion) {
      return;
    }

    this.pendingAnimation?.kill();
    this.pendingAnimation = gsap.delayedCall(delay, () => this.animateSlide(index));
  }

  private animateSlide(index: number, immediate = false): void {
    const slide = this.host.nativeElement.querySelectorAll<HTMLElement>('.slide')[index];

    if (!slide) {
      return;
    }

    const scene = slide.querySelector<HTMLElement>('.scene');
    const copy = slide.querySelectorAll<HTMLElement>('.copy > *');
    const delay = immediate ? 0.12 : 0;

    if (scene) {
      gsap.fromTo(
        scene,
        { autoAlpha: 0, scale: 0.94, y: 18 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.8,
          delay,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform',
        },
      );
    }

    gsap.fromTo(
      copy,
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.06,
        delay: delay + 0.08,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform',
      },
    );
  }
}
