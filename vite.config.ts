import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv} from 'vite';
import bodyParser from 'body-parser';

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

            // Same code as the Vercel function (api/create-preference.ts). Loaded
            // through Vite so price edits apply without restarting the server.
            try {
              const { createCheckout } = await server.ssrLoadModule('/server/checkout.ts') as typeof import('./server/checkout');
              const { status, body } = await createCheckout((req as any).body, {
                accessToken: env.MERCADOPAGO_ACCESS_TOKEN || process.env.MERCADOPAGO_ACCESS_TOKEN,
                appUrl: env.APP_URL,
                localDev: true
              });

              res.statusCode = status;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(body));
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
