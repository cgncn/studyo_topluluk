import type { APIRoute } from 'astro';
import { pngResponse, tabIcon } from '../lib/og';

export const GET: APIRoute = async () => pngResponse(await tabIcon(48));
