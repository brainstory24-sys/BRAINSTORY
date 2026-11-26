"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { TableKit } from "@tiptap/extension-table";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight } from "lowlight";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import CustomImageExtension from "@/components/editor/CustomImageExtension";
import GalleryExtension from "@/components/editor/GalleryExtension";
import { parseEditorContent } from "@/components/editor/editor-utils";

type RichTextViewerProps = {
  value: string;
};

const lowlight = createLowlight();
lowlight.register("xml", xml);
lowlight.register("html", xml);
lowlight.register("css", css);
lowlight.register("js", javascript);
lowlight.register("javascript", javascript);
lowlight.register("ts", typescript);
lowlight.register("typescript", typescript);
lowlight.register("json", json);

export default function RichTextViewer({ value }: RichTextViewerProps) {
  const editor = useEditor({
    immediatelyRender: false,
    editable: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: { autolink: true, openOnClick: true },
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      TableKit,
      CustomImageExtension,
      GalleryExtension,
    ],
    content: parseEditorContent(value),
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none dark:prose-invert prose-headings:font-black prose-a:text-accent prose-pre:bg-slate-950 prose-pre:text-slate-100 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-neutral-soft [&_th]:p-2 [&_td]:border [&_td]:border-neutral-soft [&_td]:p-2",
      },
    },
  });

  if (!editor) {
    return null;
  }

  return <EditorContent editor={editor} />;
}
