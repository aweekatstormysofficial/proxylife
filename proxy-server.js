const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse URL from query parameter
app.use((req, res, next) => {
  // Support both /proxy?url=... and /proxy/... patterns
  if (req.path === '/proxy' && req.query.url) {
    req.targetUrl = req.query.url;
  } else if (req.path.startsWith('/proxy/')) {
    // Extract URL from path: /proxy/https://example.com
    req.targetUrl = req.path.replace('/proxy/', '');
  }
  next();
});

// Proxy middleware for /proxy/* routes
app.use(
  '/proxy',
  createProxyMiddleware({
    router: (req) => {
      if (req.targetUrl) {
        // Ensure URL has protocol
        let targetUrl = req.targetUrl;
        if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
          targetUrl = 'https://' + targetUrl;
        }
        return targetUrl;
      }
      return 'http://localhost:3000';
    },
    changeOrigin: true,
    pathRewrite: (path) => {
      // Remove /proxy prefix from the path
      return path.replace(/^\/proxy/, '');
    },
    onError: (err, req, res) => {
      res.status(500).json({
        error: 'Proxy error',
        message: err.message
      });
    }
  })
);

// Home page with instructions
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Web Proxy</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        input { width: 100%; padding: 10px; font-size: 16px; margin: 10px 0; box-sizing: border-box; }
        button { padding: 10px 20px; font-size: 16px; cursor: pointer; background: #007bff; color: white; border: none; border-radius: 4px; }
        button:hover { background: #0056b3; }
        .info { background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0; }
        code { background: #e9ecef; padding: 2px 6px; border-radius: 3px; }
      </style>
    </head>
    <body>
      <h1>Web Proxy</h1>
      <div class="info">
        <p>Enter a website URL to access it through this proxy:</p>
        <form onsubmit="proxyUrl(event)">
          <input type="text" id="urlInput" placeholder="example.com or https://example.com" required>
          <button type="submit">Go</button>
        </form>
      </div>
      <div class="info">
        <h3>Usage Methods:</h3>
        <p><strong>Method 1:</strong> Use the form above</p>
        <p><strong>Method 2:</strong> Direct URL: <code>/proxy/https://example.com</code></p>
        <p><strong>Method 3:</strong> Query parameter: <code>/proxy?url=https://example.com</code></p>
      </div>
      <script>
        function proxyUrl(e) {
          e.preventDefault();
          let targetUrl = document.getElementById('urlInput').value;
          if (!targetUrl.startsWith('http')) {
            targetUrl = 'https://' + targetUrl;
          }
          window.location.href = '/proxy/' + targetUrl;
        }
      </script>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Web proxy running on http://localhost:${PORT}`);
  console.log(`Access websites via: http://localhost:${PORT}/proxy/https://example.com`);
});
