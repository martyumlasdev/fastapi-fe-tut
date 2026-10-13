"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import Loading from "@/components/ui/Loading";
import {
  ApiError,
  getMyPost,
  resolveMediaUrl,
  updatePost,
} from "@/lib/api";

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();

  const postId = params.postId as string;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(true);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    async function loadPost() {
      try {
        const post = await getMyPost(postId);

        setTitle(post.title);
        setContent(post.content);
        setPublished(post.published);
        setCoverImageUrl(resolveMediaUrl(post.cover_image_url));
      } catch (error) {
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [postId]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setImage(file);

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setImagePreview(objectUrl);
    } else {
      setImagePreview(null);
    }
  }

  async function handleSubmit(
    event: SyntheticEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }

    if (!content.trim()) {
      toast.error("Content is required.");
      return;
    }

    try {
      setIsSubmitting(true);

      await updatePost(
        postId,
        title.trim(),
        content.trim(),
        published,
        image,
      );

      toast.success("Post updated successfully.");

      router.replace("/dashboard/posts");
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <Loading />;
  }

  const previewImage = imagePreview ?? coverImageUrl;

  return (
    <div className="max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Edit Post
        </h1>

        <p className="mt-2 text-gray-600">
          Update your blog post.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6"
      >
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700"
          >
            Title
          </label>

          <input
            id="title"
            type="text"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="content"
            className="block text-sm font-medium text-gray-700"
          >
            Content
          </label>

          <textarea
            id="content"
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            rows={10}
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="image"
            className="block text-sm font-medium text-gray-700"
          >
            Cover Image
          </label>

          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {previewImage && (
            <div
              role="img"
              aria-label="Cover image preview"
              className="mt-3 h-48 w-full rounded-lg border border-gray-200 bg-cover bg-center"
              style={{ backgroundImage: `url(${previewImage})` }}
            />
          )}

          {!image && coverImageUrl && (
            <p className="mt-2 text-sm text-gray-500">
              Select a new image to replace the current cover.
            </p>
          )}
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) =>
              setPublished(event.target.checked)
            }
            disabled={isSubmitting}
            className="h-4 w-4"
          />

          <span className="text-sm text-gray-700">
            Published
          </span>
        </label>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
