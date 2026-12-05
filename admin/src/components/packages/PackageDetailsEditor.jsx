import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button.jsx';
import Input from '@/components/ui/Input.jsx';
import Label from '@/components/ui/Label.jsx';
import Textarea from '@/components/ui/Textarea.jsx';

let costRowSeed = 0;
const nextCostRowKey = () => {
  costRowSeed += 1;
  return `cost-${Date.now()}-${costRowSeed}`;
};

export const createEmptyCostRow = () => ({ key: nextCostRowKey(), label: '', price: '' });

export const toEditableCostRows = (rows = []) =>
  rows.map((row) => ({
    key: nextCostRowKey(),
    label: row.label || '',
    price: row.price || '',
  }));

// Inclusions/exclusions are edited one item per line.
export const listToText = (items = []) => items.join('\n');
export const textToList = (text = '') =>
  text
    .split('\n')
    .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean);

const SectionHeading = ({ title, hint }) => (
  <div className="mb-2">
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    {hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
  </div>
);

const CostRowsEditor = ({ rows, onChange }) => {
  const updateRow = (index, patch) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-2">
      {rows.length > 0 ? (
        <div className="hidden grid-cols-[1fr_1fr_2rem] gap-2 text-xs font-medium text-ink-muted sm:grid">
          <span>Option</span>
          <span>Price</span>
          <span />
        </div>
      ) : null}
      {rows.map((row, index) => (
        <div key={row.key} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_2rem]">
          <Input
            aria-label={`Cost option ${index + 1}`}
            value={row.label}
            onChange={(event) => updateRow(index, { label: event.target.value })}
            placeholder="Deluxe hotels, 2 adults"
          />
          <Input
            aria-label={`Cost price ${index + 1}`}
            value={row.price}
            onChange={(event) => updateRow(index, { price: event.target.value })}
            placeholder="₹45,000 per person"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            title="Remove price"
            className="h-10 px-0 text-red-600 hover:bg-red-50"
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => onChange([...rows, createEmptyCostRow()])}
      >
        <Plus size={14} />
        Add price
      </Button>
    </div>
  );
};

const PackageDetailsEditor = ({ form, onFieldChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <SectionHeading title="Inclusions" hint="One item per line." />
        <Label htmlFor="inclusionsText" className="sr-only">
          Inclusions
        </Label>
        <Textarea
          id="inclusionsText"
          value={form.inclusionsText}
          onChange={(event) => onFieldChange('inclusionsText', event.target.value)}
          placeholder={'Accommodation on twin sharing\nDaily breakfast\nAirport transfers'}
          rows={6}
        />
      </div>
      <div>
        <SectionHeading title="Exclusions" hint="One item per line." />
        <Label htmlFor="exclusionsText" className="sr-only">
          Exclusions
        </Label>
        <Textarea
          id="exclusionsText"
          value={form.exclusionsText}
          onChange={(event) => onFieldChange('exclusionsText', event.target.value)}
          placeholder={'Flights\nEntry tickets\nPersonal expenses'}
          rows={6}
        />
      </div>
    </div>

    <div>
      <SectionHeading
        title="Package cost"
        hint="Add one price, or one line per option (hotel category, group size, season)."
      />
      <CostRowsEditor
        rows={form.costRows}
        onChange={(costRows) => onFieldChange('costRows', costRows)}
      />
      <div className="mt-3">
        <Label htmlFor="costNotes">Cost notes</Label>
        <Textarea
          id="costNotes"
          value={form.costNotes}
          onChange={(event) => onFieldChange('costNotes', event.target.value)}
          placeholder="Prices are subject to availability. 5% GST extra."
          rows={2}
        />
      </div>
    </div>
  </div>
);

export default PackageDetailsEditor;
