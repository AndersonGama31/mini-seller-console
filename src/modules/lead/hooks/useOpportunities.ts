import { useState, useCallback } from 'react';

import type { Opportunity } from '../../../shared/utils/api';

interface UseOpportunitiesReturn {
  opportunities: Opportunity[];
  addOpportunity: (opportunity: Opportunity) => void;
}

export const useOpportunities = (): UseOpportunitiesReturn => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  const addOpportunity = useCallback((opportunity: Opportunity) => {
    setOpportunities(prev => [...prev, opportunity]);
  }, []);

  return {
    opportunities,
    addOpportunity,
  };
};
