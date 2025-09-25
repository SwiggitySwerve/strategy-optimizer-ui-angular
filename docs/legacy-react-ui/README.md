# AutoML Trading UI

A modern React-based user interface for the AutoML Trading System.

## Features

- **Trading Dashboard**: Real-time portfolio monitoring and strategy management
- **Strategy Builder**: Visual strategy creation and ML optimization (coming soon)
- **Advanced Charts**: Professional trading charts with technical indicators (coming soon)
- **ML Model Management**: Monitor and manage machine learning models (coming soon)
- **Performance Analytics**: Comprehensive trading performance analysis (coming soon)
- **System Monitor**: Real-time system health and infrastructure monitoring
- **Settings**: System configuration and preferences (coming soon)

## Tech Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API communication
- **Lucide React** for icons
- **Lightweight Charts** for trading visualizations (planned)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- AutoML Trading System API running on `localhost:3000`

### Installation

```bash
# Install dependencies
npm install

# Create local env (Vite)
echo "VITE_API_URL=http://localhost:3000/api/v1" > .env.local

# Start development server
npm run dev
```

The application will open at `http://localhost:3100` per project port allocation.

You can override the API base via `VITE_API_URL`.

## Project Structure

```
ui-app/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Dashboard/       # Dashboard-specific components
│   │   └── Layout/          # Layout components (Header, Sidebar)
│   ├── pages/              # Page components
│   ├── services/           # API services and utilities
│   ├── types/              # TypeScript type definitions
│   └── index.tsx           # Application entry point
├── public/                 # Static assets
└── package.json
```

## API Integration

The UI integrates with the AutoML Trading System API:

- **Candle Data**: Real-time and historical price data
- **System Health**: Service status monitoring
- **Portfolio Metrics**: Trading performance data (mock data for now)
- **Strategy Management**: Control trading strategies (mock data for now)

## Development Roadmap

### Phase 1: Core Dashboard ✅
- [x] Base UI structure and routing
- [x] Trading dashboard with portfolio metrics
- [x] Strategy management interface
- [x] System health monitoring
- [x] Dark/light theme support

### Phase 2: Advanced Features (Next)
- [ ] Real-time WebSocket integration
- [ ] Advanced charting with Lightweight Charts
- [ ] Strategy builder interface
- [ ] ML model management dashboard
- [ ] Performance analytics

### Phase 3: Production Features
- [ ] User authentication
- [ ] Advanced settings and configuration
- [ ] Export/import functionality
- [ ] Mobile responsiveness improvements

## 🚀 Angular Migration

**Important**: This React application is planned for migration to Angular. See [ANGULAR_MIGRATION_PLAN.md](./ANGULAR_MIGRATION_PLAN.md) for the comprehensive migration strategy.

### Migration Overview
- **Timeline**: 18-25 weeks (6 months)
- **Scope**: Frontend only (backend unchanged)
- **Approach**: Incremental, feature-by-feature migration
- **Risk Level**: Medium (node builder complexity)
- **Success Criteria**: All features functional with improved performance

### Key Benefits
- Enhanced performance and scalability
- Better enterprise features and tooling
- Improved maintainability and developer experience
- Future-proof architecture

For detailed migration planning, implementation phases, risk assessment, and resource requirements, refer to the [Angular Migration Plan](./ANGULAR_MIGRATION_PLAN.md).

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run lint` - Run linter

## Styling

The application uses Tailwind CSS with custom trading-specific color schemes:

- **Bull/Green**: Positive values and buy signals
- **Bear/Red**: Negative values and sell signals
- **Trading Gray**: Neutral UI elements
- **Dark Mode**: Full dark theme support

## Contributing

1. Follow the existing code structure and naming conventions
2. Use TypeScript with concrete types (avoid `any`)
3. Implement responsive design principles
4. Add proper error handling and loading states
5. Test with both light and dark themes

## License

MIT License - see main project LICENSE for details.