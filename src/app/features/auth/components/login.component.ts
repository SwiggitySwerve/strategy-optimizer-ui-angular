import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ErrorHandlerService } from '../../../core/services/error-handler.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SharedModule
  ],
  template: `
    <div class="min-h-screen bg-trading-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <div class="text-center">
          <h2 class="text-3xl font-bold text-trading-gray-900">AutoML Trading</h2>
          <p class="mt-2 text-sm text-trading-gray-600">Sign in to your trading dashboard</p>
        </div>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow-lg rounded-lg sm:px-10">
          <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
            <div class="space-y-6">
              <div>
                <label for="email" class="label">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autocomplete="email"
                  required
                  [(ngModel)]="credentials.email"
                  class="input"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label for="password" class="label">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autocomplete="current-password"
                  required
                  [(ngModel)]="credentials.password"
                  class="input"
                  placeholder="Enter your password"
                />
              </div>

              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    class="h-4 w-4 text-bull-600 focus:ring-bull-500 border-trading-gray-300 rounded"
                  />
                  <label for="remember-me" class="ml-2 block text-sm text-trading-gray-900">
                    Remember me
                  </label>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  [disabled]="isLoading || !loginForm.form.valid"
                  class="w-full btn-primary disabled:opacity-50"
                >
                  <app-loading-spinner *ngIf="isLoading" size="sm" class="mr-2"></app-loading-spinner>
                  {{ isLoading ? 'Signing in...' : 'Sign in' }}
                </button>
              </div>
            </div>
          </form>

          <div class="mt-6">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-trading-gray-300"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white text-trading-gray-500">Demo Credentials</span>
              </div>
            </div>
            <div class="mt-4 text-center text-sm text-trading-gray-600">
              <p>Email: demo&#64;example.com</p>
              <p>Password: demo123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`/* Login component styles */`]
})
export class LoginComponent {
  credentials = {
    email: 'demo@example.com',
    password: 'demo123'
  };
  isLoading = false;

  private authService = inject(AuthService);
  private router = inject(Router);
  private errorHandler = inject(ErrorHandlerService);

  onSubmit(): void {
    if (!this.credentials.email || !this.credentials.password) {
      return;
    }

    this.isLoading = true;

    this.authService.login(this.credentials).subscribe({
      next: (success) => {
        this.isLoading = false;
        if (success) {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorHandler.handleAuthenticationError();
      }
    });
  }
}
