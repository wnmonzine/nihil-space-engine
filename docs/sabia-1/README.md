# Sabiá-1 solar sail demonstrator

In Mission Control, choose **Solar System → Fleet → Sabiá-1** or click the spacecraft in the scene to focus the camera. Graphic scale uses a small schematic spacecraft marker. Real scale converts the metric glTF into AU using the same distance units as the planets. Click its label or select it in Fleet to move the camera in for inspection. The optional reference cruise starts at 5 AU along ecliptic +X and advances at 17 km/s. Dates before 1 January 2027 TDB show the starting position as a preview. In schematic playback, day zero represents the start of cruise. When exaggerated planet sizes overlap the probe in that view, the marker sits above them for selection. Scientific mode keeps its ecliptic coordinates.

**Revision E · Independent sail, power and radio pointing**

The primary concept route leaves Earth, passes Mars, Jupiter and Saturn, then departs north of the ecliptic. Mission Control opens on this route. Select an encounter to view the spacecraft and the planets at the same TDB date. The separate sailing experiment demonstrates propulsion near 1 AU. The simulator retains the earlier outer-heliosphere cruise and its 170 AU radio experiment as separate reference scenarios.

[![Sabiá-1 deployed concept with a solar sail and an articulated X-band panel, three power units, optical terminal and magnetometer boom](sabia-1-concept.png)](sabia-1-concept.png)

[Open the Revision B drawing of the bus, reflector and instruments](sabia-1-layout.svg)

## Concept tour geometry

| Event | Illustrative epoch (TDB) | Geometry |
|---|---|---|
| Earth departure | 2027-01-01 | Starts at the ephemeris position of Earth |
| Mars flyby | 2027-09-01 | Waypoint 40,000 km north of the planet center |
| Jupiter flyby | 2033-01-01 | Waypoint 3,000,000 km north of center |
| Saturn flyby | 2038-01-01 | Waypoint 2,000,000 km north of center |
| Outbound preview | 2042-01-01 | Travel continues at an assumed 17 km/s, 30° north of the ecliptic |

The simulator samples the native JPL Table 1 planet positions at the encounter epochs. Between waypoints it interpolates heliocentric cylindrical radius, prograde longitude and height. After Saturn it extrapolates a straight departure with a prograde in-plane component. Dates, offsets, outbound speed and direction are visualization assumptions. Validating launch windows, encounter velocities, gravity assists and the achievable exit inclination requires a trajectory solution. The independent radio and sail experiments retain their own trajectories.

### Flight operations through the tour

In the concept timeline, spacecraft separation starts deployment at 2026-12-31 23:35 TDB. Earth departure at 2027-01-01 00:00 marks completion of the 25-minute opening. Earlier dates show a pre-separation preview. Forward flight keeps the sail deployed through every flyby, Earth contact and outbound leg. The tour uses an interpolated trajectory and Sun-facing deck. The separate 1 AU experiment computes thrust for the selected sail angle.

The articulated antenna points toward Earth for the entire daily spacecraft contact window (23:00–00:00 mission time), including when no science remains to send. Outside that window it parks. The tour inspector predicts when Earth could send a short command and when it could reach the listening receiver. It holds the request on the ground if immediate transmission would arrive outside contact. Light time uses the current separation divided by the speed of light, assuming constant range during propagation. The forecast does not dispatch a command or simulate its execution. The separate native radio exercise begins with an uplink already sent and schedules reply delivery on its own reference trajectory.

| Tour epoch | Ideal solar power | One-way light time to Earth |
|---|---:|---:|
| Mars encounter | 210 W | 16.2 min |
| Jupiter encounter | 19 W | 49.5 min |
| Saturn encounter | 6 W | 73.8 min |
| Outbound in 2042 | 2 W | 146.4 min |

The 2 AU demonstration radio budget does not establish viable links throughout the outer tour. Sustained operations require a closed electrical budget including the generators, a distance-dependent link budget, and ground-station availability. Shadowing, antenna obstructions, maneuver dynamics and flyby attitude sequences are outside this model.

## Solar sail in the Solar System

[Watch the sail deployment in the 3D inspector](sail-deployment.gif)

