import { useState } from 'react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Separator } from '@/shared/components/ui/separator';
import { ThemeToggle } from '@/shared/theme-toggle';

import { LeadDetailPanel } from './modules/lead/components/LeadDetailPanel';
import { LeadList } from './modules/lead/components/LeadList';
import { OpportunityTable } from './modules/lead/components/OpportunityTable';
import { useLeads } from './modules/lead/hooks/useLeads';
import { useOpportunities } from './modules/lead/hooks/useOpportunities';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { FilterBar } from './shared/components/FilterBar';
import If from './shared/components/If';
import type { Lead } from './shared/utils/api';
import { convertLeadToOpportunity } from './shared/utils/api';

function App() {
  const {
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
    loadMore,
  } = useLeads();

  const { opportunities, addOpportunity } = useOpportunities();

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead);
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
    setSelectedLead(null);
  };

  const handleSaveLead = async (updatedLead: Lead) => {
    await updateLeadData(updatedLead);
  };

  const handleConvertToOpportunity = async (lead: Lead, amount?: number) => {
    const opportunity = await convertLeadToOpportunity(lead, amount);
    addOpportunity(opportunity);
    removeLead(lead.id);
  };

  return (
    <ErrorBoundary>
      <div className="bg-background min-h-screen">
        <div className="container mx-auto px-4 py-6 lg:px-8">
          <header className="border-border mb-8 flex items-center justify-between border-b pb-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight lg:text-4xl">
                Mini Seller Console
              </h1>
              <p className="text-muted-foreground">
                Manage your leads and opportunities with ease
              </p>
            </div>
            <ThemeToggle />
          </header>

          <main className="space-y-8">
            <section>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-2xl font-semibold">Leads</span>
                    <If condition={!isLoading && !error}>
                      <span className="text-muted-foreground text-sm font-normal">
                        {filteredLeads.length} total
                      </span>
                    </If>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FilterBar
                    searchTerm={searchTerm}
                    statusFilter={statusFilter}
                    onSearchChange={setSearchTerm}
                    onStatusFilterChange={setStatusFilter}
                  />
                  <Separator />
                  <LeadList
                    leads={displayedLeads}
                    isLoading={isLoading}
                    isLoadingMore={isLoadingMore}
                    hasMore={hasMore}
                    error={error}
                    onLeadClick={handleLeadClick}
                    onLoadMore={loadMore}
                  />
                </CardContent>
              </Card>
            </section>

            <section>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg font-semibold">Opportunities</span>
                    <span className="text-muted-foreground text-sm font-normal">
                      {opportunities.length} total
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <OpportunityTable opportunities={opportunities} />
                </CardContent>
              </Card>
            </section>
          </main>
        </div>

        <LeadDetailPanel
          lead={selectedLead}
          isOpen={isPanelOpen}
          onClose={handleClosePanel}
          onSave={handleSaveLead}
          onConvertToOpportunity={handleConvertToOpportunity}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
