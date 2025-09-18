import { useEffect, useMemo, useState } from 'react';

import type { Lead } from '../../../shared/utils/api';
import { fetchLeads, updateLead } from '../../../shared/utils/api';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
} from '../../../shared/utils/storage';

interface UseLeadsReturn {
  leads: Lead[];
  filteredLeads: Lead[];
  displayedLeads: Lead[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: string;
  setSearchTerm: (term: string) => void;
  setStatusFilter: (status: string) => void;
  updateLeadData: (updatedLead: Lead) => Promise<void>;
  removeLead: (leadId: string) => void;
  refreshLeads: () => Promise<void>;
  loadMore: () => void;
}

const ITEMS_PER_PAGE = 20;

export const useLeads = (): UseLeadsReturn => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState<string>(
    () => loadFromLocalStorage<string>('searchTerm') || ''
  );
  const [statusFilter, setStatusFilter] = useState<string>(
    () => loadFromLocalStorage<string>('statusFilter') || 'all'
  );

  useEffect(() => {
    saveToLocalStorage('searchTerm', searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    saveToLocalStorage('statusFilter', statusFilter);
  }, [statusFilter]);

  const loadLeads = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchLeads();
      setLeads(data.sort((a, b) => b.score - a.score));
    } catch (err) {
      setError('Failed to load leads. Please try again.');
      console.error('Error loading leads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || lead.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [leads, searchTerm, statusFilter]);

  const displayedLeads = useMemo(() => {
    return filteredLeads.slice(0, currentPage * ITEMS_PER_PAGE);
  }, [filteredLeads, currentPage]);

  const hasMore = useMemo(() => {
    return filteredLeads.length > currentPage * ITEMS_PER_PAGE;
  }, [filteredLeads.length, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const updateLeadData = async (updatedLead: Lead) => {
    try {
      const updated = await updateLead(updatedLead);
      setLeads(prevLeads =>
        prevLeads.map(lead => (lead.id === updated.id ? updated : lead))
      );
    } catch {
      throw new Error('Failed to update lead');
    }
  };

  const removeLead = (leadId: string) => {
    setLeads(prevLeads => prevLeads.filter(lead => lead.id !== leadId));
  };

  const refreshLeads = async () => {
    setCurrentPage(1);
    await loadLeads();
  };

  const loadMore = () => {
    if (hasMore && !isLoadingMore) {
      setIsLoadingMore(true);
      setTimeout(() => {
        setCurrentPage(prev => prev + 1);
        setIsLoadingMore(false);
      }, 300);
    }
  };

  return {
    leads,
    filteredLeads,
    displayedLeads,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    searchTerm,
    statusFilter,
    setSearchTerm,
    setStatusFilter,
    updateLeadData,
    removeLead,
    refreshLeads,
    loadMore,
  };
};
