import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCheck, SendHorizontal } from "lucide-react";
import { Avatar, Button, Empty, Loadable } from "@/components/ui";
import { ChatsSkeleton, ThreadMessagesSkeleton } from "@/components/skeletons";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { errorText } from "@/lib/errors";
import { ago, date, time } from "@/lib/format";
import { useTitle } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import { useToast } from "@/lib/toast";

export default function Chats() {
  const { chatId } = useParams();
  const { t, lang } = useLang();
  const chats = useQuery({ queryKey: ["chats"], queryFn: api.chats.list });
  useTitle(t("Messages", "الرسائل"));
  const current = chats.data?.find((c) => c.chat_id === chatId);

  return (
    <Loadable query={chats} skeleton={<ChatsSkeleton hasChat={Boolean(chatId)} />} isEmpty={(d) => d.length === 0} empty={<Empty title={t("No conversations yet", "لا توجد محادثات بعد")}>{t("Start one from a profile, an offer or a contract.", "ابدأ محادثة من ملف شخصي أو عرض أو عقد.")}</Empty>}>
      {(list) => (
        <div className="flex h-[calc(100dvh-190px)] min-h-[420px] overflow-hidden rounded-3xl bg-paper ring-1 ring-line lg:h-[calc(100dvh-130px)]">
          <nav aria-label={t("Conversations", "المحادثات")} className={`w-full shrink-0 overflow-y-auto border-line p-2 md:block md:w-80 md:border-e ${chatId ? "hidden" : ""}`}>
            <h1 className="px-4 pt-4 pb-3 text-xl">{t("Messages", "الرسائل")}</h1>
            {list.map((chat) => (
              <NavLink key={chat.chat_id} to={`/chats/${chat.chat_id}`} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3 py-3 transition duration-300 ${isActive ? "bg-clay-soft" : "hover:bg-sand/70"}`}>
                <Avatar name={chat.counterpart?.name ?? "?"} seed={chat.counterpart?.u_id} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-medium" dir="auto">{chat.counterpart?.name ?? t("Deleted account", "حساب محذوف")}</span>
                    {chat.lastMessage && <span className="shrink-0 text-xs text-ink-3">{ago(chat.lastMessage.sent_at, lang)}</span>}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${chat.unreadCount ? "font-medium text-ink" : "text-ink-2"}`}>
                      {chat.lastMessage ? <>{chat.lastMessage.isMine && t("You: ", "أنت: ")}<bdi>{chat.lastMessage.content}</bdi></> : t("No messages yet", "لا توجد رسائل بعد")}
                    </span>
                    {chat.unreadCount > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-clay px-1.5 text-[11px] leading-5 text-paper">{chat.unreadCount}</span>}
                  </span>
                </span>
              </NavLink>
            ))}
          </nav>
          {chatId ? <Thread key={chatId} chatId={chatId} counterpart={current?.counterpart} unread={current?.unreadCount} /> : <p className="hidden flex-1 place-items-center text-ink-3 md:grid">{t("Choose a conversation", "اختر محادثة")}</p>}
        </div>
      )}
    </Loadable>
  );
}

