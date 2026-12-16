import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { chatService } from "../../services/chatService.js";
import { formatDate } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function MessagesPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadChats = useCallback(async () => {
    try {
      setLoadingChats(true);
      const res = await chatService.list();
      const list = res?.data?.chats || res?.data?.items || res?.chats || [];
      setChats(list);
      if (list.length > 0 && !selectedChatId) {
        setSelectedChatId(list[0].chat_id || list[0].id);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoadingChats(false);
    }
  }, [selectedChatId, lang]);

  const loadMessages = useCallback(async () => {
    if (!selectedChatId) return;
    try {
      setLoadingMsgs(true);
      const res = await chatService.getMessages(selectedChatId, { limit: 40 });
      const raw = res?.data?.messages || res?.data?.items || res?.messages || [];
      // API returns newest-first; reverse for chronological conversation view
      setMessages([...raw].reverse());
      await chatService.markRead(selectedChatId).catch(() => {});
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoadingMsgs(false);
    }
  }, [selectedChatId, lang]);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !selectedChatId || sending) return;
    try {
      setSending(true);
      await chatService.sendMessage(selectedChatId, draft.trim());
      setDraft("");
      await loadMessages();
      loadChats();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setSending(false);
    }
  };

  const activeChat = chats.find((c) => (c.chat_id || c.id) === selectedChatId);

  return (
    <div className="space-y-4">
      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[70vh]">
        {/* Conversations List */}
        <aside className="sh-card md:col-span-4 !p-0 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#E2E0DC] bg-[#F7F6F3]">
            <h1 className="text-base font-bold text-[#374151] m-0">
              {isAr ? "المحادثات المباشرة" : "Project Messages"}
            </h1>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E0DC]">
            {loadingChats ? (
              <div className="p-4 space-y-3">
                <div className="sh-skeleton h-12 w-full" />
                <div className="sh-skeleton h-12 w-full" />
              </div>
            ) : chats.length === 0 ? (
              <p className="p-6 text-xs text-[#6B7280] text-center m-0">
                {isAr
                  ? "لا توجد محادثات نشطة. تبدأ المحادثة بعد التعاقد أو التقديم على مشروع."
                  : "No active conversations yet."}
              </p>
            ) : (
              chats.map((chat) => {
                const cid = chat.chat_id || chat.id;
                const other = chat.counterpart || chat.otherUser || {};
                const name =
                  other.company_name ||
                  [other.fname, other.lname].filter(Boolean).join(" ") ||
                  (isAr ? "مستخدم شطبلي" : "Shatably User");
                const isSelected = cid === selectedChatId;

                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setSelectedChatId(cid)}
                    className={`w-full text-start p-4 transition-colors cursor-pointer ${
                      isSelected ? "bg-[#F5F1ED]" : "bg-white hover:bg-[#F7F6F3]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-[#374151] truncate">{name}</strong>
                      {Number(chat.unreadCount) > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#8C6D53] text-white text-[10px] font-bold tabular-nums">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                    {chat.lastMessage?.content && (
                      <p className="text-xs text-[#6B7280] truncate mt-1 mb-0">
                        {chat.lastMessage.content}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Conversation Thread */}
        <section className="sh-card md:col-span-8 !p-0 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#E2E0DC] bg-[#F7F6F3] flex items-center justify-between">
            <strong className="text-sm text-[#374151]">
              {activeChat
                ? [
                    activeChat.counterpart?.fname,
                    activeChat.counterpart?.lname,
                  ]
                    .filter(Boolean)
                    .join(" ") ||
                  activeChat.counterpart?.company_name ||
                  (isAr ? "غرفة المحادثة" : "Conversation")
                : isAr
                ? "اختر محادثة"
                : "Select a conversation"}
            </strong>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F6F3]/40 max-h-[52vh]">
            {loadingMsgs ? (
              <div className="sh-skeleton h-20 w-2/3" />
            ) : messages.length === 0 ? (
              <p className="text-xs text-[#6B7280] text-center py-10 m-0">
                {isAr
                  ? "ابدأ المحادثة لمناقشة تفاصيل المقايسة ومواعيد المعاينة."
                  : "Send a message to coordinate site visits, materials, and milestones."}
              </p>
            ) : (
              messages.map((msg) => {
                const isMine = msg.sender_id === user?.u_id;
                return (
                  <div
                    key={msg.msg_id || msg.id}
                    className={`flex flex-col max-w-[78%] ${
                      isMine ? "ms-auto items-end" : "me-auto items-start"
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                        isMine
                          ? "bg-[#374151] text-white"
                          : "bg-white border border-[#E2E0DC] text-[#374151]"
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.created_at && (
                      <span className="text-[10px] text-[#6B7280] mt-1 tabular-nums">
                        {formatDate(msg.created_at, isAr ? "ar-EG" : "en-US")}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {selectedChatId && (
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-[#E2E0DC] bg-white flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={2000}
                className="sh-input flex-1"
                placeholder={
                  isAr ? "اكتب رسالتك هنا..." : "Type your message..."
                }
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="sh-btn sh-btn--bronze"
              >
                {sending
                  ? isAr
                    ? "إرسال..."
                    : "Sending..."
                  : isAr
                  ? "إرسال"
                  : "Send"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}