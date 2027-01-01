import Link from "next/link";
import HoverPreview from "@/app/components/HoverPreview";
import SectionBlock from "@/app/components/SectionBlock";

type Post = {
  title: string;
  summary: string;
  href?: string;
};

type BlogProps = {
  posts: Post[];
  /** Cap visible posts; set on the landing page to show "view all". */
  limit?: number;
  /** Show a back arrow before the label on the blog index page. */
  backHref?: string;
  /** Override spacing above the post list. */
  contentClassName?: string;
};

export default function Blog({
  posts,
  limit,
  backHref,
  contentClassName,
}: BlogProps) {
  const visible = limit ? posts.slice(0, limit) : posts;

  return (
    <div id="blog">
      <SectionBlock
        label="blog"
        viewAllHref={limit ? "/blog" : undefined}
        backHref={backHref}
        contentClassName={contentClassName}
      >
        {visible.map((post, i) => {
          const content = (
            <>
              <div className="min-w-0">
                <h3 className="font-medium text-fg transition-colors group-hover:text-muted">
                  {post.title}
                </h3>
                <p className="mt-1 text-muted">{post.summary}</p>
              </div>
              <HoverPreview src="/blog/placeholder.png" index={i} />
            </>
          );

          return post.href ? (
            <Link key={post.title} href={post.href} className="group relative block">
              {content}
            </Link>
          ) : (
            <div key={post.title} className="group relative block">
              {content}
            </div>
          );
        })}
      </SectionBlock>
    </div>
  );
}
