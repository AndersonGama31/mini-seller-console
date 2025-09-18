import leadsData from '../../modules/lead/mocks/leads.json';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  source: string;
  score: number;
  status: 'New' | 'Contacted' | 'Qualified' | 'Unqualified';
}

export interface Opportunity {
  id: string;
  name: string;
  stage: 'Discovery' | 'Proposal' | 'Negotiation' | 'Closed';
  amount: number | null;
  accountName: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchLeads = async (): Promise<Lead[]> => {
  await delay(800);
  return leadsData as Lead[];
};

export const updateLead = async (updatedLead: Lead): Promise<Lead> => {
  await delay(500);

  if (Math.random() < 0.1) {
    throw new Error('Failed to update lead');
  }

  return updatedLead;
};

export const convertLeadToOpportunity = async (
  lead: Lead,
  amount?: number
): Promise<Opportunity> => {
  await delay(600);

  const opportunity: Opportunity = {
    id: crypto.randomUUID(),
    name: lead.name,
    stage: 'Discovery',
    amount: amount || null,
    accountName: lead.company,
  };

  return opportunity;
};
