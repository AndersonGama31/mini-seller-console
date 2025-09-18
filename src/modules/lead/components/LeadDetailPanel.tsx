import { useEffect, useState } from 'react';

import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';

import { Separator } from '../../../shared/components/ui/separator';
import type { Lead } from '../../../shared/utils/api';
import { validateEmail } from '../../../shared/utils/validation';

interface LeadDetailPanelProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLead: Lead) => Promise<void>;
  onConvertToOpportunity: (lead: Lead, amount?: number) => Promise<void>;
}

const statusOptions = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Qualified', label: 'Qualified' },
  { value: 'Unqualified', label: 'Unqualified' },
];

export const LeadDetailPanel = ({
  lead,
  isOpen,
  onClose,
  onSave,
  onConvertToOpportunity,
}: LeadDetailPanelProps) => {
  const [editedLead, setEditedLead] = useState<Lead | null>(null);
  const [isLoading, setSaveLoading] = useState(false);
  const [isConverting, setConvertLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    if (lead) {
      setEditedLead({ ...lead });
      setError(null);
      setEmailError(null);
    }
  }, [lead]);

  const handleEmailChange = (email: string) => {
    if (!editedLead) return;

    setEditedLead({ ...editedLead, email });

    if (email && !validateEmail(email)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError(null);
    }
  };

  const handleStatusChange = (status: string) => {
    if (!editedLead) return;
    setEditedLead({ ...editedLead, status: status as Lead['status'] });
  };

  const handleSave = async () => {
    if (!editedLead) return;

    if (editedLead.email && !validateEmail(editedLead.email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    try {
      setSaveLoading(true);
      setError(null);
      await onSave(editedLead);
      onClose();
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancel = () => {
    if (lead) {
      setEditedLead({ ...lead });
      setEmailError(null);
      setError(null);
    }
    onClose();
  };

  const handleConvert = async () => {
    if (!editedLead) return;

    const amountStr = prompt('Enter opportunity amount (optional):');
    const amount = amountStr ? parseFloat(amountStr) : undefined;

    if (amountStr && (isNaN(amount!) || amount! < 0)) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      setConvertLoading(true);
      await onConvertToOpportunity(editedLead, amount);
      onClose();
    } catch {
      setError('Failed to convert to opportunity. Please try again.');
    } finally {
      setConvertLoading(false);
    }
  };

  if (!lead || !editedLead) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader className="p-6">
          <SheetTitle>Lead Details</SheetTitle>
          <SheetDescription>
            View and edit lead information, or convert to opportunity
          </SheetDescription>
        </SheetHeader>

        <Separator />

        <div className="space-y-6 p-6">
          {error && (
            <div className="bg-destructive/15 rounded-md p-3">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label>Name</Label>
            <div className="bg-muted rounded-md p-3 text-sm">
              {editedLead.name}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Company</Label>
            <div className="bg-muted rounded-md p-3 text-sm">
              {editedLead.company}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={editedLead.email}
              onChange={e => handleEmailChange(e.target.value)}
              className={emailError ? 'border-destructive' : ''}
            />
            {emailError && (
              <p className="text-destructive text-sm">{emailError}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={editedLead.status}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Source</Label>
            <div className="bg-muted rounded-md p-3 text-sm">
              {editedLead.source}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Score</Label>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold">{editedLead.score}</span>
              <Badge variant={editedLead.score >= 80 ? 'default' : 'secondary'}>
                {editedLead.score >= 80 ? 'High' : 'Medium'}
              </Badge>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <Button
              onClick={handleConvert}
              className="w-full"
              disabled={isLoading || isConverting}
            >
              {isConverting ? 'Converting...' : 'Convert to Opportunity'}
            </Button>
            <div className="flex space-x-3">
              <Button
                onClick={handleSave}
                className="flex-1"
                disabled={!!emailError || isLoading || isConverting}
              >
                {isLoading ? 'Saving...' : 'Save'}
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1"
                disabled={isLoading || isConverting}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
