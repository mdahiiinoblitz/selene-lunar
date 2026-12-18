/**
 * Every word on the page. SELENE is a concept brand — names, dates and
 * missions are illustrative placeholders, and the page says so.
 */

export const brand = {
  name: 'Selene',
  wordmark: 'SELENE',
  email: 'crew@selene.space',
};

export const nav = [
  {label: 'Log', href: '#log'},
  {label: 'Trajectory', href: '#trajectory'},
  {label: 'Missions', href: '#missions'},
  {label: 'Reserve', href: '#reserve'},
];

export const hero = {
  title: 'EARTHRISE',
  kicker: 'A concept for lunar expeditions',
  site: 'Mare Tranquillitatis · 0.67°N 23.47°E',
};

export const intro = {
  eyebrow: 'Mission log',
  heading: 'The first holiday that leaves the planet.',
  body: 'Four days out, a week on the surface, and one view nobody has ever forgotten. This is the trip, frame by frame.',
};

const BASE = import.meta.env.BASE_URL;

export const log = [
  {tag: 'T−0', title: 'Launch', body: 'Nine minutes of thunder, then silence and the curve of the Earth.', image: `${BASE}media/cards/m1-launch.webp`},
  {tag: 'Day 3', title: 'Lunar orbit', body: 'The far side scrolls past the window. Your hand on the glass.', image: `${BASE}media/cards/m2-orbit.webp`},
  {tag: 'Day 4', title: 'Base Tranquillity', body: 'Pressurised domes, a hot meal, and a skylight pointed home.', image: `${BASE}media/cards/m3-base.webp`},
  {tag: 'Day 5', title: 'First steps', body: 'Footprints that will outlast every building you have ever seen.', image: `${BASE}media/cards/m4-walk.webp`},
];

export type TrajectoryLeg = {
  day: string;
  title: string;
  body: string;
};

export type TrajectoryRoute = {
  id: string;
  name: string;
  heading: string;
  distance: number;
  unit: string;
  planets: string[];
  legs: TrajectoryLeg[];
};

