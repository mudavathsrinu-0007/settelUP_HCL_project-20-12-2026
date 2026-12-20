import { LoaderCircle } from 'lucide-react';

interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = 'Loading...',
}: LoaderProps) {
  return (
    <div
      className="flex min-h-48 flex-col items-center justify-center gap-3"
      role="status"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-blue-600"
        aria-hidden="true"
      />
      <p className="text-sm text-slate-600">{message}</p>
    </div>
  );
}
