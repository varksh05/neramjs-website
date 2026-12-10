import { source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { appName, getPageImageUrl, ogImageVersion } from '@/lib/shared';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnableBlocks } from '@/lib/runnable';
import { RunnablePre } from '@/components/run-code';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  // Code blocks the reader can run: the same ones scripts/check-examples.mjs runs
  const runnables = runnableBlocks(readFileSync(join(process.cwd(), 'content', 'docs', page.path), 'utf8'));
  const markdownUrl = `/llms.mdx${page.url}.md`;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
            ...(runnables.length > 0 && {
              pre: (props: React.ComponentProps<'pre'>) => <RunnablePre {...props} runnables={runnables} />,
            }),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const image = `${getPageImageUrl(page).url}?v=${ogImageVersion}`;
  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      siteName: appName,
      type: 'article',
      images: { url: image, width: 1200, height: 630, alt: page.data.title },
    },
    twitter: { card: 'summary_large_image', images: image },
  };
}
