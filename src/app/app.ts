import { Component, OnInit, inject } from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { filter, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

// import * as AuthSelectors from './store/selectors/auth.selectors';
import { AppState } from './store/app.state';
import { MainNavigationComponent } from './shell/components/main-navigation.component';
import { SharedModule } from './shared/shared.module';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    RouterModule,
    SharedModule,
    MainNavigationComponent
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  private router = inject(Router);
  private store = inject(Store<AppState>);

  // Show navigation by default, hide only for specific routes like strategy builder
  showNavigation$!: Observable<boolean>;
  isLoading$ = this.store.select(() => false); // Always false for dev

  ngOnInit(): void {
    // Create observable to control navigation visibility based on current route
    this.showNavigation$ = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event: NavigationEnd) => {
        // Hide navigation for strategy builder routes for cleaner canvas experience
        const hideNavigationRoutes = [
          '/strategy-builder',
          '/strategies/builder'
        ];

        const shouldHide = hideNavigationRoutes.some(route =>
          event.url.startsWith(route)
        );

        // console.log('Navigation to:', event.url, 'Show navigation:', !shouldHide);
        return !shouldHide;
      })
    );

    // Basic navigation event handling for development
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          // console.log('Navigation to:', event.url);
        }
      });
  }
}
