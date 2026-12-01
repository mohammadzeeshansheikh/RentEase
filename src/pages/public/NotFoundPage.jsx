import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 animate-fade-in">
      <div className="glass-card rounded-2xl p-8 sm:p-12 max-w-lg w-full text-center space-y-4">
        <p className="font-mono text-sm font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          404 · Page Not Found
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
          This Space Could Not Be Found
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
          The page you requested may have been moved or is no longer listed.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            Return Home
          </Link>
          <Link to="/properties" className="btn-secondary">
            Explore Properties
          </Link>
        </div>
      </div>
    </div>
  );
}
