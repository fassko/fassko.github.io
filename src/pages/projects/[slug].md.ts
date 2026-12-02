import type { APIRoute } from 'astro';
import { projectPages, type CaseStudyProject } from '@/data/projects';
import { markdownResponse, projectMarkdown } from '@/utils/markdown';

export const prerender = true;

export function getStaticPaths() {
  return projectPages().map((project) => ({ params: { slug: project.slug }, props: { project } }));
}

export const GET: APIRoute = ({ props }) =>
  markdownResponse(projectMarkdown((props as { project: CaseStudyProject }).project));
