import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-page-bg text-text-primary">
      <div className="text-center">
        <h2 className="text-4xl font-bold mb-4">404</h2>
        <p className="mb-6 text-gray-400">Page not found</p>
        <Link
          href="/"
          className="px-4 py-2 bg-accent text-white rounded hover:bg-opacity-90 inline-block"
        >
          Go back home
        </Link>
      </div>
    </div>
  );
}
