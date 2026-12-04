// Pickup and drop points served by the booking widget (Chennai service area).
const PLACES = [
  { id: 1, name: 'Chennai International Airport', area: 'Meenambakkam', lat: 12.9941, lng: 80.1709 },
  { id: 2, name: 'Chennai Central Railway Station', area: 'Park Town', lat: 13.0827, lng: 80.2752 },
  { id: 3, name: 'T. Nagar Pondy Bazaar', area: 'Thyagaraya Nagar', lat: 13.0418, lng: 80.2341 },
  { id: 4, name: 'Marina Beach Lighthouse', area: 'Mylapore', lat: 13.0397, lng: 80.2794 },
  { id: 5, name: 'Phoenix MarketCity', area: 'Velachery', lat: 12.9915, lng: 80.2167 },
  { id: 6, name: 'Tidel Park', area: 'Taramani', lat: 12.9894, lng: 80.2486 },
  { id: 7, name: 'Express Avenue Mall', area: 'Royapettah', lat: 13.0588, lng: 80.2643 },
  { id: 8, name: 'Kapaleeshwarar Temple', area: 'Mylapore', lat: 13.0339, lng: 80.2696 },
  { id: 9, name: 'Guindy National Park', area: 'Guindy', lat: 13.0067, lng: 80.2206 },
  { id: 10, name: 'Anna Nagar Tower Park', area: 'Anna Nagar', lat: 13.0878, lng: 80.2085 },
  { id: 11, name: 'Besant Nagar Beach', area: 'Elliot’s Beach', lat: 13.0002, lng: 80.2713 },
  { id: 12, name: 'Koyambedu Bus Terminus', area: 'Koyambedu', lat: 13.0694, lng: 80.1948 },
  { id: 13, name: 'Egmore Railway Station', area: 'Egmore', lat: 13.0784, lng: 80.2611 },
  { id: 14, name: 'OMR Sholinganallur Junction', area: 'Sholinganallur', lat: 12.9010, lng: 80.2279 },
  { id: 15, name: 'Porur Junction', area: 'Porur', lat: 13.0382, lng: 80.1565 },
  { id: 16, name: 'IIT Madras Main Gate', area: 'Adyar', lat: 13.0067, lng: 80.2425 },
];

const CATEGORIES = [
  { key: 'auto', name: 'Auto', seats: 3, base: 35, perKm: 13, eta: 3, blurb: 'Quick hops across the city' },
  { key: 'mini', name: 'Mini', seats: 4, base: 50, perKm: 14, eta: 4, blurb: 'Compact hatchbacks, AC' },
  { key: 'sedan', name: 'Sedan', seats: 4, base: 70, perKm: 17, eta: 5, blurb: 'Roomy sedans with boot space' },
  { key: 'suv', name: 'SUV', seats: 6, base: 100, perKm: 22, eta: 7, blurb: 'Six seats for family and luggage' },
];

function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.32 * 10) / 10;
}

function quote(cat, km) {
  return Math.round(cat.base + cat.perKm * km);
}

const placeById = (id) => PLACES.find((p) => p.id === Number(id));
const categoryByKey = (k) => CATEGORIES.find((c) => c.key === k);

module.exports = { PLACES, CATEGORIES, distanceKm, quote, placeById, categoryByKey };
