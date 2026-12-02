import type { APIRoute } from 'astro';
import { renderLlmsTxt } from '@/utils/llms';
import { markdownResponse } from '@/utils/markdown';

export const prerender = true;

/** Markdown copy of the home page: the same curated overview as /llms.txt. */
export const GET: APIRoute = async () => markdownResponse(await renderLlmsTxt());
