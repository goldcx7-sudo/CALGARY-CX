import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import matter from 'gray-matter';

// ── Articles ──────────────────────────────────────────────
export interface Article {
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  category: string;
  categoryLabel: string;
  readTime: string;
  author: string;
  featured: boolean;
  heroImage?: string;
  heroImageAlt?: string;
  content: string;
}

export function getAllArticles(): Article[] {
  const dir = join(process.cwd(), 'src/content/articles');
  return readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(file => {
      const { data, content } = matter(readFileSync(join(dir, file), 'utf-8'));
      return {
        slug: file.replace('.md', ''),
        title: data.title,
        description: data.description,
        pubDate: new Date(data.pubDate),
        category: data.category,
        categoryLabel: data.categoryLabel,
        readTime: data.readTime,
        author: data.author ?? 'JP Sivasubramaniam',
        featured: data.featured ?? false,
        heroImage: data.heroImage ?? null,
        heroImageAlt: data.heroImageAlt ?? null,
        content,
      } as Article;
    })
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

export function getArticleBySlug(slug: string) {
  return getAllArticles().find(a => a.slug === slug);
}

// ── Videos ───────────────────────────────────────────────
export interface Video {
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  youtubeId: string;
  duration: string;
  category: string;
  categoryLabel: string;
  featured: boolean;
  comingSoon: boolean;
}

export function getAllVideos(): Video[] {
  const dir = join(process.cwd(), 'src/content/videos');
  try {
    return readdirSync(dir)
      .filter(f => f.endsWith('.md'))
      .map(file => {
        const { data } = matter(readFileSync(join(dir, file), 'utf-8'));
        return {
          slug: file.replace('.md', ''),
          title: data.title,
          description: data.description,
          pubDate: new Date(data.pubDate),
          youtubeId: data.youtubeId,
          duration: data.duration ?? '',
          category: data.category,
          categoryLabel: data.categoryLabel,
          featured: data.featured ?? false,
          comingSoon: data.comingSoon ?? false,
        } as Video;
      })
      .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  } catch {
    return [];
  }
}

export function getVideoBySlug(slug: string) {
  return getAllVideos().find(v => v.slug === slug);
}

// ── Categories ────────────────────────────────────────────
export const CATEGORIES = [
  { slug: 'ccaas',           label: 'CCaaS',                    description: 'Cloud contact center platforms, migrations, and vendor evaluations.' },
  { slug: 'cx-ai',           label: 'CX AI',                    description: 'Artificial intelligence applied to customer experience functions.' },
  { slug: 'ai-agents',       label: 'AI Agents',                description: 'Autonomous AI agents for voice and digital customer interactions.' },
  { slug: 'wfo',             label: 'Workforce Optimization',    description: 'WFM, QM, analytics, and agent performance management.' },
  { slug: 'cx-strategy-ops', label: 'CX Strategy & Operations', description: 'Operating model design, managed services, vendor management, and strategic decisions facing CX leaders.' },
];

// ── Helpers ───────────────────────────────────────────────
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function youtubeThumbnail(id: string): string {
  return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
}

export function youtubeEmbed(id: string): string {
  return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
}

// Ordered series (structure only; titles come from the articles themselves)
export const SERIES: string[][] = [
  ['voice-ai-control-plane', 'voice-ai-apocalypse', 'voice-ai-3-which-flavor', 'voice-ai-4-measurement', 'voice-ai-5-cx-observability'],
];
export function getSeriesNeighbours(slug: string) {
  const series = SERIES.find(s => s.includes(slug));
  if (!series) return null;
  const all = getAllArticles();
  const i = series.indexOf(slug);
  const find = (s?: string) => (s ? all.find(a => a.slug === s) ?? null : null);
  return { prev: find(series[i - 1]), next: find(series[i + 1]) };
}
export function getRelated(slug: string, count = 3) {
  const all = getAllArticles();
  const me = all.find(a => a.slug === slug);
  const same = all.filter(a => a.slug !== slug && a.category === me?.category);
  const others = all.filter(a => a.slug !== slug && a.category !== me?.category);
  return [...same, ...others].slice(0, count);
}
