import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from './core/services/api.service';

@Component({
  selector: 'app-test-api',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="test-api-container" style="padding: 20px; font-family: Arial, sans-serif;">
      <h2>API Integration Test</h2>
      
      <div class="test-section">
        <h3>Backend Health Check</h3>
        <button (click)="testBackendHealth()" [disabled]="isLoading">
          {{ isLoading ? 'Testing...' : 'Test Backend Health' }}
        </button>
        <div *ngIf="healthResult" [class]="healthResult.success ? 'success' : 'error'" style="margin-top: 10px; padding: 10px; border-radius: 4px;">
          <strong>{{ healthResult.success ? '✅ Success' : '❌ Error' }}</strong>
          <div>{{ healthResult.message }}</div>
          <div *ngIf="healthResult.data" style="margin-top: 5px; font-family: monospace; font-size: 12px;">
            {{ healthResult.data | json }}
          </div>
        </div>
      </div>

      <div class="test-section" style="margin-top: 20px;">
        <h3>Strategies API Test</h3>
        <button (click)="testStrategiesApi()" [disabled]="isLoading">
          {{ isLoading ? 'Loading...' : 'Load Strategies' }}
        </button>
        <div *ngIf="strategiesResult" [class]="strategiesResult.success ? 'success' : 'error'" style="margin-top: 10px; padding: 10px; border-radius: 4px;">
          <strong>{{ strategiesResult.success ? '✅ Success' : '❌ Error' }}</strong>
          <div>{{ strategiesResult.message }}</div>
          <div *ngIf="strategiesResult.data" style="margin-top: 5px;">
            <strong>Total Strategies: {{ strategiesResult.data.total }}</strong>
            <div *ngFor="let strategy of strategiesResult.data.data?.slice(0, 3)" style="margin-top: 5px; padding: 5px; background: #f5f5f5; border-radius: 3px;">
              <strong>{{ strategy.name }}</strong> - {{ strategy.description }}
            </div>
          </div>
        </div>
      </div>

      <div class="test-section" style="margin-top: 20px;">
        <h3>Connection Status</h3>
        <div style="display: flex; gap: 20px;">
          <div>
            <strong>Frontend:</strong> 
            <span style="color: green;">✅ Running on http://localhost:3100</span>
          </div>
          <div>
            <strong>Backend:</strong> 
            <span [style.color]="backendStatus === 'connected' ? 'green' : backendStatus === 'error' ? 'red' : 'orange'">
              {{ backendStatus === 'connected' ? '✅ Connected' : backendStatus === 'error' ? '❌ Error' : '⏳ Testing...' }}
            </span>
          </div>
        </div>
      </div>

      <style>
        .success { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error { background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .test-section { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
        button { padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:disabled { background: #6c757d; cursor: not-allowed; }
        button:hover:not(:disabled) { background: #0056b3; }
      </style>
    </div>
  `
})
export class TestApiComponent implements OnInit {
  private apiService = inject(ApiService);

  isLoading = false;
  healthResult: any = null;
  strategiesResult: any = null;
  backendStatus: 'testing' | 'connected' | 'error' = 'testing';

  ngOnInit(): void {
    this.testBackendHealth();
  }

  testBackendHealth(): void {
    this.isLoading = true;
    this.backendStatus = 'testing';

    fetch('http://localhost:3000/health')
      .then(response => response.json())
      .then(data => {
        this.healthResult = {
          success: true,
          message: 'Backend is healthy and responding',
          data: data
        };
        this.backendStatus = 'connected';
      })
      .catch(error => {
        this.healthResult = {
          success: false,
          message: `Failed to connect to backend: ${error.message}`,
          data: null
        };
        this.backendStatus = 'error';
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  testStrategiesApi(): void {
    this.isLoading = true;

    this.apiService.getStrategies()
      .subscribe({
        next: (response) => {
          const strategiesArray = Array.isArray(response) ? response : [];
          this.strategiesResult = {
            success: true,
            message: `Successfully loaded ${strategiesArray.length} strategies`,
            data: response
          };
        },
        error: (error) => {
          this.strategiesResult = {
            success: false,
            message: `Failed to load strategies: ${error.message || 'Unknown error'}`,
            data: null
          };
        }
      });
  }
}
