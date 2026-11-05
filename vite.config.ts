import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv} from 'vite';
import bodyParser from 'body-parser';
import { MercadoPagoConfig, Preference } from 'mercadopago';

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
          
          server.middlewares.use('/api/save-token', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end('Method Not Allowed');
              return;
            }

            try {
              const { token } = (req as any).body;
              
              if (!token || token.trim() === '') {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Token is required' }));
                return;
              }

              const envPath = path.join(process.cwd(), '.env');
              let envContent = '';
              if (fs.existsSync(envPath)) {
                envContent = fs.readFileSync(envPath, 'utf8');
              }
              
              // Replace or append token
              if (envContent.includes('MERCADOPAGO_ACCESS_TOKEN')) {
                envContent = envContent.replace(
                  /MERCADOPAGO_ACCESS_TOKEN\s*=\s*".*"/g,
                  `MERCADOPAGO_ACCESS_TOKEN="${token}"`
                ).replace(
                  /MERCADOPAGO_ACCESS_TOKEN\s*=\s*'.*'/g,
                  `MERCADOPAGO_ACCESS_TOKEN="${token}"`
                ).replace(
                  /MERCADOPAGO_ACCESS_TOKEN\s*=\s*[^'\s\r\n]+/g,
                  `MERCADOPAGO_ACCESS_TOKEN="${token}"`
                );
              } else {
                envContent += `\nMERCADOPAGO_ACCESS_TOKEN="${token}"\n`;
              }
              
              fs.writeFileSync(envPath, envContent, 'utf8');
              
              // Update in memory for live session
              env.MERCADOPAGO_ACCESS_TOKEN = token;
              process.env.MERCADOPAGO_ACCESS_TOKEN = token;
              
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (err: any) {
              console.error('Error saving token:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
            }
          });
          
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
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
