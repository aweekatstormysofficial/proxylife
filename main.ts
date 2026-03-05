import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';
import { serveDir } from 'https://deno.land/std@0.208.0/http/file_server.ts';

const handler = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);

  // Handle proxy requests
  if (url.pathname.startsWith('/proxy/')) {
    const targetUrl = url.pathname.replace('/proxy/', '');
    
    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: req.headers,
        body: req.method !== 'GET' && req.method !== 'HEAD' ? req.body : undefined,
      });

      const newHeaders = new Headers(response.headers);
      newHeaders.set('Access-Control-Allow-Origin', '*');
      newHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      newHeaders.set('Access-Control-Allow-Headers', 'Content-Type');

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Proxy error', message: error.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // Handle query parameter proxy
  if (url.pathname === '/proxy' && url.searchParams.has('url')) {
    const targetUrl = url.searchParams.get('url');
    
    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: req.headers,
        body: req.method !== 'GET' && req.method !== 'HEAD' ? req.body : undefined,
      });

      const newHeaders = new Headers(response.headers);
      newHeaders.set('Access-Control-Allow-Origin', '*');

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Proxy error', message: error.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // Serve static files
  return serveDir(req, {
    fsRoot: '.',
    showIndex: true,
  });
};

serve(handler, { port: 8000 });
