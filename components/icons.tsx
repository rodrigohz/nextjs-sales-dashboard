export function IconOverview({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 13h7V4H4v9Zm9 7h7V4h-7v16ZM4 20h7v-5H4v5Z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function IconCustomers({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="9.5" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M20 19v-1a3.5 3.5 0 0 0-2.5-3.35M16.5 5.2a3 3 0 0 1 0 5.6" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function IconProducts({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 12 4 8.5M12 12l8-3.5M12 12v8" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function IconReports({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3h7l5 5v13H7V3Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M14 3v5h5M9 13h6M9 17h6" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
