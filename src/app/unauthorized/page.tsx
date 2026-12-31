import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Unauthorized</h1>
        <p className="mt-2 text-sm text-slate-500">
          Your account does not have access to this area.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-teal-700">
          Return to workspace
        </Link>
      </div>
    </div>
  );
}
