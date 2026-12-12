# Darely appearance

Darely uses Britti Sans, warm neutrals, plum ink, quiet borders, generous spacing,
and soft rounded cards. Lavender is the interaction color; sage denotes focus
and success, and peach denotes chaos and streak milestones. Dark mode keeps the
same typography, spacing, shapes, and semantic color relationships.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | Cream `#f8f7f2` | Warm charcoal `#1c191e` |
| Card / input | Ivory `#fffefa` | Raised charcoal `#262229` |
| Primary text | Plum `#342637` | Warm ivory `#f0e9ee` |
| Supporting text | Muted plum | Soft mauve `#c2b5c3` |
| Subtle text | Muted plum | Mauve gray `#ad9faf` |
| Borders | Warm pale gray | Plum gray `#49404d` |
| Main action | Deep plum | Lavender `#d4b9e5`, dark plum label |
| Mix dare | Pale lavender | Muted plum `#342b3e` |
| Focus dare | Pale sage | Forest gray `#29372b` |
| Chaos dare | Pale peach | Brown charcoal `#402f27` |

Dark cards are lighter than the canvas. Borders establish separation without
bright outlines. Supporting text remains readable rather than fading into the
background. Selected states use both color and borders; controls retain their
accessible pressed/checked state and visible focus ring.

Following the installed Emil design-engineering skill, appearance changes use a gentle 220ms color transition. Reduced-motion
preferences apply the new colors immediately. The existing switch uses a short, interruptible 160ms thumb
transition for pointer feedback; keyboard focus and reduced-motion preferences
remove that transition. Layout does not move when the theme changes.

On first use, appearance follows the device. Settings → Dark mode makes an
explicit light/dark choice, saved locally across reloads. Device changes only
apply while no explicit choice has been saved. An early head script sets the
appearance before first paint; the theme service maintains the root class,
native color scheme, and browser theme color thereafter.

Implementation: `frontend/src/index.css`, `frontend/src/services/themeService.ts`,
`frontend/src/screens/SettingsScreen.tsx`, and `frontend/index.html`.
