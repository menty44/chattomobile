import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonToast } from '@ionic/angular';

import { PageEnterDirective } from '../shared/page-enter.directive';

interface Country {
  code: string;
  flag: string;
  name: string;
}

@Component({
  selector: 'app-register',
  templateUrl: 'register.page.html',
  styleUrls: ['register.page.scss'],
  imports: [IonContent, IonToast, RouterLink, PageEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage {
  protected readonly countries: Country[] = [
    { code: '+254', flag: '🇰🇪', name: 'Kenya' },
    { code: '+255', flag: '🇹🇿', name: 'Tanzania' },
    { code: '+256', flag: '🇺🇬', name: 'Uganda' },
    { code: '+250', flag: '🇷🇼', name: 'Rwanda' },
  ];

  private readonly router = inject(Router);

  protected readonly country = signal(this.countries[0]);
  protected readonly name = signal('');
  protected readonly phone = signal('');
  protected readonly agreed = signal(false);
  protected readonly toastOpen = signal(false);
  protected readonly toastMessage = signal('');

  protected readonly canSubmit = computed(() => {
    const digits = this.phone().replace(/\D/g, '');
    return this.name().trim().length >= 2 && this.agreed() && digits.length >= 9 && digits.length <= 12;
  });

  protected onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  protected onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = this.formatPhone(input.value);
    input.value = formatted;
    this.phone.set(formatted);
  }

  protected onCountryChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const country = this.countries.find((item) => item.code === select.value);

    if (country) {
      this.country.set(country);
    }
  }

  protected onAgree(event: Event): void {
    this.agreed.set((event.target as HTMLInputElement).checked);
  }

  protected clearPhone(): void {
    this.phone.set('');
  }

  protected submit(): void {
    if (!this.canSubmit()) {
      return;
    }

    const number = this.phone().replace(/\D/g, '');
    this.toastMessage.set(`We'll text a verification code to ${this.country().code} ${number}.`);
    this.toastOpen.set(true);
  }

  protected showLegal(event: Event, title: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.toastMessage.set(`${title} will open here.`);
    this.toastOpen.set(true);
  }

  protected back(): void {
    void this.router.navigateByUrl('/login');
  }

  private formatPhone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    return digits.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
  }
}
