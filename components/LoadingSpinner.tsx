import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC<{className?: string}> = ({ className = "animate-spin -ml-1 mr-3 h-5 w-5 text-white" }) => (
    <Loader2 className={className} />
);