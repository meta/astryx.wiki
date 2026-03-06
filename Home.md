# XDS Wiki

XDS is a design system for building internal tools. This wiki documents architecture decisions, design philosophy, and research that shaped the system.

## Quick Links

### Contributing

- [[Contributing with AI Assistants]] — How to contribute with Navi or other AI assistants. Start here if you're new.
- [[Component Authoring Guide]] — How to build and contribute new components
- [[Vibe Tests]] — Evaluating API decisions with structured LLM testing

### Decisions

- [[API Conventions]] — Naming, props, composition, and styling conventions for all components
- [[RSC Compatibility]] — Why all components declare `'use client'` and what changes when pre-compiled CSS lands
- [[Why StyleX]] — Why XDS uses StyleX instead of Tailwind CSS
- [[StyleX Distribution]] — How XDS ships source code for consumer-side compilation

### AI Contributions

- [[Night Watch Overview]] — Automated repo stewardship during off-hours
- [[Night Watch Roles]] — Role assignments, responsibilities, and how to add new roles
- [[Night Watch Quartermaster]] — OSS→monorepo→Nest supply chain management
- [[Night Watch Doc Reviewer]] — Component doc accuracy and parser compatibility

### Releasing

- [[Release Process]] — End-to-end release workflow: changesets, codemods, version bumps, publishing
- [[Publishing to Internal NPM Registry]] — Registry details, authentication, and troubleshooting

### Architecture

- [[System Architecture]] — Overall system design and module structure

### Research

- [[AI + Design Systems]] — How AI agents interact with design systems and what that means for API design
- [[AI Model Trajectory]] — Predictions about AI capabilities and their impact on design system architecture
- [[Swizzle Ergonomics]] — Research on component customization and override patterns
- [[Required Props Pattern]] — Analysis of required vs optional props for AI-friendly APIs

### Future

- [[Animation System]] — Planned animation primitives and transition patterns
- [[RSC Utilities]] — React Server Component integration utilities
- [[Distribution Strategy]] — Long-term packaging and distribution plans

---

> **Note:** For component-specific documentation, see the `{Name}.doc.mjs` file in each component's directory under `packages/core/src/`. Run `xds component <Name>` to view formatted docs.
