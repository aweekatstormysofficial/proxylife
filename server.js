import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use(cors());

// Serve static files
app.use(express.static(__dirname));

// Proxy middleware with better configuration
app.use(
  '/proxy',
  createProxyMiddleware({
    router: (req) => {
      let targetUrl = req.query.url || req.path.replace('/proxy/', '');
      
      // Decode URL
      try {
        targetUrl = decodeURIComponent(targetUrl);
      } catch (e) {
        // URL might not be encoded
      }
      
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = 'https://' + targetUrl;
      }
      
      console.log('Proxying to:', targetUrl);
      return targetUrl;
    },
    changeOrigin: true,
    pathRewrite: (path) => {
      const newPath = path.replace(/^\/proxy/, '');
      return newPath || '/';
    },
    onProxyReq: (proxyReq, req, res) => {
      // Remove host header to let the target set it
      proxyReq.removeHeader('host');
    },
    onError: (err, req, res) => {
      console.error('Proxy error:', err);
      res.status(500).json({
        error: 'Proxy error',
        message: err.message,
        details: err.toString()
      });
    },
    logLevel: 'debug'
  })
);

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`\n🌐 ProxyLife is running!`);
  console.log(`📋 Open: http://localhost:${PORT}`);
  console.log(`\n✨ Ready to proxy any website!\n`);
});
