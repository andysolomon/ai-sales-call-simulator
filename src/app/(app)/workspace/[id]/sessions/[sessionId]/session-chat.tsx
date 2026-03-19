"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SessionChat({
  sessionId,
  scenarioName,
  buyerName,
  buyerRole,
  difficulty,
  isCompleted,
}: {
  sessionId: string;
  scenarioName: string;
  buyerName: string;
  buyerRole: string;
  difficulty: string;
  isCompleted: boolean;
}) {
  const router = useRouter();
  const [ending, setEnding] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [input, setInput] = useState("");

  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: `/api/sessions/${sessionId}/chat`,
    }),
  });

  const isStreaming = status === "streaming" || status === "submitted";

  async function handleEndSession() {
    setEnding(true);
    const res = await fetch(`/api/sessions/${sessionId}/end`, {
      method: "POST",
    });
    if (res.ok) {
      // Auto-score
      await fetch(`/api/sessions/${sessionId}/score`, { method: "POST" });
      router.refresh();
    }
    setEnding(false);
    setShowConfirm(false);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isStreaming || isCompleted) return;
    const text = input;
    setInput("");
    sendMessage({ text });
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h1 className="text-lg font-semibold">{scenarioName}</h1>
          <p className="text-sm text-muted-foreground">
            {buyerName} - {buyerRole} ({difficulty})
          </p>
        </div>
        {!isCompleted && (
          <div>
            {showConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">End session?</span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleEndSession}
                  disabled={ending}
                >
                  {ending ? "Ending..." : "Confirm"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowConfirm(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowConfirm(true)}
              >
                End Session
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.length === 0 && !isCompleted && (
          <p className="text-sm text-muted-foreground text-center py-8">
            Send a message to start the conversation with {buyerName}.
          </p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg p-3 ${
              msg.role === "user"
                ? "bg-primary/10 ml-12"
                : "bg-muted mr-12"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium uppercase">
                {msg.role === "user" ? "You (Rep)" : buyerName}
              </span>
            </div>
            <div className="text-sm whitespace-pre-wrap">
              {msg.parts
                ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
                .map((p, i) => (
                  <span key={i}>{p.text}</span>
                ))}
            </div>
          </div>
        ))}
        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <div className="bg-muted mr-12 rounded-lg p-3">
            <div className="text-xs font-medium uppercase mb-1">{buyerName}</div>
            <div className="text-sm text-muted-foreground animate-pulse">
              Typing...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      {!isCompleted && (
        <form onSubmit={handleSend} className="flex gap-2 pt-4 border-t border-border">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isStreaming}
            className="flex-1 h-10 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button type="submit" disabled={!input.trim() || isStreaming}>
            Send
          </Button>
        </form>
      )}
    </div>
  );
}
