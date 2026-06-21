type SectionHeadingProps = {
  eyebrow: string;
  title?: string;
  description?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="text-center">
      <p className="eyebrow">{eyebrow}</p>
      {title && (
        <h2 className="sec-title mt-2">{title}</h2>
      )}
      {description && (
        <p className="body-text mt-3 mx-auto max-w-md">{description}</p>
      )}
    </div>
  );
}