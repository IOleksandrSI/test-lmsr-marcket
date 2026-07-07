type ErrorCardProps = {
  readonly title: string;
  readonly message: string;
  readonly onRetry: () => void;
};

export function ErrorCard({ title, message, onRetry }: ErrorCardProps): JSX.Element {
  return (
    <section className="panel panel--error" role="alert" aria-label={title}>
      <div>
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
      <button className="button button--secondary" type="button" onClick={onRetry}>
        Retry
      </button>
    </section>
  );
}
