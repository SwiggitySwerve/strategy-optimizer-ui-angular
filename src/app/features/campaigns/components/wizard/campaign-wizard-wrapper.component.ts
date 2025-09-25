import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CampaignWizardComponent } from './campaign-wizard.component';

@Component({
  selector: 'app-campaign-wizard',
  standalone: true,
  imports: [CommonModule, CampaignWizardComponent],
  template: `
    <app-campaign-wizard></app-campaign-wizard>
  `,
  styles: [`/* Campaign wizard wrapper component styles */`]
})
export class CampaignWizardWrapperComponent {
  // This wrapper component maintains backward compatibility
  // by using the original selector 'app-campaign-wizard'
  // while delegating to the refactored implementation
}
