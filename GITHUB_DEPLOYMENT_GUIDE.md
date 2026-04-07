# 🚀 GitHub Deployment Guide

## 📋 Step-by-Step Instructions

### 1. 🎯 Create GitHub Repository

1. **Go to GitHub**: https://github.com
2. **Click "New repository"** (green button)
3. **Repository name**: `collaborative-code-editor`
4. **Description**: `Real-Time Collaborative Code Editor with VS Code-like interface`
5. **Make it Public** ✅
6. **Don't initialize with README** (we already have one)
7. **Click "Create repository"**

### 2. 📤 Push to GitHub

```bash
# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/collaborative-code-editor.git

# Push to GitHub
git push -u origin main
```

### 3. 🌐 Deploy Frontend (Vercel)

#### Method 1: Vercel CLI (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy from client folder
cd client
vercel --prod
```

#### Method 2: Vercel Dashboard
1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Select `client` folder as root directory
5. Click "Deploy"

### 4. 🚀 Deploy Backend (Railway)

#### Method 1: Railway CLI (Recommended)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Deploy from server folder
cd server
railway init
railway up
```

#### Method 2: Railway Dashboard
1. Go to https://railway.app
2. Click "New Project"
3. Deploy from GitHub
4. Select your repository
5. Set root directory to `server`

### 5. ⚙️ Configure Environment Variables

#### Vercel (Frontend)
1. Go to your Vercel project dashboard
2. Click "Settings" → "Environment Variables"
3. Add variable:
   - **Name**: `VITE_SOCKET_URL`
   - **Value**: `https://your-backend-url.railway.app`

#### Railway (Backend)
1. Go to your Railway project dashboard
2. Click "Settings" → "Variables"
3. Add variables:
   - **Name**: `NODE_ENV`
   - **Value**: `production`
   - **Name**: `PORT`
   - **Value**: `3001`

### 6. 🔄 Update CORS Settings

In `server/server.js`, update the CORS origin:
```javascript
origin: ["https://your-frontend-url.vercel.app"]
```

### 7. 📝 Update README

Update the README.md file with your actual URLs:
```markdown
## 🚀 Live Demo

[**Live Demo**](https://your-app.vercel.app) - Deployed on Vercel
```

### 8. 🚀 Final Deployment

```bash
# Push changes to GitHub
git add .
git commit -m "Configure production deployment"
git push origin main

# Redeploy both services
# Frontend
vercel --prod

# Backend
railway up
```

## 🎯 Quick Commands Summary

```bash
# 1. GitHub Setup
git remote add origin https://github.com/YOUR_USERNAME/collaborative-code-editor.git
git push -u origin main

# 2. Frontend Deployment (Vercel)
cd client
vercel --prod

# 3. Backend Deployment (Railway)
cd ../server
railway up

# 4. Update environment variables in dashboards
# 5. Update CORS settings
# 6. Redeploy
```

## 🔗 Important Links

- **GitHub**: https://github.com/YOUR_USERNAME/collaborative-code-editor
- **Vercel**: https://vercel.com
- **Railway**: https://railway.app
- **Live Demo**: https://your-app.vercel.app

## 🎨 Customization Tips

### Add Custom Domain
1. **Vercel**: Dashboard → Domains → Add custom domain
2. **Railway**: Settings → Networking → Add custom domain

### Add Analytics
1. **Google Analytics**: Add to client/public/index.html
2. **Vercel Analytics**: Enabled by default

### Add Monitoring
1. **Railway**: Built-in logs and metrics
2. **Vercel**: Built-in analytics and logs

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**: Update CORS origin in server.js
2. **Socket Connection**: Check environment variables
3. **Build Errors**: Check package.json dependencies
4. **Deployment Failures**: Check logs in Vercel/Railway dashboards

### Debug Commands
```bash
# Check build locally
cd client && npm run build

# Check server locally
cd server && node server.js

# Check environment variables
echo $VITE_SOCKET_URL
```

## 🎉 Success Checklist

- [ ] GitHub repository created and pushed
- [ ] Frontend deployed on Vercel
- [ ] Backend deployed on Railway
- [ ] Environment variables configured
- [ ] CORS settings updated
- [ ] README updated with live demo URL
- [ ] Both services working and connected
- [ ] Real-time collaboration tested
- [ ] Code execution tested
- [ ] Terminal commands working

---

🎊 **Congratulations! Your collaborative code editor is now live!** 🎊
