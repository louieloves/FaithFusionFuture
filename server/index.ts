import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();
  
  // Basic middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom',
    root: path.join(__dirname, '../client')
  });

  // API routes first
  app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Faith Fusion Youth App is running!' });
  });

  // Use Vite's connect instance as middleware (this handles React app)
  app.use(vite.middlewares);

  // Fallback handler for SPA routing
  app.use('*', async (req, res, next) => {
    const url = req.originalUrl;
    
    try {
      // Always serve index.html for non-API routes
      const template = await vite.transformIndexHtml(url, 
        `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/vite.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Faith Fusion Youth App</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`
      );
      
      res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
    } catch (e) {
      const error = e as Error;
      vite.ssrFixStacktrace(error);
      next(error);
    }
  });

  const port = parseInt(process.env.PORT || '3000', 10);
  
  app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Faith Fusion Youth App running on http://localhost:${port}`);
  });
}

createServer().catch(err => {
  console.error('Error starting server:', err);
  process.exit(1);
});