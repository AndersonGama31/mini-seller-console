import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import type { Opportunity } from '../../../shared/utils/api';

import { useOpportunities } from './useOpportunities';

const mockOpportunity1: Opportunity = {
  id: '1',
  name: 'John Doe',
  stage: 'Discovery',
  amount: 10000,
  accountName: 'Acme Inc',
};

const mockOpportunity2: Opportunity = {
  id: '2',
  name: 'Jane Smith',
  stage: 'Proposal',
  amount: null,
  accountName: 'TechCorp',
};

const mockOpportunity3: Opportunity = {
  id: '3',
  name: 'Bob Johnson',
  stage: 'Negotiation',
  amount: 25000,
  accountName: 'StartupXYZ',
};

describe('useOpportunities', () => {
  describe('initialization', () => {
    it('should initialize with empty opportunities array', () => {
      const { result } = renderHook(() => useOpportunities());

      expect(result.current.opportunities).toEqual([]);
      expect(typeof result.current.addOpportunity).toBe('function');
    });
  });

  describe('addOpportunity', () => {
    it('should add a single opportunity', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      expect(result.current.opportunities).toHaveLength(1);
      expect(result.current.opportunities[0]).toEqual(mockOpportunity1);
    });

    it('should add multiple opportunities', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      act(() => {
        result.current.addOpportunity(mockOpportunity2);
      });

      act(() => {
        result.current.addOpportunity(mockOpportunity3);
      });

      expect(result.current.opportunities).toHaveLength(3);
      expect(result.current.opportunities).toEqual([
        mockOpportunity1,
        mockOpportunity2,
        mockOpportunity3,
      ]);
    });

    it('should maintain order of added opportunities', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity2);
        result.current.addOpportunity(mockOpportunity1);
        result.current.addOpportunity(mockOpportunity3);
      });

      expect(result.current.opportunities[0]).toEqual(mockOpportunity2);
      expect(result.current.opportunities[1]).toEqual(mockOpportunity1);
      expect(result.current.opportunities[2]).toEqual(mockOpportunity3);
    });

    it('should handle opportunities with null amounts', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity2);
      });

      expect(result.current.opportunities[0].amount).toBe(null);
    });

    it('should handle opportunities with different stages', () => {
      const { result } = renderHook(() => useOpportunities());

      const opportunities = [
        { ...mockOpportunity1, stage: 'Discovery' as const },
        { ...mockOpportunity2, stage: 'Proposal' as const },
        { ...mockOpportunity3, stage: 'Negotiation' as const },
        { ...mockOpportunity1, id: '4', stage: 'Closed' as const },
      ];

      opportunities.forEach(opportunity => {
        act(() => {
          result.current.addOpportunity(opportunity);
        });
      });

      expect(result.current.opportunities).toHaveLength(4);
      expect(result.current.opportunities.map(o => o.stage)).toEqual([
        'Discovery',
        'Proposal',
        'Negotiation',
        'Closed',
      ]);
    });

    it('should allow adding opportunities with duplicate IDs', () => {
      const { result } = renderHook(() => useOpportunities());

      const duplicateOpportunity = {
        ...mockOpportunity1,
        name: 'Different Name',
      };

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      act(() => {
        result.current.addOpportunity(duplicateOpportunity);
      });

      expect(result.current.opportunities).toHaveLength(2);
      expect(result.current.opportunities[0].name).toBe('John Doe');
      expect(result.current.opportunities[1].name).toBe('Different Name');
    });
  });

  describe('state immutability', () => {
    it('should not mutate the original opportunities array when adding', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      const firstOpportunities = result.current.opportunities;

      act(() => {
        result.current.addOpportunity(mockOpportunity2);
      });

      const secondOpportunities = result.current.opportunities;

      expect(firstOpportunities).not.toBe(secondOpportunities);
      expect(firstOpportunities).toHaveLength(1);
      expect(secondOpportunities).toHaveLength(2);
    });

    it('should preserve opportunity object references', () => {
      const { result } = renderHook(() => useOpportunities());

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      expect(result.current.opportunities[0]).toBe(mockOpportunity1);
    });
  });

  describe('edge cases', () => {
    it('should handle opportunities with empty strings', () => {
      const { result } = renderHook(() => useOpportunities());

      const opportunityWithEmptyStrings: Opportunity = {
        id: '',
        name: '',
        stage: 'Discovery',
        amount: 0,
        accountName: '',
      };

      act(() => {
        result.current.addOpportunity(opportunityWithEmptyStrings);
      });

      expect(result.current.opportunities).toHaveLength(1);
      expect(result.current.opportunities[0]).toEqual(
        opportunityWithEmptyStrings
      );
    });

    it('should handle opportunities with zero amount', () => {
      const { result } = renderHook(() => useOpportunities());

      const opportunityWithZeroAmount: Opportunity = {
        ...mockOpportunity1,
        amount: 0,
      };

      act(() => {
        result.current.addOpportunity(opportunityWithZeroAmount);
      });

      expect(result.current.opportunities[0].amount).toBe(0);
    });

    it('should handle opportunities with very large amounts', () => {
      const { result } = renderHook(() => useOpportunities());

      const opportunityWithLargeAmount: Opportunity = {
        ...mockOpportunity1,
        amount: 999999999999,
      };

      act(() => {
        result.current.addOpportunity(opportunityWithLargeAmount);
      });

      expect(result.current.opportunities[0].amount).toBe(999999999999);
    });
  });

  describe('hook stability', () => {
    it('should maintain function reference stability', () => {
      const { result, rerender } = renderHook(() => useOpportunities());

      const initialAddOpportunity = result.current.addOpportunity;

      act(() => {
        result.current.addOpportunity(mockOpportunity1);
      });

      rerender();

      expect(result.current.addOpportunity).toBe(initialAddOpportunity);
    });
  });
});
