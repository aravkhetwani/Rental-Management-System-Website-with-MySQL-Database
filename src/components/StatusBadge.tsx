import { Badge } from './ui/badge';

interface StatusBadgeProps {
  status: string;
  type?: 'property' | 'application' | 'contract' | 'verification';
}

export default function StatusBadge({ status, type = 'property' }: StatusBadgeProps) {
  const getStatusConfig = () => {
    const normalizedStatus = status.toLowerCase().replace(/_/g, ' ');
    
    switch (normalizedStatus) {
      // Property statuses
      case 'draft':
        return { label: 'Draft', className: 'bg-gray-100 text-gray-800' };
      case 'pending survey':
      case 'pending_survey':
        return { label: 'Pending Survey', className: 'bg-yellow-100 text-yellow-800' };
      case 'under survey':
      case 'under_survey':
        return { label: 'Under Survey', className: 'bg-blue-100 text-blue-800' };
      case 'verified':
        return { label: 'Verified', className: 'bg-green-100 text-green-800' };
      case 'rented':
        return { label: 'Rented', className: 'bg-purple-100 text-purple-800' };
        
      // Application statuses
      case 'pending':
        return { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' };
      case 'accepted':
        return { label: 'Accepted', className: 'bg-green-100 text-green-800' };
      case 'rejected':
        return { label: 'Rejected', className: 'bg-red-100 text-red-800' };
        
      // Contract statuses
      case 'active':
        return { label: 'Active', className: 'bg-green-100 text-green-800' };
      case 'completed':
        return { label: 'Completed', className: 'bg-gray-100 text-gray-800' };
      case 'terminated':
        return { label: 'Terminated', className: 'bg-red-100 text-red-800' };
        
      // Verification statuses
      case 'approved':
        return { label: 'Approved', className: 'bg-green-100 text-green-800' };
        
      default:
        return { label: status, className: 'bg-gray-100 text-gray-800' };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge className={config.className}>
      {config.label}
    </Badge>
  );
}
