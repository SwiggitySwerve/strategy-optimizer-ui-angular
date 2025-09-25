#!/bin/bash

# Deployment script for Angular Trading Optimizer UI
set -e

# Configuration
APP_NAME="trading-optimizer-ui"
DEPLOY_ENV="${1:-staging}"
DOCKER_REGISTRY="ghcr.io"
IMAGE_NAME="${DOCKER_REGISTRY}/your-org/${APP_NAME}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."

    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed or not in PATH"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed or not in PATH"
        exit 1
    fi

    if ! command -v curl &> /dev/null; then
        log_error "curl is not installed or not in PATH"
        exit 1
    fi

    log_success "Prerequisites check passed"
}

# Build the application
build_application() {
    log_info "Building application for ${DEPLOY_ENV}..."

    # Run tests
    log_info "Running tests..."
    npm run test:ci

    # Run linting
    log_info "Running linting..."
    npm run lint

    # Build production bundle
    log_info "Building production bundle..."
    npm run build:prod

    # Run bundle analysis
    log_info "Analyzing bundle..."
    npm run analyze

    log_success "Application built successfully"
}

# Build Docker image
build_docker_image() {
    log_info "Building Docker image..."

    local tag_suffix=""
    if [ "$DEPLOY_ENV" = "production" ]; then
        tag_suffix="prod"
    elif [ "$DEPLOY_ENV" = "staging" ]; then
        tag_suffix="staging"
    else
        tag_suffix="dev"
    fi

    local image_tag="${IMAGE_NAME}:${tag_suffix}-$(date +%Y%m%d-%H%M%S)"
    local latest_tag="${IMAGE_NAME}:${tag_suffix}-latest"

    # Build the image
    docker build \
        --target production \
        --build-arg NODE_ENV="${DEPLOY_ENV}" \
        --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
        --build-arg VCS_REF="$(git rev-parse --short HEAD)" \
        --build-arg VERSION="$(git describe --tags --abbrev=0 2>/dev/null || echo 'dev')" \
        -t "$image_tag" \
        -t "$latest_tag" \
        .

    log_success "Docker image built: $image_tag"

    # Push to registry (if not local deployment)
    if [ "$2" = "push" ]; then
        log_info "Pushing image to registry..."
        docker push "$image_tag"
        docker push "$latest_tag"
        log_success "Image pushed to registry"
    fi
}

# Deploy application
deploy_application() {
    log_info "Deploying application to ${DEPLOY_ENV}..."

    local compose_file="docker-compose.yml"

    if [ "$DEPLOY_ENV" = "production" ]; then
        compose_file="docker-compose.production.yml"
    elif [ "$DEPLOY_ENV" = "staging" ]; then
        compose_file="docker-compose.staging.yml"
    elif [ "$DEPLOY_ENV" = "development" ]; then
        compose_file="docker-compose.dev.yml"
    fi

    # Check if compose file exists
    if [ ! -f "$compose_file" ]; then
        log_error "Compose file $compose_file not found"
        exit 1
    fi

    # Stop existing containers
    log_info "Stopping existing containers..."
    docker-compose -f "$compose_file" down || true

    # Start new containers
    log_info "Starting new containers..."
    docker-compose -f "$compose_file" up -d --build

    # Wait for health check
    log_info "Waiting for application to be healthy..."
    local max_attempts=30
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost:8080/health &>/dev/null; then
            log_success "Application is healthy"
            break
        fi

        log_info "Attempt $attempt/$max_attempts - waiting for health check..."
        sleep 10
        ((attempt++))
    done

    if [ $attempt -gt $max_attempts ]; then
        log_error "Application failed to become healthy within $(($max_attempts * 10)) seconds"
        exit 1
    fi

    log_success "Deployment completed successfully"
}

# Rollback deployment
rollback_deployment() {
    log_info "Rolling back deployment..."

    local compose_file="docker-compose.yml"

    if [ "$DEPLOY_ENV" = "production" ]; then
        compose_file="docker-compose.production.yml"
    elif [ "$DEPLOY_ENV" = "staging" ]; then
        compose_file="docker-compose.staging.yml"
    fi

    # Stop current deployment
    docker-compose -f "$compose_file" down

    # Start previous version (if available)
    # This would require additional logic to track previous images

    log_warning "Rollback completed - manual intervention may be required"
}

# Health check
health_check() {
    log_info "Running health checks..."

    # Application health
    if ! curl -f http://localhost:8080/health &>/dev/null; then
        log_error "Application health check failed"
        return 1
    fi

    # API connectivity (if applicable)
    if [ "$DEPLOY_ENV" != "development" ]; then
        if ! curl -f https://api.trading-optimizer.com/health &>/dev/null; then
            log_warning "API health check failed - deployment may still work"
        fi
    fi

    log_success "Health checks passed"
}

# Main deployment process
main() {
    log_info "Starting deployment process for ${APP_NAME} to ${DEPLOY_ENV}"

    # Validate environment
    if [[ ! "$DEPLOY_ENV" =~ ^(development|staging|production)$ ]]; then
        log_error "Invalid environment: $DEPLOY_ENV"
        log_info "Valid environments: development, staging, production"
        exit 1
    fi

    # Run deployment steps
    check_prerequisites

    if [ "$2" != "rollback" ]; then
        build_application
        build_docker_image "$1" "$2"
    fi

    if [ "$2" = "rollback" ]; then
        rollback_deployment
    else
        deploy_application
    fi

    health_check

    log_success "Deployment process completed successfully!"
    log_info "Application is available at: http://localhost:8080"
}

# Show usage
usage() {
    echo "Usage: $0 <environment> [options]"
    echo ""
    echo "Environments:"
    echo "  development  Deploy to development environment"
    echo "  staging      Deploy to staging environment"
    echo "  production   Deploy to production environment"
    echo ""
    echo "Options:"
    echo "  push         Push Docker image to registry"
    echo "  rollback     Rollback to previous deployment"
    echo ""
    echo "Examples:"
    echo "  $0 staging           # Deploy to staging"
    echo "  $0 production push   # Build and push to production"
    echo "  $0 production rollback # Rollback production deployment"
}

# Parse arguments
if [ $# -lt 1 ]; then
    usage
    exit 1
fi

# Run main deployment process
main "$@"
