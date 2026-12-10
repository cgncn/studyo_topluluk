/** Share image of every page that has no image of its own: /og.png, 1200 × 630. */
import type { APIRoute } from 'astro';
import { brandCard, pngResponse } from '../lib/og';

export const GET: APIRoute = async () => pngResponse(await brandCard(1200, 630, 320));
