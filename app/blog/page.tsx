import type { Metadata } from "next";
import Column from "@/app/components/Column";
import Blog from "@/app/components/sections/Blog";
import blog from "@/app/data/blog.json";

export const metadata: Metadata = {
  title: "Blog — Alvin Aloya",
  description: "Writing about software, cloud, and DevOps.",
};

export default function BlogIndexPage() {
  return (
    <Column>
      <Blog posts={blog} backHref="/#blog" contentClassName="mt-20" />
    </Column>
  );
}
