"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, Copy } from "lucide-react";
import { aiContentApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CONTENT_TYPES = ["Overview", "Highlights", "Travel Tips"];

export default function AIContentPage() {
  const [destinationName, setDestinationName] = useState("");
  const [contentType, setContentType] = useState("Overview");
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => aiContentApi.generate({ destinationName, contentType }),
    onSuccess: (res) => {
      setGeneratedContent(res.data?.data?.content);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCopy = () => {
    if (generatedContent) {
      navigator.clipboard.writeText(generatedContent);
      toast.success("Copied to clipboard");
    }
  };

  const formatContent = (text: string) => {
    return text
      .split("\n")
      .filter((line) => line.trim())
      .map((line, i) => {
        const cleaned = line.replace(/^\*\*|\*\*$/g, "").replace(/^\*\s*/, "• ").trim();
        return <p key={i} className="text-sm leading-relaxed">{cleaned}</p>;
      });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#D4A646]">AI Content</h1>
        <p className="text-gray-500 text-sm">Generate destination information and travel content</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <div className="space-y-1.5">
          <Label>Destination Name</Label>
          <Input
            placeholder="eg. New York, Brazil, Paris"
            value={destinationName}
            onChange={(e) => setDestinationName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Select Content Type</Label>
          <div className="grid grid-cols-3 gap-3">
            {CONTENT_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setContentType(type)}
                className={`py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors ${
                  contentType === type
                    ? "bg-[#313847] text-white border-[#313847]"
                    : "bg-white text-gray-700 border-gray-200 hover:border-[#313847]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={() => {
            if (!destinationName) {
              toast.error("Please enter a destination name");
              return;
            }
            mutation.mutate();
          }}
          disabled={mutation.isPending}
          className="w-full bg-[#313847] hover:bg-[#3f4d60] text-white h-11 gap-2"
        >
          <Sparkles size={16} />
          {mutation.isPending ? "Generating..." : "Generate content"}
        </Button>

        {generatedContent && (
          <div className="border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Generated Content</h3>
              <button
                onClick={handleCopy}
                className="text-gray-400 hover:text-[#313847] transition-colors"
              >
                <Copy size={16} />
              </button>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-sm mb-2">
                {contentType} for {destinationName}:
              </p>
              {formatContent(generatedContent)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
