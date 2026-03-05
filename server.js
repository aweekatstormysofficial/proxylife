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

// Proxy middleware
app.use(
  '/proxy',
  createProxyMiddleware({
    router: (req) => {
      let targetUrl = req.query.url || req.path.replace('/proxy/', '');
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = 'https://' + targetUrl;
      }
      return targetUrl;
    },
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/proxy/, ''),
    onError: (err, req, res) => {
      res.status(500).json({
        error: 'Proxy error',
        message: err.message
      });
    }
  })
);

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🌐 ProxyLife is running!`);
  console.log(`📍 Open: http://localhost:${PORT}`);
  console.log(`\n✨ Ready to proxy any website!\n`);
});
