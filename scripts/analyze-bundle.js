#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// Enhanced Bundle Analysis script for Angular application with CSS monitoring
class BundleAnalyzer {
  constructor() {
    this.distPath = path.join(__dirname, '..', 'dist', 'trading-optimizer');
    this.bundleStats = {};
    this.cssStats = {};
    this.performanceMetrics = {};
  }

  async analyze() {
    console.log('🔍 Starting enhanced bundle analysis...\n');

    try {
      // Check if dist exists
      if (!fs.existsSync(this.distPath)) {
        console.log('📦 Building application for analysis...');
        await this.buildApplication();
      }

      // Analyze main bundle
      await this.analyzeMainBundle();

      // Analyze chunks
      await this.analyzeChunks();

      // Analyze CSS bundles
      await this.analyzeCSSBundles();

      // Analyze performance metrics
      await this.analyzePerformanceMetrics();

      // Generate comprehensive report
      this.generateReport();

      // Check against thresholds
      this.checkThresholds();

      // Generate optimization recommendations
      this.generateOptimizationRecommendations();

    } catch (error) {
      console.error('❌ Bundle analysis failed:', error);
      process.exit(1);
    }
  }

  async buildApplication() {
    return new Promise((resolve, reject) => {
      exec('npm run build', { cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
        if (error) {
          console.error('Build failed:', stderr);
          reject(error);
        } else {
          console.log('✅ Build completed');
          resolve();
        }
      });
    });
  }

  async analyzeMainBundle() {
    const mainBundlePath = path.join(this.distPath, 'main-X5KFRFME.js'); // Update with actual hash

    if (fs.existsSync(mainBundlePath)) {
      const stats = fs.statSync(mainBundlePath);
      this.bundleStats.main = {
        size: stats.size,
        sizeKB: (stats.size / 1024).toFixed(2),
        sizeMB: (stats.size / 1024 / 1024).toFixed(2)
      };
    } else {
      // Find main bundle with current hash
      const files = fs.readdirSync(this.distPath);
      const mainBundle = files.find(file => file.startsWith('main-') && file.endsWith('.js'));

      if (mainBundle) {
        const stats = fs.statSync(path.join(this.distPath, mainBundle));
        this.bundleStats.main = {
          size: stats.size,
          sizeKB: (stats.size / 1024).toFixed(2),
          sizeMB: (stats.size / 1024 / 1024).toFixed(2)
        };
      }
    }
  }

  async analyzeChunks() {
    const files = fs.readdirSync(this.distPath);
    const chunks = files.filter(file => file.includes('chunk-') && file.endsWith('.js'));

    this.bundleStats.chunks = {};

    chunks.forEach(chunk => {
      const stats = fs.statSync(path.join(this.distPath, chunk));
      this.bundleStats.chunks[chunk] = {
        size: stats.size,
        sizeKB: (stats.size / 1024).toFixed(2),
        sizeMB: (stats.size / 1024 / 1024).toFixed(2)
      };
    });
  }

  async analyzeCSSBundles() {
    const files = fs.readdirSync(this.distPath);
    const cssFiles = files.filter(file => file.endsWith('.css'));
    
    this.cssStats = {
      totalFiles: cssFiles.length,
      totalSize: 0,
      files: {},
      analysis: {}
    };

    cssFiles.forEach(cssFile => {
      const stats = fs.statSync(path.join(this.distPath, cssFile));
      const sizeKB = (stats.size / 1024).toFixed(2);
      const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
      
      this.cssStats.files[cssFile] = {
        size: stats.size,
        sizeKB,
        sizeMB
      };
      
      this.cssStats.totalSize += stats.size;
    });

    // Analyze CSS content for potential optimizations
    await this.analyzeCSSContent();
  }

  async analyzeCSSContent() {
    const files = Object.keys(this.cssStats.files);
    
    for (const file of files) {
      const filePath = path.join(this.distPath, file);
      const content = fs.readFileSync(filePath, 'utf8');
      
      this.cssStats.analysis[file] = {
        selectors: this.countCSSSelectors(content),
        properties: this.countCSSProperties(content),
        mediaQueries: this.countMediaQueries(content),
        keyframes: this.countKeyframes(content),
        variables: this.countCSSVariables(content),
        unusedRules: this.estimateUnusedCSS(content),
        compressionRatio: this.calculateCompressionRatio(content)
      };
    }
  }

