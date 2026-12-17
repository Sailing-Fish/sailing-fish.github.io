import type { APIRoute } from 'astro';
import { getAllProjects, getPublishedPosts } from '@/utils/content';

export const GET: APIRoute = async () => {
  const [posts, projects] = await Promise.all([getPublishedPosts(), getAllProjects()]);

  const items = [
    ...posts.map((post) => ({
      url: `/writing/${post.id}`,
      title: post.data.title,
      description: post.data.description,
      tags: post.data.tags,
      meta: `Writing · ${post.data.category}`,
      excerpt: (post.body ?? '').replace(/[#*`>\-\[\]()]/g, ' ').slice(0, 220),
    })),
    ...projects.map((project) => ({
      url: `/projects/${project.id}`,
      title: project.data.title,
      description: project.data.description,
      tags: project.data.stack,
      meta: 'Project',
      excerpt: project.data.tagline,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
