import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { markdownResponse, postMarkdown } from '@/utils/markdown';
import { postSlug } from '@/utils/post';

export const prerender = true;

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map((post) => ({ params: { slug: postSlug(post) }, props: { post } }));
}

export const GET: APIRoute = ({ props }) =>
  markdownResponse(postMarkdown((props as { post: CollectionEntry<'blog'> }).post));
