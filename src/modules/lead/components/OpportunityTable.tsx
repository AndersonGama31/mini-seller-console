import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';

import type { Opportunity } from '../../../shared/utils/api';

interface OpportunityTableProps {
  opportunities: Opportunity[];
}

const getStageVariant = (stage: Opportunity['stage']) => {
  switch (stage) {
    case 'Discovery':
      return 'secondary';
    case 'Proposal':
      return 'outline';
    case 'Negotiation':
      return 'outline';
    case 'Closed':
      return 'default';
    default:
      return 'secondary';
  }
};

export const OpportunityTable = ({ opportunities }: OpportunityTableProps) => {
  if (opportunities.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
          <svg
            className="text-muted-foreground h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
        </div>
        <div className="text-muted-foreground text-lg font-medium">
          No opportunities yet
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          Convert leads to create opportunities
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {opportunities.map(opportunity => (
              <TableRow key={opportunity.id}>
                <TableCell className="font-medium">
                  {opportunity.name}
                </TableCell>
                <TableCell>{opportunity.accountName}</TableCell>
                <TableCell>
                  <Badge variant={getStageVariant(opportunity.stage)}>
                    {opportunity.stage}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="text-lg font-semibold">
                    {opportunity.amount !== null
                      ? `$${opportunity.amount.toLocaleString()}`
                      : 'Not specified'}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {opportunities.map(opportunity => (
          <Card key={opportunity.id}>
            <CardContent className="p-4">
              <div className="mb-3 flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium">{opportunity.name}</h3>
                  <p className="text-muted-foreground truncate text-sm">
                    {opportunity.accountName}
                  </p>
                </div>
                <Badge variant={getStageVariant(opportunity.stage)}>
                  {opportunity.stage}
                </Badge>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold">
                  {opportunity.amount !== null
                    ? `$${opportunity.amount.toLocaleString()}`
                    : 'Amount not specified'}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
};
