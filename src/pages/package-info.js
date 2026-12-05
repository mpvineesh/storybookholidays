import React from 'react';
import Header from '../common/header';
import Footer from '../common/footer';
import Seo from '../common/Seo';
import BookNowWidget from '../components/BookNowWidget';
import { useParams } from 'react-router-dom';

import DatService from '../services/dataService';
import PackageData from '../services/packageData';
import { getPackageBySlug } from '../services/itineraryAdminApi';

const stripHtml = (value = '') => {
  if (!value) return '';
  if (typeof window !== 'undefined' && window.DOMParser) {
    const parsed = new window.DOMParser().parseFromString(value, 'text/html');
    return (parsed.body.textContent || '').replace(/\s+/g, ' ').trim();
  }
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};

const toParagraphs = (text = '') =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

function PackageItinerary({ days = [] }) {
  const visibleDays = days.filter((day) => day.title || day.description || day.imageUrl);
  if (visibleDays.length === 0) return null;

  return (
    <section className="package-itinerary" aria-labelledby="package-itinerary-heading">
      <h3 id="package-itinerary-heading" className="package-itinerary-heading">
        Itinerary
      </h3>
      <ol className="package-itinerary-list">
        {visibleDays.map((day, index) => (
          <li
            key={`${index}-${day.title}`}
            className={`package-itinerary-day${day.imageUrl ? '' : ' package-itinerary-day--no-image'}`}
          >
            {day.imageUrl ? (
              <figure className="package-itinerary-media">
                <img
                  src={day.imageUrl}
                  alt={day.title || `Day ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ) : null}
            <div className="package-itinerary-body">
              <span className="package-itinerary-label">
                Day {String(index + 1).padStart(2, '0')}
              </span>
              {day.title ? <h4 className="package-itinerary-title">{day.title}</h4> : null}
              {toParagraphs(day.description).map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="package-itinerary-text">
                  {paragraph}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PackageChecklist({ title, items, variant }) {
  if (!items || items.length === 0) return null;
  const icon = variant === 'included' ? 'fa-check' : 'fa-times';

  return (
    <div className={`package-checklist package-checklist--${variant}`}>
      <h3 className="package-section-heading">{title}</h3>
      <ul className="package-checklist-list">
        {items.map((item, index) => (
          <li key={index} className="package-checklist-item">
            <i className={`fa ${icon} package-checklist-icon`} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PackageDetails({ packageEntry, onBookNow }) {
  const inclusions = packageEntry.inclusions || [];
  const exclusions = packageEntry.exclusions || [];
  const costRows = (packageEntry.costRows || []).filter((row) => row.label || row.price);
  const costNotes = packageEntry.costNotes || '';
  const hasChecklists = inclusions.length > 0 || exclusions.length > 0;
  const hasCost = costRows.length > 0 || Boolean(costNotes);

  if (!hasChecklists && !hasCost) return null;

  return (
    <div className="package-details">
      {hasChecklists ? (
        <div
          className={`package-checklists${
            inclusions.length > 0 && exclusions.length > 0 ? '' : ' package-checklists--single'
          }`}
        >
          <PackageChecklist title="Inclusions" items={inclusions} variant="included" />
          <PackageChecklist title="Exclusions" items={exclusions} variant="excluded" />
        </div>
      ) : null}

      {hasCost ? (
        <section className="package-cost" aria-labelledby="package-cost-heading">
          <h3 id="package-cost-heading" className="package-section-heading">
            Package Cost
          </h3>
          {costRows.length > 0 ? (
            <dl className="package-cost-list">
              {costRows.map((row, index) => (
                <div key={index} className="package-cost-row">
                  <dt className="package-cost-label">{row.label}</dt>
                  <dd className="package-cost-price">{row.price}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {costNotes ? <p className="package-cost-notes">{costNotes}</p> : null}
          <div className="package-cost-actions">
            <button type="button" className="button" onClick={onBookNow}>
              Book Now
            </button>
            <p className="package-cost-actions-note">
              Share your travel date and group size and we will confirm availability and the
              final price.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function PackageInfo() {
  const [packageEntry, setPackageEntry] = React.useState(null);
  const [fallbackPackage, setFallbackPackage] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState('');
  const [isBookingOpen, setIsBookingOpen] = React.useState(false);
  const openBooking = React.useCallback(() => setIsBookingOpen(true), []);
  const closeBooking = React.useCallback(() => setIsBookingOpen(false), []);
  const { slug: packageName } = useParams();

  React.useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const response = await getPackageBySlug(packageName);
        setPackageEntry(response.data || null);
        setFallbackPackage(null);
      } catch (error) {
        const fallbackData = await new DatService().getPackageDetails(packageName);
        setFallbackPackage(fallbackData);
        setPackageEntry(null);
        const isPrerender =
          typeof navigator !== 'undefined' && navigator.userAgent === 'ReactSnap';
        if (!isPrerender) {
          setErrorMessage('Showing existing package content because the package API is unavailable.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (packageName) {
      fetchData();
    } else {
      setIsLoading(false);
    }
  }, [packageName]);

  const seoSourceTitle = packageEntry?.title || fallbackPackage?.title || 'Holiday Package';
  const seoDescription =
    packageEntry?.shortDescription ||
    stripHtml(packageEntry?.contentHtml || '').slice(0, 200) ||
    'Curated holiday package by Story Book Holidays.';
  const seoImage = packageEntry?.imageUrl || undefined;
  const bookablePackage = packageEntry || fallbackPackage;

  return (
  <React.Fragment>
    <Seo
      title={seoSourceTitle}
      description={seoDescription}
      path={`/package/${packageName || ''}`}
      image={seoImage}
      type="article"
      jsonLd={
        packageEntry
          ? {
              '@context': 'https://schema.org',
              '@type': 'TouristTrip',
              name: packageEntry.title,
              description: seoDescription,
              image: packageEntry.imageUrl,
              touristType: packageEntry.region || 'Leisure',
              provider: {
                '@type': 'TravelAgency',
                name: 'Story Book Holidays',
                url: 'https://storybookholidays.com',
              },
            }
          : undefined
      }
    />
    <Header parent={packageEntry?.title || fallbackPackage?.title || 'Package'} />
      <main className="content">
        <div className="fullwidth-block">
          <div className="container">
            <div className="row">
              <div className="col-md-12 wow fadeInLeft">
                {errorMessage ? <div className="admin-alert admin-alert-error">{errorMessage}</div> : null}
                {isLoading ? <p>Loading package...</p> : null}

                {packageEntry ? (
                  <div className="package-detail-article">
                    <h2 className="section-title">{packageEntry.title}</h2>
                    {packageEntry.duration ? (
                      <p className="package-detail-duration">{packageEntry.duration}</p>
                    ) : null}
                    {packageEntry.imageUrl ? (
                      <figure className="package-detail-cover">
                        <img
                          src={packageEntry.imageUrl}
                          alt={packageEntry.title}
                          loading="lazy"
                          decoding="async"
                        />
                      </figure>
                    ) : null}
                    {packageEntry.shortDescription ? (
                      <p className="package-detail-summary">{packageEntry.shortDescription}</p>
                    ) : null}
                    <div
                      className="package-detail-html"
                      dangerouslySetInnerHTML={{ __html: packageEntry.contentHtml }}
                    />
                    <PackageItinerary days={packageEntry.itinerary} />
                    <PackageDetails packageEntry={packageEntry} onBookNow={openBooking} />
                  </div>
                ) : null}

                {!isLoading && !packageEntry && fallbackPackage ? (
                  <div className="package-detail-article">
                    <h2 className="section-title">{fallbackPackage.title}</h2>
                    <figure className="package-detail-cover">
                      <img
                        src={`assets/images/packages/${fallbackPackage.image}`}
                        alt={fallbackPackage.title}
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                    <PackageData packageName={packageName} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </main>
      {bookablePackage ? (
        <BookNowWidget
          packageTitle={bookablePackage.title}
          packageSlug={packageName || ''}
          region={packageEntry?.region}
          duration={packageEntry?.duration}
          isOpen={isBookingOpen}
          onOpen={openBooking}
          onClose={closeBooking}
        />
      ) : null}
      	<Footer/>
    </React.Fragment>
  );
}

export default PackageInfo;
