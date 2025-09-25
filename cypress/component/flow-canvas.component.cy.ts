import { FlowCanvasComponent } from '../../src/app/features/strategy-builder/components/flow-canvas/flow-canvas.component';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('FlowCanvasComponent', () => {
  it('should render canvas with grid and controls', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if canvas container is rendered
    cy.get('.flow-canvas').should('be.visible');

    // Check if canvas controls are present
    cy.get('.canvas-controls').should('be.visible');
    cy.contains('Zoom In').should('be.visible');
    cy.contains('Zoom Out').should('be.visible');
    cy.contains('Fit to Screen').should('be.visible');

    // Check if grid is displayed
    cy.get('.canvas-grid').should('be.visible');
  });

  it('should render nodes on canvas', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          },
          {
            id: '2',
            type: 'indicator',
            position: { x: 300, y: 100 },
            data: { indicator: 'RSI', period: 14 },
            connections: []
          }
        ],
        connections: [
          {
            id: '1',
            source: '1',
            target: '2',
            sourceHandle: 'output',
            targetHandle: 'input'
          }
        ],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Check if nodes are rendered
    cy.get('.node').should('have.length', 2);
    cy.contains('BTC').should('be.visible');
    cy.contains('RSI').should('be.visible');

    // Check if connection is rendered
    cy.get('.connection').should('be.visible');
  });

  it('should handle node selection', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          }
        ],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Click on node
    cy.get('.node').first().click();

    // Should dispatch node selection action
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle canvas pan and zoom', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test zoom in
    cy.contains('Zoom In').click();
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test zoom out
    cy.contains('Zoom Out').click();
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test fit to screen
    cy.contains('Fit to Screen').click();
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle node drag and drop', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          }
        ],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Drag node
    cy.get('.node')
      .trigger('mousedown', { button: 0 })
      .trigger('mousemove', { clientX: 150, clientY: 150 })
      .trigger('mouseup');

    // Should dispatch node move action
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle connection creation', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          },
          {
            id: '2',
            type: 'indicator',
            position: { x: 300, y: 100 },
            data: { indicator: 'RSI', period: 14 },
            connections: []
          }
        ],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Start connection from first node
    cy.get('.node-handle').first().trigger('mousedown', { button: 0 });

    // Move to second node
    cy.get('.node').eq(1).trigger('mousemove');

    // Complete connection
    cy.get('.node-handle').eq(1).trigger('mouseup');

    // Should dispatch connection creation action
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle keyboard shortcuts', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          }
        ],
        connections: [],
        selectedNodeId: '1'
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test delete key
    cy.get('.flow-canvas').trigger('keydown', { key: 'Delete' });
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test copy shortcut
    cy.get('.flow-canvas').trigger('keydown', { key: 'c', ctrlKey: true });
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test paste shortcut
    cy.get('.flow-canvas').trigger('keydown', { key: 'v', ctrlKey: true });
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle canvas serialization', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [
          {
            id: '1',
            type: 'data',
            position: { x: 100, y: 100 },
            data: { symbol: 'BTC' },
            connections: []
          }
        ],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test save functionality
    cy.contains('Save').click();
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test export functionality
    cy.contains('Export').click();
    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle undo and redo operations', () => {
    const mockStore = {
      select: jasmine.createSpy().and.returnValue(of({
        nodes: [],
        connections: [],
        selectedNodeId: null
      })),
      dispatch: jasmine.createSpy()
    };

    cy.mount(FlowCanvasComponent, {
      providers: [
        { provide: Store, useValue: mockStore }
      ]
    });

    // Test undo
    cy.contains('Undo').click();
    expect(mockStore.dispatch).toHaveBeenCalled();

    // Test redo
    cy.contains('Redo').click();
    expect(mockStore.dispatch).toHaveBeenCalled();
  });
});
