import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, Strategy } from '../../../store/app.state';
import * as StrategiesActions from '../../../store/actions/strategies.actions';

export interface StrategyOperationResult {
  success: boolean;
  message?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StrategiesDirectoryOperationsService {
  private store = inject(Store<AppState>);
  private router = inject(Router);

  /**
   * Navigate to create a new strategy
   */
  navigateToNewStrategy(): void {
    this.router.navigate(['/strategies/new']);
  }

  /**
   * Open a strategy for editing
   */
  openStrategy(strategy: Strategy): void {
    console.log('🚀 Opening strategy:', strategy);
    console.log('📍 Strategy ID:', strategy.id);
    console.log('📍 Current URL before navigation:', this.router.url);
    console.log('📍 Navigating to:', `/strategies/${strategy.id}`);

    // Try programmatic navigation
    this.router.navigate(['/strategies', strategy.id]).then(success => {
      console.log('✅ Navigation result:', success);
      console.log('📍 Current URL after navigation:', this.router.url);
    }).catch(error => {
      console.error('❌ Navigation error:', error);
      // Try absolute path as fallback
      console.log('🔄 Trying absolute path navigation...');
      this.router.navigateByUrl(`/strategies/${strategy.id}`).then(fallbackSuccess => {
        console.log('✅ Fallback navigation result:', fallbackSuccess);
      }).catch(fallbackError => {
        console.error('❌ Fallback navigation error:', fallbackError);
      });
    });
  }

  /**
   * Duplicate a strategy
   */
  duplicateStrategy(strategy: Strategy): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      try {
        const duplicateName = `${strategy.name} (Copy)`;
        
        this.store.dispatch(StrategiesActions.createStrategy({
          strategy: {
            name: duplicateName,
            description: strategy.description,
            strategy_type: strategy.strategy_type,
            status: 'draft',
            performance: {
              totalPnL: 0,
              winRate: 0,
              totalTrades: 0,
              maxDrawdown: 0,
              sharpeRatio: 0,
              startDate: new Date().toISOString(),
              endDate: new Date().toISOString()
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tags: [...(strategy.tags || [])],
            canvas_data: strategy.canvas_data,
            flow_data: strategy.flow_data
          }
        }));

        resolve({
          success: true,
          message: `Strategy "${duplicateName}" created successfully`
        });
      } catch (error) {
        console.error('Error duplicating strategy:', error);
        resolve({
          success: false,
          error: 'Failed to duplicate strategy'
        });
      }
    });
  }

  /**
   * Delete a strategy with confirmation
   */
  deleteStrategy(strategy: Strategy, confirmed: boolean = false): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      if (!confirmed) {
        const confirmed = window.confirm(`Are you sure you want to delete "${strategy.name}"?`);
        if (!confirmed) {
          resolve({
            success: false,
            message: 'Deletion cancelled'
          });
          return;
        }
      }

      try {
        this.store.dispatch(StrategiesActions.deleteStrategy({ strategyId: strategy.id }));
        
        resolve({
          success: true,
          message: `Strategy "${strategy.name}" deleted successfully`
        });
      } catch (error) {
        console.error('Error deleting strategy:', error);
        resolve({
          success: false,
          error: 'Failed to delete strategy'
        });
      }
    });
  }

  /**
   * Archive a strategy
   */
  archiveStrategy(strategy: Strategy): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      try {
        this.store.dispatch(StrategiesActions.updateStrategy({
          strategyId: strategy.id,
          strategy: { status: 'archived' }
        }));

        resolve({
          success: true,
          message: `Strategy "${strategy.name}" archived successfully`
        });
      } catch (error) {
        console.error('Error archiving strategy:', error);
        resolve({
          success: false,
          error: 'Failed to archive strategy'
        });
      }
    });
  }

  /**
   * Publish a strategy
   */
  publishStrategy(strategy: Strategy): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      try {
        this.store.dispatch(StrategiesActions.updateStrategy({
          strategyId: strategy.id,
          strategy: { status: 'active' }
        }));

        resolve({
          success: true,
          message: `Strategy "${strategy.name}" published successfully`
        });
      } catch (error) {
        console.error('Error publishing strategy:', error);
        resolve({
          success: false,
          error: 'Failed to publish strategy'
        });
      }
    });
  }

  /**
   * Unpublish a strategy
   */
  unpublishStrategy(strategy: Strategy): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      try {
        this.store.dispatch(StrategiesActions.updateStrategy({
          strategyId: strategy.id,
          strategy: { status: 'draft' }
        }));

        resolve({
          success: true,
          message: `Strategy "${strategy.name}" unpublished successfully`
        });
      } catch (error) {
        console.error('Error unpublishing strategy:', error);
        resolve({
          success: false,
          error: 'Failed to unpublish strategy'
        });
      }
    });
  }

  /**
   * Export strategy data
   */
  exportStrategy(strategy: Strategy): void {
    try {
      const exportData = {
        id: strategy.id,
        name: strategy.name,
        description: strategy.description,
        strategy_type: strategy.strategy_type,
        status: strategy.status,
        tags: strategy.tags,
        performance: strategy.performance,
        canvas_data: strategy.canvas_data,
        flow_data: strategy.flow_data,
        createdAt: strategy.createdAt,
        updatedAt: strategy.updatedAt,
        exportedAt: new Date().toISOString()
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${strategy.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_strategy.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting strategy:', error);
    }
  }

  /**
   * Import strategy data
   */
  importStrategy(file: File): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const importData = JSON.parse(content);
          
          // Validate imported data
          if (!importData.name || !importData.strategy_type) {
            resolve({
              success: false,
              error: 'Invalid strategy file format'
            });
            return;
          }

          // Create strategy from imported data
          this.store.dispatch(StrategiesActions.createStrategy({
            strategy: {
              name: `${importData.name} (Imported)`,
              description: importData.description || '',
              strategy_type: importData.strategy_type,
              status: 'draft',
              tags: importData.tags || [],
              canvas_data: importData.canvas_data,
              flow_data: importData.flow_data,
              performance: importData.performance || {
                totalPnL: 0,
                winRate: 0,
                totalTrades: 0,
                maxDrawdown: 0,
                sharpeRatio: 0,
                startDate: new Date().toISOString(),
                endDate: new Date().toISOString()
              },
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          }));

          resolve({
            success: true,
            message: `Strategy "${importData.name}" imported successfully`
          });
        } catch (error) {
          console.error('Error parsing imported strategy:', error);
          resolve({
            success: false,
            error: 'Failed to parse strategy file'
          });
        }
      };

      reader.onerror = () => {
        resolve({
          success: false,
          error: 'Failed to read strategy file'
        });
      };

      reader.readAsText(file);
    });
  }

  /**
   * Bulk operations
   */
  bulkDelete(strategies: Strategy[]): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      const confirmed = window.confirm(`Are you sure you want to delete ${strategies.length} strategies?`);
      if (!confirmed) {
        resolve({
          success: false,
          message: 'Bulk deletion cancelled'
        });
        return;
      }

      try {
        strategies.forEach(strategy => {
          this.store.dispatch(StrategiesActions.deleteStrategy({ strategyId: strategy.id }));
        });

        resolve({
          success: true,
          message: `${strategies.length} strategies deleted successfully`
        });
      } catch (error) {
        console.error('Error in bulk delete:', error);
        resolve({
          success: false,
          error: 'Failed to delete strategies'
        });
      }
    });
  }

  bulkArchive(strategies: Strategy[]): Promise<StrategyOperationResult> {
    return new Promise((resolve) => {
      try {
        strategies.forEach(strategy => {
          this.store.dispatch(StrategiesActions.updateStrategy({
            strategyId: strategy.id,
            strategy: { status: 'archived' }
          }));
        });

        resolve({
          success: true,
          message: `${strategies.length} strategies archived successfully`
        });
      } catch (error) {
        console.error('Error in bulk archive:', error);
        resolve({
          success: false,
          error: 'Failed to archive strategies'
        });
      }
    });
  }

  /**
   * Get strategy statistics
   */
  getStrategyStatistics(strategies: Strategy[]): {
    total: number;
    active: number;
    draft: number;
    archived: number;
    totalPnL: number;
    averageWinRate: number;
  } {
    const stats = {
      total: strategies.length,
      active: 0,
      draft: 0,
      archived: 0,
      totalPnL: 0,
      averageWinRate: 0
    };

    let totalWinRate = 0;
    let strategiesWithWinRate = 0;

    strategies.forEach(strategy => {
      switch (strategy.status) {
        case 'active':
          stats.active++;
          break;
        case 'draft':
          stats.draft++;
          break;
        case 'archived':
          stats.archived++;
          break;
      }

      if (strategy.performance) {
        stats.totalPnL += strategy.performance.totalPnL || 0;
        
        if (strategy.performance.winRate !== undefined) {
          totalWinRate += strategy.performance.winRate;
          strategiesWithWinRate++;
        }
      }
    });

    stats.averageWinRate = strategiesWithWinRate > 0 ? totalWinRate / strategiesWithWinRate : 0;

    return stats;
  }
}
