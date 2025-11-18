import type { VercelRequest, VercelResponse } from '@vercel/node';
import * as Canvas from 'canvas';
import { kv } from '@vercel/kv';

// Register fonts
Canvas.registerFont(`${__dirname}/../assets/ChessType.ttf`, {
  family: 'ChessType',
});
Canvas.registerFont(`${__dirname}/../assets/brandon-grotesque-light.otf`, {
  family: 'Brandon',
});

let canvas: Canvas.Canvas;
let nixieImages: Canvas.Image[] = [];

// Load nixie tube digit images
async function loadNixieImages() {
  if (nixieImages.length === 0) {
    for (let i = 0; i < 10; i++) {
      const image = await Canvas.loadImage(`${__dirname}/../assets/nixie-${i}.png`);
      nixieImages.push(image);
    }
  }
}

function generateNixieDigits(digits: number) {
  let digitArr = Array.from(`00000${digits}`.slice(-6));
  canvas = Canvas.createCanvas(522, 180);
  const ctx = canvas.getContext('2d');
  digitArr.forEach((digit, i) => {
    ctx.drawImage(nixieImages[parseInt(digit)], 87 * i, 0);
  });
}

function generateChessTypeDigits(digits: number) {
  canvas = Canvas.createCanvas(270, 90);
  const ctx = canvas.getContext('2d');
  ctx.font = '66px "ChessType"';
  ctx.fillText(`00000${digits}`.slice(-6), 0, 70);
}

function generateBrandonDigits(digits: number) {
  canvas = Canvas.createCanvas(260, 80);
  const ctx = canvas.getContext('2d');
  ctx.font = '66px "Brandon"';
  ctx.fillText(`00000${digits}`.slice(-6), 8, 65);
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  try {
    const { tagId } = req.query;
    const style = req.query.style as string;

    if (!tagId || typeof tagId !== 'string') {
      return res.status(400).send('Invalid tag ID');
    }

    // Get current count from Vercel KV (Redis)
    const currentCount = await kv.get<number>(tagId);

    // Increment count
    const newCount = (currentCount || 0) + 1;
    await kv.set(tagId, newCount);

    // Load nixie images if using nixie style
    if (style === 'nixie') {
      await loadNixieImages();
    }

    // Generate image based on style
    switch (style) {
      case 'nixie':
        generateNixieDigits(newCount);
        break;
      case 'chessType':
        generateChessTypeDigits(newCount);
        break;
      case 'brandon':
        generateBrandonDigits(newCount);
        break;
      default:
        generateChessTypeDigits(newCount);
    }

    // Convert canvas to buffer
    const bodyBuffer = canvas.toBuffer('image/png');

    // Send response
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Length', Buffer.byteLength(bodyBuffer));
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.status(200).send(bodyBuffer);
  } catch (error) {
    console.error('Error generating view counter:', error);
    res.status(500).send('Internal Server Error');
  }
}
