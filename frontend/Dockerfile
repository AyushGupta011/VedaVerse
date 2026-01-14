FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with legacy peer deps
RUN npm install --legacy-peer-deps

# Copy source
COPY . .

# Build the app
RUN npm run build

# Expose dev port (for dev) or use serve for production
EXPOSE 5173

CMD ["npm", "run", "dev"]
