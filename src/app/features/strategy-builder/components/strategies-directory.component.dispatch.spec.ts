import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { StrategiesDirectoryComponent } from './strategies-directory.component';
import * as StrategiesActions from '../../../store/actions/strategies.actions';
import { initialStrategiesState } from '../../../store/reducers/strategies.reducer';
import { SharedModule } from '../../../shared/shared.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

describe('StrategiesDirectoryComponent dispatches', () => {
  let fixture: ComponentFixture<StrategiesDirectoryComponent>;
  let component: StrategiesDirectoryComponent;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, FormsModule, SharedModule, StrategiesDirectoryComponent, RouterTestingModule],
      providers: [
        provideMockStore({ initialState: { strategies: initialStrategiesState } })
      ]
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(StrategiesDirectoryComponent);
    component = fixture.componentInstance;
  });

  it('dispatches loadStrategies on init', () => {
    const spy = spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledWith(jasmine.objectContaining({ type: StrategiesActions.loadStrategies.type }));
  });

  it('dispatches createStrategy on duplicate', () => {
    const spy = spyOn(store, 'dispatch');
    const strategy: any = { id: 'a', name: 'Alpha', description: '', strategy_type: 'trend_following', parameters: {} };
    component.duplicateStrategy(new Event('click'), strategy);
    const dispatched = spy.calls.mostRecent().args[0] as any;
    expect(dispatched.type).toBe(StrategiesActions.createStrategy.type);
    expect(dispatched.strategy.name).toContain('(Copy)');
  });

  it('dispatches deleteStrategy on delete', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const spy = spyOn(store, 'dispatch');
    const strategy: any = { id: 'a', name: 'Alpha' };
    component.deleteStrategy(new Event('click'), strategy);
    const dispatched = spy.calls.mostRecent().args[0] as any;
    expect(dispatched.type).toBe(StrategiesActions.deleteStrategy.type);
    expect(dispatched.strategyId).toBe('a');
  });
});


