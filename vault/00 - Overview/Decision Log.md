# Decision Log — Portfolio Architecture

## ADR-001: Choice of Astro 7 + Tailwind CSS v4 + GSAP
- **Status**: Accepted
- **Context**: The portfolio requires lightning-fast load times on GitHub Pages, zero runtime bloat for static project documentation, but maximum visual firepower with interactive animations, particle canvases, and 3D tilt effects.
- **Decision**: Adopt Astro 7 for zero-JS base overhead and modular component islands, Tailwind CSS v4 for modern fluid styling and CSS variables, GSAP for smooth timeline choreography and scroll-driven reveals, and a native 2D/WebGL Canvas for dynamic interactive particle beams.
- **Consequences**: Fast Core Web Vitals, seamless GitHub Pages export, and buttery 60fps animations.

