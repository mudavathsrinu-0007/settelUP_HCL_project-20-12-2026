import { LoaderCircle } from 'lucide-react';

interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = 'Loading...',
}: LoaderProps) {
  return (
    <div
      className="flex min-h-60 flex-col items-center justify-center gap-3 px-4"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-[#059669]"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-[#475569]">{message}</p>
    </div>
  );
}
