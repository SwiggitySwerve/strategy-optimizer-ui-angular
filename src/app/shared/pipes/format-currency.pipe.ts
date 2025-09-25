import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatCurrency',
  standalone: false
})
export class FormatCurrencyPipe implements PipeTransform {
  transform(value: number, currency: string = 'USD', decimals: number = 2): string {
    if (value == null || isNaN(value)) {
      return '--';
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  }
}
