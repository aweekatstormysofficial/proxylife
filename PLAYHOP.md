# PlayHop Configuration

PlayHop is a cloud gaming platform. To deploy ProxyLife on PlayHop:

## Setup Instructions

1. **Go to [playhop.com](https://playhop.com)**

2. **Create a new project:**
   - Click "New Project"
   - Select "Web App" or "Node.js"
   - Connect your GitLab repository

3. **Configure the build:**
   - Build command: `npm install`
   - Start command: `npm start`
   - Port: `3000`

4. **Deploy:**
   - PlayHop auto-detects Node.js from package.json
   - Installs dependencies
   - Runs `npm start`
   - Your proxy is live!

## What PlayHop Provides

- Free cloud hosting
- Auto-scaling
- Custom domain support
- Easy deployment from GitLab
- No credit card required

## Access Your App

Once deployed, PlayHop gives you a URL like:
```
https://proxylife.playhop.io
```

Your proxy will be fully functional with the beautiful UI!

## Troubleshooting

If PlayHop doesn't auto-detect:
1. Make sure `package.json` has `"start": "node server.js"`
2. Ensure `server.js` is in the root directory
3. Check that port is set to 3000

## Files PlayHop Uses

- `package.json` - Dependencies and scripts
- `server.js` - Node.js server
- `index.html` - Web UI
- `proxy-server.js` - Proxy logic (optional, using server.js instead)
