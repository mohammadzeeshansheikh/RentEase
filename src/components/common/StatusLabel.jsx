import { Ban, CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_MAP = {
  AVAILABLE: {
    label: 'Available',
    icon: CheckCircle2,
    className: 'text-[#10B981]',
  },
  RENTED: {
    label: 'Rented',
    icon: Clock,
    className: 'text-[#F59E0B]',
  },
  PENDING: {
    label: 'Pending',
    icon: Clock,
    className: 'text-[#F59E0B]',
  },
  APPROVED: {
    label: 'Approved',
    icon: CheckCircle2,
    className: 'text-[#10B981]',
  },
  REJECTED: {
    label: 'Rejected',
    icon: XCircle,
    className: 'text-[#EF4444]',
  },
  CANCELLED: {
    label: 'Cancelled',
    icon: Ban,
    className: 'text-[#6B7280] dark:text-[#737373]',
  },
  ACTIVE: {
    label: 'Active',
    icon: CheckCircle2,
    className: 'text-[#10B981]',
  },
  INACTIVE: {
    label: 'Inactive',
    icon: Ban,
    className: 'text-[#EF4444]',
  },
};

export default function StatusLabel({ status }) {
  const config = STATUS_MAP[status] || {
    label: status || 'Unknown',
    icon: Clock,
    className: 'text-[#6B7280] dark:text-[#A3A3A3]',
  };
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${config.className}`}>
      <Icon size={14} className="shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}
