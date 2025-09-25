import { CanvasInteractionService } from './canvas-interaction.service';

describe('CanvasInteractionService', () => {
  let service: CanvasInteractionService;

  beforeEach(() => {
    service = new CanvasInteractionService();
  });

  function makeNode(id: string, x = 0, y = 0, type: any = 'data') {
    return {
      id,
      type,
      position: { x, y },
      data: {},
      connections: [] as string[]
    };
  }

  it('validateConnection prevents connecting a node to itself', () => {
    const node = makeNode('n1');
    const result = service.validateConnection(node as any, node as any, 'output', 'input', []);
    expect(result).toBe(false);
  });

  it('validateConnection prevents using the same handle types', () => {
    const a = makeNode('a');
    const b = makeNode('b');
    const result = service.validateConnection(a as any, b as any, 'output', 'output', []);
    expect(result).toBe(false);
  });

  it('validateConnection prevents duplicate connections', () => {
    const a = makeNode('a');
    const b = makeNode('b');
    const existing = [{ id: 'c1', source: 'a', target: 'b', sourceHandle: 'output', targetHandle: 'input' }];
    const result = service.validateConnection(a as any, b as any, 'output', 'input', existing as any);
    expect(result).toBe(false);
  });

  it('createConnection sets source/target handles correctly', () => {
    const a = makeNode('a');
    const b = makeNode('b');
    const conn = service.createConnection(a as any, b as any, 'output', 'input');
    expect(conn.source).toBe('a');
    expect(conn.target).toBe('b');
    expect(conn.sourceHandle).toBe('output');
    expect(conn.targetHandle).toBe('input');
  });

  it('fitToScreen returns bounded zoom and numeric scroll offsets', () => {
    const nodes = [
      makeNode('n1', 200, 180),
      makeNode('n2', 440, 180),
      makeNode('n3', 680, 180),
      makeNode('n4', 920, 180)
    ];

    const canvasWrapper = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 800, height: 600 })
      }
    } as any;

    const svg = { nativeElement: {} } as any;

    const { zoomLevel, scrollX, scrollY } = service.fitToScreen(nodes as any, canvasWrapper, svg);
    expect(zoomLevel).toBeGreaterThanOrEqual(25);
    expect(zoomLevel).toBeLessThanOrEqual(200);
    expect(typeof scrollX).toBe('number');
    expect(typeof scrollY).toBe('number');
  });
});


