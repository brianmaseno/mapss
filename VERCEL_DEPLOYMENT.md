# Vercel Deployment Guide for Wazey 🚀

Deploy your Waze-like navigation app to Vercel in minutes!

## 🎯 Easiest Method: Deploy via Vercel Dashboard

### Step 1: Go to Vercel
1. Visit **https://vercel.com**
2. Sign in with **GitHub**

### Step 2: Import Your Project
1. Click **"Add New..."** → **"Project"**
2. Select **"mapss"** from your repositories
3. Click **"Import"**

### Step 3: Deploy
1. Click **"Deploy"** 
2. Wait 1-2 minutes ⏳

### Step 4: Add Your API Keys After Deployment

**Option A: Using Vercel CLI** (Recommended)
```powershell
# Install Vercel CLI globally
npm install -g vercel

# Navigate to project
cd C:\Users\Administrator\Desktop\personal\wazey

# Login
vercel login

# Link to your deployed project
vercel link

# Upload your config.js file
vercel --prod
```

When prompted, make sure your local `config.js` is present (it contains your API keys).

**Option B: Manual File Upload**
1. In Vercel dashboard, go to your project
2. Click **"Settings"** → **"Environment Variables"**
3. You can add a custom file or use environment variables

**Option C: Temporarily Commit config.js**
If you want a quick deploy:
1. Copy your `config.js` to a safe location
2. Temporarily remove `config.js` from `.gitignore`
3. Commit and push
4. After deployment, revert the changes

## 📱 Your Live App

After deployment, your app will be live at:
**https://mapss-[username].vercel.app**

Test all features:
- ✅ Real-time location tracking
- ✅ Turn-by-turn navigation  
- ✅ Traffic visualization
- ✅ 3D map view
- ✅ Hazard reporting

## 🔧 Alternative: Using Vercel CLI

```powershell
# Install Vercel CLI
npm install -g vercel

# Deploy
cd C:\Users\Administrator\Desktop\personal\wazey
vercel

# Deploy to production
vercel --prod
```

The CLI will automatically upload your `config.js` if it exists locally!

## 🌐 Custom Domain

To add your own domain:
1. Go to Project Settings → Domains
2. Add your domain
3. Follow DNS configuration steps

## 🔄 Automatic Deployments

Every time you push to GitHub, Vercel automatically deploys:
```powershell
git add .
git commit -m "Update feature"
git push origin main
# Vercel auto-deploys! 🎉
```

## 🐛 Troubleshooting

### Map Not Loading
- Check browser console for API key errors
- Verify `config.js` exists in deployment
- Try redeploying with `vercel --prod`

### API Keys Not Working
- Make sure your local `config.js` has the correct Azure Maps keys
- Redeploy using Vercel CLI which uploads local files

## 🎉 Done!

Your navigation app is now live and accessible worldwide!

Share your link and start navigating! 🗺️✨
