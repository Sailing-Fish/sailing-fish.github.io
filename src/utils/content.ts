import { getCollection, type CollectionEntry } from 'astro:content';

export type WritingEntry = CollectionEntry<'writing'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export async function getPublishedPosts(): Promise<WritingEntry[]> {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getAllProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => {
    if (a.data.order !== b.data.order) return a.data.order - b.data.order;
    return b.data.date.getTime() - a.data.date.getTime();
  });
}

export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 1;
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, ' ');
  const zhChars = (cleaned.match(/[\u4e00-\u9fa5]/g) || []).length;
  const enWords = (cleaned.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return Math.max(1, Math.ceil(zhChars / 320 + enWords / 200));
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function formatMonthDay(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}.${d}`;
}

export function groupPostsByYear(posts: WritingEntry[]): Array<{ year: number; posts: WritingEntry[] }> {
  const map = new Map<number, WritingEntry[]>();
  for (const post of posts) {
    const year = post.data.date.getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, posts: items }));
}

export interface SeriesGroup {
  name: string;
  posts: WritingEntry[];
}

export function getSeriesGroups(posts: WritingEntry[]): SeriesGroup[] {
  const map = new Map<string, WritingEntry[]>();
  for (const post of posts) {
    if (!post.data.series) continue;
    const list = map.get(post.data.series) ?? [];
    list.push(post);
    map.set(post.data.series, list);
  }
  return Array.from(map.entries())
    .map(([name, items]) => ({
      name,
      posts: items.sort((a, b) => {
        const oa = a.data.seriesOrder ?? 999;
        const ob = b.data.seriesOrder ?? 999;
        if (oa !== ob) return oa - ob;
        return a.data.date.getTime() - b.data.date.getTime();
      }),
    }))
    .sort((a, b) => b.posts.length - a.posts.length);
}
