import { API_BASE_URL } from "@/services/eventService";

interface ErrorStateProps {
  title?: string;
  message: string;
  showApiHint?: boolean;
}

export default function ErrorState({
  title = "Something went wrong",
  message,
  showApiHint = true,
}: ErrorStateProps) {
  return (
    <div className="state state-error" role="alert">
      <h2>{title}</h2>
      <p>{message}</p>
      {showApiHint && (
        <p className="muted">
          The frontend is calling <code>{API_BASE_URL}</code>. Start the NestJS API or
          update <code>NEXT_PUBLIC_API_BASE_URL</code> in <code>.env.local</code>, then
          reload this page.
        </p>
      )}
    </div>
  );
}
