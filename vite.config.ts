import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import http from 'node:http';
import https from 'node:https';

/**
 * Vite plugin that proxies /wp-proxy/<percent-encoded-url> server-side.
 * Buffers the full request body before forwarding to avoid stream issues with POST.
 */
const wpCorsProxy = {
  name: 'wp-cors-proxy',
  configureServer(server: { middlewares: { use: (path: string, fn: (req: any, res: any, next: () => void) => void) => void } }) {
    server.middlewares.use('/wp-proxy', (req, res, _next) => {
      // OPTIONS preflight — short-circuit before any async work
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        });
        res.end();
        return;
      }

      // req.url = "/<percent-encoded full target URL>"
      const encodedTarget = req.url?.slice(1) ?? '';
      let targetUrl: string;
      try {
        targetUrl = decodeURIComponent(encodedTarget);
      } catch {
        res.writeHead(400);
        res.end('Bad proxy URL');
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(targetUrl);
      } catch {
        res.writeHead(400);
        res.end('Invalid target URL: ' + targetUrl);
        return;
      }

      // Buffer the entire request body first — avoids stream-state issues with POST
      const chunks: Buffer[] = [];
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', () => {
        const body = Buffer.concat(chunks);

        const isHttps = parsed.protocol === 'https:';
        const lib = isHttps ? https : http;

        // Forward all headers, but remove browser-specific ones that break server-to-server requests
        const forwardHeaders: http.OutgoingHttpHeaders = { ...req.headers };
        delete forwardHeaders['host'];
        delete forwardHeaders['origin'];
        delete forwardHeaders['referer'];
        delete forwardHeaders['connection'];
        // Remove transfer-encoding since we're buffering (not streaming)
        delete forwardHeaders['transfer-encoding'];
        delete forwardHeaders['content-length']; // will be recalculated below
        forwardHeaders['host'] = parsed.host;
        // Only set content-length when there is a body (GET/HEAD must NOT have it)
        if (body.length > 0) {
          forwardHeaders['content-length'] = body.length;
        }

        const options: https.RequestOptions = {
          hostname: parsed.hostname,
          port: parsed.port || (isHttps ? 443 : 80),
          path: parsed.pathname + parsed.search,
          method: req.method,
          headers: forwardHeaders,
          rejectUnauthorized: false,
        };

        const proxyReq = lib.request(options, (proxyRes) => {
          const responseHeaders: http.OutgoingHttpHeaders = {
            ...proxyRes.headers,
            'access-control-allow-origin': '*',
            'access-control-allow-headers': 'Authorization, Content-Type',
          };
          // Remove transfer-encoding from response to avoid conflicts
          delete responseHeaders['transfer-encoding'];

          res.writeHead(proxyRes.statusCode ?? 200, responseHeaders);
          proxyRes.pipe(res, { end: true });
        });

        proxyReq.on('error', (err) => {
          if (!res.headersSent) res.writeHead(502);
          res.end(JSON.stringify({ message: err.message }));
        });

        if (body.length > 0) {
          proxyReq.write(body);
        }
        proxyReq.end();
      });

      req.on('error', (err: Error) => {
        if (!res.headersSent) res.writeHead(500);
        res.end(JSON.stringify({ message: err.message }));
      });
    });
  },
};

/**
 * Vite plugin that proxies /claude-api to api.anthropic.com server-side.
 * Avoids CORS — the browser never talks directly to Anthropic.
 */
const claudeProxy = {
  name: 'claude-proxy',
  configureServer(server: { middlewares: { use: (path: string, fn: (req: any, res: any, next: () => void) => void) => void } }) {
    server.middlewares.use('/claude-api', (req, res, _next) => {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        });
        res.end();
        return;
      }

      const chunks: Buffer[] = [];
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', () => {
        let body: { apiKey?: string; model?: string; max_tokens?: number; messages?: unknown[] };
        try {
          body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        } catch {
          res.writeHead(400);
          res.end('Invalid JSON body');
          return;
        }

        const { apiKey, ...anthropicBody } = body;
        if (!apiKey) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Missing apiKey' }));
          return;
        }

        const payload = Buffer.from(JSON.stringify(anthropicBody), 'utf8');
        const options: https.RequestOptions = {
          hostname: 'api.anthropic.com',
          port: 443,
          path: '/v1/messages',
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'content-length': payload.length,
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
        };

        const proxyReq = https.request(options, (proxyRes) => {
          res.writeHead(proxyRes.statusCode ?? 200, {
            'content-type': 'application/json',
            'access-control-allow-origin': '*',
          });
          proxyRes.pipe(res, { end: true });
        });

        proxyReq.on('error', (err) => {
          if (!res.headersSent) res.writeHead(502);
          res.end(JSON.stringify({ error: err.message }));
        });

        proxyReq.write(payload);
        proxyReq.end();
      });

      req.on('error', (err: Error) => {
        if (!res.headersSent) res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
      });
    });
  },
};

export default defineConfig({
  plugins: [react(), wpCorsProxy, claudeProxy],
  server: { port: 5173 },
});
