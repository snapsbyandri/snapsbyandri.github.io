export function placeOf(venue: string, city: string): string {
  return venue.includes(city) ? venue : `${venue}, ${city}`;
}
