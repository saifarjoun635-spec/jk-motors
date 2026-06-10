# JK Motors — Marketing Site

## Problem statement
> "fais moi un site web avec ces infos la. il doit etre dynamique etc. rajoute des photo qui sont en liens avec ca. ne mets aucun badge made with emergent"

Business card source: **JK Motors — La route commence ici**. Premium car dealership operating between Canada (Longueuil, QC) and Africa. Founder: Jonathan Ngonga. Services: Achat, Vente, Importation/Exportation, Pièces de rechange, Service automobile.

## User choices (Feb 2026)
- Multi-page site (vitrine + catalogue + devis + blog)
- No backend / no admin — fully static content
- Contact only via WhatsApp deep links + mailto:
- Bilingual FR + EN
- Black + gold luxury aesthetic

## Architecture
- React (CRA + craco) + Tailwind + shadcn/ui primitives
- React Router v6 multi-page
- I18n: React context + `localStorage` persistence (FR default)
- No backend in use; FastAPI/Mongo template untouched
- Images: Unsplash + Pexels (verified URLs)

## Pages implemented (Feb 2026)
- **Home** (`/`): hero ("La route commence ici"), 3-pillar values, services bento, **transport/logistics section with cargo gallery + 5-step timeline + stats**, Canada↔Afrique bridge, testimonials, final CTA
- **Catalogue** (`/catalogue`): 8 vehicles, brand + type filters, reset
- **Vehicle Detail** (`/catalogue/:id`): specs, mailto + WhatsApp CTAs
- **Services** (`/services`): 5 services with bullet points
- **About** (`/a-propos`): founder card, mission, values, stats, harbor strip
- **Blog** (`/journal` + `/journal/:id`): 3 articles, related posts
- **Contact** (`/contact`): mailto + WhatsApp form (no backend persistence)

## Global UI
- Sticky navbar with FR/EN toggle + Devis CTA
- Floating WhatsApp popover (bottom-right)
- Footer with newsletter mailto + brand watermark
- No "Made with Emergent" badge (removed from index.html + hidden via CSS)

## Test status
- Iteration 1 testing_agent_v3 (Feb 2026): 21/21 executed tests passed (FR/EN toggle, catalogue filters, vehicle detail mailto/WhatsApp, services, about, journal). 0 console errors.

## Latest changes
- 2026-02: Removed "Véhicules à l'affiche" featured section from home. Added new **Transport / Logistique transcontinentale** section with cargo gallery (3 photos), 5-step shipping timeline, stats overlay (30–45 days, 20·40 ft, 6+ ports, 100% insured).

## Backlog (next iterations)
- P1: Add vehicle photo gallery (multiple images per car) once real photos provided
- P1: Add favorites / "Mon garage" via localStorage
- P2: Add ContactForm sent via Resend/SendGrid (would require backend)
- P2: Real CMS for blog (Markdown files or headless CMS)
- P2: Add Lightbox for image gallery
- P2: Add "Configurateur" wizard: budget → type → destination → estimate
