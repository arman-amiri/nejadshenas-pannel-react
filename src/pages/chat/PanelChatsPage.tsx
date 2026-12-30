import axios from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { getPanelChatMessages, getPanelChats } from '../../services/panelChatService'
import type { PanelChat, PanelChatMessage } from '../../types/panelChat'
import { ChatFilters } from './ChatFilters'
import {
  createChatFilterSearchParams,
  parsePanelChatFilters,
  readChatFilterFormValues,
} from './chatFilterUtils'
import type { ChatFilterFormValues } from './chatFilterUtils'

const pageSize = 20
const messagePageSize = 30
const persianNumber = new Intl.NumberFormat('fa-IR')
const dateTimeFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function PanelChatsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const [chats, setChats] = useState<PanelChat[]>([])
  const [totalChats, setTotalChats] = useState(0)
  const [totalChatPages, setTotalChatPages] = useState(1)
  const [isLoadingChats, setIsLoadingChats] = useState(true)
  const [chatError, setChatError] = useState('')
  const [chatRetryCount, setChatRetryCount] = useState(0)
  const [selectedChat, setSelectedChat] = useState<PanelChat | null>(null)
  const [messages, setMessages] = useState<PanelChatMessage[]>([])
  const [totalMessages, setTotalMessages] = useState(0)
  const [totalMessagePages, setTotalMessagePages] = useState(1)
  const [messagePage, setMessagePage] = useState(1)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [messageError, setMessageError] = useState('')
  const [messageRetryCount, setMessageRetryCount] = useState(0)
  const messageListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadChats() {
      setIsLoadingChats(true)
      setChatError('')
      try {
        const response = await getPanelChats(
          page,
          pageSize,
          parsePanelChatFilters(new URLSearchParams(queryString)),
          controller.signal,
        )
        setChats(response.data.items)
        setTotalChats(response.data.pagination.total)
        setTotalChatPages(Math.max(1, response.data.pagination.totalPages))
      } catch (error) {
        if (!controller.signal.aborted) {
          setChatError(getErrorMessage(error, 'دریافت فهرست گفتگوها با خطا مواجه شد.'))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingChats(false)
      }
    }

    void loadChats()
    return () => controller.abort()
  }, [page, queryString, chatRetryCount])

  useEffect(() => {
    if (!selectedChat) return

    const controller = new AbortController()
    const chatId = selectedChat.id
    async function loadMessages() {
      setIsLoadingMessages(true)
      setMessageError('')
      try {
        const filters = parsePanelChatFilters(new URLSearchParams(queryString))
        const response = await getPanelChatMessages(
          chatId,
          messagePage,
          messagePageSize,
          { fromDate: filters.fromDate, toDate: filters.toDate },
          controller.signal,
        )
        setMessages(response.data.items)
        setTotalMessages(response.data.pagination.total)
        setTotalMessagePages(Math.max(1, response.data.pagination.totalPages))
      } catch (error) {
        if (!controller.signal.aborted) {
          setMessageError(getErrorMessage(error, 'دریافت پیام‌های گفتگو با خطا مواجه شد.'))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingMessages(false)
      }
    }

    void loadMessages()
    return () => controller.abort()
  }, [messagePage, messageRetryCount, queryString, selectedChat])

  const orderedMessages = useMemo(
    () => [...messages].reverse(),
    [messages],
  )

  useEffect(() => {
    if (!isLoadingMessages && messagePage === 1 && messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight
    }
  }, [isLoadingMessages, messagePage, orderedMessages])

  function applyFilters(values: ChatFilterFormValues) {
    clearSelectedChat()
    setMessagePage(1)
    setSearchParams(createChatFilterSearchParams(values))
  }

  function resetFilters() {
    clearSelectedChat()
    setMessagePage(1)
    setSearchParams(new URLSearchParams())
  }

  function goToChatPage(nextPage: number) {
    clearSelectedChat()
    const nextParams = new URLSearchParams(searchParams)
    if (nextPage <= 1) nextParams.delete('page')
    else nextParams.set('page', String(nextPage))
    setSearchParams(nextParams)
  }

  function openChat(chat: PanelChat) {
    setSelectedChat(chat)
    setMessages([])
    setTotalMessages(0)
    setTotalMessagePages(1)
    setMessagePage(1)
    setMessageError('')
    setIsLoadingMessages(true)
  }

  function clearSelectedChat() {
    setSelectedChat(null)
    setMessages([])
    setTotalMessages(0)
    setTotalMessagePages(1)
    setIsLoadingMessages(false)
  }

  function changeMessagePage(nextPage: number) {
    setMessagePage(Math.min(totalMessagePages, Math.max(1, nextPage)))
  }

  return (
    <section className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="mb-5">
        <h1 className="text-xl font-bold text-text">مدیریت گفتگوها</h1>
        <p className="mt-1 text-sm text-text-secondary">
          مشاهدهٔ پیام‌ها فقط‌خواندنی است و وضعیت خوانده‌شدن پیام‌ها را تغییر نمی‌دهد.
        </p>
      </header>

      <ChatFilters
        key={queryString}
        initialValues={readChatFilterFormValues(new URLSearchParams(queryString))}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.5fr)]">
        <section className={`${selectedChat ? 'hidden lg:flex' : 'flex'} min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-border bg-surface`}>
          <div className="flex items-center justify-between border-b border-border p-4">
            <div>
              <h2 className="font-bold text-text">گفتگوهای فعال</h2>
              {!isLoadingChats && !chatError && (
                <p className="mt-1 text-xs text-text-secondary">
                  {persianNumber.format(totalChats)} گفتگو
                </p>
              )}
            </div>
            <Button
              variant="outline"
              className="h-10 w-auto px-3 text-sm"
              disabled={isLoadingChats}
              onClick={() => setChatRetryCount((count) => count + 1)}
            >
              تازه‌سازی
            </Button>
          </div>

          {isLoadingChats && (
            <div className="space-y-3 p-4" aria-live="polite">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-28 animate-pulse rounded-xl bg-surface-muted" />
              ))}
            </div>
          )}
          {!isLoadingChats && chatError && (
            <div className="m-4 rounded-xl bg-error/5 p-4 text-center" role="alert">
              <p className="mb-3 text-sm text-error">{chatError}</p>
              <Button onClick={() => setChatRetryCount((count) => count + 1)}>
                تلاش مجدد
              </Button>
            </div>
          )}
          {!isLoadingChats && !chatError && chats.length === 0 && (
            <p className="p-6 text-center text-sm text-text-secondary">
              گفتگویی با این مشخصات پیدا نشد.
            </p>
          )}
          {!isLoadingChats && !chatError && chats.length > 0 && (
            <div className="flex-1 divide-y divide-border overflow-y-auto">
              {chats.map((chat) => (
                <Button
                  key={chat.id}
                  variant="outline"
                  aria-current={selectedChat?.id === chat.id ? 'true' : undefined}
                  className={`h-auto min-h-36 w-full justify-start rounded-none border-0 px-4 py-4 text-right ${selectedChat?.id === chat.id ? 'bg-light-blue' : 'bg-surface'} hover:bg-surface-muted`}
                  onClick={() => openChat(chat)}
                >
                  <div className="w-full min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-bold text-text">
                          {chat.ad.title || 'گفتگو درباره آگهی'}
                        </span>
                        {chat.onlineUserIds?.length ? (
                          <span className="shrink-0 rounded-full bg-success/10 px-2 py-0.5 text-[10px] text-success">
                            آنلاین
                          </span>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-[11px] text-text-secondary">
                        {formatDate(chat.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-text-secondary" dir="ltr">
                      {chat.id}
                    </p>
                    <div className="mt-2 space-y-1 text-xs text-text-secondary">
                      {chat.userDetails.map((user) => (
                        <p key={user.id} className="truncate">
                          {user.name} {user.family} · {user.mobile}
                          {chat.adOwner?.id === user.id ? ' · صاحب آگهی' : ''}
                          {chat.onlineUserIds?.includes(String(user.id)) ? ' · آنلاین' : ''}
                        </p>
                      ))}
                    </div>
                    <p className="mt-2 truncate text-sm text-text">
                      {getLastMessagePreview(chat)}
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          )}

          {!isLoadingChats && !chatError && totalChatPages > 1 && (
            <div className="flex items-center justify-between border-t border-border p-3">
              <Button
                variant="outline"
                className="h-10 w-auto px-3 text-sm"
                disabled={page <= 1}
                onClick={() => goToChatPage(page - 1)}
              >
                قبلی
              </Button>
              <span className="text-xs text-text-secondary">
                {persianNumber.format(page)} از {persianNumber.format(totalChatPages)}
              </span>
              <Button
                variant="outline"
                className="h-10 w-auto px-3 text-sm"
                disabled={page >= totalChatPages}
                onClick={() => goToChatPage(page + 1)}
              >
                بعدی
              </Button>
            </div>
          )}
        </section>

        <section
          className={`${selectedChat ? 'flex' : 'hidden lg:flex'} min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-border bg-surface`}
        >
          {selectedChat ? (
            <>
              <header className="border-b border-border bg-surface p-4">
                <Button
                  variant="outline"
                  className="mb-3 h-10 w-auto px-3 text-sm lg:hidden"
                  onClick={clearSelectedChat}
                >
                  ← بازگشت به گفتگوها
                </Button>
                <h2 className="font-bold text-text">{selectedChat.ad.title || 'گفتگو'}</h2>
                <p className="mt-1 text-xs text-text-secondary">
                  آگهی: {selectedChat.adShortLink} · شناسه چت:
                  <span className="mr-1" dir="ltr">{selectedChat.id}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-secondary">
                  {selectedChat.userDetails.map((user) => (
                    <span key={user.id}>
                      {user.name} {user.family} ({user.mobile})
                      {selectedChat.adOwner?.id === user.id ? ' · صاحب آگهی' : ''}
                    </span>
                  ))}
                </div>
              </header>

              <div
                ref={messageListRef}
                className="flex-1 space-y-3 overflow-y-auto bg-[#F0F0F2] p-4"
                aria-live="polite"
              >
                {isLoadingMessages && (
                  <p className="py-8 text-center text-sm text-text-secondary">در حال دریافت پیام‌ها...</p>
                )}
                {!isLoadingMessages && messageError && (
                  <div className="mx-auto max-w-md rounded-xl bg-error/5 p-4 text-center" role="alert">
                    <p className="mb-3 text-sm text-error">{messageError}</p>
                    <Button onClick={() => setMessageRetryCount((count) => count + 1)}>
                      تلاش مجدد
                    </Button>
                  </div>
                )}
                {!isLoadingMessages && !messageError && orderedMessages.length === 0 && (
                  <p className="py-8 text-center text-sm text-text-secondary">
                    پیامی در این بازه پیدا نشد.
                  </p>
                )}
                {!isLoadingMessages && !messageError && orderedMessages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    chat={selectedChat}
                  />
                ))}
              </div>

              {!isLoadingMessages && !messageError && totalMessages > 0 && (
                <footer className="flex items-center justify-between border-t border-border bg-surface p-3">
                  <Button
                    variant="outline"
                    className="h-10 w-auto px-3 text-sm"
                    disabled={messagePage >= totalMessagePages}
                    onClick={() => changeMessagePage(messagePage + 1)}
                  >
                    پیام‌های قدیمی‌تر
                  </Button>
                  <span className="text-xs text-text-secondary">
                    {persianNumber.format(totalMessages)} پیام
                  </span>
                  <Button
                    variant="outline"
                    className="h-10 w-auto px-3 text-sm"
                    disabled={messagePage <= 1}
                    onClick={() => changeMessagePage(messagePage - 1)}
                  >
                    جدیدتر
                  </Button>
                </footer>
              )}
            </>
          ) : (
            <div className="m-auto hidden max-w-sm p-8 text-center text-sm text-text-secondary lg:block">
              برای مشاهدهٔ پیام‌ها، یک گفتگو را از فهرست انتخاب کنید.
            </div>
          )}
        </section>
      </div>
    </section>
  )
}

function MessageBubble({
  message,
  chat,
}: {
  message: PanelChatMessage
  chat: PanelChat
}) {
  const isSender = String(message.senderId) === String(chat.sender.id)
  const senderName = message.sender
    ? `${message.sender.name} ${message.sender.family}`.trim()
    : isSender
      ? `${chat.sender.name} ${chat.sender.family}`.trim()
      : `${chat.receiver.name} ${chat.receiver.family}`.trim()

  return (
    <div className={`flex ${isSender ? 'justify-start' : 'justify-end'}`}>
      <article
        className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${isSender ? 'rounded-tr-sm bg-light-blue' : 'rounded-tl-sm bg-white'}`}
      >
        <p className="mb-1 text-[11px] font-medium text-primary">{senderName}</p>
        {message.repliedTo && (
          <blockquote className="mb-2 border-r-2 border-primary pr-2 text-xs text-text-secondary">
            {message.repliedTo.content}
          </blockquote>
        )}
        {message.deletedByUserAt ? (
          <p className="text-sm italic text-text-secondary">این پیام حذف شده است.</p>
        ) : (
          <MessageContent message={message} />
        )}
        <div className="mt-2 flex items-center justify-end gap-2 text-[10px] text-text-secondary">
          {message.isEdited && <span>ویرایش‌شده</span>}
          <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
        </div>
      </article>
    </div>
  )
}

function MessageContent({ message }: { message: PanelChatMessage }) {
  const mediaUrl = message.content.media?.url
  return (
    <div className="space-y-2">
      {message.content.text && (
        <p className="whitespace-pre-wrap break-words text-sm text-text">{message.content.text}</p>
      )}
      {mediaUrl && message.type === 'image' && (
        <a href={mediaUrl} target="_blank" rel="noreferrer">
          <img
            src={mediaUrl}
            alt="تصویر ارسال‌شده در گفتگو"
            className="max-h-72 max-w-full rounded-lg object-contain"
            loading="lazy"
          />
        </a>
      )}
      {mediaUrl && message.type === 'video' && (
        <video src={mediaUrl} controls className="max-h-72 max-w-full rounded-lg">
          مرورگر شما پخش ویدیو را پشتیبانی نمی‌کند.
        </video>
      )}
      {mediaUrl && message.type === 'audio' && (
        <audio src={mediaUrl} controls className="max-w-full">
          مرورگر شما پخش صدا را پشتیبانی نمی‌کند.
        </audio>
      )}
      {mediaUrl && message.type === 'file' && (
        <a
          href={mediaUrl}
          target="_blank"
          rel="noreferrer"
          className="break-all text-sm text-primary underline"
        >
          دریافت فایل ارسالی
        </a>
      )}
      {!message.content.text && !mediaUrl && (
        <p className="text-sm text-text-secondary">محتوای پیام در دسترس نیست.</p>
      )}
    </div>
  )
}

function getLastMessagePreview(chat: PanelChat): string {
  const lastMessage = chat.lastMessage
  if (!lastMessage) return 'هنوز پیامی ارسال نشده است.'
  if (lastMessage.text) return lastMessage.text
  if (lastMessage.type === 'image') return 'تصویر'
  if (lastMessage.type === 'video') return 'ویدیو'
  if (lastMessage.type === 'audio') return 'پیام صوتی'
  if (lastMessage.type === 'file') return 'فایل'
  return 'پیام جدید'
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date)
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback
  const data: unknown = error.response?.data
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return fallback
  }
  const message = data.message
  if (typeof message === 'string') return message
  if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
    return message.join('، ')
  }
  return fallback
}
