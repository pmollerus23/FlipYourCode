# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app

# Accept build arguments for environment variables
ARG NODE_ENV=production
ARG VITE_API_BASE
ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE

# Set environment variables for the build
ENV NODE_ENV=$NODE_ENV
ENV VITE_API_BASE=$VITE_API_BASE
ENV VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN
ENV VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID
ENV VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE

COPY package*.json ./
RUN npm ci --include=dev
COPY . .
RUN npx tsc -b && npx vite build

# ---- runtime ----
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