Select **Fleet → Sabiá-1 → Solar sail · 1 AU**, then **Play sail deployment**. The assumed deployment lasts 1,500 mission seconds. Choose 1× for 25 minutes or 250× for six seconds. Native playback stops at full deployment. On the communications page, the spacecraft inspector offers replay and a manual deployment slider. The flight integrator scales light pressure by exposed area, from zero to 80 m², using the square of the eased span fraction. The small packed hub contributes no modeled sail thrust. The static daily-snapshot demo and inspector offer an illustrative replay. Use the orbital rate and **Advance** or **Orbit play**. Changing the sail angle recomputes the flight from deployment with that steering angle throughout flight. The turquoise curve samples the next 52 weeks from the start of the current mission week. Scientific mode uses 1 January 2027 TDB as deployment, schematic time uses day zero, and the static demo uses its first dated snapshot. The separate 5 AU cruise provides the 17 km/s comparison and still drives the communications experiments.

Four triangular panels form a square with 80 m² projected area, 8.94 m sides and 6.32 m center-to-corner booms. The sail is mounted behind the bus. NASA’s ACS3 demonstrated deploying a sail of this area in Earth orbit. Sabiá-1 uses a different spacecraft and deployment environment. Packaging, attitude authority, thermal clearance and radio pointing during sailing require further design. [NASA ACS3 mission](https://www.nasa.gov/mission/acs3/)

The planar simulation starts at 1 AU in a circular heliocentric orbit with a tangential speed of 29.785 km/s. A one-day fourth-order Runge–Kutta integrator applies solar gravity and ideal specular reflection. At solar distance r in AU and sail angle α from the outward solar radius, the acceleration along the sail normal is 2 P A cos²(α) / (m r²), with P = 4.56 µPa at 1 AU, A increasing to 80 m² during opening and a total mass assumption of 850 kg including the sail. Planetary perturbations, eclipses and attitude transients are omitted. The mass budget still needs a sail subsystem allocation.

In the sailing-only comparison, at normal incidence the estimated acceleration at 1 AU is 0.858 µm/s². After 365 days the +35° case reaches 1.000700 AU and the −35° case reaches 0.999300 AU. The fleet selector remains available even when the sail projects to less than a pixel. The small change in orbit is consistent with the low area-to-mass ratio of this design.

## Demonstration radio design and operations

The articulated X-band array occupies 0.40 × 0.40 m on the forward deck. During contact its broadside follows Earth independently of the sail. Outside contact it parks facing out from the deck. The 170 AU exercise uses the Revision B reflector assumptions.

Two articulated wings each carry 0.60 m² of active photovoltaic cells. Their illuminated faces track the Sun independently of the sail. At normal incidence the ideal output is 1,361 W/m² × 1.20 m² × 30% / r², about 490 W at 1 AU. This estimate precedes conversion losses and excludes shadowing, degradation and battery charging. The deep-space reference power exercise retains its three generators.

| Downlink sizing assumption | Value |
|---|---|
| Frequency, RF output, net science rate | 8.4 GHz, 10 W RF, 1,024 bit/s |
| Earth–spacecraft design range | 2 AU, free-space loss 280.45 dB |
| Aperture efficiency and gain | 55%, 29.39 dBi |
| Ground station | Assumed 34 m class, G/T 52 dB/K |
| Combined RF, pointing and propagation losses | 3 dB |
| Received energy per information bit / noise density | 6.43 dB |
| Assumed required value and resulting margin | 3 dB, **3.43 dB margin** |

Gain uses 4π times effective aperture divided by wavelength squared. The budget uses the ground G/T and Boltzmann constant to convert received carrier to noise density, then divides by information rate. Coding, interference, Sun avoidance, uplink acquisition and actual ground coverage require verification.

**Daily Earth contact** collects 4 bytes/s for 23 hours, buffers 331,200 bytes, and reserves the last hour for Earth pointing. At 128 payload bytes/s the buffer empties after 43 min 7.5 s. The remainder of the pass holds Earth pointing until the antenna parks. The simulator shows transmitted bytes at the spacecraft, onboard backlog, Earth range and one-way propagation delay. **Go to next contact** advances the native simulator to the next pass. The static demo includes snapshots at each daily pass opening across its seven-day window.

Dated and orbital views use the same heliocentric Earth position as the planet renderer. In the undated reference view, radio geometry uses a circular Earth orbit with mean longitude 100.46° at J2000. The daily pass assumes instantaneous unrestricted articulation, a clear line of sight and ground coverage. Mechanical stops, collision clearance, sail shadow and antenna occultation require a separate engineering model. **Sailing only** disables passes and accumulates science in the buffer.

## Revision B design references

The NASA-funded Interstellar Probe concept study led by Johns Hopkins APL examined how a spacecraft could investigate the outer heliosphere over several decades. The earlier deep-space reference scenario adopts that science question and uses a synthetic trajectory. Its hardware layout and dimensions are independent design choices. [Interstellar Probe study, Johns Hopkins APL](https://interstellarprobe.jhuapl.edu/)

Revision B used a 3 m radio reflector with twelve mesh sectors and radial ribs. A deployable reflector could reduce launch volume. RainCube flew a smaller deployable antenna in Ka-band. Applying that principle to this X-band design requires a deployment test, surface-error budget and thermal analysis. [NASA/JPL RainCube](https://www.jpl.nasa.gov/missions/raincube/)

A separate optical terminal has a recessed 0.22 m aperture and a stray-light baffle. NASA’s Deep Space Optical Communications experiment on Psyche provides the technology reference for an early-cruise test. The simulated 170 AU link still uses radio. Optical pointing accuracy, stray light rejection and link performance remain open. [NASA/JPL DSOC](https://www.jpl.nasa.gov/missions/deep-space-optical-communications-dsoc/)

Regenerate the metric model, illustration and downlink image from the repository root with `blender -b -P toolchain/model-sabia.py`.

## Deep-space reference communications prototype

From the repository root, activate the pinned Nihil 4.21.0 compiler and start the visual server:

```bash
nihil run src/visual_server.nihil
```

Open `/sabia-1` from Mission Control. Send the telemetry command and use **Next event** to advance the simulated clock. The nominal case completes at **170,293,626 ms**. The missed-contact case inserts a fixed six-hour wait after onboard processing and completes at **191,893,626 ms**. The added wait is a scenario fixture. Orbit-dependent scheduling and autonomous fault recovery remain design work.

`GET /api/sabia-1?scenario=nominal&elapsed_ms=0` returns a schema-1 observation. Supported scenario values are `nominal` and `missed_contact`. Elapsed time is an integer in milliseconds from 0 to 604,800,000. With omitted parameters the API returns the nominal scenario at send time. It reports expected and reached events, and the complete reply byte count becomes visible only after receipt. Each observation is reconstructed from its inputs and has no server-side session.

The date comparison uses a synthetic cruise beginning on 1 January 2027 at 00:00 TDB, at heliocentric coordinates (5 AU, 0, 0) along ecliptic J2000 +X with constant velocity (17, 0, 0) km/s. Earth follows the engine’s JPL Table 1 Earth–Moon barycenter approximation. The native prediction iterates the moving receiver for each leg and separately propagates the last bit after the two-minute processing and 512-second serialization intervals. Each date card can start its predicted exchange. Select continuous contact or a synthetic Earth station open during the first four minutes of every ten-minute TDB cycle. The spacecraft plans each burst against its predicted Earth arrival, sends only whole bytes that fit, and resumes at the next Earth opening. Received bytes persist across gaps. Within a burst the display interpolates byte progress between the calculated first and last arrivals. All displayed calendar dates use TDB. The endpoint `GET /api/sabia-1/prediction?epoch=852033600` accepts integer J2000 seconds through 29 December 2050, leaving room for signal return inside the ephemeris interval.

The spacecraft inspector loads the deployed Blender design as a metric glTF asset. Drag to rotate, scroll or pinch to zoom, and select a subsystem either on the mesh or in the equipment menu. During a power-loss exercise the onboard view shows immediate science shutdown and aggregate generator output. Earth retains the last nominal report until the complete alert arrives. The selected science or generator assembly turns amber when the selected telemetry source reports safe mode. Radio transmission, signal propagation and complete reception have separate indicators. The three generators share a single modeled supply.

### Spacecraft image downlink

Choose **Request spacecraft image** on a date card. The demonstration uses a 640 × 356 JPEG derived from the spacecraft concept render. The server sizes the downlink from the actual file, accounts for the command uplink and 120 seconds of preparation, and sends at 32 useful bit/s during scheduled contacts. Mission Control shows the accumulated bytes and retrieves the complete JPEG when the last byte arrives. The photo endpoint returns HTTP 409 before completion.

### Autonomous power-loss exercise

Choose a date and Earth contact schedule, then select **Simulate power loss** on the date card. The command starts science collection at 4 bytes/s. After 60 seconds the simulated supply drops from 180 W to 85 W. Essential loads consume 70 W and the instrument package consumes 25 W. The resulting 10 W shortfall triggers load shedding and preserves the 240 bytes already collected. A 64-byte alert uses the selected ground schedule and a separate low-power radio allocation of 10 W during each transmit burst. The assumed useful alert rate is 32 bit/s and requires a separate flight link budget. Earth confirms safe mode on complete reception. After Earth receives the alert, the operator can send a restart command on the next whole TDB second. Each restart is a new exchange. The onboard controller checks a constant simulated supply over 60 seconds after receipt. At 85 W it refuses the 95 W science configuration and retains 240 bytes. The restored-power exercise supplies 180 W from command reception. After the stability check, science resumes at 4 bytes/s. Earth retains its previous safe-mode report through partial reception of the 64-byte decision. A confirmed refusal enables a retry with restored supply.

The prediction endpoint accepts `operation=power_fault` and returns a `power` snapshot at the requested elapsed time. The initial ground state represents previously confirmed nominal telemetry. Equipment loads, fault timing, data generation and radio efficiency are scenario assumptions.

## Flight reference and speed

| Quantity | Value and reference frame | Use |
|---|---|---|
| Voyager 1 escape cruise, flight reference | About **17 km/s relative to the Sun**, equivalent to about **61,000 km/h** or **3.6 AU/year**. This is a rounded mission figure. | Establishes a flown speed class for a mission beyond the outer planets. |
| Sabiá-1 cruise case, design assumption | **17 km/s radial heliocentric motion** in the first scenario. Starting at 1 AU, constant radial motion reaches a heliocentric radius of 170 AU in **47.1 years**. | Sizes the duration of the first simulation and long-life systems. |
| Sabiá-1 launch and trajectory | Launch epoch, launch vehicle, injection energy, outgoing asymptote, assist geometry and maneuver budget are open. | An operational trajectory requires a trajectory solution and separate mass performance for the selected launcher. |

A production ephemeris should record the epoch, central body, frame, position and velocity vectors. To reproduce an epoch-specific Voyager reference, request JPL Horizons **geometric vectors** for Voyager 1 (NAIF ID `-31`) centered on the Sun (`500@10`), with `KM-S` units and `VEC_CORR=NONE`. The Euclidean norm of the velocity gives heliocentric speed. For signal timing, obtain Earth and spacecraft positions in one common frame, then solve the uplink and downlink separately at their actual transmit and receive epochs. Earth-spacecraft range and heliocentric radius remain separate fields. [NASA Voyager](https://science.nasa.gov/mission/voyager/) · [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)

## Physical layout

Axes are body-fixed. **+Z** is the parked radio panel boresight, **+X** extends along the magnetometer boom, and the origin is the center of the bus. Dimensions describe the concept model in meters.

| Interface | Revision E geometry | Open flight work |
|---|---|---|
| Main bus | **1.80 × 1.60 × 1.30 m** along X, Y and Z. Two structural decks support avionics, thermal surfaces, propulsion and instrument mounts. | Structural and thermal analysis, internal arrangement and harness routing. |
| Radio panel | **0.40 × 0.40 m** active footprint, 0.42 m square mount, parked broadside along +Z. | Verify aperture efficiency, RF feed, thermal distortion and pointing accuracy. |
| Magnetometer boom | **8.00 m** from the +X bus face to the tip. Sensor heads drawn near X = 6.80 m and X = 8.82 m. | Magnetic cleanliness, deployment, stiffness and alignment. |
| Power assemblies | Three MMRTG-class envelopes of roughly **0.66 m diameter × 0.69 m long**. The centers occupy the aft side at X/Y = −2.70/0 and −1.65/±1.65 m in the deployed study. | Attachment and stowage, radiator view factors, thermal interaction, launch loads and supplier interfaces. |
| Optical terminal | Dedicated lateral support at X = 0.59 m, Y = −1.70 m. The concept puts its forward aperture beside the articulated radio panel. | Optical baffle and full field-of-regard, vibrations, acquisition and launch packaging. |
| Overall spacecraft | About **11.9 m** along X deployed. The proposed **Ø 3.20 × 2.70 m** stowed envelope is a packaging target. | Swept-volume model and interfaces for every folded assembly. |

Use a true-meter engineering view with orthographic cameras and a separate trajectory view in AU. The artwork illustrates external assemblies and installation zones. The avionics, tankage, harness routing and deployed science antennas require their own packaging study. The present drawing represents the deployed arrangement.

## Spacecraft and ground architecture

The named equipment below anchors the design in actual flight hardware or published standards. Sabiá-1 equipment selections require supplier interfaces, procurement, integration testing and mission-specific qualification.

| Subsystem | Real reference | Sabiá-1 integration and selection work |
|---|---|---|
| Power generation and distribution | **MMRTG**, flown on Curiosity and Perseverance. Published class performance is roughly 110 W electric at beginning of mission per unit and approximately 45 kg. | Study three units, with independent power conditioning, load shedding and protected essential feeds. The **300 W beginning-of-mission** and **180 W end-of-mission** spacecraft targets require a degradation and conversion model. The multi-decade target exceeds the heritage qualification that can be inferred from these missions. [NASA radioisotope power systems](https://science.nasa.gov/planetary-science/programs/radioisotope-power-systems/) |
| Thermal and structure | Multilayer insulation, radiators and radioisotope waste-heat management have deep-space heritage. | Aluminum structure with insulated panels, separate radiator zones and conductive thermal paths. Analyze cold cruise, full-rate downlink and power-loss survival, including the thermal and electrical behavior of all three generator installations. |
| Radio and tracking | **New Horizons** X-band system, including its 2.1 m high-gain antenna and traveling-wave-tube amplifiers, is a flight reference. DSN has 70 m and 34 m antenna classes. | Revision E assumes an articulated 0.40 m square aperture and 10 W RF downlink. Define ranging, Doppler, coding, degraded-rate modes and the requirements for a recovery antenna separately. Ground station access requires scheduling. [NASA New Horizons spacecraft](https://science.nasa.gov/mission/new-horizons/spacecraft/) · [JPL Deep Space Network](https://deepspace.jpl.nasa.gov/) |
| Optical communications | NASA/JPL **DSOC**, flown with Psyche, demonstrated a deep-space optical terminal and an Earth ground segment. | Optional flight demonstration early in cruise. Measure acquisition and usable data rate with a matching Earth laser station. Keep command and recovery paths on radio. [JPL DSOC](https://www.jpl.nasa.gov/missions/deep-space-optical-communications-dsoc/) |
| Command and data handling | **RAD750**-class radiation-hardened processing has flight heritage, including the Mars Curiosity rover. **F Prime** is an open flight software framework. | Candidate redundant compute lanes, protected timekeeping, error-correcting memory, watchdog, event log and fault-management service. Study cross-strapping and a restart path with minimal power draw. F Prime is a flight reference. The proposed Nihil simulator represents observable behavior. [NASA Curiosity brains](https://mars.nasa.gov/msl/spacecraft/rover/brains/) · [NASA F Prime](https://github.com/nasa/fprime) |
| Guidance, navigation and control | Optical star trackers, inertial sensors and Sun sensors are proven spacecraft instruments. Deep-space operations use Earth-based Doppler and ranging. | Establish absolute pointing knowledge, slew authority and settling time for the radio and optical axes. Use an inertial estimate and verified fallback attitude for recovery. Select exact tracker and inertial part numbers after the pointing allocation. [JPL DSN mission support](https://deepspace.jpl.nasa.gov/) |
| Propulsion | **Aerojet Rocketdyne MR-103** monopropellant thruster family is a real hardware reference for small spacecraft force and torque. | Derive the tank, feed system, thruster count and long-life impulse from trajectory corrections, safe-mode recovery and attitude duty cycles. Allocate check valves, isolation, pressure and temperature telemetry. The launch stage supplies injection energy. [L3Harris propulsion hardware](https://www.l3harris.com/all-capabilities/hydrazine-monopropellant-thrusters) |
| Science instruments | **New Horizons SWAP** measures solar-wind ions and **PEPSSI** measures energetic particles. **Parker Solar Probe FIELDS** provides magnetometer and plasma-wave heritage. | Use these instruments as references for ion and energetic-particle analyzers, two fluxgate sensor heads and a plasma-wave receiver. Select viewing directions, sensitivity, dynamic range and cadence for the outer heliosphere. Allocate wave antennas and their deployment before final packaging. [NASA New Horizons instruments](https://science.nasa.gov/mission/new-horizons/spacecraft/) · [NASA Parker Solar Probe](https://science.nasa.gov/mission/parker-solar-probe/) |
| Ground operations | DSN-class radio stations and CCSDS telemetry, telecommand and file delivery standards. | Mission control schedules network contacts and approves commands. Ground services retain transmit and receive timestamps and resume interrupted transfers. Spacecraft services prioritize health and events, time-tag samples and keep a bounded queue. [CCSDS publications](https://ccsds.org/publications/allpubs/) |

### Preliminary allocation

| Mass account | kg |
|---|---:|
| Structure, mechanisms and thermal hardware | 245 |
| Power generators and supports | 170 |
| Radio and experimental optical equipment | 125 |
| Avionics and attitude sensors | 75 |
| Scientific payload | 45 |
| Propulsion and onboard propellant | 105 |
| Unallocated design reserve | 85 |
| **Spacecraft launch mass target** | **850** |

The 850 kg target includes onboard propellant. Launcher, payload adapter supplied by the launcher and injection stage require separate allocations. These are budget buckets, not weighed parts. A reference end-of-mission downlink case uses 70 W for essential loads, 65 W incremental electrical demand for RF transmit and up to 25 W for science. At 180 W available this would leave 20 W. This is a coexistence study using provisional loads. Account for conversion efficiency, peak and transient loads and heater duty when sizing actual power hardware. **25 W RF is the transmitted radio power, distinct from electrical demand.**

Power flows from the generators through conditioning and protected distribution to essential avionics, thermal controls, attitude control, science and transmitters. Commands flow from a scheduled Earth pass through the receiver, decoder, validation and execution queue. Telemetry flows from instruments and fault monitors through time-tagging and prioritized storage to the downlink. Safe mode sheds discretionary loads, retains health records, recovers attitude and attempts a low-rate contact. Its successful use depends on available power, antenna coverage and a matching ground station.

```mermaid
flowchart LR
    Ground[Earth mission control] <--> Network[Scheduled radio station]
    Network <-->|X-band| Radio[Command receiver and telemetry transmitter]
    RTGs[Three MMRTG-class units] --> Power[Power conditioning and protected distribution]
    Power --> Flight[Flight computer and fault management]
    Power --> Radio
    Power --> Thermal[Thermal control]
    Radio -->|Commands| Flight
    Science[Science instruments] -->|Time-tagged samples| Storage[Prioritized onboard storage]
    Flight -->|Health and events| Storage
    Storage -->|Telemetry| Radio
    Flight <-->|State and commands| Pointing[Attitude sensors and actuators]
    Storage -.-> Optical[Experimental optical terminal]
    Optical -.-> OpticalGround[Optical ground station]
```

## Historical deep-space communications reference case

| Parameter at 170 AU Earth-spacecraft range | Value |
|---|---:|
| One-way light time | 23 h 33 min 50.8 s |
| RF assumptions | 8.4 GHz, 25 W transmit, 3 m reflector with 55% efficiency, 70 m ground antenna with 60% efficiency |
| Simplified downlink losses and noise | 319.0 dB free-space loss, 3 dB additional losses, 25 K receiving system noise temperature |
| Downlink carrier-to-noise density | Approximately 26 dB-Hz under the modeled conditions |
| Example useful data rate | 32 bit/s, yielding 115.2 kB in eight continuous contact hours |
| 2 KiB reply with 120 s processing | First bit near **47 h 09 min 42 s**, last bit near **47 h 18 min 14 s** after command transmission |

The example starts the clock when the last command bit leaves Earth. It assumes fixed range, continuous contact, useful throughput after overhead, and no command retry or acquisition time. It does not establish the availability of the link or the selected coding margin. The flight study needs separate uplink and downlink budgets for nominal and recovery modes and a ground scheduling model.

## First simulator design review

1. **Spacecraft view.** Use the drawing as the dimensional contract for a Three.js model. Show axis labels, scale ruler and toggles for orthographic views. Model the stowed configuration after packaging review.
2. **Mission view.** Label the selected frame and show heliocentric speed and Earth-spacecraft distance separately. Allow time to advance to the next communications event while keeping propagation, processing, contact wait and serialization visible.
3. **Reference operations.** Reproduce the two-way 170 AU exchange above. Then move a downlink past a ground-contact loss and run a power failure that makes the spacecraft protect itself before Earth receives the alarm.
4. **Implementation boundary.** Keep the native Nihil event model authoritative, with ordered events and explicit units. The browser presents geometry and events. Specify the scenario contract before changing the live server or its persistence schema.

## Evidence and remaining decisions

The flight examples above have documented mission heritage. The current drawing and numerical sizing are concept-level. Orbit optimization, mission-specific link validation, parts availability and lifetime qualification remain open. Direct access to NASA, JPL and Horizons pages was blocked during this revision, so the Voyager figure is the rounded mission reference and no epoch-specific Horizons vector is claimed. The F Prime repository was checked in the preceding feasibility review. The calculations use the exact SI speed of light and the IAU astronomical unit of 149,597,870,700 m.
