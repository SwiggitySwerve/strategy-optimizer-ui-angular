/// <reference types="cypress" />
import { StrategiesDirectoryComponent } from '../../src/app/features/strategy-builder/components/strategies-directory.component';
import { provideMockStore } from '@ngrx/store/testing';
import { initialStrategiesState } from '../../src/app/store/reducers/strategies.reducer';
import * as StrategiesActions from '../../src/app/store/actions/strategies.actions';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../src/app/shared/shared.module';

describe('StrategiesDirectoryComponent (component test)', () => {
  it('renders strategy cards from mocked store data', () => {
    const strategies = [
      {
        id: 's1',
        name: 'Test Strategy One',
        description: 'First test strategy',
        status: 'active',
        strategy_type: 'trend_following',
        parameters: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user',
        version: 1,
        tags: ['momentum'],
        flow_data: { nodes: [], connections: [] }
      },
      {
        id: 's2',
        name: 'Test Strategy Two',
        description: 'Second test strategy',
        status: 'draft',
        strategy_type: 'mean_reversion',
        parameters: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user',
        version: 1,
        tags: ['reversion'],
        flow_data: { nodes: [], connections: [] }
      }
    ];

    const mockState = {
      strategies: {
        ...initialStrategiesState,
        strategies,
        isLoading: false,
        error: null
      }
    } as any;

    cy.mount(StrategiesDirectoryComponent, {
      imports: [CommonModule, FormsModule, SharedModule],
      providers: [provideMockStore({ initialState: mockState })]
    });

    // Should always render Create New Strategy card
    cy.contains('Create New Strategy').should('be.visible');
    // And our mocked strategies as cards
    cy.contains('Test Strategy One').should('be.visible');
    cy.contains('Test Strategy Two').should('be.visible');
  });
});


