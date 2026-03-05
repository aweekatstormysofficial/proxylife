import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { serveDir } from "https://deno.land/std@0.208.0/http/file_server.ts";

const handler = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // Handle proxy requests
  if (pathname.startsWith("/proxy/")) {
    let targetUrl = pathname.replace("/proxy/", "");
    
    // Decode URL if needed
    try {
      targetUrl = decodeURIComponent(targetUrl);
    } catch (e) {
      // URL might not be encoded, continue
    }

    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      targetUrl = "https://" + targetUrl;
    }

    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: new Headers(req.headers),
        body: ["GET", "HEAD"].includes(req.method) ? undefined : req.body,
      });

      const headers = new Headers(response.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: headers,
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ error: "Proxy error", message: error.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }

  // Handle query parameter proxy
  if (pathname === "/proxy" && url.searchParams.has("url")) {
    let targetUrl = url.searchParams.get("url") || "";

    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      targetUrl = "https://" + targetUrl;
    }

    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: new Headers(req.headers),
        body: ["GET", "HEAD"].includes(req.method) ? undefined : req.body,
      });

      const headers = new Headers(response.headers);
      headers.set("Access-Control-Allow-Origin", "*");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: headers,
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ error: "Proxy error", message: error.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }

  // Serve static files (index.html, etc.)
  return serveDir(req, {
    fsRoot: ".",
    showIndex: true,
  });
};

serve(handler, { port: 8000 });
