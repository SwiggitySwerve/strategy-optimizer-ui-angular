import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { map, take, catchError } from 'rxjs/operators';

import { AppState } from '../../store/app.state';
import * as AuthSelectors from '../../store/selectors/auth.selectors';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  private store = inject(Store<AppState>);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    // MVP: Skip role checking if authentication is disabled
    if (!environment.features.enableAuthentication) {
      return of(true);
    }
    
    // Original role checking logic would go here
    return of(true);
  }
}