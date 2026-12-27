export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#FF6B00" />
      <path d="M12 24.5L20 12.5L28 24.5H23.5L20 18.8L16.5 24.5H12Z" fill="#FFFFFF" />
      <rect x="13" y="26.5" width="14" height="3" rx="1.5" fill="#FFF0E5" />
    </svg>
  );
}