  countCSSSelectors(content) {
    const selectorMatches = content.match(/[.#]?[a-zA-Z][a-zA-Z0-9_-]*\s*{/g);
    return selectorMatches ? selectorMatches.length : 0;
  }

  countCSSProperties(content) {
    const propertyMatches = content.match(/[a-zA-Z-]+\s*:/g);
    return propertyMatches ? propertyMatches.length : 0;
  }

  countMediaQueries(content) {
    const mediaMatches = content.match(/@media\s+[^{]+{/g);
    return mediaMatches ? mediaMatches.length : 0;
  }

  countKeyframes(content) {
    const keyframeMatches = content.match(/@keyframes\s+[^{]+{/g);
    return keyframeMatches ? keyframeMatches.length : 0;
  }

  countCSSVariables(content) {
    const variableMatches = content.match(/--[a-zA-Z0-9-]+/g);
    return variableMatches ? variableMatches.length : 0;
  }

  estimateUnusedCSS(content) {
    // Simple heuristic: count potentially unused selectors
    const complexSelectors = content.match(/[.#][a-zA-Z][a-zA-Z0-9_-]*\s*[.#][a-zA-Z][a-zA-Z0-9_-]*/g);
    const pseudoSelectors = content.match(/:[a-zA-Z-]+/g);
    
    let estimate = 0;
    if (complexSelectors) estimate += complexSelectors.length * 0.3;
    if (pseudoSelectors) estimate += pseudoSelectors.length * 0.2;
    
    return Math.round(estimate);
  }

  calculateCompressionRatio(content) {
    const originalSize = Buffer.byteLength(content, 'utf8');
    const minifiedSize = Buffer.byteLength(content.replace(/\s+/g, ''), 'utf8');
    return ((originalSize - minifiedSize) / originalSize * 100).toFixed(1);
  }

  async analyzePerformanceMetrics() {
    // Analyze bundle loading performance
    const totalSize = this.calculateTotalSize();
    const cssSize = this.cssStats.totalSize;
    
    this.performanceMetrics = {
      totalBundleSize: totalSize,
      cssBundleSize: cssSize,
      cssPercentage: ((cssSize / totalSize) * 100).toFixed(2),
      estimatedLoadTime: this.estimateLoadTime(totalSize),
      criticalCSSSize: this.estimateCriticalCSSSize(),
      unusedCSSPercentage: this.calculateUnusedCSSPercentage(),
      compressionEfficiency: this.calculateCompressionEfficiency()
    };
  }

  estimateLoadTime(bundleSize) {
    // Rough estimation based on network conditions
    const slow3G = (bundleSize / 1024 / 1024) * 50; // 50s per MB on slow 3G
    const fast3G = (bundleSize / 1024 / 1024) * 15; // 15s per MB on fast 3G
    const wifi = (bundleSize / 1024 / 1024) * 2;    // 2s per MB on WiFi
    
    return {
      slow3G: slow3G.toFixed(1),
      fast3G: fast3G.toFixed(1),
      wifi: wifi.toFixed(1)
    };
  }

  estimateCriticalCSSSize() {
    // Estimate critical CSS size (above-the-fold styles)
    let criticalSize = 0;
    Object.values(this.cssStats.files).forEach(file => {
      criticalSize += file.size * 0.3; // Assume 30% is critical
    });
    return (criticalSize / 1024).toFixed(2);
  }

  calculateUnusedCSSPercentage() {
    let totalUnused = 0;
    let totalSelectors = 0;
    
    Object.values(this.cssStats.analysis).forEach(analysis => {
      totalUnused += analysis.unusedRules;
      totalSelectors += analysis.selectors;
    });
    
    return totalSelectors > 0 ? ((totalUnused / totalSelectors) * 100).toFixed(1) : 0;
  }

  calculateCompressionEfficiency() {
    const totalCompression = Object.values(this.cssStats.analysis)
      .reduce((sum, analysis) => sum + parseFloat(analysis.compressionRatio), 0);
    
    return (totalCompression / Object.keys(this.cssStats.analysis).length).toFixed(1);
  }

  generateReport() {
    console.log('📊 Enhanced Bundle Analysis Report');
    console.log('==================================\n');

    if (this.bundleStats.main) {
      console.log(`📦 Main Bundle: ${this.bundleStats.main.sizeKB} KB (${this.bundleStats.main.sizeMB} MB)`);
    }

    if (this.bundleStats.chunks) {
      console.log('\n🔗 Lazy Loaded Chunks:');
      Object.entries(this.bundleStats.chunks).forEach(([chunk, stats]) => {
        console.log(`  ${chunk}: ${stats.sizeKB} KB (${stats.sizeMB} MB)`);
      });
    }

    // CSS Analysis Report
    console.log('\n🎨 CSS Bundle Analysis:');
    console.log(`  Total CSS Files: ${this.cssStats.totalFiles}`);
    console.log(`  Total CSS Size: ${(this.cssStats.totalSize / 1024).toFixed(2)} KB (${(this.cssStats.totalSize / 1024 / 1024).toFixed(2)} MB)`);
    
    Object.entries(this.cssStats.files).forEach(([file, stats]) => {
      console.log(`  ${file}: ${stats.sizeKB} KB`);
    });

    // Performance Metrics
    console.log('\n⚡ Performance Metrics:');
    console.log(`  CSS Percentage of Total: ${this.performanceMetrics.cssPercentage}%`);
    console.log(`  Critical CSS Size: ${this.performanceMetrics.criticalCSSSize} KB`);
    console.log(`  Unused CSS: ${this.performanceMetrics.unusedCSSPercentage}%`);
    console.log(`  Compression Efficiency: ${this.performanceMetrics.compressionEfficiency}%`);
    
    console.log('\n📱 Estimated Load Times:');
    console.log(`  Slow 3G: ${this.performanceMetrics.estimatedLoadTime.slow3G}s`);
    console.log(`  Fast 3G: ${this.performanceMetrics.estimatedLoadTime.fast3G}s`);
    console.log(`  WiFi: ${this.performanceMetrics.estimatedLoadTime.wifi}s`);

    // Calculate totals
    const totalSize = this.calculateTotalSize();
    console.log(`\n📈 Total Bundle Size: ${(totalSize / 1024).toFixed(2)} KB (${(totalSize / 1024 / 1024).toFixed(2)} MB)`);
  }

  calculateTotalSize() {
    let total = this.bundleStats.main?.size || 0;

    if (this.bundleStats.chunks) {
      total += Object.values(this.bundleStats.chunks).reduce((sum, chunk) => sum + chunk.size, 0);
    }

    total += this.cssStats.totalSize;

    return total;
  }

  checkThresholds() {
    const thresholds = {
      mainBundle: 500 * 1024,      // 500KB
      totalBundle: 2 * 1024 * 1024, // 2MB
      singleChunk: 300 * 1024,     // 300KB
      cssBundle: 100 * 1024,       // 100KB
      criticalCSS: 50 * 1024       // 50KB
    };

    console.log('\n⚖️  Threshold Analysis');
    console.log('==================');

    let warnings = 0;
    let errors = 0;

    // Check main bundle
    if (this.bundleStats.main && this.bundleStats.main.size > thresholds.mainBundle) {
      console.log(`⚠️  Main bundle exceeds threshold: ${this.bundleStats.main.sizeKB}KB > ${(thresholds.mainBundle / 1024).toFixed(0)}KB`);
      warnings++;
    }

    // Check total bundle
    const totalSize = this.calculateTotalSize();
    if (totalSize > thresholds.totalBundle) {
      console.log(`❌ Total bundle exceeds threshold: ${(totalSize / 1024).toFixed(2)}KB > ${(thresholds.totalBundle / 1024).toFixed(0)}KB`);
      errors++;
    }

    // Check CSS bundle
    if (this.cssStats.totalSize > thresholds.cssBundle) {
      console.log(`⚠️  CSS bundle exceeds threshold: ${(this.cssStats.totalSize / 1024).toFixed(2)}KB > ${(thresholds.cssBundle / 1024).toFixed(0)}KB`);
      warnings++;
    }

    // Check critical CSS
    if (parseFloat(this.performanceMetrics.criticalCSSSize) * 1024 > thresholds.criticalCSS) {
      console.log(`⚠️  Critical CSS exceeds threshold: ${this.performanceMetrics.criticalCSSSize}KB > ${(thresholds.criticalCSS / 1024).toFixed(0)}KB`);
      warnings++;
    }

    // Check individual chunks
    if (this.bundleStats.chunks) {
      Object.entries(this.bundleStats.chunks).forEach(([chunk, stats]) => {
        if (stats.size > thresholds.singleChunk) {
          console.log(`⚠️  Chunk ${chunk} exceeds threshold: ${stats.sizeKB}KB > ${(thresholds.singleChunk / 1024).toFixed(0)}KB`);
          warnings++;
        }
      });
    }

    if (errors > 0) {
      console.log(`\n❌ ${errors} error(s) found - bundle size optimization required`);
      process.exit(1);
    } else if (warnings > 0) {
      console.log(`\n⚠️  ${warnings} warning(s) found - consider optimization`);
    } else {
      console.log('\n✅ All bundles within acceptable thresholds');
    }
  }

  generateOptimizationRecommendations() {
    console.log('\n💡 Optimization Recommendations');
    console.log('===============================');

    const recommendations = [];

    // Bundle size recommendations
    if (this.bundleStats.main && this.bundleStats.main.size > 500 * 1024) {
      recommendations.push('Consider implementing code splitting for large features');
      recommendations.push('Use lazy loading for non-critical modules');
      recommendations.push('Analyze and remove unused dependencies');
    }

    if (this.calculateTotalSize() > 2 * 1024 * 1024) {
      recommendations.push('Implement bundle compression (gzip/brotli)');
      recommendations.push('Use tree shaking to remove dead code');
      recommendations.push('Consider CDN for static assets');
    }

    // CSS-specific recommendations
    if (this.cssStats.totalSize > 100 * 1024) {
      recommendations.push('Implement CSS purging to remove unused styles');
      recommendations.push('Use CSS-in-JS for dynamic styles to reduce bundle size');
      recommendations.push('Consider critical CSS extraction for above-the-fold content');
    }

    if (parseFloat(this.performanceMetrics.unusedCSSPercentage) > 20) {
      recommendations.push('High percentage of unused CSS detected - implement PurgeCSS');
      recommendations.push('Review component-specific styles for duplication');
      recommendations.push('Consider CSS modules or scoped styling');
    }

    if (parseFloat(this.performanceMetrics.criticalCSSSize) > 50) {
      recommendations.push('Critical CSS is large - implement critical CSS extraction');
      recommendations.push('Inline critical styles and defer non-critical CSS');
      recommendations.push('Use CSS loading strategies (preload, prefetch)');
    }

    // Performance recommendations
    if (parseFloat(this.performanceMetrics.estimatedLoadTime.slow3G) > 30) {
      recommendations.push('Bundle size too large for slow networks - implement progressive loading');
      recommendations.push('Use service workers for offline caching');
      recommendations.push('Implement skeleton screens for better perceived performance');
    }

    if (this.bundleStats.chunks) {
      const largeChunks = Object.entries(this.bundleStats.chunks)
        .filter(([, stats]) => stats.size > 300 * 1024);

      if (largeChunks.length > 0) {
        recommendations.push('Split large feature modules into smaller chunks');
        recommendations.push('Implement component-level lazy loading');
      }
    }

    recommendations.forEach(rec => console.log(`• ${rec}`));

    if (recommendations.length === 0) {
      console.log('✅ Bundle sizes and performance are optimal');
    }
  }
}

// Run analysis if called directly
if (require.main === module) {
  const analyzer = new BundleAnalyzer();
  analyzer.analyze().then(() => {
    analyzer.generateOptimizationRecommendations();
  });
}

module.exports = BundleAnalyzer;
