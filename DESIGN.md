---
name: Cada Peso (landing)
description: A short, light, mobile-first landing where the balance is part of the page and the scenery is the app icon drawn flat.
colors:
  action: "hsl(231 99% 62%)"
  action-pressed: "hsl(231 80% 54%)"
  action-ink: "hsl(231 80% 50%)"
  sunrise: "#FFE3C4"
  coral: "#F4B79F"
  haze: "#A879B0"
  dusk-violet: "#5D4790"
  dusk-deep: "#34285F"
  night: "#1B1840"
  ridge: "#15112C"
  bezel: "#0D0C14"
  cream: "#FFF8EC"
  lilac: "#F1EDFA"
  ink: "hsl(20 14% 15%)"
  muted: "hsl(20 11% 38%)"
  ground: "hsl(0 0% 100%)"
  surface: "hsl(240 5% 96%)"
  tile: "hsl(240 5% 92%)"
  hairline: "hsl(240 6% 88%)"
  stroke: "hsl(240 5% 78%)"
typography:
  display-hero:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "3.35rem"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  display-hero-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "5rem"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  display-hero-lg:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "clamp(4rem, 6.2vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  statement:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  statement-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  statement-lg:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "5.75rem"
    fontWeight: 800
    lineHeight: 1.16
    letterSpacing: "-0.035em"
  display-closing:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  display-closing-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  tile-title-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  tile-title:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  lead-hero-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.625
  wordmark-lg:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
  lead-md:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  lead-hero:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.625
  lead:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body-lg:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.375
  body:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Figtree Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  focus: "8px"
  inner: "9px"
  icon: "10px"
  control: "12px"
  button: "14px"
  card: "16px"
  bubble: "18px"
  phone-screen: "40px"
  phone-bezel: "50px"
  pill: "9999px"
spacing:
  gutter: "16px"
  gutter-md: "32px"
  section: "80px"
  section-md: "112px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.ground}"
    rounded: "{rounded.button}"
    padding: "0 32px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.action-pressed}"
  button-header:
    backgroundColor: "{colors.action}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-on-dusk:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.button}"
    padding: "0 32px"
    height: "56px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "56px"
  formula-bar:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.muted}"
    rounded: "6px"
    padding: "0 12px"
    height: "40px"
  phone-frame:
    backgroundColor: "{colors.bezel}"
    rounded: "{rounded.phone-bezel}"
    padding: "10px"
    width: "340px"
---

# Design System: Cada Peso (landing)

## Overview

**Creative North Star: "The page answers the question"**

The visitor has never logged an expense. The headline asks how much is left of their quincena and the page answers right below it, with the app's own balance ring. It should look like something they could start today: five blocks, few words, one blue for what can be tapped.

The scenery is the app icon drawn flat: a sun, a ridge and the night below it. It opens the page and closes it. Nothing else decorates.

**Five blocks, in order:** the question and its answer; one sentence that is the whole tutorial; what replaces the Excel; money never passes through here, with the FAQ; defense, with the last button.

## Mobile first

Most visitors arrive on a phone, so the phone layout is the design and desktop adapts it.

**Never draw a phone inside a phone.** Under 768px there is no device frame, app header, period picker or tab bar. The balance ring and «Anotar gasto rápido» sit on the page itself, over the dusk sky and the ridge, and «Nueva transacción» rises from the edge of the visitor's own screen. From 768px up, the same markup becomes the app's home screen inside a device.

## Colors

- **Action Blue** (action, action-pressed): primary buttons and the focus ring. **Action Ink**: text links and the label of the white button on dusk.
- **Sun** (sunrise to coral): the disc behind the desktop phone. Coral also strikes through the spreadsheet formulas.
- **Dusk** (night, dusk-deep, dusk-violet, haze, coral): the sky behind the mobile balance and the closing block.
- **Ridge**: the mountains, the ground under them and the footer.
- **Lilac**: the ground of the Excel block. One tint for the whole block, never one per card.
- **Cream**: the closing sun.
- **Neutrals**: ink, muted, ground, surface, tile, hairline, stroke.

**The Blue Means Tap Rule.** Blue appears only on things that respond to a tap, or inside real app UI.

## Typography

Figtree Variable for everything, with tabular figures. Anything from 1.625rem up is weight 800 with -0.02em to -0.035em tracking. The statement is the largest type on the page and carries the category, the amount and the balance inline, sized in em. Monospace appears only in formulas and the connector address.

## Layout

A 1280px container with 16px gutters (32px from md). Color runs edge to edge with straight sides; there are no rounded color blocks. The Excel block is two uneven columns from lg, with the headline at the top of the left one, and a single column below that.

## Elevation & Depth

The page is flat. Shadows belong to what floats: the desktop phone, the mobile call-to-action bar and the app captures. All are Night at low alpha.

## Components

### Balance scene (signature)
`src/lib/phone.ts` and `src/styles/phone.css`. Laid out at the app's real 412 by 892 and scaled by one unit, `--u`. Sizes, colors, texts, error messages and emoji come from the app's components, so `phone.css` keeps the app's own color values. On desktop a finger logs a $180 expense once; any touch ends it and reduced motion skips it. On mobile nothing opens by itself.

### Formula bar
The spreadsheet formula a feature replaces, struck through, above the app's capture. Decorative and hidden from screen readers.

### App captures
`public/app/*.webp` are captures of the app's real components with sample data. Replace them with new captures when the app changes. Do not redraw them. `paisaje.webp` is a crop of the app's own background (Sunset over the mountains of Provo, Greg Rakozy, CC0).

### Demo button
A ghost button beside the hero's primary one that opens the app in another tab. It renders only when `PUBLIC_DEMO_URL` is set.

## Do's and Don'ts

- **Do** check any interface shown here against the app before shipping it.
- **Do** keep one primary action per screen and say things once.
- **Do** keep touch targets at 44px or more and respect reduced motion.
- **Don't** add rows of icon cards, pastel card grids, gradient glows or three-step strips. They make the page look like a template.
- **Don't** add a second phone, a guided tour or a feature list. Details belong in the FAQ or the manual.
- **Don't** show features or controls the app does not have.
- **Don't** use a landscape photo as a page background. It appears only inside the desktop phone.
