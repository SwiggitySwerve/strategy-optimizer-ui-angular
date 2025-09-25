# Deployment Guide - Angular Trading Optimizer UI

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Build Process](#build-process)
5. [Docker Deployment](#docker-deployment)
6. [CI/CD Pipeline](#ci-cd-pipeline)
7. [Monitoring & Health Checks](#monitoring--health-checks)
8. [Rollback Procedures](#rollback-procedures)
9. [Troubleshooting](#troubleshooting)

## Overview

This guide covers the deployment process for the Angular Trading Optimizer UI, including Docker containerization, CI/CD pipeline, and production deployment strategies.

## Prerequisites

### System Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Node.js 18+ (for local development)
- curl (for health checks)

### Access Requirements
- Container registry access (GHCR, Docker Hub, etc.)
- Cloud provider access (AWS, GCP, Azure)
- SSL certificates for production
- Domain configuration

## Environment Setup

### 1. Environment Variables

Create environment files for each deployment environment:

```bash
# .env.production
NODE_ENV=production
API_URL=https://api.trading-optimizer.com/api/v1
WS_URL=wss://api.trading-optimizer.com
SENTRY_DSN=your_sentry_dsn
GA_TRACKING_ID=your_google_analytics_id
LOGROCKET_APP_ID=your_logrocket_app_id

# .env.staging
NODE_ENV=staging
API_URL=https://api-staging.trading-optimizer.com/api/v1
WS_URL=wss://api-staging.trading-optimizer.com
SENTRY_DSN=your_staging_sentry_dsn
GA_TRACKING_ID=your_staging_ga_tracking_id
```

### 2. SSL Certificates

For production deployment:

```bash
# Place SSL certificates in ./ssl/ directory
./ssl/
├── ui.trading-optimizer.com.crt
├── ui.trading-optimizer.com.key
└── intermediate.crt
```

### 3. Docker Registry Setup

```bash
# Login to container registry
docker login ghcr.io -u username -p token

# Or for Docker Hub
docker login -u username -p password
```

## Build Process

### Local Build

```bash
# Install dependencies
npm install

# Run quality checks
npm run lint
npm run test:ci

# Build production bundle
npm run build:prod

# Analyze bundle size
npm run analyze

# Build Docker image
npm run docker:build
```

### Docker Build

```bash
# Build with environment variables
docker build \
  --build-arg NODE_ENV=production \
  --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
  --build-arg VCS_REF="$(git rev-parse --short HEAD)" \
  --build-arg VERSION="$(git describe --tags --abbrev=0)" \
  -t trading-optimizer-ui:latest \
  .
```

## Docker Deployment

### Development Environment

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up --build

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop environment
docker-compose -f docker-compose.dev.yml down
```

### Staging Environment

```bash
# Deploy to staging
docker-compose -f docker-compose.staging.yml up -d --build

# Check status
docker-compose -f docker-compose.staging.yml ps

# View logs
docker-compose -f docker-compose.staging.yml logs -f trading-optimizer-ui-staging
```

### Production Environment

```bash
# Deploy to production
docker-compose -f docker-compose.production.yml up -d --build

# Check status
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f trading-optimizer-ui-prod
```

### Manual Deployment Script

```bash
# Make script executable
chmod +x scripts/deploy.sh

# Deploy to staging
./scripts/deploy.sh staging

# Deploy to production with registry push
./scripts/deploy.sh production push

# Rollback production
./scripts/deploy.sh production rollback
```

## CI/CD Pipeline

### GitHub Actions Setup

1. **Enable GitHub Actions** in your repository
2. **Configure secrets** in repository settings:
   ```
   APPLITOOLS_API_KEY
   CYPRESS_RECORD_KEY
   DOCKER_HUB_TOKEN
   GHCR_TOKEN
   LHCI_GITHUB_APP_TOKEN
   SENTRY_DSN
   GA_TRACKING_ID
   ```
3. **Push to main branch** to trigger deployment

### Pipeline Stages

#### 1. Quality Gates
- Code linting and formatting
- Unit test execution (Jest)
- Bundle size analysis
- Security vulnerability scanning

#### 2. Testing
- E2E test execution (Cypress)
- Visual regression testing (Applitools)
- Performance testing (Lighthouse CI)
- Accessibility testing

#### 3. Build & Deploy
- Docker image creation
- Container registry push
- Environment deployment
- Health check validation

### Customizing Pipeline

Edit `.github/workflows/ci.yml` to modify:
- Node.js version
- Test commands
- Deployment targets
- Environment variables

## Monitoring & Health Checks

### Application Health Checks

```bash
# Check application health
curl http://localhost:8080/health

# Check API connectivity
curl https://api.trading-optimizer.com/health

# Check WebSocket connection
# Use browser developer tools or WebSocket testing tools
```

### Docker Health Checks

```bash
# Check container health
docker ps | grep trading-optimizer-ui

# View container logs
docker-compose logs trading-optimizer-ui

# Check container resource usage
docker stats trading-optimizer-ui
```

### Monitoring Stack

The application includes built-in monitoring:

```bash
# Prometheus metrics (if deployed)
curl http://localhost:9090/metrics

# Grafana dashboard (if deployed)
# Access at http://localhost:3001

# Nginx metrics
curl http://localhost:8080/metrics
```

## Rollback Procedures

### Automated Rollback

```bash
# Using deployment script
./scripts/deploy.sh production rollback

# Manual rollback with Docker
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml pull
docker-compose -f docker-compose.production.yml up -d
```

### Database Rollback

If database changes need rollback:

1. **Check database migrations** in the API repository
2. **Run down migrations** if available
3. **Restore from backup** if necessary
4. **Verify data integrity** after rollback

### Manual Steps

1. **Stop the application**
   ```bash
   docker-compose -f docker-compose.production.yml down
   ```

2. **Deploy previous version**
   ```bash
   docker pull your-registry/trading-optimizer-ui:previous-tag
   docker tag your-registry/trading-optimizer-ui:previous-tag trading-optimizer-ui:latest
   ```

3. **Start the application**
   ```bash
   docker-compose -f docker-compose.production.yml up -d
   ```

4. **Verify rollback success**
   ```bash
   curl http://localhost:8080/health
   ```

## Troubleshooting

### Common Issues

#### 1. Build Failures

```bash
# Clear cache and rebuild
rm -rf node_modules .cache
npm install
npm run build:prod

# Check Node.js version
node --version
npm --version
```

#### 2. Docker Issues

```bash
# Clean up Docker resources
docker system prune -a

# Check Docker resources
docker system df

# View detailed logs
docker-compose logs --tail=100 trading-optimizer-ui
```

#### 3. Performance Issues

```bash
# Run performance analysis
npm run performance

# Check bundle size
npm run analyze

# Monitor application
docker stats trading-optimizer-ui
```

#### 4. Network Issues

```bash
# Test API connectivity
curl -v https://api.trading-optimizer.com/health

# Check DNS resolution
nslookup ui.trading-optimizer.com

# Test SSL certificate
openssl s_client -connect ui.trading-optimizer.com:443
```

### Debug Commands

```bash
# Enter running container
docker exec -it trading-optimizer-ui-prod /bin/sh

# Check application logs
docker-compose logs -f trading-optimizer-ui-prod

# Check nginx configuration
docker exec trading-optimizer-ui-prod nginx -T

# Monitor nginx access logs
docker exec trading-optimizer-ui-prod tail -f /var/log/nginx/access.log
```

### Emergency Procedures

1. **Immediate Response**
   - Check application health
   - Review error logs
   - Assess impact on users

2. **Containment**
   - Scale down affected services
   - Redirect traffic if necessary
   - Enable maintenance mode

3. **Recovery**
   - Deploy hotfix or rollback
   - Test fix in staging first
   - Gradually roll out to production

4. **Post-Incident**
   - Document incident details
   - Update monitoring alerts
   - Review and improve procedures

## Security Considerations

### SSL/TLS Configuration

- Use SSL certificates from trusted CAs
- Enable HSTS headers
- Regularly update certificates
- Monitor certificate expiration

### Access Control

- Use strong passwords for registry access
- Implement principle of least privilege
- Regularly rotate access tokens
- Monitor access logs

### Container Security

- Scan images for vulnerabilities
- Use minimal base images
- Run containers as non-root user
- Regularly update base images

## Performance Optimization

### Bundle Optimization

```bash
# Analyze bundle size
npm run analyze

# Generate bundle report
npm run bundle:report

# Optimize for production
npm run build:analyze
```

### CDN Integration

Consider using CDN for static assets:

```nginx
# Example CDN configuration
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    proxy_pass https://cdn.trading-optimizer.com;
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Database Optimization

- Use connection pooling
- Implement proper indexing
- Monitor query performance
- Regular database maintenance

## Support and Maintenance

### Regular Tasks

1. **Weekly**
   - Review application logs
   - Check performance metrics
   - Update dependencies

2. **Monthly**
   - Security vulnerability assessment
   - Database optimization
   - SSL certificate renewal

3. **Quarterly**
   - Load testing
   - Disaster recovery testing
   - Documentation updates

### Contact Information

- **Development Team**: dev@trading-optimizer.com
- **DevOps Team**: ops@trading-optimizer.com
- **Security Team**: security@trading-optimizer.com
- **Emergency**: emergency@trading-optimizer.com

### Documentation Links

- [API Documentation](https://api.trading-optimizer.com/docs)
- [Monitoring Dashboard](https://grafana.trading-optimizer.com)
- [Error Tracking](https://sentry.io/trading-optimizer)
- [CI/CD Pipeline](https://github.com/your-org/trading-optimizer/actions)

---

**Last Updated**: December 2024
**Version**: 2.0.0
**Contact**: dev@trading-optimizer.com
