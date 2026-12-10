import { defineConfig, loadEnv } from 'vite';
import githubHandler from './api/github.js';
import leetcodeHandler from './api/leetcode.js';

function codingCityApiPlugin() {
  const attach = (middlewares) => {
    const safeInvoke = (fn) => (req, res) => {
      Promise.resolve(fn(req, res)).catch((err) => {
        if (!res.writableEnded) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ source: 'unavailable', error: err?.message || 'Internal handler error' }));
        }
      });
    };
    middlewares.use('/api/github', safeInvoke(githubHandler));
    middlewares.use('/api/leetcode', safeInvoke(leetcodeHandler));
  };

  return {
    name: 'coding-city-api-middleware',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GITHUB_TOKEN && !process.env.GITHUB_TOKEN) {
    process.env.GITHUB_TOKEN = env.GITHUB_TOKEN;
  }

  return {
    plugins: [codingCityApiPlugin()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('node_modules/three/examples')) return 'vendor-three-extras';
            if (id.includes('node_modules/three')) return 'vendor-three';
            if (id.includes('node_modules/gsap')) return 'vendor-gsap';
            if (id.includes('node_modules/matter-js')) return 'vendor-matter';
            return 'vendor';
          },
        },
      },
    },
  };
});
