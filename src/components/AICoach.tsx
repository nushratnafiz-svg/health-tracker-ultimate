import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

export function AICoach() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const busy = status === "submitted" || status === "streaming";

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 size-14 rounded-full gradient-bg shadow-2xl ring-glow flex items-center justify-center text-black hover:scale-105 transition"
        aria-label="Open AI coach"
      >
        <Bot className="size-6" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center sm:justify-end p-0 sm:p-6"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full sm:w-[420px] sm:max-h-[80vh] h-[80vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
            >
              <header className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full gradient-bg flex items-center justify-center text-black">
                    <Sparkles className="size-4" />
                  </div>
                  <div>
                    <div className="font-display font-bold">AI Health Coach</div>
                    <div className="text-[11px] text-muted-foreground">Always here. Powered by Lovable AI</div>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-white/5"><X className="size-4" /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>Hi! Ask me anything about your health, nutrition, prayers, study or mood. Try:</p>
                    <ul className="space-y-1">
                      <li className="glass rounded-lg p-2">"Give me a workout for today."</li>
                      <li className="glass rounded-lg p-2">"I feel anxious — what should I do?"</li>
                      <li className="glass rounded-lg p-2">"Plan a 1800-calorie day."</li>
                    </ul>
                  </div>
                )}
                {messages.map((m) => {
                  const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
                  return (
                    <div key={m.id} className={m.role === "user" ? "text-right" : ""}>
                      <div className={`inline-block max-w-[88%] rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "gradient-bg text-black" : "glass"}`}>
                        <div className="prose prose-invert prose-sm max-w-none"><ReactMarkdown>{text}</ReactMarkdown></div>
                      </div>
                    </div>
                  );
                })}
                {busy && <div className="text-xs text-muted-foreground">Thinking…</div>}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!input.trim() || busy) return;
                  sendMessage({ text: input.trim() });
                  setInput("");
                }}
                className="p-3 border-t border-white/10 flex gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask your coach…"
                  className="flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm outline-none ring-1 ring-white/10 focus:ring-primary"
                />
                <button disabled={busy} className="px-3 rounded-xl gradient-bg text-black"><Send className="size-4" /></button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}