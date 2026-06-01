interface Props { title: string; subtitle?: string; centered?: boolean; }

export default function SectionHeading({ title, subtitle, centered = true }: Props) {
  return (
    <div className={`mb-12 ${centered ? "text-center" : ""}`}>
      <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-3">{title}</h2>
      {subtitle && <p className="text-fore2 text-lg max-w-2xl mx-auto">{subtitle}</p>}
    </div>
  );
}
