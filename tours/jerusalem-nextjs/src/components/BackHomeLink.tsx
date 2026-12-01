import Link from "next/link";

// A plain link back to the home page, at the top of every inner page.
export function BackHomeLink() {
  return (
    <Link
      href="/"
      className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-[15px] font-bold text-white hover:bg-white/10"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4 fill-none stroke-current"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
      חזרה לדף הראשי
    </Link>
  );
}
