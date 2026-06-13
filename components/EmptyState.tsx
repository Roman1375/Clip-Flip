const EmptyState = ({ icon: Icon, title, description }: EmptyStateProps) => {
  return (
    <section className="empty-state">
      <figure>
        <Icon className="size-9 text-orange-400" />
      </figure>
      <article>
        <h1>{title}</h1>
        <p>{description}</p>
      </article>
    </section>
  );
};

export default EmptyState;
