import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'trading-platform-theme';

  private isDarkModeSubject = new BehaviorSubject<boolean>(false);
  public isDarkMode$ = this.isDarkModeSubject.asObservable();

  constructor() {
    this.initializeTheme();
  }

  private initializeTheme(): void {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem(this.THEME_KEY);

    if (savedTheme) {
      const isDark = savedTheme === 'dark';
      this.setDarkMode(isDark);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.setDarkMode(prefersDark);
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      // Only auto-switch if no explicit preference is saved
      if (!localStorage.getItem(this.THEME_KEY)) {
        this.setDarkMode(e.matches);
      }
    });
  }

  toggleTheme(): void {
    const currentTheme = this.isDarkModeSubject.value;
    this.setDarkMode(!currentTheme);
  }

  setDarkMode(isDark: boolean): void {
    this.isDarkModeSubject.next(isDark);

    // Update DOM
    const body = document.body;
    const root = document.documentElement;
    if (isDark) {
      body.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      body.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }

    // Swap PrimeNG theme stylesheet
    const themeLink = document.getElementById('primeng-theme');
    if (themeLink) {
      const base = 'https://cdn.jsdelivr.net/npm/primeng@20.0.1/resources/themes/';
      const themeName = isDark ? 'lara-dark-blue' : 'lara-light-blue';
      themeLink.setAttribute('href', `${base}${themeName}/theme.css`);
    }

    // Save preference
    localStorage.setItem(this.THEME_KEY, isDark ? 'dark' : 'light');

    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? '#1f2937' : '#ffffff');
    }
  }

  getCurrentTheme(): 'light' | 'dark' {
    return this.isDarkModeSubject.value ? 'dark' : 'light';
  }

  isDarkMode(): boolean {
    return this.isDarkModeSubject.value;
  }
}
