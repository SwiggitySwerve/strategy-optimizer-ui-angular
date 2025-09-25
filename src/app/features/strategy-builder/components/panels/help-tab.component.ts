import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-help-tab',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="help-content">
      <div class="help-sections">
        <!-- Getting Started Section -->
        <div class="help-section">
          <h4>🚀 Getting Started</h4>
          <ul>
            <li>Start with the "Welcome Tour" for new users</li>
            <li>Check keyboard shortcuts for faster workflow</li>
            <li>Use the Actions Mini-bar for quick operations</li>
            <li>Enable auto-save in settings for peace of mind</li>
          </ul>
        </div>

        <!-- Best Practices Section -->
        <div class="help-section">
          <h4>🎯 Best Practices</h4>
          <ul>
            <li>Always validate your strategy before publishing</li>
            <li>Use descriptive names for your nodes</li>
            <li>Test your strategy with backtesting first</li>
            <li>Save frequently to avoid losing work</li>
            <li>Use the validation panel to identify issues</li>
          </ul>
        </div>

        <!-- Troubleshooting Section -->
        <div class="help-section">
          <h4>🔧 Troubleshooting</h4>
          <ul>
            <li>Check the Validation Panel for strategy issues</li>
            <li>Use Data Preview to debug node outputs</li>
            <li>Clear browser cache if experiencing issues</li>
            <li>Check browser console for error messages</li>
            <li>Ensure all required connections are made</li>
          </ul>
        </div>

        <!-- Tips & Tricks Section -->
        <div class="help-section">
          <h4>💡 Tips & Tricks</h4>
          <ul>
            <li>Use Ctrl+Z/Y for quick undo/redo operations</li>
            <li>Hold Space while dragging to pan the canvas</li>
            <li>Double-click nodes to quickly edit properties</li>
            <li>Use the outline panel for complex strategy navigation</li>
            <li>Create reusable node templates for common patterns</li>
          </ul>
        </div>

        <!-- Resources Section -->
        <div class="help-section">
          <h4>📚 Resources</h4>
          <ul>
            <li><a href="#" class="help-link">📖 User Documentation</a></li>
            <li><a href="#" class="help-link">🎥 Video Tutorials</a></li>
            <li><a href="#" class="help-link">💬 Community Forum</a></li>
            <li><a href="#" class="help-link">🆘 Support Center</a></li>
            <li><a href="#" class="help-link">📧 Contact Support</a></li>
          </ul>
        </div>

        <!-- Keyboard Shortcuts Reference -->
        <div class="help-section">
          <h4>⌨️ Quick Keyboard Reference</h4>
          <div class="keyboard-ref">
            <div class="ref-group">
              <h5>General</h5>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>S</kbd> <span>Save</span>
              </div>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>Z</kbd> <span>Undo</span>
              </div>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>Y</kbd> <span>Redo</span>
              </div>
              <div class="ref-item">
                <kbd>F1</kbd> <span>Help</span>
              </div>
            </div>

            <div class="ref-group">
              <h5>Canvas</h5>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>A</kbd> <span>Select All</span>
              </div>
              <div class="ref-item">
                <kbd>Delete</kbd> <span>Delete Selected</span>
              </div>
              <div class="ref-item">
                <kbd>Space</kbd> <span>Pan (hold)</span>
              </div>
            </div>

            <div class="ref-group">
              <h5>Nodes</h5>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>D</kbd> <span>Duplicate</span>
              </div>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>C</kbd> <span>Copy</span>
              </div>
              <div class="ref-item">
                <kbd>Ctrl</kbd> + <kbd>V</kbd> <span>Paste</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .help-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .help-sections {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .help-section {
      background: var(--theme-bg-secondary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-md);
      padding: var(--space-4);
    }

    .help-section h4 {
      margin: 0 0 var(--space-3) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-md);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .help-section ul {
      margin: 0;
      padding-left: var(--space-4);
    }

    .help-section li {
      margin-bottom: var(--space-2);
      color: var(--theme-text-secondary);
      line-height: 1.5;
    }

    .help-section li:last-child {
      margin-bottom: 0;
    }

    .help-link {
      color: var(--theme-accent);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;
    }

    .help-link:hover {
      color: var(--theme-accent-hover);
      text-decoration: underline;
    }

    .keyboard-ref {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--space-4);
    }

    .ref-group h5 {
      margin: 0 0 var(--space-2) 0;
      color: var(--theme-text-primary);
      font-size: var(--font-size-sm);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .ref-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-2);
      font-size: var(--font-size-sm);
      color: var(--theme-text-secondary);
    }

    .ref-item:last-child {
      margin-bottom: 0;
    }

    .ref-item kbd {
      padding: var(--space-1) var(--space-2);
      background: var(--theme-bg-primary);
      border: 1px solid var(--theme-border-primary);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--theme-text-primary);
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      min-width: 24px;
      text-align: center;
      box-shadow: var(--shadow-sm);
    }

    .ref-item span {
      color: var(--theme-text-primary);
      font-weight: 500;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .help-sections {
        grid-template-columns: 1fr;
      }

      .keyboard-ref {
        grid-template-columns: 1fr;
      }

      .ref-group {
        margin-bottom: var(--space-4);
      }

      .ref-group:last-child {
        margin-bottom: 0;
      }
    }
  `]
})
export class HelpTabComponent {
  // This component is static and doesn't need any inputs or outputs
  // All help content is defined in the template
}
