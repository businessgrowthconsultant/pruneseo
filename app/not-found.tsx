import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center">
        <Link href="/" className="text-xl font-black">
          Prune<span className="grad-text">SEO</span>
        </Link>
        <h1 className="mt-4 text-3xl font-black">Page not found</h1>
        <p className="mt-2 text-sm text-moss">
          This page does not exist — it may have been moved, or the link may be wrong.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link href="/" className="grad-btn rounded-full py-3 font-bold">
            Back to home
          </Link>
          <Link href="/audit" className="font-bold text-clay-deep">
            Free website audit →
          </Link>
          <Link href="/login" className="font-bold text-clay-deep">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
