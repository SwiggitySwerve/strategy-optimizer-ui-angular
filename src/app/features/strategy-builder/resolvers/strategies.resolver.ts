import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, first, map, tap } from 'rxjs/operators';
import { AppState } from '../../../store/app.state';
import * as StrategiesSelectors from '../../../store/selectors/strategies.selectors';
import * as StrategiesActions from '../../../store/actions/strategies.actions';

// Route resolver that ensures strategies are loaded before entering the directory
export const StrategiesResolver: ResolveFn<boolean> = () => {
  const store = inject(Store<AppState>);

  return store.select(StrategiesSelectors.selectStrategiesState).pipe(
    tap(state => {
      if (!state.isLoading && state.strategies.length === 0 && !state.error) {
        store.dispatch(StrategiesActions.loadStrategies({}));
      }
    }),
    filter(state => !state.isLoading),
    map(state => state.strategies.length > 0 || !!state.error),
    first()
  );
};


