# Astrotalk Docker Setup

This Docker configuration sets up a complete development environment for the Astrotalk application with:
- **Backend**: Node.js/Express API server
- **Frontend**: React/Vite dev server
- **Database**: MongoDB with persistent storage
- **Networking**: All services on a shared bridge network

## Quick Start

### Prerequisites
- Docker Desktop installed and running
- Environment variables file (`.env.docker`)

### 1. Create Environment File

Create a `.env.docker` file in the root directory with your secrets:

```bash
cp .env.example .env.docker
# Edit .env.docker with your actual values
```

Example `.env.docker`:
```
GOOGLE_CLIENT_ID=your_google_client_id
JWT_SECRET=your_jwt_secret
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 2. Build and Run with Docker Compose

**Start all services:**
```bash
docker-compose up --build
```

**Start in background:**
```bash
docker-compose up -d --build
```

**View logs:**
```bash
docker-compose logs -f
```

**View specific service logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### 3. Access Services

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: mongodb://root:rootpassword@localhost:27017/astrotalk

## Individual Commands

### Build Images

```bash
# Build backend image
docker build -t astrotalk-backend:latest ./backend

# Build frontend image
docker build -t astrotalk-frontend:latest ./frontend
```

### Run Containers

```bash
# Backend only
docker run -p 5000:5000 \
  -e MONGODB_URI=mongodb://root:rootpassword@localhost:27017/astrotalk \
  -e CLIENT_URL=http://localhost:5173 \
  astrotalk-backend:latest

# Frontend only
docker run -p 5173:5173 \
  -e VITE_API_URL=http://localhost:5000 \
  astrotalk-frontend:latest
```

### Manage Containers

```bash
# List running containers
docker ps

# Stop all services
docker-compose down

# Remove volumes (clears MongoDB data)
docker-compose down -v

# Rebuild images without cache
docker-compose build --no-cache

# Update a single service
docker-compose up -d --build backend
```

## Production Deployment

For production, use the multi-stage Dockerfile:

```bash
# Build production image
docker build -t astrotalk-backend:prod -f backend/Dockerfile.prod ./backend
```

## Troubleshooting

**Port already in use:**
```bash
# Kill process using port 5000 (Linux/Mac)
lsof -ti:5000 | xargs kill -9

# For Windows, use:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**MongoDB connection refused:**
- Ensure MongoDB container is healthy: `docker-compose ps`
- Check MongoDB logs: `docker-compose logs mongodb`
- Wait 10-15s for MongoDB to initialize

**Frontend not connecting to backend:**
- Ensure `VITE_API_URL=http://localhost:5000` in frontend environment
- Check CORS settings in backend

**Rebuild everything from scratch:**
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

## Environment Variables

### Backend
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: development or production
- `MONGODB_URI`: MongoDB connection string
- `CLIENT_URL`: Frontend URL for CORS
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `JWT_SECRET`: JWT signing secret

### Frontend
- `VITE_API_URL`: Backend API URL

## Notes

- Volumes are used for hot-reloading during development
- MongoDB data persists in the `mongodb_data` volume
- Change `command: npm run dev` to `command: npm start` in docker-compose.yml for production
- Use `.dockerignore` files to exclude unnecessary files from images
