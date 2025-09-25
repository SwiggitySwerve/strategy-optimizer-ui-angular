import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ariaLabel',
  standalone: false
})
export class AriaLabelPipe implements PipeTransform {
  transform(value: string, prefix?: string, suffix?: string): string {
    if (!value) return '';

    let label = value;

    if (prefix) {
      label = `${prefix} ${label}`;
    }

    if (suffix) {
      label = `${label} ${suffix}`;
    }

    return label;
  }
}

@Pipe({
  name: 'screenReaderOnly',
  standalone: false
})
export class ScreenReaderOnlyPipe implements PipeTransform {
  transform(value: string, condition: boolean = true): string {
    return condition ? value : '';
  }
}

@Pipe({
  name: 'focusable',
  standalone: false
})
export class FocusablePipe implements PipeTransform {
  transform(items: any[], isEnabled: boolean = true): any[] {
    if (!isEnabled) return items;

    return items.map(item => ({
      ...item,
      tabindex: item.disabled ? -1 : 0
    }));
  }
}

@Pipe({
  name: 'colorContrast',
  standalone: false
})
export class ColorContrastPipe implements PipeTransform {
  transform(foreground: string, background: string): 'good' | 'fair' | 'poor' {
    // Simple contrast calculation
    const fg = this.hexToRgb(foreground);
    const bg = this.hexToRgb(background);

    if (!fg || !bg) return 'poor';

    const contrast = this.calculateContrast(fg, bg);

    if (contrast >= 4.5) return 'good';
    if (contrast >= 3.0) return 'fair';
    return 'poor';
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  private calculateContrast(fg: { r: number; g: number; b: number }, bg: { r: number; g: number; b: number }): number {
    const fgLuminance = this.getLuminance(fg.r, fg.g, fg.b);
    const bgLuminance = this.getLuminance(bg.r, bg.g, bg.b);

    const brightest = Math.max(fgLuminance, bgLuminance);
    const darkest = Math.min(fgLuminance, bgLuminance);

    return (brightest + 0.05) / (darkest + 0.05);
  }

  private getLuminance(r: number, g: number, b: number): number {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }
}

@Pipe({
  name: 'keyboardShortcut',
  standalone: false
})
export class KeyboardShortcutPipe implements PipeTransform {
  transform(shortcut: string, platform: 'mac' | 'windows' | 'linux' = 'windows'): string {
    if (!shortcut) return '';

    // Convert platform-specific modifiers
    const modifiers = {
      'Ctrl': platform === 'mac' ? 'Cmd' : 'Ctrl',
      'Cmd': platform === 'mac' ? 'Cmd' : 'Ctrl',
      'Alt': platform === 'mac' ? 'Option' : 'Alt',
      'Meta': platform === 'mac' ? 'Cmd' : 'Windows'
    };

    let formatted = shortcut;
    Object.entries(modifiers).forEach(([key, value]) => {
      formatted = formatted.replace(new RegExp(key, 'g'), value);
    });

    return formatted;
  }
}

@Pipe({
  name: 'timeAgo',
  standalone: false
})
export class TimeAgoPipe implements PipeTransform {
  transform(date: Date | string | number): string {
    if (!date) return '';

    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();

    const units = [
      { name: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
      { name: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
      { name: 'week', ms: 7 * 24 * 60 * 60 * 1000 },
      { name: 'day', ms: 24 * 60 * 60 * 1000 },
      { name: 'hour', ms: 60 * 60 * 1000 },
      { name: 'minute', ms: 60 * 1000 },
      { name: 'second', ms: 1000 }
    ];

    for (const unit of units) {
      const diff = Math.floor(diffMs / unit.ms);
      if (diff >= 1) {
        return `${diff} ${unit.name}${diff > 1 ? 's' : ''} ago`;
      }
    }

    return 'just now';
  }
}

@Pipe({
  name: 'truncate',
  standalone: false
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, maxLength: number = 100, suffix: string = '...'): string {
    if (!value || value.length <= maxLength) {
      return value;
    }

    // Find the last space within the limit to avoid cutting words
    const truncated = value.substr(0, maxLength);
    const lastSpaceIndex = truncated.lastIndexOf(' ');

    if (lastSpaceIndex > maxLength * 0.7) {
      return truncated.substr(0, lastSpaceIndex) + suffix;
    }

    return truncated + suffix;
  }
}

@Pipe({
  name: 'formatCurrency',
  standalone: false
})
export class FormatCurrencyPipe implements PipeTransform {
  transform(value: number, currency: string = 'USD', locale: string = 'en-US'): string {
    if (value == null) return '';

    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    } catch (error) {
      // Fallback for unsupported locales/currencies
      return `${currency} ${value.toFixed(2)}`;
    }
  }
}

@Pipe({
  name: 'percentage',
  standalone: false
})
export class PercentagePipe implements PipeTransform {
  transform(value: number, decimals: number = 1, locale: string = 'en-US'): string {
    if (value == null) return '';

    try {
      return new Intl.NumberFormat(locale, {
        style: 'percent',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(value / 100);
    } catch (error) {
      // Fallback
      return `${value.toFixed(decimals)}%`;
    }
  }
}
