FROM node:24-bookworm-slim AS build

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install dependencies, including Prisma CLI
RUN npm ci

# Copy application source
COPY . .

# Generate Prisma Client
# This placeholder is used only during client generation
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    npm run db:generate

# Runtime image
FROM node:24-bookworm-slim

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

COPY --from=build --chown=node:node /app /app

USER node

EXPOSE 5000

CMD ["node", "src/server.js"]