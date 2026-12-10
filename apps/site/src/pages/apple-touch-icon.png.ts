import type { APIRoute } from 'astro';
import { brandCard, pngResponse } from '../lib/og';

export const GET: APIRoute = async () => pngResponse(await brandCard(180, 180, 128));
