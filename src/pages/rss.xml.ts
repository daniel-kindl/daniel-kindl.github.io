import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts } from '@lib/content';
import { siteConfig } from '@lib/siteConfig';

export async function GET(context: APIContext) {
  if (!context.site) throw new Error('`site` is not set in astro.config.mjs.');
  const sortedPosts = await getPublishedPosts();

  return rss({
    title: siteConfig.feedTitle,
    description: siteConfig.feedDescription,
    site: context.site,
    items: sortedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
      link: `/writing/${post.id}/`,
    })),
  });
}
