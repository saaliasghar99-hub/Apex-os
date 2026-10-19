"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";


type Message = {
  id: string;
  user_id: string;
  username: string;
  message: string;
  created_at: number;
};

export default function ChatPage() {
  console.log("CHAT_PAGE_LOADED");

  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  async function loadMessages() {
    try {
      const response = await fetch("/api/chat", {
        cache: "no-store",
      });

      const data = (await response.json()) as {
        messages?: Message[];
        error?: string;
      };

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        setError(data.error || "خطا در دریافت پیام‌ها.");
        return;
      }

      setMessages(data.messages || []);
    } catch (error) {
      console.error("CHAT_LOAD_ERROR:", error);
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();

    const interval = setInterval(loadMessages, 5000);

    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
  async function loadCurrentUser() {
    console.log("LOAD_CURRENT_USER_STARTED");
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      const data = (await response.json()) as {
        authenticated?: boolean;
        user?: {
          id: string;
        };
      };

      if (!response.ok || !data.authenticated || !data.user) {
        router.replace("/login");
        return;
      }

      setCurrentUserId(data.user.id);
      console.log("CURRENT_USER_ID:", data.user.id);
    } catch (error) {
      console.error("CHAT_USER_ERROR:", error);
      setError("خطایی هنگام بررسی ورود رخ داد.");
    }
  }

  loadCurrentUser();
}, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);
  async function handleDelete(messageId: string) {
  if (!confirm("آیا مطمئن هستید که می‌خواهید این پیام را حذف کنید؟")) {
    return;
  }

  try {
    const response = await fetch("/api/chat", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: messageId,
      }),
    });

    const data = (await response.json()) as {
      success?: boolean;
      error?: string;
    };

    if (response.status === 401) {
      router.replace("/login");
      return;
    }

    if (!response.ok) {
      setError(data.error || "حذف پیام انجام نشد.");
      return;
    }

    setMessages((current) =>
      current.filter((item) => item.id !== messageId)
    );
  } catch (error) {
    console.error("CHAT_DELETE_ERROR:", error);
    setError("خطایی هنگام حذف پیام رخ داد.");
  }
}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = text.trim();

    if (!message || sending) {
      return;
    }

    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
        }),
      });

      const data = (await response.json()) as {
        message?: Message;
        error?: string;
      };

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.message) {
        setError(data.error || "پیام ارسال نشد.");
        return;
      }

      setMessages((current) => [...current, data.message!]);
      setText("");
    } catch (error) {
      console.error("CHAT_SEND_ERROR:", error);
      setError("خطایی هنگام ارسال پیام رخ داد.");
    } finally {
      setSending(false);
    }
  }

  function formatTime(timestamp: number) {
    return new Date(timestamp * 1000).toLocaleTimeString(
      "fa-IR",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">

      <div className="mb-6">
        <h2 className="text-4xl font-bold">
          Group Chat
        </h2>

        <p className="text-zinc-500 mt-2">
          APEX OS community chat
        </p>
      </div>

      <div className="flex-1 min-h-0 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">

        <div className="flex-1 overflow-y-auto p-6 space-y-4">

          {loading ? (
            <div className="text-center text-yellow-400">
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-zinc-500 mt-10">
              هنوز پیامی ارسال نشده است.
            </div>
          ) : (
            messages.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-950 border border-zinc-800 rounded-xl p-4"
              >
                <div className="flex justify-between items-center mb-2">

                  <span className="text-yellow-400 font-bold">
                    {item.username}
                  </span>
                  
<div className="flex items-center gap-3">
  <button
    type="button"
    onClick={() => handleDelete(item.id)}
    className="text-red-400 hover:text-red-300 text-xs"
  >
    حذف
  </button>

  <button
    type="button"
    className="text-blue-400 hover:text-blue-300 text-xs"
  >
    ویرایش
  </button>
</div>
                  <span className="text-zinc-600 text-xs">
                    {formatTime(item.created_at)}
                  </span>

                </div>

                <p className="text-zinc-200 break-words">
                  {item.message}
                </p>
              </div>
            ))
          )}

          <div ref={messagesEndRef} />

        </div>

        {error && (
          <div className="mx-6 mb-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-sm">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-zinc-800 p-4 flex gap-3"
        >

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message..."
            maxLength={1000}
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
          />

          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black px-6 py-3 rounded-xl font-bold"
          >
            {sending ? "Sending..." : "Send"}
          </button>

        </form>

      </div>

    </div>
  );
}
