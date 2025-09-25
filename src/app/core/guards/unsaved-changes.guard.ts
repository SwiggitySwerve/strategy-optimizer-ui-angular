import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { StrategyBuilderComponent } from '../../features/strategy-builder/components/strategy-builder.component';

@Injectable({ providedIn: 'root' })
export class UnsavedChangesGuard implements CanDeactivate<StrategyBuilderComponent> {
	canDeactivate(component: StrategyBuilderComponent): boolean {
		if (component && component['isDirty']) {
			return confirm('You have unsaved changes. Are you sure you want to leave?');
		}
		return true;
	}
}
