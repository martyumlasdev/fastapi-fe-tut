import Image from "next/image";
import Link from "next/link";

import { resolveMediaUrl } from "@/lib/api";
import type { Post } from "@/lib/types";

type PostCardProps = {
  post: Post;
};

export default function PostCard({ post }: PostCardProps) {
  const coverImageUrl = resolveMediaUrl(post.cover_image_url);

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      {coverImageUrl && (
        <div className="relative aspect-video w-full">
          <Image
            src={coverImageUrl}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      <div className="p-6">
        <h2 className="text-xl font-semibold text-gray-900">
          <Link href={`/posts/${post.id}`} className="hover:text-blue-600">
            {post.title}
          </Link>
        </h2>

        <p className="mt-3 line-clamp-3 text-gray-600">{post.content}</p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            By {post.user.email}
          </span>

          <Link
            href={`/posts/${post.id}`}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Read more →
          </Link>
        </div>
      </div>
    </article>
  );
}
