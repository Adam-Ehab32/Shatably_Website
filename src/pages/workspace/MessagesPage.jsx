import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { chatService } from "../../services/chatService.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../../utils/friendlyError.js";

export default function MessagesPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [messages, setMessages] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);

  const isAdmin = user?.role === "admin" || user?.role === "ADMIN";

  const loadChats = useCallback(async () => {
    if (isAdmin) {
      setLoading(false);
      return;
    }
    setErrorAlert(null);
    try {
      setLoading(true);
      if (state?.counterpartId && user?.role) {
        const openPayload =
          user.role === "client"
            ? { provider_id: state.counterpartId }
            : { client_id: state.counterpartId };
        const opened = await chatService.openChat(openPayload).catch(() => null);
        const openedId = opened?.data?.chat?.chat_id || opened?.data?.chat_id;
        if (openedId) setActiveChatId(openedId);
      }

      const res = await chatService.list();
      const items = res?.data?.items || res?.data?.chats || [];
      setChats(items);
      if (!activeChatId && items.length > 0) {
        setActiveChatId(items[0].chat_id);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, state?.counterpartId, user?.role, activeChatId]);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const loadMessages = useCallback(
    async (beforeCursor = null) => {
      if (!activeChatId || isAdmin) return;
      setErrorAlert(null);
      try {
        const res = await chatService.getMessages(activeChatId, {
          before: beforeCursor || undefined,
          limit: 30,
        });
        const items = (res?.data?.items || []).slice().reverse();
        setNextCursor(res?.data?.nextCursor || null);
        setMessages((prev) => (beforeCursor ? [...items, ...prev] : items));
        if (!beforeCursor) {
          await chatService.markRead(activeChatId).catch(() => {});
        }
      } catch (err) {
        setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
      }
    },
    [activeChatId, isAdmin]
  );

  useEffect(() => {
    loadMessages(null);
  }, [loadMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeChatId) return;
    setErrorAlert(null);
    try {
      setSending(true);
      const res = await chatService.sendMessage(activeChatId, draft.trim());
      const sent = res?.data?.message || res?.data;
      if (sent) {
        setMessages((prev) => [...prev, { ...sent, isMine: true }]);
      } else {
        await loadMessages(null);
      }
      setDraft("");
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setSending(false);
    }
  };

  if (isAdmin) {
    return (
      <section className="sh-card">
        <h1 style={{ margin: "0 0 6px", fontSize: "20px" }}>Direct Messages</h1>
        <p style={{ margin: 0, fontSize: "14px", color: "var(--ink-secondary)" }}>
          Direct chats are private between clients and providers.
        </p>
      </section>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 280px) 1fr", gap: "16px" }}>
      <aside className="sh-card" style={{ display: "grid", gap: "8px", alignContent: "start" }}>
        <h2 style={{ margin: "0 0 4px", fontSize: "17px" }}>Conversations</h2>
        {loading ? (
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Loading chats...</div>
        ) : chats.length === 0 ? (
          <div style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>No conversations yet.</div>
        ) : (
          chats.map((c) => {
            const selected = c.chat_id === activeChatId;
            return (
              <button
                key={c.chat_id}
                type="button"
                className={`sh-btn ${selected ? "sh-btn--bronze" : ""}`}
                style={{ justifyContent: "space-between", textAlign: "start" }}
                onClick={() => setActiveChatId(c.chat_id)}
              >
                <span>{c.counterpart?.name || "Conversation"}</span>
                {Number(c.unreadCount || 0) > 0 && (
                  <span className="sh-tag tabular-nums">{c.unreadCount}</span>
                )}
              </button>
            );
          })
        )}
      </aside>

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <h1 style={{ margin: 0, fontSize: "20px" }}>Direct Chat</h1>

        <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

        {nextCursor && (
          <button type="button" className="sh-btn" onClick={() => loadMessages(nextCursor)}>
            Load Older Messages
          </button>
        )}

        <div
          style={{
            display: "grid",
            gap: "8px",
            maxHeight: "360px",
            overflowY: "auto",
            padding: "12px",
            border: "1px solid var(--border-stone)",
            borderRadius: "10px",
            background: "var(--bg-canvas)",
          }}
        >
          {messages.length === 0 ? (
            <div style={{ fontSize: "13.5px", color: "var(--ink-secondary)" }}>
              No messages in this conversation yet.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.m_id || msg.id || msg.sent_at}
                style={{
                  justifySelf: msg.isMine ? "end" : "start",
                  maxWidth: "78%",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid var(--border-stone)",
                  background: msg.isMine ? "var(--accent-bronze-tint)" : "var(--bg-surface)",
                }}
              >
                <div style={{ fontSize: "14px" }}>{msg.content}</div>
                {msg.sent_at && (
                  <div className="tabular-nums" style={{ fontSize: "11px", color: "var(--ink-secondary)", marginTop: "4px" }}>
                    {new Date(msg.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} style={{ display: "flex", gap: "10px" }}>
          <input
            className="sh-input"
            placeholder="Write a message..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!activeChatId || sending}
          />
          <button type="submit" className="sh-btn sh-btn--bronze" disabled={!activeChatId || sending}>
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </section>
    </div>
  );
}
