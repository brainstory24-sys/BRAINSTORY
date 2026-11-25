"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/editor/RichTextEditor";
import RichTextViewer from "@/components/editor/RichTextViewer";
import CoverImageField from "@/components/admin/CoverImageField";
import { isValidImageUrl } from "@/lib/images";
import { showToast } from "@/lib/toast";
import { BLOG_AUTHOR } from "@/lib/site-config";
import type { BlogCategory } from "@/lib/blogs";

type BlogCreateFormProps = {
  categories: BlogCategory[];
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function BlogCreateForm({ categories }: BlogCreateFormProps) {
  const EMPTY_EDITOR_JSON = '{"type":"doc","content":[{"type":"paragraph"}]}';
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [manualSlug, setManualSlug] = useState("");
  const [content, setContent] = useState(EMPTY_EDITOR_JSON);
  const [smallDescription, setSmallDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [authorId] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [featured, setFeatured] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const resolvedSlug = useMemo(() => slugify(manualSlug || title), [manualSlug, title]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!title.trim() || !smallDescription.trim() || !content.trim()) {
      setError("Please fill all required fields.");
      showToast("Please fill all required fields.", "error");
      return;
    }

    if (imageUrl.trim() && !isValidImageUrl(imageUrl.trim())) {
      setError("Image must be an uploaded file or a URL starting with http:// or https://");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          slug: manualSlug,
          small_description: smallDescription,
          content,
          image_url: imageUrl,
          category_id: categoryId || null,
          author_id: authorId || null,
          featured,
          status,
        }),
      });

      const result = (await response.json()) as { error?: string; success?: boolean };
      if (!response.ok || !result.success) {
        setError(result.error ?? "Failed to create blog.");
        showToast(result.error ?? "Failed to create blog.", "error");
        return;
      }

      router.push(`/app/blogs?success=${encodeURIComponent("Blog created successfully")}`);
      router.refresh();
    } catch {
      setError("Unexpected error while creating blog.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-2xl border border-neutral-soft dark:border-slate-800 bg-white dark:bg-background-dark/50 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-5"
      onSubmit={handleSubmit}
    >
      {error ? (
        <div className="md:col-span-2 rounded-lg border border-rose-300/50 bg-rose-100/60 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <label className="flex flex-col gap-2 md:col-span-2">
        <span className="text-sm font-semibold">Title *</span>
        <input
          className="h-12 rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50"
          name="title"
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Post title"
          required
          type="text"
          value={title}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Slug (auto generated)</span>
        <input
          className="h-12 rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50"
          name="slug"
          onChange={(event) => setManualSlug(event.target.value)}
          placeholder={resolvedSlug || "post-title"}
          type="text"
          value={manualSlug}
        />
        {resolvedSlug ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">Final slug: {resolvedSlug}</span>
        ) : null}
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Category</span>
        <select
          className="h-12 rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50"
          name="category_id"
          onChange={(event) => setCategoryId(event.target.value)}
          value={categoryId}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Author</span>
        <input
          className="h-12 rounded-lg border border-neutral-soft bg-slate-50 px-4 text-slate-600 dark:border-slate-700 dark:bg-slate-800"
          readOnly
          value={BLOG_AUTHOR}
        />
      </label>

      <label className="flex flex-col gap-2 md:col-span-2">
        <span className="text-sm font-semibold">Small Description *</span>
        <textarea
          className="rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-4 py-3 min-h-[110px] focus:outline-none focus:ring-2 focus:ring-accent/50"
          name="small_description"
          onChange={(event) => setSmallDescription(event.target.value)}
          placeholder="Short summary shown in cards..."
          required
          value={smallDescription}
        />
      </label>

      <label className="flex flex-col gap-2 md:col-span-2">
        <span className="text-sm font-semibold">Content *</span>
        <RichTextEditor onChange={setContent} value={content} />
        <input name="content" readOnly type="hidden" value={content} />
      </label>

      {showPreview ? (
        <div className="md:col-span-2 rounded-xl border border-dashed border-accent/50 bg-accent/5 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-accent">Preview</p>
          <h2 className="mb-2 text-3xl font-black">{title || "Untitled post"}</h2>
          {smallDescription ? <p className="mb-4 text-slate-500">{smallDescription}</p> : null}
          <RichTextViewer value={content} />
        </div>
      ) : null}

      <CoverImageField onChange={setImageUrl} value={imageUrl} />

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Status *</span>
        <select
          className="h-12 rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50"
          name="status"
          onChange={(event) => setStatus(event.target.value === "published" ? "published" : "draft")}
          value={status}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </label>

      <label className="flex items-center gap-3 md:col-span-2">
        <input
          className="h-4 w-4 rounded border-neutral-soft text-accent focus:ring-accent"
          name="featured"
          onChange={(event) => setFeatured(event.target.checked)}
          type="checkbox"
          checked={featured}
        />
        <span className="text-sm font-semibold">Mark as featured story</span>
      </label>

      <div className="md:col-span-2 pt-2 flex flex-wrap items-center gap-3">
        <button
          className="h-12 px-6 rounded-lg border border-neutral-soft font-bold hover:bg-slate-100 transition-colors"
          onClick={() => setShowPreview((prev) => !prev)}
          type="button"
        >
          {showPreview ? "Hide preview" : "Preview"}
        </button>
        <button
          className="h-12 px-8 rounded-lg bg-accent text-white font-bold hover:brightness-105 transition-all"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : "Publish Article"}
        </button>
      </div>
    </form>
  );
}
