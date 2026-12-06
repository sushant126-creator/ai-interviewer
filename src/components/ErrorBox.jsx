import { friendlyMessage } from "../lib/ai";

export default function ErrorBox({ error, onRetry }) {
  if (!error) return null;

  const message = typeof error === "string" ? error : friendlyMessage(error);

  return (
    <div role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}