// client/src/app/blog/[slug]/layout.tsx
import type { Metadata } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${API_BASE}/cms/articles/${slug}`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const data = await res.json();
      const art = data?.article;
      if (art) {
        return {
          title: art.title,
          description: art.excerpt,
          openGraph: {
            title: art.title,
            description: art.excerpt,
            type: 'article',
            images: art.coverImage ? [art.coverImage] : ['/images/terova-icon.png'],
          },
        };
      }
    }
  } catch {
    // Fallback below
  }
  return {
    title: 'Journal Essay',
    description: 'Material research and craftsmanship essays from TEROVA Atelier.',
  };
}

export default function BlogArticleLayout({ children }: { children: React.ReactNode }) {
  return children;
}