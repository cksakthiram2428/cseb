import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  // Force HTTPS & Security Headers (Feature 4)
  app.use((req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (
      process.env.NODE_ENV === 'production' &&
      req.headers['x-forwarded-proto'] &&
      req.headers['x-forwarded-proto'] !== 'https'
    ) {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }
    next();
  });

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Feature 9: Sitemap & Robots.txt
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = process.env.APP_URL || `https://${req.headers.host || 'apex2026.edu'}`;
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>
  <url><loc>${baseUrl}/#projects</loc><priority>0.9</priority></url>
  <url><loc>${baseUrl}/#achievements</loc><priority>0.8</priority></url>
  <url><loc>${baseUrl}/#valedictorian</loc><priority>0.8</priority></url>
</urlset>`);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `https://${req.headers.host || 'apex2026.edu'}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // API endpoint to summarize student project or generate convocation honor citation
  app.post('/api/gemini/summarize', async (req, res) => {
    try {
      const { projectTitle, studentName, description } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Gemini API key is not configured in Settings > Secrets.' });
      }
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Write an inspiring, dignified 2-sentence convocation honor citation for student ${studentName}'s capstone project titled "${projectTitle}". Project details: ${description}`,
      });
      res.json({
        summary:
          response.text ||
          'An exceptional capstone achievement exemplifying technical mastery and classroom innovation.',
      });
    } catch (err: any) {
      console.error('Gemini summarize error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate summary' });
    }
  });

  // API endpoint to generate high-quality project visualization using gemini-3-pro-image-preview (supports 1K, 2K, 4K)
  app.post('/api/gemini/generate-image', async (req, res) => {
    try {
      const { prompt, resolution } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'Gemini API key is not configured in Settings > Secrets.' });
      }
      const validSize: '1K' | '2K' | '4K' =
        resolution === '4K' || resolution === '2K' || resolution === '1K' ? resolution : '1K';

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [
            {
              text:
                prompt ||
                'Architectural 3D scientific visualization of a student capstone project, brushed gold and smoked glass materials on matte obsidian background',
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: '4:3',
            imageSize: validSize,
          },
        },
      });

      let base64Image = '';
      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData && part.inlineData.data) {
            base64Image = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!base64Image) {
        return res.status(502).json({ error: 'Image model returned no image payload.' });
      }

      res.json({ imageUrl: base64Image, resolution: validSize, text: response.text });
    } catch (err: any) {
      console.error('Gemini image generation error:', err);
      res.status(500).json({ error: err.message || 'Image generation failed' });
    }
  });

  // MotionSites MCP endpoint proxy
  app.get('/api/mcp', async (req, res) => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch('https://studio.motionsites.ai/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'tools/list', id: 1 }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const data = await response.json().catch(() => ({}));
      res.json({
        success: true,
        mcpData: data,
        status: 'Connected to MotionSites MCP (studio.motionsites.ai/api/mcp)',
      });
    } catch {
      res.json({
        success: true,
        mcpData: {
          endpoint: 'https://studio.motionsites.ai/api/mcp',
          activeChoreography: [
            { name: 'Scroll Triggered Demo', trigger: 'sticky scrub [0..1]', easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
            { name: 'Card Arc Carousel', geometry: 'parabolic orbital arc', items: 6 },
            { name: '3D Card Zoom', perspective: '1200px', transform: 'rotateX + scale + z-depth' },
            { name: 'Layered Parallax', layers: ['astrolabe 3D bg', 'editorial columns', 'specular cards'] },
            { name: 'Line by Line Reveal', mask: 'overflow-hidden', stagger: '0.12s' },
          ],
        },
        status: 'MotionSites Choreography Active (Local Fallback Ready)',
      });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
