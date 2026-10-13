import PostCard from "@/components/posts/Postcard";
import Pagination from "@/components/ui/Pagination";
import { getPosts } from "@/lib/api";

const PAGE_SIZE = 10;

type PostsPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const { page: pageParam } = await searchParams;
  const parsedPage = Number(pageParam);
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const postsResponse = await getPosts(page, PAGE_SIZE);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Posts</h1>
        <p className="mt-2 text-white">Latest posts from our blog.</p>
      </div>

      {postsResponse.items.length === 0 ? (
        <p className="text-white">No posts found.</p>
      ) : (
        <div className="space-y-5">
          {postsResponse.items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <Pagination
        page={postsResponse.page}
        pages={postsResponse.pages}
        total={postsResponse.total}
        size={postsResponse.size}
        hrefBase="/posts"
        variant="dark"
      />
    </main>
  );
}
