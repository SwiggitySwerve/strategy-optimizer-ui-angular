#!/usr/bin/env node

/**
 * Project Cleanup Script - Trading Strategy Optimization Platform
 * This script helps maintain project organization by identifying and cleaning up common issues
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ProjectCleanup {
  constructor() {
    this.rootDir = path.resolve(__dirname, '..');
    this.issues = [];
    this.cleanedFiles = [];
    this.cleanedDirs = [];
  }

  async run() {
    console.log('🧹 Starting project cleanup...\n');

    try {
      // Check for organizational issues
      await this.checkForIssues();
      
      // Clean up identified issues
      await this.cleanupIssues();
      
      // Generate cleanup report
      this.generateReport();
      
      // Run linting to ensure no new issues
      await this.runLinting();
      
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
      process.exit(1);
    }
  }

  async checkForIssues() {
    console.log('🔍 Checking for organizational issues...');

    // Check for duplicate configuration files
    this.checkDuplicateConfigs();
    
    // Check for temporary files
    this.checkTemporaryFiles();
    
    // Check for unused files
    this.checkUnusedFiles();
    
    // Check for inconsistent naming
    this.checkNamingConsistency();
    
    // Check for loose files in root
    this.checkLooseFiles();
  }

  checkDuplicateConfigs() {
    const configFiles = [
      '.eslintrc.json',
      '.eslintrc.js',
      'eslint.config.js',
      'jest.config.js',
      'jest.config.mjs',
      'karma.conf.js'
    ];

    const existingFiles = configFiles.filter(file => 
      fs.existsSync(path.join(this.rootDir, file))
    );

    if (existingFiles.length > 1) {
      this.issues.push({
        type: 'duplicate_config',
        message: `Multiple configuration files found: ${existingFiles.join(', ')}`,
        severity: 'high',
        files: existingFiles
      });
    }
  }

  checkTemporaryFiles() {
    const tempPatterns = [
      '**/*.new',
      '**/*.backup',
      '**/*.tmp',
      '**/*.bak',
      '**/*.old'
    ];

    tempPatterns.forEach(pattern => {
      const files = this.glob(pattern);
      files.forEach(file => {
        this.issues.push({
          type: 'temporary_file',
          message: `Temporary file found: ${file}`,
          severity: 'medium',
          files: [file]
        });
      });
    });
  }

  checkUnusedFiles() {
    // Check for unused test files
    const testFiles = this.glob('**/*.spec.ts');
    testFiles.forEach(testFile => {
      const componentFile = testFile.replace('.spec.ts', '.ts');
      if (!fs.existsSync(path.join(this.rootDir, componentFile))) {
        this.issues.push({
          type: 'unused_test',
          message: `Test file without component: ${testFile}`,
          severity: 'low',
          files: [testFile]
        });
      }
    });

    // Check for empty files
    const allFiles = this.glob('**/*.{ts,tsx,js,jsx,html,css,scss}');
    allFiles.forEach(file => {
      const filePath = path.join(this.rootDir, file);
      const stats = fs.statSync(filePath);
      if (stats.size === 0 && !file.includes('app.css')) {
        this.issues.push({
          type: 'empty_file',
          message: `Empty file found: ${file}`,
          severity: 'low',
          files: [file]
        });
      }
    });
  }

  checkNamingConsistency() {
    const componentFiles = this.glob('src/app/**/*.component.ts');
    
    componentFiles.forEach(file => {
      const fileName = path.basename(file, '.component.ts');
      const expectedFiles = [
        `${fileName}.component.html`,
        `${fileName}.component.css`,
        `${fileName}.component.spec.ts`
      ];

      expectedFiles.forEach(expectedFile => {
        const expectedPath = path.join(path.dirname(file), expectedFile);
        if (!fs.existsSync(path.join(this.rootDir, expectedPath))) {
          this.issues.push({
            type: 'missing_component_file',
            message: `Missing component file: ${expectedFile} for ${fileName}`,
            severity: 'medium',
            files: [file]
          });
        }
      });
    });
  }

  checkLooseFiles() {
    const allowedRootFiles = [
      'package.json',
      'package-lock.json',
      'angular.json',
      'tsconfig.json',
      'tsconfig.app.json',
      'tsconfig.spec.json',
      'README.md',
      'DEPLOYMENT.md',
      'cypress.config.ts',
      'lighthouserc.json',
      'postcss.config.js',
      '.editorconfig',
      '.gitignore',
      '.dockerignore',
      'Dockerfile',
      'Dockerfile.dev',
      'docker-compose.yml',
      'docker-compose.dev.yml',
      'docker-compose.staging.yml',
      'docker-compose.production.yml',
      'nginx.conf',
      'nginx-lb.conf',
      'traefik-staging.yml',
      'traefik-production.yml'
    ];

    const rootFiles = fs.readdirSync(this.rootDir)
      .filter(file => fs.statSync(path.join(this.rootDir, file)).isFile())
      .filter(file => !allowedRootFiles.includes(file))
      .filter(file => !file.startsWith('.'));

    if (rootFiles.length > 0) {
      this.issues.push({
        type: 'loose_root_files',
        message: `Files in root directory that should be organized: ${rootFiles.join(', ')}`,
        severity: 'medium',
        files: rootFiles
      });
    }
  }

  async cleanupIssues() {
    if (this.issues.length === 0) {
      console.log('✅ No issues found to clean up');
      return;
    }

    console.log(`\n🧹 Cleaning up ${this.issues.length} issues...`);

    this.issues.forEach(issue => {
      if (issue.severity === 'high') {
        this.cleanupIssue(issue);
      } else {
        console.log(`⚠️  ${issue.message} (${issue.severity} severity)`);
      }
    });
  }

  cleanupIssue(issue) {
    switch (issue.type) {
      case 'duplicate_config':
        this.cleanupDuplicateConfigs(issue);
        break;
      case 'temporary_file':
        this.cleanupTemporaryFiles(issue);
        break;
      case 'unused_test':
        this.cleanupUnusedTests(issue);
        break;
      case 'empty_file':
        this.cleanupEmptyFiles(issue);
        break;
      case 'loose_root_files':
        this.organizeLooseFiles(issue);
        break;
    }
  }

  cleanupDuplicateConfigs(issue) {
    console.log(`🗑️  Cleaning up duplicate configs: ${issue.files.join(', ')}`);
    
    // Keep only the modern configurations
    const keepFiles = ['eslint.config.js', 'jest.config.mjs'];
    const removeFiles = issue.files.filter(file => !keepFiles.includes(file));
    
    removeFiles.forEach(file => {
      try {
        fs.unlinkSync(path.join(this.rootDir, file));
        this.cleanedFiles.push(file);
        console.log(`  ✅ Removed: ${file}`);
      } catch (error) {
        console.log(`  ❌ Failed to remove: ${file}`);
      }
    });
  }

  cleanupTemporaryFiles(issue) {
    issue.files.forEach(file => {
      try {
        fs.unlinkSync(path.join(this.rootDir, file));
        this.cleanedFiles.push(file);
        console.log(`  ✅ Removed temporary file: ${file}`);
      } catch (error) {
        console.log(`  ❌ Failed to remove: ${file}`);
      }
    });
  }

  cleanupUnusedTests(issue) {
    issue.files.forEach(file => {
      try {
        fs.unlinkSync(path.join(this.rootDir, file));
        this.cleanedFiles.push(file);
        console.log(`  ✅ Removed unused test: ${file}`);
      } catch (error) {
        console.log(`  ❌ Failed to remove: ${file}`);
      }
    });
  }

  cleanupEmptyFiles(issue) {
    issue.files.forEach(file => {
      try {
        fs.unlinkSync(path.join(this.rootDir, file));
        this.cleanedFiles.push(file);
        console.log(`  ✅ Removed empty file: ${file}`);
      } catch (error) {
        console.log(`  ❌ Failed to remove: ${file}`);
      }
    });
  }

  organizeLooseFiles(issue) {
    console.log(`📁 Organizing loose files: ${issue.files.join(', ')}`);
    
    // Create appropriate directories and move files
    issue.files.forEach(file => {
      const filePath = path.join(this.rootDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile()) {
        const ext = path.extname(file);
        let targetDir = 'docs';
        
        if (ext === '.md') {
          targetDir = 'docs';
        } else if (ext === '.js' || ext === '.ts') {
          targetDir = 'scripts';
        } else if (ext === '.yml' || ext === '.yaml') {
          targetDir = 'config';
        }
        
        const targetPath = path.join(this.rootDir, targetDir, file);
        const targetDirPath = path.dirname(targetPath);
        
        if (!fs.existsSync(targetDirPath)) {
          fs.mkdirSync(targetDirPath, { recursive: true });
        }
        
        try {
          fs.renameSync(filePath, targetPath);
          this.cleanedFiles.push(file);
          console.log(`  ✅ Moved ${file} to ${targetDir}/`);
        } catch (error) {
          console.log(`  ❌ Failed to move: ${file}`);
        }
      }
    });
  }

  generateReport() {
    console.log('\n📊 Cleanup Report');
    console.log('==================');
    
    if (this.cleanedFiles.length === 0) {
      console.log('✅ No files were cleaned up');
    } else {
      console.log(`🗑️  Files cleaned up: ${this.cleanedFiles.length}`);
      this.cleanedFiles.forEach(file => {
        console.log(`  - ${file}`);
      });
    }
    
    if (this.cleanedDirs.length > 0) {
      console.log(`📁 Directories cleaned up: ${this.cleanedDirs.length}`);
      this.cleanedDirs.forEach(dir => {
        console.log(`  - ${dir}`);
      });
    }
    
    const remainingIssues = this.issues.filter(issue => issue.severity !== 'high');
    if (remainingIssues.length > 0) {
      console.log(`\n⚠️  Remaining issues to review: ${remainingIssues.length}`);
      remainingIssues.forEach(issue => {
        console.log(`  - ${issue.message} (${issue.severity})`);
      });
    }
  }

  async runLinting() {
    console.log('\n🔍 Running linting to ensure code quality...');
    
    try {
      // Run ESLint
      console.log('  Running ESLint...');
      execSync('npm run lint', { cwd: this.rootDir, stdio: 'pipe' });
      console.log('  ✅ ESLint passed');
    } catch (error) {
      console.log('  ❌ ESLint failed - please fix issues');
    }
    
    try {
      // Run Stylelint
      console.log('  Running Stylelint...');
      execSync('npm run lint:css', { cwd: this.rootDir, stdio: 'pipe' });
      console.log('  ✅ Stylelint passed');
    } catch (error) {
      console.log('  ❌ Stylelint failed - please fix issues');
    }
  }

  glob(pattern) {
    // Simple glob implementation for common patterns
    const files = [];
    const walkDir = (dir, pattern) => {
      if (!fs.existsSync(dir)) return;
      
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const fullPath = path.join(dir, item);
        const relativePath = path.relative(this.rootDir, fullPath);
        const stats = fs.statSync(fullPath);
        
        if (stats.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          walkDir(fullPath, pattern);
        } else if (stats.isFile()) {
          if (this.matchesPattern(relativePath, pattern)) {
            files.push(relativePath);
          }
        }
      });
    };
    
    walkDir(this.rootDir, pattern);
    return files;
  }

  matchesPattern(filePath, pattern) {
    const regex = pattern
      .replace(/\*\*/g, '.*')
      .replace(/\*/g, '[^/]*')
      .replace(/\?/g, '.');
    return new RegExp(`^${regex}$`).test(filePath);
  }
}

// Run cleanup if called directly
if (require.main === module) {
  const cleanup = new ProjectCleanup();
  cleanup.run().then(() => {
    console.log('\n🎉 Project cleanup completed!');
  }).catch(error => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  });
}

module.exports = ProjectCleanup;
