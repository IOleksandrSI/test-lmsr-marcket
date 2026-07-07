type LoadingCardProps = {
  readonly title: string;
};

export function LoadingCard({ title }: LoadingCardProps): JSX.Element {
  return (
    <section className="panel panel--loading" aria-label={title} aria-busy="true">
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
    </section>
  );
}
