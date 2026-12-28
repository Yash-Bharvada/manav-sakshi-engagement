export default function PlaceholderSection({ title, id }: { title: string; id: string }) {
  return (
    <section id={id} className="placeholder-section stage-width" aria-label={title}>
      <h2>{title}</h2>
    </section>
  );
}
