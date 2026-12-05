import type { AfterViewInit, OnDestroy } from '@angular/core';
import { Directive, ElementRef, inject } from '@angular/core';
import { gsap } from 'gsap';

import { prefersReducedMotion } from './motion';

@Directive({
  selector: '[appPageEnter]',
})
export class PageEnterDirective implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;
  private motion?: ReturnType<typeof gsap.context>;

  ngAfterViewInit(): void {
    if (prefersReducedMotion()) {
      return;
    }

    this.motion = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-enter]', this.host.nativeElement);

      gsap.from(targets, {
        autoAlpha: 0,
        y: 22,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.055,
        clearProps: 'transform,opacity,visibility',
      });
    }, this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.motion?.revert();
  }
}
