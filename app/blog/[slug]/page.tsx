import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Column from "@/app/components/Column";
import posts from "@/app/data/blog-post.json";

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; style: "unordered" | "ordered"; items: string[] };

type Post = {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  tags: string[];
  content: Block[];
};

const allPosts = posts as Post[];

export function generateStaticParams() {
  return allPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = allPosts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: post.title, description: post.subtitle };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = allPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <Column>
      <article className="flex flex-col gap-8">
        <Link
          href="/#blog"
          className="tap-target text-sm text-dim transition-colors hover:text-fg"
        >
          ← blog
        </Link>

        <header className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold leading-tight text-fg">
            {post.title}
          </h1>
          <p className="text-muted">{post.subtitle}</p>
          <p className="text-sm text-dim">
            {post.author} · {post.publishedAt} · {post.readTime}
          </p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="text-xs text-dim">
                #{tag}
              </span>
            ))}
          </div>
        </header>

        <div className="relative aspect-video overflow-hidden rounded-lg bg-bg">
          <Image
            src="/blog/placeholder.png"
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="flex flex-col gap-5">
          {post.content.map((block, i) => {
            if (block.type === "heading") {
              return (
                <h2
                  key={i}
                  className="mt-4 text-lg font-semibold text-fg"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.type === "paragraph") {
              return (
                <p key={i} className="text-muted">
                  {block.text}
                </p>
              );
            }
            const ListTag = block.style === "ordered" ? "ol" : "ul";
            return (
              <ListTag
                key={i}
                className={`flex flex-col gap-2 pl-5 text-muted ${
                  block.style === "ordered" ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ListTag>
            );
          })}
        </div>
      </article>
    </Column>
  );
}
