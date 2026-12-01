export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8 animate-slide-up">
      {eyebrow && (
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] mb-2">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
        {title}
      </h1>
      {description && (
        <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A3A3A3] mt-2 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
