# Build React application
FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# API URL for Docker deployment
ARG VITE_API_BASE_URL=/api

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# Serve production build using Nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]