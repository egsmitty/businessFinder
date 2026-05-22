const express = require('express');
const router = express.Router();

const MILES_TO_METERS = 1609.34;
const GEOCODE_URL = 'https://maps.googleapis.com/maps/api/geocode/json';
const PLACES_SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';

async function geocode(location, apiKey) {
  const url = `${GEOCODE_URL}?address=${encodeURIComponent(location)}&key=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== 'OK' || !data.results.length) {
    throw new Error(`Could not geocode location: "${location}"`);
  }
  return data.results[0].geometry.location; // { lat, lng }
}

async function searchPlaces(query, lat, lng, radiusMeters, apiKey) {
  const body = {
    textQuery: query,
    maxResultCount: 20,
    locationBias: {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: radiusMeters,
      },
    },
  };

  const res = await fetch(PLACES_SEARCH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.nationalPhoneNumber',
        'places.rating',
        'places.userRatingCount',
        'places.websiteUri',
        'places.businessStatus',
      ].join(','),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message || 'Places API error');
  }
  return data.places || [];
}

router.get('/', async (req, res) => {
  const { location, category, radius } = req.query;

  if (!location || !category) {
    return res.status(400).json({ error: 'location and category are required' });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GOOGLE_MAPS_API_KEY is not configured' });
  }

  const radiusMiles = parseFloat(radius) || 10;
  const radiusMeters = Math.min(radiusMiles * MILES_TO_METERS, 50000); // API max 50km

  try {
    const { lat, lng } = await geocode(location, apiKey);
    const places = await searchPlaces(`${category} in ${location}`, lat, lng, radiusMeters, apiKey);

    const noWebsite = places
      .filter(p => !p.websiteUri && p.businessStatus !== 'CLOSED_PERMANENTLY')
      .map(p => ({
        placeId: p.id,
        name: p.displayName?.text || 'Unknown',
        address: p.formattedAddress || '',
        phone: p.nationalPhoneNumber || '',
        rating: p.rating ?? null,
        userRatingsTotal: p.userRatingCount ?? 0,
      }));

    res.json({ results: noWebsite, total: places.length, filtered: noWebsite.length });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
