# Scientific Solar System — v2.3.0

## Model and source
NASA/JPL [Approximate Positions of the Planets, Table 1](https://ssd.jpl.nasa.gov/planets/approx_pos.html), 1800–2050, accessed 2026-11-29. The twelve numeric coefficients per body are transcribed in src/domain/scientific_orbits.nihil (six elements and their secular rates). J2000 ecliptic/equinox; heliocentric geometric vectors, au = 149597870.7 km. J2000 = JD 2451545.0 TDB. T is elapsed Julian centuries. Mean anomaly L minus longitude of perihelion; argument of perihelion longitude of perihelion minus ascending node. Solve Kepler in radians and rotate by argument, inclination, ascending node. Velocity is the centred 120-second finite difference of the same position function, including element rates. Distances and all 45 unique body pairs are native FLOAT calculations. Spin periods/tilt remain approximate from the previous model; the rotation itself follows the IAU frames below. This is not a numerically integrated ephemeris or an N-body simulation.

Earth is its center: the Table 1 Earth–Moon barycenter (JPL target 3) less the Moon's share (Earth/Moon mass ratio 81.30056). The Moon follows the truncated ELP-2000/82 series of Meeus, *Astronomical Algorithms*, chapter 47 (src/domain/lunar.nihil; example 47.a reproduced to 1e-6°), precessed to J2000 in longitude; its drawn path is its real geocentric track over one sidereal month around the selected instant. Giant planets use their system barycenters for comparison (targets 5–8). No perturbations beyond those series, light time, aberration, spacecraft orbit or real-date mission execution.

## Orientation (IAU)
Every Solar body carries its IAU WGCCRE frame (Archinal et al. 2011, Celest. Mech. Dyn. Astr. 109:101–135; src/domain/orientation.nihil): north pole right ascension and declination, and the prime meridian angle W measured eastward from the equator's node on the ICRF equator, including the Moon's thirteen periodic arguments and Neptune's pole nutation. Earth's W is Greenwich mean sidereal time less 90° (UT1 ≈ TDB − 69 s), so day and night fall on the right places. The response adds node_x..z and pole_x..z (J2000 ecliptic unit vectors); spin_rad is W and spin_period_seconds is signed (negative: retrograde Venus and Uranus). The browser orients each globe by that frame; the scene maps ecliptic (x, y, z) to (x, z, −y), a proper rotation. Textures assume longitude 0 at the map centre. Small periodic terms of Mercury, Mars and Jupiter (< 0.01°) are omitted; Saturn and the giants use System III.

## Validation against JPL Horizons
tests/horizons.nihil compares, at JD 2451545.0 and 2460000.5: the geocentric Moon (target 301, limit 300 km; measured 5 and 19 km), Earth's center (399), and the orientation of the Sun, the eight planets and the Moon through Horizons' sub-observer point (quantity 14, light-time corrected; west longitudes for prograde planets, planetodetic latitudes converted with the IAU radii), limit 0.3°, measured under 0.2° for all ten bodies.


## Interface and API
Scientific mode is opt-in (Apply date / J2000), Solar only. Calendar fields are TDB, **not UTC**; the browser uses its Gregorian calendar conversion without local timezone interpretation and sends signed integer seconds from J2000. No leap-second or UTC/TDB conversion is asserted. Range 1800-01-01 through 2050-12-31 (inclusive); orbital playback is limited at the upper endpoint. The existing operational clock, schematic orbit and checkpoint semantics are unchanged. POST /api/scientific-world uses the existing protocol 1, scenario solar, tick and orbit_seconds (signed); response adds the native orbital object with model, jd_tdb, time_scale, states, native paths and distances. No runtime network requirement.

Graphic scale keeps the previous nonlinear display mapping. Real scale uses one common km-to-au factor for positions, path points and body radii, including the approximate Moon. Vehicle markers are hidden in real scale (no physical dimensions or reliable transfers); their telemetry remains in the inspector. Real-scale focus adapts camera near plane and zoom to the selected object; bodies are tiny at system overview by design. Star background, textures and Saturn ring geometry remain illustrative. The inspector exposes source, instantaneous distance, speed/vector and all six elements, plus pair distance selector.

## Verification
Pinned Nihil 4.20.0 (eba21d5e3a80df3fa4ee778c87cb43039e17204f). Verified by PR #21 and post-merge CI. Existing tests and no Python/Node/npm runtime retained. Native math, HTTP and DevTools browser regressions added.
Independent validation: tests/horizons.nihil requests real vectors via the official [Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html), using curl only as HTTPS transport during CI. Targets 1–8, center 500@10, J2000 ecliptic, ICRF, TDB, geometric vectors, km and km/s, JD 2451545.0 and 2460000.5. Raw responses uploaded as artifacts; no synthetic reference values. Acceptance bounds in km: Mercury 20000, Venus 30000, EMB 40000, Mars 100000, Jupiter 5000000, Saturn 10000000, Uranus 5000000, Neptune 3000000; velocity vector error <= 0.3 km/s. These conservative engineering bounds are not JPL accuracy guarantees or a certification over the full interval. CI must fail if data are unavailable or malformed. The independent online CI comparison succeeded at both epochs.

[PR #21 functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645): 1,264 checks (74 native probes, 50 CLI and 62 HTTP checks per platform/mode across six jobs; 62 browser checks each on Linux x86_64 and macOS arm64; 24 Horizons checks, including 16 position/velocity comparisons and eight epoch counts). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225654): 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. [Post-merge main CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46290771493) passed. These results apply to scientific integration commit `1f3ba1973c4c15e6c2d10be7af45b56239a0944f` and its tested PR head; the release version bump is subject to a fresh CI run.

| JPL target | Position error J2000 (km) | Position error 2023-02-25 (km) | Velocity vector error J2000 (m/s) | Velocity vector error 2023-02-25 (m/s) |
|---|---:|---:|---:|---:|
| Mercury | 1029.69 | 1077.23 | 0.172 | 0.718 |
| Venus | 8112.32 | 6698.38 | 1.302 | 1.359 |
| Earth–Moon barycenter | 2006.19 | 14537.14 | 0.643 | 1.402 |
| Mars | 8193.14 | 14233.67 | 2.340 | 1.070 |
| Jupiter system | 1149744.86 | 923914.45 | 14.621 | 7.580 |
| Saturn system | 3848252.69 | 2576308.70 | 19.287 | 10.679 |
| Uranus system | 1077768.56 | 1563633.12 | 15.531 | 15.937 |
| Neptune system | 1099195.27 | 1229884.85 | 16.113 | 15.822 |

Euclidean vector differences, not radial distance or scalar speed differences. Values rounded from the [comparison log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645/job/141428753052). [Original Horizons response archive](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645/artifacts/15321516924) (CI artifact retention 30 days). Saturn has the largest observed position error; these results do not certify the entire interval or the Moon.

## v2.4.0 regression

[PR #24 Horizons log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/job/141476070659) passed 24/24; all 16 position/velocity comparisons reproduce the table above at the reported precision. Native model, epochs and thresholds are unchanged. Rendering interpolation is not an ephemeris. [Raw-response artifact metadata](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327427380); no independent reprocessing of the archive in release preparation.

Current-date and live controls approximate TDB using the device UTC clock plus 69.184 seconds (TAI−UTC 37 s since 2017, TT−TAI 32.184 s, no leap-second table or periodic TDB correction), rounded down to whole seconds. Manual dates remain TDB. Native model and Horizons comparison unchanged. Current-date mode is unavailable outside the model interval; the offset requires maintenance if future leap seconds change.
