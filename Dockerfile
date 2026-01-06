# Base stage
FROM node:20-alpine AS base
WORKDIR /app

# Dependencies stage
FROM base AS dependencies
COPY package*.json ./
COPY nx.json tsconfig.base.json ./
RUN npm ci

# Build stage
FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/package*.json ./
COPY --from=dependencies /app/nx.json ./
COPY --from=dependencies /app/tsconfig.base.json ./
COPY apps ./apps
COPY libs ./libs
COPY scripts ./scripts
RUN npx nx run-many --target=build --all --parallel=3

# Auth Service
FROM node:20-alpine AS auth-service
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/auth-service/apps/auth-service/src/main.js"]

# Order Service
FROM node:20-alpine AS order-service
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/order-service/apps/order-service/src/main.js"]

# Inventory Service
FROM node:20-alpine AS inventory-service
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/inventory-service/apps/inventory-service/src/main.js"]

# Payment Service
FROM node:20-alpine AS payment-service
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/payment-service/apps/payment-service/src/main.js"]

# Notification Service
FROM node:20-alpine AS notification-service
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/notification-service/apps/notification-service/src/main.js"]

# API Gateway
FROM node:20-alpine AS api-gateway
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/scripts ./scripts
CMD ["node", "scripts/run-service.js", "dist/apps/api-gateway/apps/api-gateway/src/main.js"]

