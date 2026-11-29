# Solar catalog — v0.2.0

Initial catalog: Sun, Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, and Earth's Moon. This is not an exhaustive catalog. IDs 100–109 are project-local, not NASA or IAU IDs. A system has a single root star and a separate body ID namespace; satellites must orbit registered planets.

## Scientific provenance

Retrieved 2026-11-28. Numerical constants are transcribed into src/application/solar_catalog.nihil, with explicit units.
- NASA JPL [Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html): eight planets' mass (10^24 kg converted to kg), volumetric mean radius in km, equatorial gravity in m/s². No uncertainty propagation.
- NASA NSSDCA [Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html?authuser=0): rounded mean temperature in Celsius (converted by adding 273.15), mean solar distance (millions of km converted to km), orbital period in days. Giant-planet temperatures are at the reference atmospheric level, not a solid surface.
- NASA NSSDCA [Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html): solar mass, mean radius, equatorial gravity, effective temperature, spectral type.
- NASA NSSDCA [Moon Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html): lunar mass, mean radius, gravity, semimajor axis and revolution period. Lunar mean temperature comes from the comparative planetary table, not the black-body value in the Moon sheet.
- NASA [Fact Sheet Notes](https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html): parameter conventions.

## Positions and limitations

Positions are a schematic heliocentric Cartesian frame in km: Sun at origin, planets placed along +X at rounded mean distance, Moon offset along +Y from Earth by its semimajor axis. No date/epoch, real alignment, orbital motion, gravitational interaction, rotation or relativistic model is implied. A body's orbital distance/period is relative to its primary; its position is in the system frame. A star's orbital distance and period are 0 as a local root sentinel, not a Galactic orbit. Temperature definitions differ by body type and must not be interpreted as identical surface conditions. The catalog is a snapshot of reference constants, not live astronomical data.

POSITION3 supplies bounded FLOAT coordinates and scaled Euclidean distance. Invalid coordinates or different systems return -1.0 for distance. The system registry uses a typed LIST and a MAP from ID to one-based index. Registration requires a root star first and a valid parent; this prevents cycles by insertion order. Retirement is logical and refuses active descendants. Direct low-level methods/collection writes are not a security boundary; callers must use the registry. No persistence or concurrent mutation.

## Run

`nihil run src/universe.nihil` (compatible compiler). The previous vehicle demo remains at src/main.nihil. Query examples exercise method dispatch in where/count/sort/sum and optional first; tests compare exact stdout and reject private writes/abstract instantiation. [CI verified 62/62 software checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46217588144). These checks do not independently certify the scientific source data.
