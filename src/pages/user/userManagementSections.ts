interface UserManagementSection {
  id: string
  title: string
  icon: string
}

export const userManagementSections: UserManagementSection[] = [
  { id: 'chats', title: 'لیست چت‌های کاربر', icon: '◌' },
  { id: 'payments', title: 'مشاهده پرداخت‌های کاربر', icon: '◆' },
  { id: 'ads', title: 'مشاهده آگهی‌های کاربر', icon: '▦' },
  { id: 'messages', title: 'ارسال پیامک یا نوتیفیکیشن به کاربر', icon: '✉' },
  { id: 'badges', title: 'مشاهده لیست نشان‌های کاربر', icon: '✦' },
  { id: 'reports-made', title: 'مشاهده گزارش‌هایی که کاربر کرده', icon: '⚑' },
  { id: 'reports-received', title: 'مشاهده گزارش‌هایی که از کاربر شده', icon: '!' },
  { id: 'capabilities', title: 'مدیریت قابلیت‌های کاربر', icon: '⚙' },
]
