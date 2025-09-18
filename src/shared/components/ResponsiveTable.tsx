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

import type { Lead } from '../utils/api';

interface ResponsiveTableProps {
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
}

const getStatusVariant = (status: Lead['status']) => {
  switch (status) {
    case 'New':
      return 'secondary';
    case 'Contacted':
      return 'outline';
    case 'Qualified':
      return 'default';
    case 'Unqualified':
      return 'destructive';
    default:
      return 'secondary';
  }
};

export const ResponsiveTable = ({
  leads,
  onLeadClick,
}: ResponsiveTableProps) => {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead className="text-center">Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map(lead => (
              <TableRow
                key={lead.id}
                onClick={() => onLeadClick(lead)}
                className="hover:bg-muted/50 cursor-pointer transition-colors"
              >
                <TableCell>
                  <div>
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-muted-foreground text-sm">
                      {lead.email}
                    </div>
                  </div>
                </TableCell>
                <TableCell>{lead.company}</TableCell>
                <TableCell className="text-center">
                  <div className="text-lg font-semibold">{lead.score}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(lead.status)}>
                    {lead.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {lead.source}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {leads.map(lead => (
          <Card
            key={lead.id}
            className="hover:bg-muted/50 cursor-pointer transition-colors"
            onClick={() => onLeadClick(lead)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onLeadClick(lead);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <CardContent className="p-4">
              <div className="mb-3 flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium">{lead.name}</h3>
                  <p className="text-muted-foreground truncate text-sm">
                    {lead.company}
                  </p>
                </div>
                <div className="ml-3 flex items-center space-x-2">
                  <span className="text-lg font-bold">{lead.score}</span>
                  <Badge variant={getStatusVariant(lead.status)}>
                    {lead.status}
                  </Badge>
                </div>
              </div>
              <div className="text-muted-foreground flex items-center justify-between text-sm">
                <span>{lead.email}</span>
                <span>{lead.source}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
};
