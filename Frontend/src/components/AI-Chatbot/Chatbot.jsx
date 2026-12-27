import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import Logo from "../Logo";
import { askAI } from "../../utils/askAI";
import "../ui.css";

const IDEAS = [
  "Explain compound interest simply",
  "Help me plan 5 hours of study a week",
  "Give me 3 quick questions on fractions",
];

const markdown = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef(null);
  const openerRef = useRef(null);
  const logRef = useRef(null);
  // Changes when a new chat starts, so a late answer to the old one is ignored
  const chatId = useRef(0);

  useEffect(() => {
    const show = () => {
      openerRef.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener("open-chatbot", show);
    return () => window.removeEventListener("open-chatbot", show);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, waiting, failed, open]);

  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  const ask = async (conversation) => {
    const id = chatId.current;
    setFailed(false);
    setWaiting(true);
    try {
      const text = await askAI(conversation);
      if (id === chatId.current) setMessages([...conversation, { from: "ai", text }]);
    } catch (error) {
      console.error("Error fetching AI response:", error);
      if (id === chatId.current) setFailed(true);
    } finally {
      if (id === chatId.current) setWaiting(false);
    }
  };

  const send = (text) => {
    const question = text.trim();
    if (!question || waiting) return;
    // Replace a question that never got an answer, so turns keep alternating
    const answered = failed ? messages.slice(0, -1) : messages;
    const conversation = [...answered, { from: "user", text: question }];
    setMessages(conversation);
    setInput("");
    ask(conversation);
  };

  const startOver = () => {
    chatId.current += 1;
    setMessages([]);
    setWaiting(false);
    setFailed(false);
    inputRef.current?.focus();
  };

  const iconButton =
    "grid h-11 w-11 cursor-pointer place-items-center rounded-lg hover:bg-white/60";

  if (!open) return null;

  return (
    <section
      aria-label="AI chatbot"
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="ui fixed z-[990] flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-white shadow-[0_30px_70px_-25px_rgba(21,50,44,0.55)] max-sm:inset-x-2 bottom-[calc(var(--shell-bottom)+0.5rem)] max-sm:top-[calc(var(--shell-top)+0.5rem)] sm:right-4 sm:h-[min(36rem,calc(100dvh-var(--shell-top)-var(--shell-bottom)-1rem))] sm:w-[25rem]"
    >
      <header className="flex items-center gap-3 bg-[var(--mint)] py-2 pl-4 pr-2">
        <Logo size={32} />
        <h2 className="flex-1 text-lg font-bold">AI chatbot</h2>
        {messages.length > 0 && (
          <button type="button" onClick={startOver} aria-label="Start a new chat" title="Start a new chat" className={iconButton}>
            <RotateCcw size={18} />
          </button>
        )}
        <button type="button" onClick={close} aria-label="Close chat" title="Close chat" className={iconButton}>
          <X size={21} />
        </button>
      </header>

      <div ref={logRef} role="log" className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col justify-end">
            <p className="lp-display text-2xl font-bold">What are you stuck on?</p>
            <p className="mt-1 text-[var(--muted)]">
              Ask about any subject, or start with one of these.
            </p>
            <ul className="mt-4 space-y-2">
              {IDEAS.map((idea) => (
                <li key={idea}>
                  <button
                    type="button"
                    onClick={() => send(idea)}
                    className="min-h-11 w-full cursor-pointer rounded-lg bg-[var(--violet-pale)] px-4 py-2 text-left font-medium hover:bg-[#d8cdff]"
                  >
                    {idea}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {messages.map(({ from, text }, i) =>
          from === "user" ? (
            <p
              key={i}
              className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg rounded-br-sm bg-[var(--violet)] px-4 py-2.5 text-white [overflow-wrap:anywhere]"
            >
              {text}
            </p>
          ) : (
            <div
              key={i}
              className="ai-answer w-fit max-w-[92%] rounded-lg rounded-bl-sm bg-[var(--mint)] px-4 py-2.5 [overflow-wrap:anywhere]"
            >
              <ReactMarkdown components={markdown}>{text}</ReactMarkdown>
            </div>
          )
        )}

        {waiting && (
          <p className="w-fit rounded-lg rounded-bl-sm bg-[var(--mint)] px-4 py-3">
            <span className="sr-only">Writing an answer</span>
            <span className="lp-typing" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </p>
        )}

        {failed && (
          <div className="rounded-lg bg-[#ffe6df] px-4 py-3">
            <p>The chatbot isn’t available right now. Your question is still here.</p>
            <button
              type="button"
              onClick={() => ask(messages)}
              className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="border-t border-[var(--line)] p-3"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send(input);
              }
            }}
            aria-label="Your question"
            placeholder="Type your question"
            className="field-sizing-content max-h-32 min-h-12 w-full min-w-0 resize-none rounded-lg border-[1.5px] border-[#7d968d] px-3.5 py-2.5 placeholder:text-[var(--muted)]"
          />
          <button
            type="submit"
            disabled={waiting || !input.trim()}
            aria-label="Send"
            className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-lg bg-[var(--violet)] text-white transition-colors hover:bg-[#5230cc] disabled:cursor-not-allowed disabled:bg-[var(--violet-pale)] disabled:text-[var(--muted)]"
          >
            <ArrowUp size={21} />
          </button>
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          AI can make mistakes, so check anything important.
        </p>
      </form>
    </section>
  );
};

export default Chatbot;
