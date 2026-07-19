import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for lazy loading Google GenAI
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured or is the placeholder value. Please set a valid Gemini API key in the Secrets panel.');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Endpoint to generate AI Product Descriptions
app.post('/api/generate-desc', async (req, res) => {
  try {
    const { title, category, brand, keywords } = req.body;
    
    if (!title) {
      res.status(400).json({ error: 'Product title is required' });
      return;
    }

    const ai = getAiClient();
    
    const prompt = `
      You are an expert copywriter specializing in Pakistani eCommerce.
      Generate a professional, highly-engaging product description for an online store in Pakistan.
      
      Product Details:
      - Title: ${title}
      - Category: ${category || 'General'}
      - Brand: ${brand || 'Local Brand'}
      - Key Selling Points / Keywords: ${keywords || 'High Quality, Fast Shipping'}
      
      The description should:
      1. Have a catchy, emotional opening hook suitable for Pakistani shoppers (e.g., mention premium quality, traditional roots, style statement, or modern convenience).
      2. Contain a clear list of features/benefits tailored for the local market (such as durability, fast delivery across Pakistan, perfect fit, or battery performance).
      3. Conclude with a solid call-to-action urging them to order via Cash on Delivery (COD) as it's the safest option.
      4. Be formatted in clean markdown (with headers, bullet points, and spacing). Use friendly local context if appropriate (e.g. Shalwar Kameez matching, lawn fabric quality, Hafeez Centre tech standard, heat-safe for summers, etc.). Use some elegant emojis.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Gemini API Error (Product Description):', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate product description.',
      isConfigError: error.message?.includes('GEMINI_API_KEY')
    });
  }
});

// Endpoint to generate AI Ad Copies
app.post('/api/generate-ad', async (req, res) => {
  try {
    const { title, price, audience, platform } = req.body;
    
    if (!title) {
      res.status(400).json({ error: 'Product title is required' });
      return;
    }

    const ai = getAiClient();
    const formattedPrice = price ? `Rs. ${Number(price).toLocaleString()}` : 'Special Discount Price';
    
    const prompt = `
      You are a master of digital advertising (Meta, TikTok, and Google Ads) running campaigns for Pakistani eCommerce stores.
      Generate a highly-converting, scroll-stopping ad copy for ${platform || 'Facebook'}.
      
      Product Details:
      - Title: ${title}
      - Price: ${formattedPrice}
      - Target Audience: ${audience || 'Pakistani youth, women, tech lovers'}
      - Platform: ${platform || 'Facebook/Instagram'}
      
      Specific Platform Guidelines:
      - Facebook/Instagram: Write a detailed description with a hook, pain point resolution, features, social proof template, price, and clear Cash on Delivery Call to Action, along with Meta Pixel events context. Include 3 variations of headlines.
      - TikTok: Highly energetic, punchy, brief, heavy on visual cues and sound recommendations, trending Roman-Urdu phrases if suitable (e.g., "Abhi Order Karein!", "Sasti Deal!", "Delivery Bilkul Free!").
      - Google Ads: Create 3 High-CTR Search Headlines (Max 30 chars each) and 2 Descriptions (Max 90 chars each).
      
      Format the response beautifully in markdown with separate headings. Incorporate high-performing local ecom hooks (e.g. Free Delivery, 7-Day Easy Return, Pakistan-wide COD).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Gemini API Error (Ad Copy):', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate ad copy.',
      isConfigError: error.message?.includes('GEMINI_API_KEY')
    });
  }
});

// Serve Frontend using Vite or static routing
async function initServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

initServer().catch((err) => {
  console.error('Failed to start server:', err);
});
