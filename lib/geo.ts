/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Radius of the Earth in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  return Math.round(distance * 10) / 10 // Round to 1 decimal place
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Find tutors within a certain radius from a location
 */
export function filterTutorsByDistance(
  tutors: Array<{ latitude: number | null; longitude: number | null; id: string }>,
  centerLat: number,
  centerLon: number,
  radiusKm: number
): Array<{ id: string; distance: number }> {
  return tutors
    .filter(tutor => tutor.latitude !== null && tutor.longitude !== null)
    .map(tutor => ({
      id: tutor.id,
      distance: calculateDistance(
        centerLat,
        centerLon,
        tutor.latitude!,
        tutor.longitude!
      )
    }))
    .filter(tutor => tutor.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
}

/**
 * Geocode an address using a free geocoding API or Google Maps
 * For production, consider using Google Maps Geocoding API
 */
export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
} | null> {
  try {
    // Using Nominatim (OpenStreetMap) - free but rate limited
    const query = encodeURIComponent(`${address}, Bangalore, Karnataka, India`)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`,
      {
        headers: {
          'User-Agent': 'BangaloreTuitionHub/1.0'
        }
      }
    )
    
    const data = await response.json()
    
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon)
      }
    }
    
    return null
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}

/**
 * Bangalore area coordinates (approximate centers)
 * This can be loaded from the database Area table
 */
export const bangaloreAreas = {
  'Koramangala': { lat: 12.9352, lng: 77.6245 },
  'HSR Layout': { lat: 12.9116, lng: 77.6382 },
  'Whitefield': { lat: 12.9698, lng: 77.7500 },
  'Indiranagar': { lat: 12.9716, lng: 77.6412 },
  'Jayanagar': { lat: 12.9250, lng: 77.5838 },
  'BTM Layout': { lat: 12.9166, lng: 77.6101 },
  'Electronic City': { lat: 12.8395, lng: 77.6753 },
  'Marathahalli': { lat: 12.9591, lng: 77.6974 },
  'Bellandur': { lat: 12.9259, lng: 77.6765 },
  'Sarjapur Road': { lat: 12.9010, lng: 77.6890 },
  'JP Nagar': { lat: 12.9079, lng: 77.5855 },
  'Bannerghatta Road': { lat: 12.8865, lng: 77.5959 },
  'Yelahanka': { lat: 13.1007, lng: 77.5963 },
  'Hebbal': { lat: 13.0358, lng: 77.5970 },
  'Malleshwaram': { lat: 13.0039, lng: 77.5727 },
  'Rajajinagar': { lat: 12.9916, lng: 77.5553 },
  'Sadashivanagar': { lat: 13.0067, lng: 77.5831 },
  'RT Nagar': { lat: 13.0199, lng: 77.5969 },
  'Frazer Town': { lat: 12.9897, lng: 77.6189 },
  'CV Raman Nagar': { lat: 12.9856, lng: 77.6629 },
}
