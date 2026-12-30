"use client";

import { useRef } from "react";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";

type DeleteBlogFormProps = {
  blogId: string;
  blogTitle: string;
  action: (formData: FormData) => void;
};

export default function DeleteBlogForm({ blogId, blogTitle, action }: DeleteBlogFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const allowSubmitRef = useRef(false);
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();

  async function confirmAndSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (allowSubmitRef.current) {
      allowSubmitRef.current = false;
      return;
    }
    event.preventDefault();
    const form = event.currentTarget;
    if (await confirmDelete({ itemName: blogTitle })) {
      allowSubmitRef.current = true;
      form.requestSubmit();
    }
  }

  return (
    <>
      <form action={action} onSubmit={confirmAndSubmit} ref={formRef}>
      <input name="blog_id" type="hidden" value={blogId} />
      <button
        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
        type="submit"
      >
        Delete
      </button>
      </form>
      {deleteConfirmDialog}
    </>
  );
}
