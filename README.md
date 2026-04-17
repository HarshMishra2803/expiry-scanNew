# ExpiriTrack: AI Med Scan

A sophisticated computer vision application for detecting expired pharmaceutical products and automated inventory management.

## Features
- **AI Scanning**: Real-time camera or image upload analysis using Computer Vision core.
- **Expiry Detection**: Automatically identifies product names and expiry dates.
- **Inventory Registry**: Categorizes items as valid, expiring soon, or expired.
- **Editorial Aesthetic**: High-end minimalist design optimized for both desktop and mobile.

## Built With
- **React 19** + **Vite 6**
- **Tailwind CSS 4** (Editorial Aesthetic)
- **Computer Vision Analysis** (GenAI Vision model)
- **Express** (Full-stack ready)
- **Framer Motion**

## Deployment to Render

1. **Connect Repository**: Link your GitHub repository to Render.
2. **Select Web Service**: Choose "Create Web Service".
3. **Environment Variables**:
   - `GEMINI_API_KEY`: Your Google AI Studio API key.
   - `NODE_ENV`: `production`
4. **Build & Start Command**:
   - Build Command: `npm run build`
   - Start Command: `npm start`

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file and add your `GEMINI_API_KEY`.
3. Start the development server:
   ```bash
   npm run dev
   ```

## License
Apache-2.0
