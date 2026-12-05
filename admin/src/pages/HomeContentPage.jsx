import React from 'react';
import { Plus, Save, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button.jsx';
import Input from '@/components/ui/Input.jsx';
import Label from '@/components/ui/Label.jsx';
import Textarea from '@/components/ui/Textarea.jsx';
import Alert from '@/components/ui/Alert.jsx';
import Spinner from '@/components/ui/Spinner.jsx';
import { Card, CardBody } from '@/components/ui/Card.jsx';
import { getHomeContent, updateHomeContent } from '@/lib/api/homeContentApi';

const emptyContent = () => ({
  experience: { kicker: '', title: '', cards: [] },
});

const emptyCard = () => ({ label: '', title: '', description: '' });

const mergeWithDefaults = (incoming) => ({
  experience: {
    ...emptyContent().experience,
    ...(incoming?.experience || {}),
    cards: incoming?.experience?.cards || [],
  },
});

const HomeContentPage = () => {
  const [content, setContent] = React.useState(emptyContent);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');

  React.useEffect(() => {
    let cancelled = false;

    getHomeContent()
      .then((response) => {
        if (!cancelled) setContent(mergeWithDefaults(response.data));
      })
      .catch((error) => {
        if (!cancelled) setErrorMessage(error.message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (!successMessage) return undefined;
    const timeoutId = window.setTimeout(() => setSuccessMessage(''), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  const updateExperience = (key, value) => {
    setContent((current) => ({
      ...current,
      experience: { ...current.experience, [key]: value },
    }));
  };

  const updateCard = (index, key, value) => {
    const cards = [...content.experience.cards];
    cards[index] = { ...cards[index], [key]: value };
    updateExperience('cards', cards);
  };

  const addCard = () => updateExperience('cards', [...content.experience.cards, emptyCard()]);

  const removeCard = (index) =>
    updateExperience(
      'cards',
      content.experience.cards.filter((_card, cardIndex) => cardIndex !== index)
    );

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await updateHomeContent({ experience: content.experience });
      setContent(mergeWithDefaults(response.data));
      setSuccessMessage('Home page content saved.');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const { experience } = content;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-ink">Home Page</h2>
        <p className="text-sm text-ink-muted mt-1">
          Content shown on the home page of every region. Region-specific copy is edited under
          Region Content.
        </p>
      </div>

      {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}
      {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}

      {isLoading ? (
        <Card>
          <CardBody className="py-16 grid place-items-center">
            <Spinner />
          </CardBody>
        </Card>
      ) : (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
        >
          <Card>
            <CardBody className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-ink">Travel style cards</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    The &ldquo;Designed around your travel style&rdquo; section. Type{' '}
                    <code className="font-mono">{'{region}'}</code> anywhere to insert the region
                    the visitor is browsing (Kerala, India, the world&hellip;). The section is
                    hidden when there are no cards; three cards fill one row.
                  </p>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={addCard}>
                  <Plus size={14} />
                  Add card
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Kicker</Label>
                  <Input
                    value={experience.kicker}
                    onChange={(event) => updateExperience('kicker', event.target.value)}
                    placeholder="Designed around your travel style"
                  />
                </div>
                <div>
                  <Label>Title</Label>
                  <Input
                    value={experience.title}
                    onChange={(event) => updateExperience('title', event.target.value)}
                    placeholder="A more attractive trip starts with better pacing."
                  />
                </div>
              </div>

              {experience.cards.length === 0 ? (
                <p className="text-sm text-ink-muted">No cards added.</p>
              ) : (
                <div className="space-y-3">
                  {experience.cards.map((card, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-border bg-bg-page p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-ink">Card {index + 1}</p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => removeCard(index)}
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label>Label</Label>
                          <Input
                            value={card.label || ''}
                            onChange={(event) => updateCard(index, 'label', event.target.value)}
                            placeholder="Slow Luxury"
                          />
                        </div>
                        <div>
                          <Label>Title</Label>
                          <Input
                            value={card.title || ''}
                            onChange={(event) => updateCard(index, 'title', event.target.value)}
                            placeholder="Thoughtful journeys with space to breathe"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea
                          rows={2}
                          value={card.description || ''}
                          onChange={(event) =>
                            updateCard(index, 'description', event.target.value)
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <div className="sticky bottom-0 z-10 -mx-4 px-4 py-3 bg-bg-page/90 backdrop-blur border-t border-border flex items-center justify-end gap-2">
            <span className="text-xs text-ink-muted mr-auto">
              Editing <strong className="text-ink">Home Page</strong> (all regions)
            </span>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {isSaving ? 'Saving…' : 'Save Home content'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default HomeContentPage;
