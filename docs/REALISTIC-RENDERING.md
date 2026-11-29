# Realistic Rendering Engine — v2.4.0 candidate

Run from repository root:

    bash toolchain/install-textures.sh
    # optionally install the additional focused 4K/8K maps:
    bash toolchain/install-textures.sh --ultra
    nihil run src/visual_server.nihil

Images are installed once, or copy an offline pack into web/textures/ before launching. No network at runtime; the server exposes fixed image routes and a manifest of locally available assets. Without the pack, procedural textures remain available and the UI explicitly says so. No npm, Python, CDN or new simulation dependency. Downloads are HTTPS, bounded in size, validated by signature and recorded in SHA256SUMS, not pre-pinned upstream digests. The installer and CI obtain assets from the official providers; binary assets are not committed to Git. [Texture credits](TEXTURE-CREDITS.md) separate CC BY 4.0 maps and NASA/JPL/USGS image policies from MIT code.

2K baseline maps (1024px NASA lunar map and 720px JPL/USGS optional radar map exceptions), optional 4K/8K maps where supplied; auto mesh LOD based on projected size, shared 24/48/96 segment unit spheres, and one optional ultra map for the focused object, clamped to GPU maximum. Base texture cache is fixed to the known asset set. Retained body/vehicle roots, labels, materials and orbit-line buffers are updated in place on native ticks; scale switches rescale bodies, scenario switches release instance resources. Shared textures and spheres are not disposed each tick. The starfield uses an equirectangular observation-derived map when available. Earth uses a separate transparent cloud shell and solar-night-masked city-light shader; atmospheric rim glow is illustrative. The Saturn strip uses radial UVs and its alpha channel; ring radii are illustrative. Point light at the primary star gives direction-dependent lighting with constant display intensity (not inverse-square physical irradiance); ambient light preserves navigability. No shadow-map rendering or physically calibrated scattering. The lunar map and textures are static composites, not actual appearances on the selected TDB date. Venus radar is false color, not visible atmosphere. Fictional system and craft remain procedural. Native JPL/Kepler calculations, operational telemetry, clocks and checkpoints are unchanged.

Pending CI with pinned Nihil 4.20.0 (eba21d5e3a80df3fa4ee778c87cb43039e17204f). Browser regression checks decoded texture count, fallback, source, LOD, persistent mesh count and real captures; HTTP checks allowlist and exact binary lunar bytes; prior scientific and benchmark tests remain in place. CI publishes a local asset archive and screenshots; ultra downloads/visual quality, GPU memory and FPS are not yet independently validated.