export const trajectoryRoutes: TrajectoryRoute[] = [
  {
    id: 'grand-tour',
    name: 'Interplanetary Grand Tour',
    heading: '1,427,000,000 km, drawn as you scroll.',
    distance: 1427000000,
    unit: 'km',
    planets: ['Earth', 'Moon', 'Mars', 'Jupiter', 'Saturn'],
    legs: [
      {day: 'Day 0', title: 'Parking orbit & Earth Departure', body: 'Atmospheric escape burn and system checkout at 420 km altitude.'},
      {day: 'Day 3', title: 'Trans-Lunar Injection & Moon Swingby', body: 'A high-speed slingshot around the far side of the Moon boosting velocity toward deep space.'},
      {day: 'Day 210', title: 'Trans-Mars Injection & Red Planet Descent', body: 'Atmospheric aerobraking above Valles Marineris and orbital capture over Olympus Mons.'},
      {day: 'Day 540', title: 'Jovian Transfer & Jupiter Orbit Insertion', body: 'Traversing the Asteroid Belt into Jupiter’s radiation belts, skimming the clouds of Callisto.'},
      {day: 'Day 890', title: 'Saturn Ring Plane Rendezvous', body: 'Terminal deceleration into the Cassini Division with orbital capture over Titan.'},
    ],
  },
  {
    id: 'mars',
    name: 'Mars Transfer',
    heading: '225,000,000 km, drawn as you scroll.',
    distance: 225000000,
    unit: 'km',
    planets: ['Earth', 'Moon', 'Mars'],
    legs: [
      {day: 'Day 0', title: 'Earth Departure Burn', body: 'Hyperbolic escape burn clearing the magnetosphere.'},
      {day: 'Day 4', title: 'Lunar Slingshot Assist', body: 'Gravitational velocity multiplier around the lunar south pole.'},
      {day: 'Day 180', title: 'Heliocentric Deep Cruise', body: 'Trajectory corrections across interplanetary space toward the Red Planet.'},
      {day: 'Day 210', title: 'Mars Aerocapture & Landing', body: 'Atmospheric entry and touchdown near Jezero Crater.'},
    ],
  },
  {
    id: 'jupiter',
    name: 'Jovian Voyage',
    heading: '778,000,000 km, drawn as you scroll.',
    distance: 778000000,
    unit: 'km',
    planets: ['Earth', 'Mars', 'Jupiter'],
    legs: [
      {day: 'Day 0', title: 'High-Energy Ejection', body: 'Maximum velocity chemical burn exiting Earth-Moon space.'},
      {day: 'Day 150', title: 'Mars Gravity Whip', body: 'Close-approach trajectory redirection past the Martian atmosphere.'},
      {day: 'Day 360', title: 'Asteroid Belt Crossing', body: 'Precision navigation through the main belt with debris avoidance radar.'},
      {day: 'Day 540', title: 'Jovian Orbit Capture', body: 'Deceleration burn into elliptical orbit around the gas giant and its Galilean moons.'},
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn Rings',
    heading: '1,427,000,000 km, drawn as you scroll.',
    distance: 1427000000,
    unit: 'km',
    planets: ['Earth', 'Jupiter', 'Saturn'],
    legs: [
      {day: 'Day 0', title: 'Outward Injection Burn', body: 'Staged escape burn aimed for the outer solar system.'},
      {day: 'Day 420', title: 'Jupiter Gravitational Slingshot', body: 'Colossal gravitational acceleration through Jupiter’s intense gravity well.'},
      {day: 'Day 750', title: 'Outer Rim Coast', body: 'Silent drift across the cold expanse past Saturn’s outer moons.'},
      {day: 'Day 890', title: 'Saturn Ring Plane Insertion', body: 'Polar orbital insertion gliding above the sparkling A and B rings.'},
    ],
  },
  {
    id: 'moon',
    name: 'Earth → Moon',
    heading: '384,400 km, drawn as you scroll.',
    distance: 384400,
    unit: 'km',
    planets: ['Earth', 'Moon'],
    legs: [
      {day: 'Day 0', title: 'Parking orbit', body: 'Two laps of the Earth while the crew and craft are checked.'},
      {day: 'Day 0', title: 'Trans-lunar injection', body: 'A six-minute burn and you are on your way. No turning back for three days.'},
      {day: 'Day 3', title: 'Lunar orbit insertion', body: 'The engine fires behind the Moon, out of contact with Earth. Then: capture.'},
      {day: 'Day 4', title: 'Descent', body: 'Twelve minutes from orbit to the dust of Tranquillity.'},
    ],
  },
];

/** Default trajectory configuration for backward compatibility. */
export const trajectory = {
  eyebrow: 'Trajectory',
  ...trajectoryRoutes[0],
};

export const missions = {
  eyebrow: 'Missions',
  heading: 'Three ways to leave.',
  note: 'Concept missions — durations illustrative.',
  items: [
    {name: 'Orbiter', days: 6, lines: ['Two lunar orbits', 'Far-side flyover', 'Earthrise from orbit'], cta: 'Join the Orbiter list'},
    {name: 'Lander', days: 10, lines: ['Four nights at Base Tranquillity', 'Two surface EVAs', 'Earthrise from the surface'], cta: 'Join the Lander list', featured: true},
    {name: 'Resident', days: 28, lines: ['A full lunar day and night', 'Rover traverse to the highlands', 'Science crew rotation'], cta: 'Join the Resident list'},
  ],
};

export const reserve = {
  eyebrow: 'Reserve',
  heading: 'Put your name on the manifest.',
  body: 'No payment, no commitment. We’ll write when the next window opens.',
  /** Illustrative launch window for the countdown (the Apollo 11 anniversary). */
  window: '2031-07-20T20:17:00Z',
  windowLabel: 'Next launch window (concept)',
};
