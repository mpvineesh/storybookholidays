import React from 'react';
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import Button from '@/components/ui/Button.jsx';
import Input from '@/components/ui/Input.jsx';
import Label from '@/components/ui/Label.jsx';
import Select from '@/components/ui/Select.jsx';
import Textarea from '@/components/ui/Textarea.jsx';
import RichTextEditor from '@/components/ui/RichTextEditor.jsx';
import Alert from '@/components/ui/Alert.jsx';
import ItineraryEditor, { toEditableDays } from '@/components/packages/ItineraryEditor.jsx';
import PackageDetailsEditor, {
  listToText,
  toEditableCostRows,
} from '@/components/packages/PackageDetailsEditor.jsx';
import { PACKAGE_REGIONS } from '@/lib/api/packagesApi';
import { listAdminRegions } from '@/lib/api/regionsApi';

const emptyForm = () => ({
  title: '',
  slug: '',
  region: 'Kerala',
  duration: '',
  shortDescription: '',
  contentHtml: '',
  itinerary: [],
  inclusionsText: '',
  exclusionsText: '',
  costRows: [],
  costNotes: '',
});

const PackageForm = React.forwardRef(
  ({ initialPackage, isSaving, errorMessage, onSubmit, onCancel }, formRef) => {
    const [form, setForm] = React.useState(emptyForm);
    const [imageFile, setImageFile] = React.useState(null);
    const [imagePreviewUrl, setImagePreviewUrl] = React.useState('');
    const [imageBroken, setImageBroken] = React.useState(false);
    const [regions, setRegions] = React.useState(PACKAGE_REGIONS);

    React.useEffect(() => {
      let cancelled = false;

      listAdminRegions()
        .then((response) => {
          if (cancelled) return;
          const nextRegions = (response.data || [])
            .map((entry) => entry.region)
            .filter(Boolean);
          if (nextRegions.length > 0) {
            setRegions(nextRegions);
          }
        })
        .catch(() => {
          setRegions(PACKAGE_REGIONS);
        });

      return () => {
        cancelled = true;
      };
    }, []);

    React.useEffect(() => {
      if (initialPackage) {
        setForm({
          title: initialPackage.title || '',
          slug: initialPackage.slug || '',
          region: initialPackage.region || 'Kerala',
          duration: initialPackage.duration || '',
          shortDescription: initialPackage.shortDescription || '',
          contentHtml: initialPackage.contentHtml || '',
          itinerary: toEditableDays(initialPackage.itinerary),
          inclusionsText: listToText(initialPackage.inclusions),
          exclusionsText: listToText(initialPackage.exclusions),
          costRows: toEditableCostRows(initialPackage.costRows),
          costNotes: initialPackage.costNotes || '',
        });
        setImageFile(null);
        setImagePreviewUrl(initialPackage.imageUrl || '');
      } else {
        setForm(emptyForm());
        setImageFile(null);
        setImagePreviewUrl('');
      }
    }, [initialPackage]);

    React.useEffect(() => {
      if (!imageFile) return undefined;
      const url = URL.createObjectURL(imageFile);
      setImagePreviewUrl(url);
      setImageBroken(false);
      return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    React.useEffect(() => {
      setImageBroken(false);
    }, [imagePreviewUrl]);

    const handleField = (event) => {
      const { name, value } = event.target;
      setForm((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = (event) => {
      event.preventDefault();
      onSubmit(form, imageFile);
    };

    return (
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" id="package-form">
        {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={handleField}
              placeholder="Amazing Kerala"
              required
            />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              name="slug"
              value={form.slug}
              onChange={handleField}
              placeholder="amazing-kerala"
            />
          </div>
          <div>
            <Label htmlFor="region">Region</Label>
            <Select
              id="region"
              name="region"
              value={form.region}
              onChange={handleField}
              required
            >
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="duration">Duration</Label>
            <Input
              id="duration"
              name="duration"
              value={form.duration}
              onChange={handleField}
              placeholder="6 Days / 5 Nights"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="shortDescription">Short description</Label>
          <Textarea
            id="shortDescription"
            name="shortDescription"
            value={form.shortDescription}
            onChange={handleField}
            placeholder="Short teaser shown on listings"
            rows={3}
          />
        </div>

        <div>
          <Label>Cover image</Label>
          <div className="rounded-lg border border-dashed border-border bg-bg-page p-4">
            {imagePreviewUrl && !imageBroken ? (
              <img
                src={imagePreviewUrl}
                alt={form.title || 'Package preview'}
                className="mb-3 h-40 w-full rounded-md object-cover"
                onError={() => setImageBroken(true)}
              />
            ) : imagePreviewUrl && imageBroken ? (
              <div className="mb-3 h-40 w-full rounded-md bg-slate-100 grid place-items-center text-ink-subtle">
                <div className="text-center">
                  <ImageIcon size={24} className="mx-auto" />
                  <p className="mt-1 text-xs">Existing image is unavailable. Upload a new one.</p>
                </div>
              </div>
            ) : null}
            <label className="inline-flex items-center gap-2 cursor-pointer rounded-lg border border-border bg-white px-3 h-9 text-sm text-ink hover:bg-slate-50">
              <Upload size={16} />
              <span>{imageFile ? imageFile.name : 'Choose new image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  setImageFile(file);
                  if (!file && initialPackage?.imageUrl) {
                    setImagePreviewUrl(initialPackage.imageUrl);
                  } else if (!file) {
                    setImagePreviewUrl('');
                  }
                }}
              />
            </label>
            {imageFile ? (
              <button
                type="button"
                className="ml-3 text-sm text-ink-muted hover:text-ink"
                onClick={() => {
                  setImageFile(null);
                  setImagePreviewUrl(initialPackage?.imageUrl || '');
                }}
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <Label>Package content</Label>
          <RichTextEditor
            value={form.contentHtml}
            onChange={(value) =>
              setForm((current) => ({ ...current, contentHtml: value }))
            }
            placeholder="Overview, inclusions, exclusions, etc."
          />
        </div>

        <ItineraryEditor
          days={form.itinerary}
          onChange={(itinerary) => setForm((current) => ({ ...current, itinerary }))}
        />

        <PackageDetailsEditor
          form={form}
          onFieldChange={(name, value) =>
            setForm((current) => ({ ...current, [name]: value }))
          }
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : null}
            {isSaving ? 'Saving…' : initialPackage ? 'Update package' : 'Create package'}
          </Button>
        </div>
      </form>
    );
  }
);

PackageForm.displayName = 'PackageForm';

export default PackageForm;
