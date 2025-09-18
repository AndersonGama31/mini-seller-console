import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Lead } from '../../../shared/utils/api';
import * as apiModule from '../../../shared/utils/api';
import * as storageModule from '../../../shared/utils/storage';

import { useLeads } from './useLeads';

vi.mock('../../../shared/utils/api');
vi.mock('../../../shared/utils/storage');

const mockFetchLeads = vi.mocked(apiModule.fetchLeads);
const mockUpdateLead = vi.mocked(apiModule.updateLead);
const mockLoadFromLocalStorage = vi.mocked(storageModule.loadFromLocalStorage);
const mockSaveToLocalStorage = vi.mocked(storageModule.saveToLocalStorage);

const mockLeads: Lead[] = [
  {
    id: '1',
    name: 'John Doe',
    company: 'Acme Inc',
    email: 'john@acme.com',
    source: 'Website',
    score: 85,
    status: 'New',
  },
  {
    id: '2',
    name: 'Jane Smith',
    company: 'TechCorp',
    email: 'jane@techcorp.com',
    source: 'Referral',
    score: 92,
    status: 'Contacted',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    company: 'StartupXYZ',
    email: 'bob@startupxyz.com',
    source: 'Social Media',
    score: 78,
    status: 'Qualified',
  },
];

describe('useLeads', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    console.error = vi.fn();

    mockLoadFromLocalStorage.mockReturnValue(null);
    mockSaveToLocalStorage.mockImplementation(() => {});
    mockFetchLeads.mockResolvedValue(mockLeads);
    mockUpdateLead.mockImplementation(async lead => lead);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default values', async () => {
      const { result } = renderHook(() => useLeads());

      expect(result.current.leads).toEqual([]);
      expect(result.current.filteredLeads).toEqual([]);
      expect(result.current.displayedLeads).toEqual([]);
      expect(result.current.isLoading).toBe(true);
      expect(result.current.isLoadingMore).toBe(false);
      expect(result.current.hasMore).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.searchTerm).toBe('');
      expect(result.current.statusFilter).toBe('all');

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should load search term and status filter from localStorage', () => {
      mockLoadFromLocalStorage
        .mockReturnValueOnce('test search')
        .mockReturnValueOnce('Contacted');

      const { result } = renderHook(() => useLeads());

      expect(result.current.searchTerm).toBe('test search');
      expect(result.current.statusFilter).toBe('Contacted');
      expect(mockLoadFromLocalStorage).toHaveBeenCalledWith('searchTerm');
      expect(mockLoadFromLocalStorage).toHaveBeenCalledWith('statusFilter');
    });

    it('should fetch leads on mount and sort by score descending', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(mockFetchLeads).toHaveBeenCalledTimes(1);
      expect(result.current.leads).toHaveLength(3);
      expect(result.current.leads[0].score).toBeGreaterThanOrEqual(
        result.current.leads[1].score
      );
      expect(result.current.leads[1].score).toBeGreaterThanOrEqual(
        result.current.leads[2].score
      );
    });
  });

  describe('error handling', () => {
    it('should handle fetch leads error', async () => {
      mockFetchLeads.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBe(
        'Failed to load leads. Please try again.'
      );
      expect(result.current.leads).toEqual([]);
      expect(console.error).toHaveBeenCalledWith(
        'Error loading leads:',
        expect.any(Error)
      );
    });
  });

  describe('filtering', () => {
    it('should filter leads by search term', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setSearchTerm('John Doe');
      });

      expect(result.current.filteredLeads).toHaveLength(1);
      expect(result.current.filteredLeads[0].name).toBe('John Doe');
      expect(mockSaveToLocalStorage).toHaveBeenCalledWith(
        'searchTerm',
        'John Doe'
      );
    });

    it('should filter leads by company name', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setSearchTerm('techcorp');
      });

      expect(result.current.filteredLeads).toHaveLength(1);
      expect(result.current.filteredLeads[0].company).toBe('TechCorp');
    });

    it('should filter leads by status', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setStatusFilter('Contacted');
      });

      expect(result.current.filteredLeads).toHaveLength(1);
      expect(result.current.filteredLeads[0].status).toBe('Contacted');
      expect(mockSaveToLocalStorage).toHaveBeenCalledWith(
        'statusFilter',
        'Contacted'
      );
    });

    it('should apply both search and status filters', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setSearchTerm('jane');
        result.current.setStatusFilter('Contacted');
      });

      expect(result.current.filteredLeads).toHaveLength(1);
      expect(result.current.filteredLeads[0].name).toBe('Jane Smith');
      expect(result.current.filteredLeads[0].status).toBe('Contacted');
    });

    it('should reset to page 1 when filters change', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.loadMore();
      });

      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false);
      });

      act(() => {
        result.current.setSearchTerm('test');
      });

      expect(result.current.displayedLeads.length).toBeLessThanOrEqual(20);
    });
  });

  describe('pagination', () => {
    it('should handle pagination correctly', async () => {
      const manyLeads = Array.from({ length: 25 }, (_, i) => ({
        id: `${i + 1}`,
        name: `Lead ${i + 1}`,
        company: `Company ${i + 1}`,
        email: `lead${i + 1}@example.com`,
        source: 'Website',
        score: 80 + i,
        status: 'New' as const,
      }));

      mockFetchLeads.mockResolvedValueOnce(manyLeads);

      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.displayedLeads).toHaveLength(20);
      expect(result.current.hasMore).toBe(true);

      act(() => {
        result.current.loadMore();
      });

      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false);
      });

      expect(result.current.displayedLeads).toHaveLength(25);
      expect(result.current.hasMore).toBe(false);
    });

    it('should not load more when already loading', async () => {
      const manyLeads = Array.from({ length: 25 }, (_, i) => ({
        id: `${i + 1}`,
        name: `Lead ${i + 1}`,
        company: `Company ${i + 1}`,
        email: `lead${i + 1}@example.com`,
        source: 'Website',
        score: 80 + i,
        status: 'New' as const,
      }));

      mockFetchLeads.mockResolvedValueOnce(manyLeads);

      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.loadMore();
      });

      expect(result.current.isLoadingMore).toBe(true);

      act(() => {
        result.current.loadMore();
      });

      expect(result.current.isLoadingMore).toBe(true);
    });
  });

  describe('lead management', () => {
    it('should update lead data successfully', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const updatedLead: Lead = {
        ...mockLeads[0],
        status: 'Qualified',
      };

      await act(async () => {
        await result.current.updateLeadData(updatedLead);
      });

      expect(mockUpdateLead).toHaveBeenCalledWith(updatedLead);

      const updatedLeadInList = result.current.leads.find(
        lead => lead.id === updatedLead.id
      );
      expect(updatedLeadInList?.status).toBe('Qualified');
    });

    it('should handle update lead error', async () => {
      mockUpdateLead.mockRejectedValueOnce(new Error('Update failed'));

      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const updatedLead: Lead = {
        ...mockLeads[0],
        status: 'Qualified',
      };

      await expect(
        act(async () => {
          await result.current.updateLeadData(updatedLead);
        })
      ).rejects.toThrow('Failed to update lead');
    });

    it('should remove lead from list', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const initialCount = result.current.leads.length;

      act(() => {
        result.current.removeLead('1');
      });

      expect(result.current.leads).toHaveLength(initialCount - 1);
      expect(
        result.current.leads.find(lead => lead.id === '1')
      ).toBeUndefined();
    });

    it('should refresh leads', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.loadMore();
      });

      await waitFor(() => {
        expect(result.current.isLoadingMore).toBe(false);
      });

      const refreshedLeads = [mockLeads[0]];
      mockFetchLeads.mockResolvedValueOnce(refreshedLeads);

      await act(async () => {
        await result.current.refreshLeads();
      });

      expect(mockFetchLeads).toHaveBeenCalledTimes(2);
      expect(result.current.leads).toEqual(refreshedLeads);
    });
  });

  describe('localStorage integration', () => {
    it('should save search term to localStorage when changed', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setSearchTerm('new search');
      });

      expect(mockSaveToLocalStorage).toHaveBeenCalledWith(
        'searchTerm',
        'new search'
      );
    });

    it('should save status filter to localStorage when changed', async () => {
      const { result } = renderHook(() => useLeads());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setStatusFilter('Qualified');
      });

      expect(mockSaveToLocalStorage).toHaveBeenCalledWith(
        'statusFilter',
        'Qualified'
      );
    });
  });
});
