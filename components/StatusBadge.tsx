/**
 * StatusBadge Component
 * 
 * Displays a styled badge for different lead statuses.
 */

import { LeadStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: LeadStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusStyles = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Contacted':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Interested':
        return 'bg-success/10 text-success border-success/20';
      case 'Not Interested':
        return 'bg-danger/10 text-danger border-danger/20';
      case 'Closed':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'No Response':
        return 'bg-muted/10 text-muted border-muted/20';
      default:
        return 'bg-muted/10 text-muted border-muted/20';
    }
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyles(status)}`}>
      {status}
    </span>
  );
}
