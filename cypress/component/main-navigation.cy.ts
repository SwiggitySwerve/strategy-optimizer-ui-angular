import { MainNavigationComponent } from '../../src/app/shell/components/main-navigation.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('MainNavigationComponent', () => {
  it('should display navigation items', () => {
    // Mock store
    const mockStore = {
      select: jest.fn().mockReturnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }))
    };

    cy.mount(MainNavigationComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if navigation links are displayed
    cy.contains('Dashboard').should('be.visible');
    cy.contains('Strategies').should('be.visible');
    cy.contains('Campaigns').should('be.visible');
    cy.contains('Results').should('be.visible');

    // Check if logo is displayed
    cy.contains('AutoML Trading').should('be.visible');
  });

  it('should display user information when authenticated', () => {
    const mockStore = {
      select: jest.fn().mockReturnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }))
    };

    cy.mount(MainNavigationComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if user name is displayed
    cy.contains('Test User').should('be.visible');
  });

  it('should hide navigation when user is not authenticated', () => {
    const mockStore = {
      select: jest.fn().mockReturnValue(of(null))
    };

    cy.mount(MainNavigationComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Navigation should not be visible
    cy.get('nav').should('not.exist');
  });

  it('should toggle mobile menu', () => {
    const mockStore = {
      select: jest.fn().mockReturnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }))
    };

    cy.viewport(375, 667); // Mobile viewport

    cy.mount(MainNavigationComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Mobile menu button should be visible
    cy.get('button').should('be.visible');

    // Mobile navigation should be hidden initially
    cy.get('.md\\:hidden').should('have.class', 'hidden');
  });

  it('should have proper navigation links', () => {
    const mockStore = {
      select: jest.fn().mockReturnValue(of({
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        roles: ['user']
      }))
    };

    cy.mount(MainNavigationComponent, {
      imports: [RouterTestingModule],
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check router links
    cy.get('a[routerLink="/dashboard"]').should('be.visible');
    cy.get('a[routerLink="/strategies"]').should('be.visible');
    cy.get('a[routerLink="/campaigns"]').should('be.visible');
    cy.get('a[routerLink="/results"]').should('be.visible');
  });
});
