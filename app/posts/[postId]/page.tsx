import Image from "next/image";
import Link from "next/link";

import { getPost, resolveMediaUrl } from "@/lib/api";

type PostPageProps = {
  params: Promise<{
    postId: string;
  }>;
};

export default async function PostPage({
  params,
}: PostPageProps) {
  const { postId } = await params;

  const post = await getPost(postId);
  const coverImageUrl = resolveMediaUrl(post.cover_image_url);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/posts"
        className="text-sm text-blue-600 hover:underline"
      >
        ← Back to posts
      </Link>

      <article className="mt-8">
        <h1 className="text-4xl font-bold text-gray-900">
          {post.title}
        </h1>

        <p className="mt-3 text-sm text-gray-500">
          By {post.user.email}
        </p>

        {coverImageUrl && (
          <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-lg">
            <Image
              src={coverImageUrl}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
              priority
            />
          </div>
        )}

        <div className="mt-8 whitespace-pre-wrap text-lg leading-8 text-gray-700">
          {post.content}
        </div>
      </article>
    </main>
  );
}
