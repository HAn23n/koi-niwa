/** Places offered for live weather: latitude, longitude. */
export const CITIES = {
  bkk: [13.75, 100.5],
  cnx: [18.79, 98.98],
  kkc: [16.44, 102.83],
  korat: [14.97, 102.1],
  cbi: [13.36, 100.98],
  rayong: [12.68, 101.28],
  hkt: [7.88, 98.39],
  sgz: [7.2, 100.6],
} as const;
export type CityId = keyof typeof CITIES;
