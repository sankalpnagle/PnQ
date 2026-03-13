# Stage 1: Build the app
FROM node:18 AS builder

WORKDIR /app

# Install deps & build
COPY package.json yarn.lock ./
RUN yarn install
COPY . .
RUN yarn build

# Stage 2: Serve with `serve`
FROM node:18

WORKDIR /app

# Install `serve` globally
RUN yarn global add serve

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Generate version.json with a unique build timestamp and place it in dist directory
RUN echo "{\"version\": \"$(date +%s)\"}" > ./dist/version.json

# Expose port
EXPOSE 3000


# Serve dist/ on port 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
