# Snip Design Language

Source direction: dark minimal interface with a warm ambient glow, centered hero, chat-like primary input, and rounded surface cards.

## Core Tokens

### Color
- `--bg-0`: `#060607` (page base)
- `--bg-1`: `#0b0b0d` (secondary backdrop)
- `--surface-0`: `#111216` (primary card)
- `--surface-1`: `#151821` (elevated card / interactive)
- `--text-0`: `#f5f7ff` (primary text)
- `--text-1`: `#c7cbd9` (secondary text)
- `--text-2`: `#8f96ab` (muted text)
- `--border-0`: `rgba(255, 255, 255, 0.12)`
- `--border-1`: `rgba(255, 255, 255, 0.20)`
- `--ok`: `#7ef0c4`
- `--error`: `#ff9ca9`

### Accent Gradient + Glow
- `--accent-gradient`: `linear-gradient(135deg, #ff8a5b 0%, #ff5d8f 45%, #ff9f66 100%)`
- Hero ambient glow layers:
  - `radial-gradient(circle at 50% 14%, rgba(255, 116, 86, 0.30), transparent 46%)`
  - `radial-gradient(circle at 57% 20%, rgba(255, 96, 151, 0.22), transparent 42%)`
  - `radial-gradient(circle at 43% 18%, rgba(255, 171, 90, 0.18), transparent 40%)`

### Typography
- Font stack: `"Manrope", "Plus Jakarta Sans", "Avenir Next", "Segoe UI", sans-serif`
- `--text-hero`: `clamp(2.1rem, 4.2vw, 3.6rem)` / `700`
- `--text-body`: `1rem` / `500`
- `--text-small`: `0.9rem` / `500`
- Tracking: headings `-0.02em`, body `0`

### Spacing
- `--space-1`: `0.5rem`
- `--space-2`: `0.75rem`
- `--space-3`: `1rem`
- `--space-4`: `1.5rem`
- `--space-5`: `2rem`
- `--space-6`: `3rem`

### Radius
- `--radius-sm`: `12px`
- `--radius-md`: `18px`
- `--radius-lg`: `24px`
- `--radius-pill`: `999px`

### Border, Shadow, Glow
- Standard border: `1px solid var(--border-0)`
- Strong border: `1px solid var(--border-1)`
- Card shadow: `0 18px 48px rgba(0, 0, 0, 0.45)`
- Input glow: `0 0 0 4px rgba(255, 126, 112, 0.12), 0 12px 32px rgba(0, 0, 0, 0.45)`

## Snip UI Mapping
- Page header maps to hero: centered title + muted subline over ambient glow.
- URL form maps to chat-style input: pill container with attached gradient primary action.
- Result / error notices map to subtle rounded inline alerts using `--ok` and `--error` text + tinted backgrounds.
- Links table maps to a large rounded card surface with faint border and high-contrast headings.
