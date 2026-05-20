"use client";

import { Bold, Italic, Underline, AlignLeft, AlignRight, AlignJustify, List, ListOrdered, Type } from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: number;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something...",
  className,
  minHeight = 100,
}: RichTextEditorProps) {
  const wrap = (prefix: string, suffix = prefix) => {
    const ta = document.activeElement as HTMLTextAreaElement | null;
    if (!ta || ta.tagName !== "TEXTAREA") {
      onChange(value + prefix + suffix);
      return;
    }
    const start = ta.selectionStart ?? value.length;
    const end = ta.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const selected = value.slice(start, end);
    const after = value.slice(end);
    onChange(`${before}${prefix}${selected}${suffix}${after}`);
  };

  const insertAtCursor = (text: string) => onChange(value + text);

  return (
    <div className={cn("border rounded-lg bg-white overflow-hidden", className)}>
      <div className="flex items-center gap-1 px-2 py-1.5 border-b bg-gray-50 text-gray-600">
        <button type="button" onClick={() => wrap("**")} className="p-1 hover:bg-gray-200 rounded" aria-label="Bold">
          <Bold size={14} />
        </button>
        <button type="button" onClick={() => wrap("_")} className="p-1 hover:bg-gray-200 rounded" aria-label="Italic">
          <Italic size={14} />
        </button>
        <button type="button" onClick={() => wrap("__")} className="p-1 hover:bg-gray-200 rounded" aria-label="Underline">
          <Underline size={14} />
        </button>
        <span className="w-px h-4 bg-gray-300 mx-1" />
        <button type="button" onClick={() => insertAtCursor("\n")} className="p-1 hover:bg-gray-200 rounded" aria-label="Align left">
          <AlignLeft size={14} />
        </button>
        <button type="button" onClick={() => insertAtCursor("\n")} className="p-1 hover:bg-gray-200 rounded" aria-label="Align right">
          <AlignRight size={14} />
        </button>
        <button type="button" onClick={() => insertAtCursor("\n")} className="p-1 hover:bg-gray-200 rounded" aria-label="Justify">
          <AlignJustify size={14} />
        </button>
        <span className="w-px h-4 bg-gray-300 mx-1" />
        <button type="button" onClick={() => insertAtCursor("\n- ")} className="p-1 hover:bg-gray-200 rounded" aria-label="Bullet list">
          <List size={14} />
        </button>
        <button type="button" onClick={() => insertAtCursor("\n1. ")} className="p-1 hover:bg-gray-200 rounded" aria-label="Numbered list">
          <ListOrdered size={14} />
        </button>
        <button type="button" onClick={() => insertAtCursor("")} className="p-1 hover:bg-gray-200 rounded" aria-label="Heading">
          <Type size={14} />
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ minHeight }}
        className="w-full px-3 py-2 text-sm focus:outline-none resize-y"
      />
    </div>
  );
}
