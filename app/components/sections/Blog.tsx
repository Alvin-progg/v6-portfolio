import Image from "next/image";
import Link from "next/link";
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
                <h3 className="font-semibold text-fg transition-colors group-hover:text-muted">
                  {post.title}
                </h3>
                <p className="mt-1 text-muted">{post.summary}</p>
              </div>
              <div
                className={`pointer-events-none absolute top-1/2 hidden aspect-video w-56 -translate-y-1/2 overflow-hidden rounded lg:block ${
                  i % 2 === 0 ? "-right-60" : "-left-60"
                }`}
              >
                <Image
                  src="/blog/placeholder.png"
                  alt=""
                  fill
                  sizes="224px"
                  className="scale-95 object-cover opacity-0 blur-[6px] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-hover:blur-[0px] group-focus-visible:scale-100 group-focus-visible:opacity-100 group-focus-visible:blur-[0px]"
                />
              </div>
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
