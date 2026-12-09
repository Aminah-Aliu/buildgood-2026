---
name: Accessible Color Contrast Rule
description: Standing accessibility requirement for pairing brand colors across Light and Dark modes in Noor
---

Every text, icon, badge, and button color pairing in Noor must meet WCAG AA contrast standards (>= 4.5:1 for text, >= 3:1 for icons and UI controls) in both Light Mode and Dark Mode.

**Why:** The user explicitly required accessible contrast after noticing low-contrast blue-on-dark-blue icons in Dark Mode (for example, the Athan megaphone icon on a dark navy pill).

**How to apply:** Never pair filled brand colors (`primary`, `orange`, `green`, `greenDark`) directly on dark cards or `*Soft` pill surfaces in Dark Mode. Always use the dedicated `*OnSoft` tokens (`primaryOnSoft`, `orangeOnSoft`, `greenOnSoft`, `yellowOnSoft`) for icons and text over tinted/dark backgrounds, and pair `yellow` (`#FFDF52`) with dark navy ink (`yellowForeground`) or high-contrast deep blue surfaces.
