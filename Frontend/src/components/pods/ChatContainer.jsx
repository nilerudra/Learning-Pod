import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ArrowLeft, ArrowUp, ClipboardList, FolderOpen } from "lucide-react";
import { domain } from "../../utils/domain";
import { apiGeneral } from "../../utils/urls";
import { colorFor, initials, memberCount } from "../../utils/pods";
import { LoadError, Loading } from "../dashboard/States";
import PodDetails from "./PodDetails";

// The server has no live connection, so new messages are fetched on a timer
const REFRESH_MS = 6000;

const dayOf = (message) => new Date(message.created_at).toDateString();

const dayLabel = (message) => {
  const day = dayOf(message);
  const now = new Date();
  if (day === now.toDateString()) return "Today";
  now.setDate(now.getDate() - 1);
  if (day === now.toDateString()) return "Yesterday";
  return new Date(message.created_at).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const timeLabel = (message) =>
  new Date(message.created_at).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

export default function ChatContainer({ pod, userId }) {
  const [messages, setMessages] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [outbox, setOutbox] = useState([]); // { id, text, failed }
  const [input, setInput] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const logRef = useRef(null);
  const nextId = useRef(0);
  const nearEnd = useRef(true);
  const navigate = useNavigate();

  const loadMessages = useCallback(async () => {
    try {
      const { data } = await axios.get(`${apiGeneral.chats}${pod._id}`);
      // A reply that started before our own message was saved can be one behind
      setMessages((prev) => (prev && data.length < prev.length ? prev : data));
      setLoadFailed(false);
    } catch (error) {
      // The API answers 404 when a pod has no messages yet
      if (error.response?.status === 404) {
        setMessages((prev) => prev ?? []);
        setLoadFailed(false);
      } else {
        console.error("Error fetching messages:", error);
        setLoadFailed(true);
      }
    }
  }, [pod._id]);

  useEffect(() => {
    loadMessages();
    const timer = setInterval(() => {
      if (!document.hidden) loadMessages();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadMessages]);

  // Follow new messages, unless the reader has scrolled up to older ones
  const total = (messages?.length ?? 0) + outbox.length;
  useEffect(() => {
    const log = logRef.current;
    if (log && nearEnd.current) log.scrollTop = log.scrollHeight;
  }, [total]);

  const deliver = async (item) => {
    try {
      const { data } = await axios.post(apiGeneral.send, {
        podId: pod._id,
        senderId: userId,
        text: item.text,
      });
      setMessages((prev) => {
        const list = prev ?? [];
        return list.some((m) => m._id === data.newMessage._id)
          ? list
          : [...list, data.newMessage];
      });
      setOutbox((prev) => prev.filter((o) => o.id !== item.id));
    } catch (error) {
      console.error("Error sending message:", error);
      setOutbox((prev) => prev.map((o) => (o.id === item.id ? { ...o, failed: true } : o)));
    }
  };

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const item = { id: nextId.current++, text, failed: false };
    nearEnd.current = true;
    setOutbox((prev) => [...prev, item]);
    setInput("");
    deliver(item);
  };

  const retry = (item) => {
    setOutbox((prev) => prev.map((o) => (o.id === item.id ? { ...o, failed: false } : o)));
    deliver(item);
  };

  const openTasks = async () => {
    try {
      const { data } = await axios.get(
        `${domain}/tasks/pods/${pod._id}/check-admin/${userId}`
      );
      navigate(`${data.isAdmin ? "/task-creation" : "/submission"}?pod=${pod._id}`);
    } catch (error) {
      console.error("Error checking admin status:", error);
      toast.error("We couldn’t open tasks. Please try again.");
    }
  };

  const roleOf = (senderId) =>
    pod.members?.find((member) => member.user_id === senderId)?.role === "teacher"
      ? "Teacher"
      : "Member";

  const action =
    "flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 font-semibold hover:bg-[var(--mint)] min-[75rem]:px-3";
  const mine =
    "ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg rounded-br-sm bg-[var(--violet)] px-3.5 py-2 text-white [overflow-wrap:anywhere] md:max-w-[70%]";

  return (
    <div className="flex min-w-0 flex-1 flex-col" data-chat-open>
      <header className="flex items-center gap-1 border-b border-[var(--line)] px-2 py-2 md:px-4">
        <Link
          to="/pod"
          aria-label="Back to your pods"
          title="Back to your pods"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-[var(--mint)]"
        >
          <ArrowLeft size={21} />
        </Link>
        <button
          type="button"
          onClick={() => setShowDetails(true)}
          title="Pod details and join code"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 text-left hover:bg-[var(--mint)]"
        >
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-bold"
            style={{ background: colorFor(pod._id) }}
            aria-hidden="true"
          >
            {initials(pod.pod_name)}
          </span>
          <span className="min-w-0">
            <span className="lp-display block truncate !whitespace-nowrap text-lg font-bold leading-tight">
              {pod.pod_name}
            </span>
            <span className="block truncate text-sm text-[var(--muted)]">{memberCount(pod)}</span>
          </span>
        </button>
        <Link
          to="/resource"
          state={{ podId: pod._id, podName: pod.pod_name }}
          aria-label="Files"
          title="Files"
          className={action}
        >
          <FolderOpen size={20} aria-hidden="true" />
          <span className="hidden min-[75rem]:inline">Files</span>
        </Link>
        <button type="button" onClick={openTasks} aria-label="Tasks" title="Tasks" className={action}>
          <ClipboardList size={20} aria-hidden="true" />
          <span className="hidden min-[75rem]:inline">Tasks</span>
        </button>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-label="Messages"
        onScroll={({ currentTarget: el }) => {
          nearEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-4 md:px-5"
      >
        <div className="mx-auto min-h-full max-w-3xl">
          {!messages && loadFailed && <LoadError what="the messages" onRetry={loadMessages} />}
          {!messages && !loadFailed && <Loading label="Loading messages" className="h-32" />}
          {messages?.length === 0 && outbox.length === 0 && (
            <div className="grid min-h-[50vh] place-content-center text-center">
              <p className="lp-display text-xl font-bold">No messages yet</p>
              <p className="mt-1 text-[var(--muted)]">Say hello and get the group going.</p>
            </div>
          )}

          {messages?.map((message, i) => {
            const prev = messages[i - 1];
            const newDay = !prev || dayOf(prev) !== dayOf(message);
            const newSender = newDay || prev.sender !== message.sender;
            const own = message.sender === userId;
            return (
              <React.Fragment key={message._id}>
                {newDay && (
                  <p className="my-4 text-center text-sm text-[var(--muted)] first:mt-0">
                    {dayLabel(message)}
                  </p>
                )}
                <div className={newSender ? "mt-4" : "mt-1"}>
                  {!own && newSender && (
                    <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ background: colorFor(message.sender) }}
                        aria-hidden="true"
                      />
                      {roleOf(message.sender)}
                    </p>
                  )}
                  <p
                    className={
                      own
                        ? mine
                        : "w-fit max-w-[85%] whitespace-pre-wrap rounded-lg rounded-bl-sm bg-[var(--mint)] px-3.5 py-2 [overflow-wrap:anywhere] md:max-w-[70%]"
                    }
                  >
                    {message.text}
                  </p>
                  {(messages[i + 1]?.sender !== message.sender ||
                    dayOf(messages[i + 1]) !== dayOf(message)) && (
                    <p className={`mt-1 text-xs text-[var(--muted)] ${own ? "text-right" : ""}`}>
                      {timeLabel(message)}
                    </p>
                  )}
                </div>
              </React.Fragment>
            );
          })}

          {outbox.map((item) => (
            <div key={item.id} className="mt-1">
              <p className={`${mine} ${item.failed ? "" : "opacity-70"}`}>{item.text}</p>
              {item.failed ? (
                <p className="text-right text-sm text-[#a8321a]">
                  Not sent.{" "}
                  <button
                    type="button"
                    onClick={() => retry(item)}
                    className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
                  >
                    Try again
                  </button>
                </p>
              ) : (
                <p className="mt-1 text-right text-xs text-[var(--muted)]">Sending…</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="border-t border-[var(--line)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <textarea
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            aria-label={`Message ${pod.pod_name}`}
            placeholder="Type a message"
            className="field-sizing-content max-h-32 min-h-12 w-full min-w-0 resize-none rounded-lg border-[1.5px] border-[#7d968d] px-3.5 py-2.5 placeholder:text-[var(--muted)]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send"
            className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-lg bg-[var(--violet)] text-white transition-colors hover:bg-[#5230cc] disabled:cursor-not-allowed disabled:bg-[var(--violet-pale)] disabled:text-[var(--muted)]"
          >
            <ArrowUp size={21} />
          </button>
        </div>
      </form>

      {showDetails && <PodDetails pod={pod} onClose={() => setShowDetails(false)} />}
    </div>
  );
}
