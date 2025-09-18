import { describe, it, expect, vi, beforeEach } from 'vitest';

import { fetchLeads, updateLead, convertLeadToOpportunity } from './api';
import type { Lead } from './api';

vi.mock('../../modules/lead/mocks/leads.json', () => ({
  default: [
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
  ],
}));

const mockLead: Lead = {
  id: '1',
  name: 'John Doe',
  company: 'Acme Inc',
  email: 'john@acme.com',
  source: 'Website',
  score: 85,
  status: 'New',
};

describe('fetchLeads', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return array of leads', async () => {
    const leads = await fetchLeads();

    expect(Array.isArray(leads)).toBe(true);
    expect(leads).toHaveLength(2);
    expect(leads[0]).toHaveProperty('id');
    expect(leads[0]).toHaveProperty('name');
    expect(leads[0]).toHaveProperty('company');
    expect(leads[0]).toHaveProperty('email');
    expect(leads[0]).toHaveProperty('source');
    expect(leads[0]).toHaveProperty('score');
    expect(leads[0]).toHaveProperty('status');
  });

  it('should return leads with correct structure', async () => {
    const leads = await fetchLeads();
    const lead = leads[0];

    expect(typeof lead.id).toBe('string');
    expect(typeof lead.name).toBe('string');
    expect(typeof lead.company).toBe('string');
    expect(typeof lead.email).toBe('string');
    expect(typeof lead.source).toBe('string');
    expect(typeof lead.score).toBe('number');
    expect(['New', 'Contacted', 'Qualified', 'Unqualified']).toContain(
      lead.status
    );
  });

  it('should simulate async behavior with delay', async () => {
    const startTime = Date.now();
    await fetchLeads();
    const endTime = Date.now();

    expect(endTime - startTime).toBeGreaterThanOrEqual(800);
  });
});

describe('updateLead', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Math.random = vi.fn(() => 0.5);
  });

  it('should return updated lead when successful', async () => {
    Math.random = vi.fn(() => 0.2);

    const updatedLead = await updateLead(mockLead);

    expect(updatedLead).toEqual(mockLead);
  });

  it('should throw error when random condition fails', async () => {
    Math.random = vi.fn(() => 0.05);

    await expect(updateLead(mockLead)).rejects.toThrow('Failed to update lead');
  });

  it('should simulate async behavior with delay', async () => {
    Math.random = vi.fn(() => 0.2);

    const startTime = Date.now();
    await updateLead(mockLead);
    const endTime = Date.now();

    expect(endTime - startTime).toBeGreaterThanOrEqual(500);
  });

  it('should handle different lead statuses', async () => {
    Math.random = vi.fn(() => 0.2);

    const testCases: Lead[] = [
      { ...mockLead, status: 'Contacted' },
      { ...mockLead, status: 'Qualified' },
      { ...mockLead, status: 'Unqualified' },
    ];

    for (const testLead of testCases) {
      const result = await updateLead(testLead);
      expect(result.status).toBe(testLead.status);
    }
  });
});

describe('convertLeadToOpportunity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'mock-uuid-123'),
    });
  });

  it('should convert lead to opportunity without amount', async () => {
    const opportunity = await convertLeadToOpportunity(mockLead);

    expect(opportunity).toEqual({
      id: 'mock-uuid-123',
      name: mockLead.name,
      stage: 'Discovery',
      amount: null,
      accountName: mockLead.company,
    });
  });

  it('should convert lead to opportunity with amount', async () => {
    const amount = 10000;
    const opportunity = await convertLeadToOpportunity(mockLead, amount);

    expect(opportunity).toEqual({
      id: 'mock-uuid-123',
      name: mockLead.name,
      stage: 'Discovery',
      amount: amount,
      accountName: mockLead.company,
    });
  });

  it('should use lead name and company correctly', async () => {
    const customLead: Lead = {
      ...mockLead,
      name: 'Custom Name',
      company: 'Custom Company',
    };

    const opportunity = await convertLeadToOpportunity(customLead);

    expect(opportunity.name).toBe('Custom Name');
    expect(opportunity.accountName).toBe('Custom Company');
  });

  it('should always set stage to Discovery', async () => {
    const opportunity = await convertLeadToOpportunity(mockLead);
    expect(opportunity.stage).toBe('Discovery');
  });

  it('should generate unique ID using crypto.randomUUID', async () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'unique-id-456'),
    });

    const opportunity = await convertLeadToOpportunity(mockLead);
    expect(opportunity.id).toBe('unique-id-456');
    expect(vi.mocked(globalThis.crypto.randomUUID)).toHaveBeenCalledTimes(1);
  });

  it('should simulate async behavior with delay', async () => {
    const startTime = Date.now();
    await convertLeadToOpportunity(mockLead);
    const endTime = Date.now();

    expect(endTime - startTime).toBeGreaterThanOrEqual(590);
  });

  it('should handle zero amount as null due to falsy check', async () => {
    const opportunity = await convertLeadToOpportunity(mockLead, 0);
    expect(opportunity.amount).toBe(null);
  });

  it('should handle undefined amount as null', async () => {
    const opportunity = await convertLeadToOpportunity(mockLead, undefined);
    expect(opportunity.amount).toBe(null);
  });
});
