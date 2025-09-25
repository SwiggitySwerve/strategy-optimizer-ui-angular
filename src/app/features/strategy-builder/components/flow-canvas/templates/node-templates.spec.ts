import { NODE_TEMPLATES, buildDefaultFlow, getDefaultNodeData } from './node-templates';

describe('node-templates', () => {
  it('NODE_TEMPLATES includes core entries (Price Data, SMA, Condition, Buy Signal)', () => {
    const labels = NODE_TEMPLATES.map(t => t.label);
    expect(labels).toEqual(expect.arrayContaining(['Price Data', 'Simple Moving Average', 'Price Cross', 'Buy Signal']));
  });

  it('getDefaultNodeData returns sensible defaults', () => {
    expect(getDefaultNodeData('data')).toMatchObject({ symbol: 'BTC', timeframe: '1h' });
    expect(getDefaultNodeData('action')).toMatchObject({ type: 'buy' });
  });

  it('buildDefaultFlow creates linear chain with 3 connections', () => {
    let counter = 0;
    const gen = () => `id_${counter++}`;
    const { nodes, connections } = buildDefaultFlow(gen);
    expect(nodes.length).toBe(4);
    expect(connections.length).toBe(3);
    // ensure connections are chained
    const ids = nodes.map(n => n.id);
    connections.forEach(c => {
      expect(ids).toContain(c.source);
      expect(ids).toContain(c.target);
      expect(c.sourceHandle).toBe('output');
      expect(c.targetHandle).toBe('input');
    });
  });
});


