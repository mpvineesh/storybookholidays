import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button.jsx';
import Input from '@/components/ui/Input.jsx';
import Label from '@/components/ui/Label.jsx';
import Textarea from '@/components/ui/Textarea.jsx';

let dayKeySeed = 0;
const nextDayKey = () => {
  dayKeySeed += 1;
  return `day-${Date.now()}-${dayKeySeed}`;
};

export const createEmptyDay = () => ({
  key: nextDayKey(),
  title: '',
  description: '',
  imagePath: '',
  imageUrl: '',
  imageFile: null,
});

export const toEditableDays = (itinerary = []) =>
  itinerary.map((day) => ({
    key: nextDayKey(),
    title: day.title || '',
    description: day.description || '',
    imagePath: day.imagePath || '',
    imageUrl: day.imageUrl || '',
    imageFile: null,
  }));

const DayImageField = ({ day, dayNumber, onChange }) => {
  const [previewUrl, setPreviewUrl] = React.useState(day.imageUrl || '');
  const [broken, setBroken] = React.useState(false);

  React.useEffect(() => {
    if (!day.imageFile) {
      setPreviewUrl(day.imagePath ? day.imageUrl : '');
      return undefined;
    }
    const url = URL.createObjectURL(day.imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [day.imageFile, day.imagePath, day.imageUrl]);

  React.useEffect(() => setBroken(false), [previewUrl]);

  const hasImage = Boolean(day.imageFile || day.imagePath);

  return (
    <div className="w-full sm:w-44 shrink-0">
      <div className="relative h-32 w-full overflow-hidden rounded-md border border-border bg-slate-100">
        {previewUrl && !broken ? (
          <img
            src={previewUrl}
            alt={`Day ${dayNumber}`}
            className="h-full w-full object-cover"
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="grid h-full place-items-center text-ink-subtle">
            <div className="text-center">
              <ImageIcon size={22} className="mx-auto" />
              <p className="mt-1 text-xs">{broken ? 'Image unavailable' : 'No image'}</p>
            </div>
          </div>
        )}
        {hasImage ? (
          <button
            type="button"
            title="Remove image"
            className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white"
            onClick={() => onChange({ imageFile: null, imagePath: '', imageUrl: '' })}
          >
            <X size={14} />
          </button>
        ) : null}
      </div>
      <label className="mt-2 flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-white px-2 text-xs text-ink hover:bg-slate-50">
        <Upload size={14} />
        <span className="truncate">
          {day.imageFile ? day.imageFile.name : hasImage ? 'Replace image' : 'Upload image'}
        </span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0] || null;
            if (file) onChange({ imageFile: file });
            event.target.value = '';
          }}
        />
      </label>
    </div>
  );
};

const ItineraryEditor = ({ days, onChange }) => {
  const updateDay = (index, patch) => {
    onChange(days.map((day, i) => (i === index ? { ...day, ...patch } : day)));
  };

  const removeDay = (index) => {
    onChange(days.filter((_, i) => i !== index));
  };

  const moveDay = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= days.length) return;
    const next = [...days];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label className="mb-0">Day-by-day itinerary</Label>
          <p className="text-xs text-ink-muted">
            Each day appears on the package page with its own image and description.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onChange([...days, createEmptyDay()])}
        >
          <Plus size={14} />
          Add day
        </Button>
      </div>

      {days.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-bg-page p-6 text-center text-sm text-ink-muted">
          No itinerary days yet. Click “Add day” to start.
        </div>
      ) : null}

      {days.map((day, index) => {
        const dayNumber = index + 1;
        return (
          <div key={day.key} className="rounded-lg border border-border bg-bg-page p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Day {String(dayNumber).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  title="Move up"
                  disabled={index === 0}
                  onClick={() => moveDay(index, -1)}
                >
                  <ArrowUp size={14} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  title="Move down"
                  disabled={index === days.length - 1}
                  onClick={() => moveDay(index, 1)}
                >
                  <ArrowDown size={14} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  title="Remove day"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => removeDay(index)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <DayImageField
                day={day}
                dayNumber={dayNumber}
                onChange={(patch) => updateDay(index, patch)}
              />
              <div className="flex-1 space-y-3">
                <div>
                  <Label htmlFor={`${day.key}-title`}>Title</Label>
                  <Input
                    id={`${day.key}-title`}
                    value={day.title}
                    onChange={(event) => updateDay(index, { title: event.target.value })}
                    placeholder="Arrival in Kochi"
                  />
                </div>
                <div>
                  <Label htmlFor={`${day.key}-description`}>Description</Label>
                  <Textarea
                    id={`${day.key}-description`}
                    value={day.description}
                    onChange={(event) =>
                      updateDay(index, { description: event.target.value })
                    }
                    placeholder="What guests do on this day. Leave a blank line between paragraphs."
                    rows={4}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ItineraryEditor;
