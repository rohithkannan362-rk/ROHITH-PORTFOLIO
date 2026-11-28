import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col items-start justify-end pb-20 wrap">
      <p className="mono muted mb-4">404</p>
      <h1 className="display-1 max-w-[14ch]">
        This pearl hasn&rsquo;t <em>formed</em> yet.
      </h1>
      <Link href="/" className="pill mt-10">
        <span className="mono">Back home</span>
      </Link>
    </main>
  );
}
