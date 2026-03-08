"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="flex items-center justify-center min-h-screen bg-page-bg text-text-primary">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Application Error</h2>
            <p className="mb-6 text-gray-400">{error.message}</p>
            <button
              onClick={() => reset()}
              className="px-4 py-2 bg-accent text-white rounded hover:bg-opacity-90"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
