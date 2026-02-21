
import React from 'react';
import { ComplaintStatus } from '../types';
import { getStatusColor } from '../services/statusService';

interface StatusBadgeProps {
  status: ComplaintStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span 
      className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-sm whitespace-nowrap"
      style={{ backgroundColor: getStatusColor(status) }}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
