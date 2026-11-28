import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv} from 'vite';
import bodyParser from 'body-parser';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import type { IncomingMessage, ServerResponse } from 'http';

// ---------------------------------------------------------------------------
// Guards for the dev-only /api routes.
//
// These routes exist only inside the Vite dev server (the production build is
// static), but /api/save-token writes the MercadoPago access token into .env,
// so it is guarded like a real backend endpoint. Note that middlewares added in
// `configureServer` run *before* Vite's own CORS and allowed-hosts checks, so
// none of Vite's built-in protections apply here.
// ---------------------------------------------------------------------------

const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

// MercadoPago access tokens look like `TEST-…` / `APP_USR-…` followed by
// digits, hex and dashes. Allowing only that alphabet means the value can't
// break out of its quoted .env line: no quotes, newlines, `#`, `$` (dotenv
// expansion) or backslashes.
const TOKEN_PATTERN = /^(?:TEST|APP_USR)-[A-Za-z0-9_-]+$/;
const TOKEN_MAX_LENGTH = 256;

const ENV_TOKEN_LINE = /^\s*(?:export\s+)?MERCADOPAGO_ACCESS_TOKEN\s*=/;

function isLoopbackAddress(address: string | undefined): boolean {
  if (!address) return false;
  return address === '::1' || address.startsWith('127.') || address.startsWith('::ffff:127.');
}

function hasJsonContentType(req: IncomingMessage): boolean {
  const type = req.headers['content-type']?.split(';')[0].trim().toLowerCase();
  return type === 'application/json';
}

// The Origin (or the Referer, when a browser leaves Origin out) must be this
// dev server reached through a loopback hostname. Comparing against the port
// the request actually arrived on keeps this correct if Vite falls back from
// 3000 to another port, and rejects DNS-rebinding pages (Origin: evil.example).
function isSameLoopbackOrigin(req: IncomingMessage): boolean {
  const source = req.headers.origin ?? req.headers.referer;
  if (!source) return false;

  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  const port = url.port || (url.protocol === 'https:' ? '443' : '80');
  return LOOPBACK_HOSTNAMES.has(url.hostname) && port === String(req.socket.localPort);
}

function parseToken(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const token = value.trim();
  if (token.length === 0 || token.length > TOKEN_MAX_LENGTH) return null;
  return TOKEN_PATTERN.test(token) ? token : null;
}

// Rewrites every MERCADOPAGO_ACCESS_TOKEN line (or appends one), leaving all
// other lines and the file's line endings as they were.
function writeTokenToEnvFile(envPath: string, token: string): void {
  const current = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const eol = current.includes('\r\n') ? '\r\n' : '\n';
  const tokenLine = `MERCADOPAGO_ACCESS_TOKEN="${token}"`;

  let found = false;
  const lines = (current === '' ? [] : current.split(/\r?\n/)).map((line) => {
    if (!ENV_TOKEN_LINE.test(line)) return line;
    found = true;
    return tokenLine;
  });

  if (!found) {
    // Insert before the empty string that a trailing newline leaves behind.
    if (lines.length > 0 && lines[lines.length - 1] === '') {
      lines.splice(lines.length - 1, 0, tokenLine);
    } else {
      lines.push(tokenLine);
    }
  }

  let next = lines.join(eol);
  if (!next.endsWith(eol)) next += eol;
  fs.writeFileSync(envPath, next, 'utf8');
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'mercado-pago-api',
        configureServer(server) {
          // Parse JSON body
          server.middlewares.use(bodyParser.json());
          
          // Writes the MercadoPago token to .env. Only the browser on this
          // machine may call it, even when the server is bound to the LAN
          // (`npm run dev:lan`). Never log the token value.
          server.middlewares.use('/api/save-token', async (req, res) => {
            if (!isLoopbackAddress(req.socket.remoteAddress)) {
              sendJson(res, 403, { error: 'Solo se puede configurar el token desde esta computadora (localhost).' });
              return;
            }

            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.setHeader('Allow', 'POST');
              res.end('Method Not Allowed');
              return;
            }

            if (!hasJsonContentType(req)) {
              sendJson(res, 415, { error: 'Content-Type debe ser application/json.' });
              return;
            }

            if (!isSameLoopbackOrigin(req)) {
              sendJson(res, 403, { error: 'Origen no permitido.' });
              return;
            }

            const token = parseToken((req as IncomingMessage & { body?: { token?: unknown } }).body?.token);
            if (!token) {
              sendJson(res, 400, {
                error: `Token inválido: debe comenzar con "TEST-" o "APP_USR-", tener hasta ${TOKEN_MAX_LENGTH} caracteres y contener solo letras, números, "-" o "_".`,
              });
              return;
            }

            try {
              writeTokenToEnvFile(path.join(process.cwd(), '.env'), token);

              // Update in memory for live session
              env.MERCADOPAGO_ACCESS_TOKEN = token;
              process.env.MERCADOPAGO_ACCESS_TOKEN = token;

              sendJson(res, 200, { success: true });
            } catch (err: any) {
              console.error('Error saving token:', err);
              sendJson(res, 500, { error: err.message || 'Internal Server Error' });
            }
          });

          // Creates a checkout preference with the saved token. Deliberately
          // NOT loopback-only: with `npm run dev:lan` a phone on the LAN has
          // to reach it to test checkout, and it neither reveals nor changes
          // the token. With plain `npm run dev` the LAN can't reach it at all.
          server.middlewares.use('/api/create-preference', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end('Method Not Allowed');
              return;
            }

            try {
              const { items, dolarBlue } = (req as any).body;
              
              // Read from env.MERCADOPAGO_ACCESS_TOKEN first, fall back to process.env
              const accessToken = env.MERCADOPAGO_ACCESS_TOKEN || process.env.MERCADOPAGO_ACCESS_TOKEN;
              
              if (!accessToken || accessToken.trim() === '') {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'No token configured', fallback: true }));
                return;
              }
              
              const client = new MercadoPagoConfig({ accessToken });
              const preference = new Preference(client);

              const appUrl = env.APP_URL || 'http://localhost:3000';
              const isSecure = appUrl.startsWith('https://');

              const getCallbackUrl = (status: string) => {
                const targetUrl = `${appUrl}/?status=${status}`;
                if (isSecure) return targetUrl;
                return `https://httpbin.org/redirect-to?url=${encodeURIComponent(targetUrl)}`;
              };

              const result = await preference.create({
                body: {
                  items: items.map((item: any) => ({
                    id: item.id,
                    title: item.name,
                    quantity: 1,
                    unit_price: Number((item.price * dolarBlue).toFixed(2)),
                    currency_id: 'ARS'
                  })),
                  back_urls: {
                    success: getCallbackUrl('success'),
                    failure: getCallbackUrl('failure'),
                    pending: getCallbackUrl('pending')
                  },
                  auto_return: 'approved'
                }
              });

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ init_point: result.init_point }));
            } catch (err: any) {
              console.error('Error creating preference:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
            }
          });
        }
      }
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Host binding decision: by default the dev server listens on loopback
      // only, so no other device can reach it or its /api routes. Phone
      // testing on the LAN is opt-in with `npm run dev:lan` (`--host=0.0.0.0`,
      // which overrides this value). In that mode the loopback check on
      // /api/save-token is what stops LAN devices from replacing the
      // MercadoPago token. 127.0.0.1 rather than 'localhost' because Node on
      // Windows resolves 'localhost' to ::1 first and would bind IPv6 only.
      host: '127.0.0.1',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