function Thread({ chatId, counterpart, unread }) {
  const { t, lang, isAr } = useLang();
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const scroller = useRef(null);
  const key = useMemo(() => ["messages", chatId], [chatId]);
  const Back = isAr ? ArrowRight : ArrowLeft;

  // Pages go backwards in time: page 0 is the newest, and is polled for new messages
  const query = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => api.chats.messages(chatId, pageParam),
    initialPageParam: undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    refetchInterval: 5000,
  });
  const messages = (query.data?.pages ?? []).flatMap((p) => p.items).reverse();
  const last = messages.at(-1)?.msg_id;

  // Keep the newest message in view, unless the reader has scrolled up into the history
  const pinned = useRef(true);

  useEffect(() => {
    if (!unread) return;
    api.chats.markRead(chatId).then(() => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }).catch(() => {});
  }, [chatId, unread, last, queryClient]);

  const send = useMutation({
    mutationFn: (content) => api.chats.send(chatId, content),
    onSuccess: () => {
      pinned.current = true;
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      return queryClient.invalidateQueries({ queryKey: key });
    },
    onError: (err, content) => {
      setText(content); // give the words back
      toast(errorText(err, t), "error");
    },
  });
  useLayoutEffect(() => {
    if (pinned.current && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [last, send.isPending]);

  const submit = (e) => {
    e?.preventDefault();
    const content = text.trim();
    if (!content || send.isPending) return;
    setText("");
    pinned.current = true;
    send.mutate(content);
  };

  const loadOlder = async () => {
    const node = scroller.current;
    const before = node.scrollHeight;
    await query.fetchNextPage();
    requestAnimationFrame(() => { node.scrollTop += node.scrollHeight - before; });
  };

  return (
    <section aria-label={t("Conversation", "المحادثة")} className="flex min-w-0 flex-1 animate-fade flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
        <Link to="/chats" aria-label={t("Back to conversations", "العودة للمحادثات")} className="grid size-11 place-items-center rounded-full hover:bg-sand md:hidden"><Back size={20} /></Link>
        <Avatar name={counterpart?.name ?? "?"} seed={counterpart?.u_id} />
        {user.role === "client" && counterpart ? <Link to={`/providers/${counterpart.u_id}`} viewTransition className="truncate font-medium hover:text-clay" dir="auto">{counterpart.name}</Link> : <p className="truncate font-medium" dir="auto">{counterpart?.name}</p>}
      </header>

      <div ref={scroller} onScroll={(e) => { const n = e.currentTarget; pinned.current = n.scrollHeight - n.scrollTop - n.clientHeight < 80; }} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
        <Loadable query={query} skeleton={<ThreadMessagesSkeleton />} isEmpty={(d) => d.pages[0].items.length === 0} empty={<p className="pt-10 text-center text-ink-3">{t("Say hello.", "ابدأ بالتحية.")}</p>}>
          {() => (
            <>
              {query.hasNextPage && <div className="mb-4 text-center"><Button size="sm" variant="plain" busy={query.isFetchingNextPage} onClick={loadOlder}>{t("Earlier messages", "رسائل أقدم")}</Button></div>}
              <ul className="space-y-2">
                {messages.map((m, i) => {
                  const day = date(m.sent_at, lang);
                  const newDay = i === 0 || day !== date(messages[i - 1].sent_at, lang);
                  return (
                    <Fragment key={m.msg_id}>
                      {newDay && <li className="py-3 text-center text-xs text-ink-3">{day}</li>}
                      <li className={`flex animate-rise ${m.isMine ? "justify-end" : ""}`}>
                        <div className={`max-w-[min(80%,32rem)] rounded-3xl px-4 py-2.5 ${m.isMine ? "rounded-ee-lg bg-wash" : "rounded-es-lg bg-sand"}`}>
                          <p className="break-words whitespace-pre-line" dir="auto">{m.content}</p>
                          <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-ink-2">{time(m.sent_at, lang)}{m.isMine && m.read_at && <CheckCheck size={14} aria-label={t("Read", "مقروءة")} />}</p>
                        </div>
                      </li>
                    </Fragment>
                  );
                })}
                {send.isPending && <li className="flex justify-end"><p className="max-w-[min(80%,32rem)] rounded-3xl rounded-ee-lg bg-wash px-4 py-2.5 whitespace-pre-line opacity-60" dir="auto">{send.variables}</p></li>}
              </ul>
            </>
          )}
        </Loadable>
      </div>

      <form onSubmit={submit} className="flex items-end gap-2 border-t border-line p-3 sm:p-4">
        <textarea
          rows={1}
          value={text}
          dir="auto"
          maxLength={4000}
          aria-label={t("Message", "الرسالة")}
          placeholder={t("Write a message", "اكتب رسالة")}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          className="control max-h-36 resize-none !rounded-3xl [field-sizing:content]"
        />
        <Button type="submit" aria-label={t("Send", "إرسال")} disabled={!text.trim()} busy={send.isPending} className="size-[46px] !min-h-0 !px-0">{!send.isPending && <SendHorizontal size={19} className="rtl:-scale-x-100" />}</Button>
      </form>
    </section>
  );
}
