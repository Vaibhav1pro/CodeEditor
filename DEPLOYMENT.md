# 🚀 Deployment Guide

## Frontend Deployment (Vercel)

### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

### Step 2: Deploy Frontend
```bash
cd client
vercel --prod
```

### Step 3: Configure Environment
- In Vercel dashboard, add environment variable:
  - `VITE_SOCKET_URL`: Your backend URL (e.g., `https://your-backend.railway.app`)

## Backend Deployment (Railway)

### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
```

### Step 2: Login to Railway
```bash
railway login
```

### Step 3: Deploy Backend
```bash
cd server
railway init
railway up
```

### Step 4: Configure Environment
- In Railway dashboard, add environment variables:
  - `NODE_ENV`: `production`
  - `PORT`: `3001`

## Alternative: Heroku Deployment

### Backend (Heroku)
```bash
cd server
heroku create your-app-name
heroku config:set NODE_ENV=production
git push heroku main
```

## Post-Deployment Steps

### 1. Update CORS Settings
In `server/server.js`, update the CORS origin:
```javascript
origin: ["https://your-frontend-url.vercel.app"]
```

### 2. Update Frontend Socket URL
In `client/.env.production`:
```
VITE_SOCKET_URL=https://your-backend-url.railway.app
```

### 3. Redeploy Both Services
```bash
# Frontend
cd client && vercel --prod

# Backend  
cd server && railway up
```

## 🌐 Access Your App

- Frontend: `https://your-app-name.vercel.app`
- Backend: `https://your-app-name.railway.app`

## 🔧 Troubleshooting

### Socket Connection Issues
- Check CORS settings in backend
- Verify environment variables
- Ensure both services are running

### Code Execution Issues
- Railway includes Node.js, Python, g++, Java by default
- If compilers are missing, consider using Docker deployment

## 🐳 Docker Alternative

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN apk add --no-cache python3 g++ javac
EXPOSE 3001
CMD ["node", "server.js"]
```

## 📋 Deployment Checklist

- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Railway/Heroku
- [ ] Environment variables configured
- [ ] CORS settings updated
- [ ] Socket connection tested
- [ ] Code execution tested
- [ ] Multi-file functionality tested
