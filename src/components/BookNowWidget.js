import React from 'react';
import { PACKAGE_CATEGORIES, submitInquiry } from '../services/inquiryApi';

const initialFormState = {
  name: '',
  email: '',
  phone: '',
  travelDate: '',
  travellers: '',
  days: '',
  category: '',
  message: '',
};

// "5 Nights / 6 Days" -> "6", so the days field starts from the package length.
const daysFromDuration = (duration = '') => {
  const match = String(duration).match(/(\d+)\s*days?/i);
  return match ? match[1] : '';
};

const todayIso = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const isWholeNumberIn = (value, min, max) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function BookNowWidget({ packageTitle, packageSlug, region, duration, isOpen, onOpen, onClose }) {
  const buildInitialForm = React.useCallback(
    () => ({ ...initialFormState, days: daysFromDuration(duration) }),
    [duration]
  );
  const [form, setForm] = React.useState(buildInitialForm);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');
  const firstFieldRef = React.useRef(null);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const close = React.useCallback(() => {
    onClose();
    setErrorMessage('');
  }, [onClose]);

  // The package (and its duration) loads after the first render.
  React.useEffect(() => {
    setForm((previous) =>
      previous.days ? previous : { ...previous, days: daysFromDuration(duration) }
    );
  }, [duration]);

  // Each time the form opens, start without a stale thank-you message.
  React.useEffect(() => {
    if (isOpen) setSuccessMessage('');
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (firstFieldRef.current) firstFieldRef.current.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, close]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!form.name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!form.phone.trim()) {
      setErrorMessage('Please enter your mobile number.');
      return;
    }
    if (!form.travelDate) {
      setErrorMessage('Please choose your travel date.');
      return;
    }
    if (!isWholeNumberIn(form.travellers, 1, 500)) {
      setErrorMessage('Please enter the number of travellers.');
      return;
    }
    if (!isWholeNumberIn(form.days, 1, 99)) {
      setErrorMessage('Please enter the number of days.');
      return;
    }
    if (!form.category) {
      setErrorMessage('Please choose a package category.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitInquiry({
        source: 'package',
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        arrivalDate: form.travelDate,
        numberOfTravellers: Number(form.travellers),
        numberOfDays: Number(form.days),
        packageCategory: form.category,
        message: form.message.trim(),
        packageTitle,
        packageSlug,
        region,
      });
      setSuccessMessage(
        'Thank you! We have received your booking enquiry and will get back to you shortly.'
      );
      setForm(buildInitialForm());
    } catch (error) {
      setErrorMessage(error.message || 'Could not submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <React.Fragment>
      <button type="button" className="book-now-float" onClick={onOpen}>
        <i className="fa fa-calendar-check-o" aria-hidden="true" />
        <span>Book Now</span>
      </button>

      {isOpen ? (
        <div className="book-now-overlay" onClick={close} role="presentation">
          <div
            className="book-now-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-now-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="book-now-close"
              onClick={close}
              aria-label="Close booking form"
            >
              &times;
            </button>

            <p className="footer-kicker">Book this journey</p>
            <h3 id="book-now-title" className="book-now-title">
              {packageTitle}
            </h3>
            <p className="book-now-subtitle">
              Share your details and we will get in touch to plan your trip.
            </p>

            {successMessage ? (
              <div className="book-now-success">
                <p>{successMessage}</p>
                <button type="button" className="button" onClick={close}>
                  Done
                </button>
              </div>
            ) : (
              <form className="inquiry-form book-now-form" onSubmit={handleSubmit} noValidate>
                {errorMessage ? (
                  <div className="admin-alert admin-alert-error">{errorMessage}</div>
                ) : null}

                <div className="inquiry-field">
                  <label className="inquiry-label" htmlFor="book-now-name">
                    Name <span className="inquiry-required">*</span>
                  </label>
                  <input
                    id="book-now-name"
                    ref={firstFieldRef}
                    type="text"
                    value={form.name}
                    onChange={updateField('name')}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="inquiry-grid">
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-email">
                      Email <span className="inquiry-required">*</span>
                    </label>
                    <input
                      id="book-now-email"
                      type="email"
                      value={form.email}
                      onChange={updateField('email')}
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-phone">
                      Mobile (with country code) <span className="inquiry-required">*</span>
                    </label>
                    <input
                      id="book-now-phone"
                      type="tel"
                      value={form.phone}
                      onChange={updateField('phone')}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="inquiry-grid">
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-date">
                      Travel date <span className="inquiry-required">*</span>
                    </label>
                    <input
                      id="book-now-date"
                      type="date"
                      min={todayIso()}
                      value={form.travelDate}
                      onChange={updateField('travelDate')}
                      required
                    />
                  </div>
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-category">
                      Package category <span className="inquiry-required">*</span>
                    </label>
                    <select
                      id="book-now-category"
                      value={form.category}
                      onChange={updateField('category')}
                      required
                    >
                      <option value="">Select category</option>
                      {PACKAGE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="inquiry-grid">
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-travellers">
                      No. of travellers (pax) <span className="inquiry-required">*</span>
                    </label>
                    <input
                      id="book-now-travellers"
                      type="number"
                      min="1"
                      max="500"
                      inputMode="numeric"
                      value={form.travellers}
                      onChange={updateField('travellers')}
                      required
                    />
                  </div>
                  <div className="inquiry-field">
                    <label className="inquiry-label" htmlFor="book-now-days">
                      No. of days <span className="inquiry-required">*</span>
                    </label>
                    <input
                      id="book-now-days"
                      type="number"
                      min="1"
                      max="99"
                      inputMode="numeric"
                      value={form.days}
                      onChange={updateField('days')}
                      required
                    />
                  </div>
                </div>

                <div className="inquiry-field">
                  <label className="inquiry-label" htmlFor="book-now-message">
                    Your Enquiry
                  </label>
                  <textarea
                    id="book-now-message"
                    rows={3}
                    value={form.message}
                    onChange={updateField('message')}
                    placeholder="Special requests or anything else we should know…"
                  />
                </div>

                <div className="inquiry-actions">
                  <button type="submit" className="button" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending…' : 'Send Booking Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </React.Fragment>
  );
}

export default BookNowWidget;
