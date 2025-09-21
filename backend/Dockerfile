# Multi-stage build for optimized production image
FROM node:18-alpine AS base
WORKDIR /usr/src/app

# Install dependencies
FROM base AS dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Development dependencies for building
FROM base AS dev-dependencies
COPY package*.json ./
RUN npm ci

# Build stage (if needed for transpilation)
FROM dev-dependencies AS build
COPY . .
# Add build steps here if using TypeScript or other transpilation
RUN echo "Build stage complete"

# Production stage
FROM node:18-alpine AS production

# Install security updates and required tools
RUN apk update && apk upgrade && apk add --no-cache \
    dumb-init \
    curl \
    && rm -rf /var/cache/apk/*

WORKDIR /usr/src/app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

# Copy production dependencies
COPY --from=dependencies /usr/src/app/node_modules ./node_modules

# Copy application code
COPY --chown=nextjs:nodejs . .

# Remove development files
RUN rm -rf .git .gitignore README.md Dockerfile .dockerignore

# Set proper permissions
RUN chown -R nextjs:nodejs /usr/src/app

# Switch to non-root user
USER nextjs

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "index.js"]
