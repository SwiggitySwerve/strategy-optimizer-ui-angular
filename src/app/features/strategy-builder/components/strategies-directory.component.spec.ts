import { Strategy } from '../../../store/app.state';
import { StrategiesDirectoryComponent } from './strategies-directory.component';

describe('StrategiesDirectoryComponent logic', () => {
  const makeInstance = (): any => {
    // Create a bare instance without Angular DI by skipping constructor/field initializers
    const cmp: any = Object.create(StrategiesDirectoryComponent.prototype);
    // Initialize fields the methods rely on
    cmp.allStrategies = [] as Strategy[];
    cmp.strategies = [] as Strategy[];
    cmp.paginatedStrategies = [] as Strategy[];
    cmp.searchQuery = '';
    cmp.sortBy = 'name';
    cmp.selectedTags = [] as string[];
    cmp.availableTags = [] as string[];
    cmp.currentPage = 1;
    cmp.pageSize = 2;
    return cmp;
  };

  const strategies: Strategy[] = [
    {
      id: 'a',
      name: 'Alpha Strategy',
      description: 'Momentum based',
      status: 'draft',
      strategy_type: 'trend_following',
      parameters: {},
      canvasData: { nodes: [{ id: 1 }], connections: [] },
      tags: ['momentum', 'alpha'],
      created_at: new Date('2024-01-01').toISOString(),
      updated_at: new Date('2024-01-02').toISOString(),
      created_by: 'user',
      version: 1
    },
    {
      id: 'b',
      name: 'Beta Reversion',
      description: 'Mean reversion',
      status: 'active',
      strategy_type: 'mean_reversion',
      parameters: {},
      canvasData: { nodes: [{ id: 1 }, { id: 2 }], connections: [{ id: 1 }] },
      tags: ['reversion'],
      created_at: new Date('2024-02-01').toISOString(),
      updated_at: new Date('2024-03-01').toISOString(),
      created_by: 'user',
      version: 1
    },
    {
      id: 'c',
      name: 'Gamma Breakout',
      description: 'Breakout approach',
      status: 'active',
      strategy_type: 'breakout',
      parameters: {},
      canvasData: { nodes: [], connections: [] },
      tags: ['momentum'],
      created_at: new Date('2024-02-15').toISOString(),
      updated_at: new Date('2024-02-20').toISOString(),
      created_by: 'user',
      version: 1
    }
  ];

  test('applyFiltersAndSorting filters by search and tags, then paginates', () => {
    const cmp = makeInstance();
    cmp.allStrategies = strategies;
    cmp.searchQuery = 'a'; // matches Alpha and Gamma
    cmp.selectedTags = ['momentum']; // narrows to Alpha and Gamma still
    cmp.sortBy = 'name';
    cmp.pageSize = 1;

    cmp.applyFiltersAndSorting();

    expect(cmp.strategies.length).toBe(2);
    // Name sort ascending => Alpha first
    expect(cmp.paginatedStrategies.length).toBe(1);
    expect(cmp.paginatedStrategies[0].name).toBe('Alpha Strategy');

    cmp.nextPage();
    expect(cmp.paginatedStrategies[0].name).toBe('Gamma Breakout');
  });

  test('getNodeCount and getConnectionCount fallback to canvasData when counters missing', () => {
    const cmp = makeInstance();
    const s = strategies[1];
    expect(cmp.getNodeCount(s)).toBe(2);
    expect(cmp.getConnectionCount(s)).toBe(1);
  });
});


