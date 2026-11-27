const rawMeasurementId = (process.env.NEXT_PUBLIC_GA_ID ?? '').trim();

/** Only a GA4 measurement ID is accepted; anything else is treated as unset. */
export const GA_MEASUREMENT_ID = /^G-[A-Z0-9]{4,}$/i.test(rawMeasurementId)
  ? rawMeasurementId.toUpperCase()
  : '';

export const isAnalyticsConfigured = GA_MEASUREMENT_ID.length > 0;
