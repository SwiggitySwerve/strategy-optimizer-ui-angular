# Project Organization Guide

## Overview
This document outlines the organization structure for the Angular UI project and provides guidelines for maintaining clean, organized code.

## Directory Structure

### Root Level
```
optimizer-ui-angular/
├── src/                    # Source code
├── docs/                   # Documentation
├── scripts/                # Build and utility scripts
├── .github/                # GitHub workflows and templates
├── .vscode/                # VS Code configuration
├── config/                 # Configuration files (planned)
├── coverage/               # Test coverage reports
├── dist/                   # Build output
├── node_modules/           # Dependencies
└── Configuration files     # Package.json, angular.json, etc.
```

### Source Code Organization (`src/`)
```
src/
├── app/                    # Application code
│   ├── core/              # Core services, guards, interceptors
│   ├── shared/            # Shared components, pipes, directives
│   ├── features/          # Feature modules
│   ├── shell/             # Shell/layout components
│   └── store/             # State management
├── assets/                 # Static assets
├── environments/           # Environment configurations
├── styles/                 # Global styles and themes
└── types/                  # Global type definitions
```

### Feature Module Organization
```
src/app/features/
├── auth/                   # Authentication
├── campaigns/              # Campaign management
├── dashboard/              # Dashboard components
├── results/                # Results analysis
├── risk-management/        # Risk management
├── strategy-builder/       # Strategy building tools
└── system-monitoring/      # System monitoring
```

## File Naming Conventions

### Components
- **Component Files**: `kebab-case.component.ts`
- **Component Templates**: `kebab-case.component.html`
- **Component Styles**: `kebab-case.component.css`
- **Component Tests**: `kebab-case.component.spec.ts`

### Services
- **Service Files**: `kebab-case.service.ts`
- **Service Tests**: `kebab-case.service.spec.ts`

### Models/Interfaces
- **Model Files**: `kebab-case.model.ts`
- **Interface Files**: `kebab-case.interface.ts`
- **Type Files**: `kebab-case.type.ts`

### Modules
- **Feature Modules**: `kebab-case.module.ts`
- **Shared Modules**: `shared.module.ts`
- **Core Modules**: `core.module.ts`

## Configuration Files

### Primary Configuration
- `package.json` - Dependencies and scripts
- `angular.json` - Angular CLI configuration
- `tsconfig.json` - TypeScript configuration
- `eslint.config.js` - ESLint configuration (primary)
- `.stylelintrc.json` - Stylelint configuration
- `jest.config.mjs` - Jest configuration (primary)

### Legacy/Deprecated Configuration
- `.eslintrc.json` - Legacy ESLint config (to be removed)
- `jest.config.js` - Legacy Jest config (redirects to .mjs)
- `jest-junit.config.js` - Jest JUnit reporter config
- `karma.conf.js` - Karma configuration (legacy testing)

## Documentation Organization

### Core Documentation
- `README.md` - Project overview and setup
- `DEPLOYMENT.md` - Deployment instructions
- `docs/THEME_ENHANCEMENTS.md` - Theme system documentation

### Refactoring Documentation
- `docs/REFACTORING/` - All refactoring-related documentation
  - `REFACTORING_SUMMARY.md`
  - `REFACTORING_ROADMAP.md`
  - `REFACTORING_ANALYSIS_AND_IMPLEMENTATION.md`
  - `REFACTORING_TASK_LIST.md`

### Feature Documentation
- `docs/features/` - Feature-specific documentation
- `docs/architecture/` - Architecture documentation
- `docs/api/` - API documentation
- `docs/testing/` - Testing documentation
- `docs/performance/` - Performance documentation

## Scripts Organization

### Build Scripts
- `scripts/analyze-bundle.js` - Bundle analysis
- `scripts/deploy.sh` - Deployment automation

### NPM Scripts
- `build` - Production build
- `build:analyze` - Build with bundle analysis
- `test` - Run tests
- `lint` - Lint TypeScript/JavaScript
- `lint:css` - Lint CSS files
- `analyze` - Analyze bundle size

## Cleanup Guidelines

### Files to Remove
1. **Duplicate Configuration Files**
   - Keep only the primary configuration files
   - Remove legacy/deprecated configurations

2. **Temporary Files**
   - Remove `.new` files after migration
   - Remove backup files
   - Remove unused test files

3. **Build Artifacts**
   - Keep `dist/` in `.gitignore`
   - Clean up `coverage/` regularly
   - Remove temporary build files

### Files to Organize
1. **Refactoring Documentation**
   - Move to `docs/REFACTORING/` directory
   - Consolidate related information

2. **Configuration Files**
   - Standardize on modern configurations
   - Remove legacy configurations

3. **Component Files**
   - Ensure consistent naming
   - Group related components
   - Remove unused components

## Maintenance Checklist

### Weekly
- [ ] Review and remove temporary files
- [ ] Check for duplicate configurations
- [ ] Update documentation as needed

### Monthly
- [ ] Review file organization
- [ ] Clean up unused dependencies
- [ ] Update configuration files
- [ ] Review and consolidate documentation

### Quarterly
- [ ] Major reorganization review
- [ ] Update organization guidelines
- [ ] Review and update naming conventions
- [ ] Clean up legacy code and configurations

## Best Practices

1. **Single Source of Truth**
   - One configuration file per tool
   - One documentation file per topic
   - Consistent naming across the project

2. **Logical Grouping**
   - Group related files together
   - Use clear, descriptive directory names
   - Maintain consistent structure across features

3. **Documentation First**
   - Document organization decisions
   - Keep documentation close to code
   - Update documentation when structure changes

4. **Regular Cleanup**
   - Remove unused files promptly
   - Consolidate duplicate information
   - Keep configuration files current

## Migration Notes

### Completed Migrations
- ✅ ESLint: `.eslintrc.json` → `eslint.config.js`
- ✅ Jest: `jest.config.js` → `jest.config.mjs`
- ✅ Stylelint: Added `.stylelintrc.json`

### Pending Migrations
- 🔄 Karma: Consider removing if not needed
- 🔄 Jest JUnit: Evaluate if needed for CI/CD
- 🔄 Refactoring docs: Move to organized structure

### Future Considerations
- Consider using `nx` for monorepo management
- Evaluate workspace-level configuration
- Implement automated organization checks
