"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, CheckCircle2, XCircle } from "lucide-react";
import { factCheckApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface FactResult {
  claim: string;
  status: "Verified" | "Not Found" | "Pending";
  reason: string;
}

export default function FactCheckPage() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<FactResult[]>([]);

  const mutation = useMutation({
    mutationFn: () => factCheckApi.verify({ text }),
    onSuccess: (res) => {
      setResults(res.data?.data?.results || []);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Verified":
        return {
          bg: "bg-green-50 border-green-200",
          text: "text-green-700",
          badge: "bg-green-100 text-green-700",
          icon: <CheckCircle2 size={18} className="text-green-500" />,
        };
      case "Not Found":
        return {
          bg: "bg-red-50 border-red-200",
          text: "text-red-700",
          badge: "bg-red-100 text-red-700",
          icon: <XCircle size={18} className="text-red-500" />,
        };
      default:
        return {
          bg: "bg-green-50 border-green-200",
          text: "text-gray-700",
          badge: "bg-gray-100 text-gray-600",
          icon: <CheckCircle2 size={18} className="text-green-400" />,
        };
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#D4A646]">Fact Check</h1>
        <p className="text-gray-500 text-sm">Generate destination information and travel content</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <div className="space-y-1.5">
          <Label>Enter text to fact-check *</Label>
          <textarea
            className="w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#313847] min-h-[120px] resize-none placeholder:text-gray-400"
            placeholder="eg. New York, Brazil, Paris"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <Button
          onClick={() => {
            if (!text || text.trim().length < 10) {
              toast.error("Please enter at least 10 characters to fact-check");
              return;
            }
            mutation.mutate();
          }}
          disabled={mutation.isPending}
          className="w-full bg-[#313847] hover:bg-[#3f4d60] text-white h-11 gap-2"
        >
          <Sparkles size={16} />
          {mutation.isPending ? "Verifying..." : "Verify Fact"}
        </Button>

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((result, i) => {
              const style = getStatusStyle(result.status);
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg border ${style.bg}`}
                >
                  <div className="flex items-center gap-3">
                    {style.icon}
                    <span className="text-sm font-medium">{result.claim}</span>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${style.badge}`}>
                    {result.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
