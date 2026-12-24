---
name: Magic System
description: A kinetic exhibition of Patryk Golabek’s engineering work.
colors:
  orange: "#ff5208"
  gallery: "#ffffff"
  ink: "#080807"
  title: "#000000"
  graphite: "#555555"
  rule: "#111111"
  divider: "#bbbbbb"
  focus: "#0066de"
typography:
  display:
    fontFamily: "Anton, sans-serif"
    fontSize: "350px"
    fontWeight: 400
    letterSpacing: "-0.035em"
  rate:
    fontFamily: "Anton, sans-serif"
    fontSize: "3.1vw"
    lineHeight: 1
    letterSpacing: "0em"
  offer:
    fontFamily: "Inter, sans-serif"
    fontSize: "min(4.1vw, 7.4svh)"
    fontWeight: 680
    lineHeight: 1.07
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  project:
    fontFamily: "Inter, sans-serif"
    fontSize: "1.31vw"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-0.035em"
spacing:
  link-gap: "8px"
  row: "12px"
  paragraph: "18px"
  heading: "24px"
  dialog: "34px"
  gutter: "4vw"
components:
  navigation:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.gallery}"
  project-choice:
    typography: "{typography.project}"
    textColor: "{colors.ink}"
  terms:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
  email:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
  dialog:
    backgroundColor: "{colors.gallery}"
    textColor: "{colors.ink}"
    padding: "{spacing.dialog}"
    width: "min(92vw, 640px)"
  work-entry:
    padding: "12px 0"
    textColor: "{colors.ink}"
---
# Design System: Magic System

## Overview

**Creative North Star: "The Kinetic Exhibition"**

Magic System pairs the scale of a printed exhibition poster with the detail of a working mechanism. Black letters and a mechanical iris share the white space. Vermilion links the moving parts to Patryk’s offer.

The interface stays still while visitors turn the mechanism or inspect a project. Short labels, fine rules and direct links keep the work easy to explore.

**Key Characteristics:**

- Condensed lettering set in two equal-width lines.
- Machined metal and warm light on gallery white.
- Black type on a solid vermilion field.

## Colors

**The Vermilion Rule.** Use orange for the offer, project selection and loading progress. Keep the lettering on orange dark.

White surrounds the exhibits. Pure black fills the SVG title, near-black ink carries the copy and graphite distinguishes supporting details in the work index. Blue marks keyboard focus.

## Typography

**The Poster Rule.** Reserve Anton for the name and the hourly rate. Set explanations and controls in Inter.

The display size belongs to the SVG coordinate system (560 × 620). Fit both words to the same measure (556 units) and scale the whole mark. The rate stays on one line. Keep the offer tightly set and give dialog paragraphs more leading.

## Layout

The wide gallery occupies most of the viewport (77.6%). The offer fills the remaining height and width. Align the project strip with the left edge of the title and leave room for the iris to overlap the lettering.

At a narrow width (850px or less) or aspect ratio (6:5 or narrower), keep the title and sculpture together. Let the offer run full width, release its forced line breaks and place the work strip below it. Keep the caption near the sculpture. Compact the navigation again at 460px and 370px.

## Elevation & Depth

**The Object Rule.** Give the sculpture a soft elliptical shadow and leave the surrounding controls flat.

Reflections distinguish alloy, rubber and orange enamel. A blurred pool of shade (7px blur) grounds the object and rises with it when the caption opens. A translucent dark backdrop separates native dialogs from the exhibition.

## Shapes

Square edges and fine straight lines frame the circular mechanism. The offer has heavier separators on wide screens (2px) and hairlines on compact screens (1px). Draw arrows and the rotation cue with open strokes.

## Components

- **Navigation** pairs the three-stroke mark with the name. A vertical rule separates the waveform from the text links. Hover underlines text. Keyboard focus adds a blue outline (3px with 4px offset).
- **Exhibit** uses a grab cursor for rotation. Reduced motion removes continuous animation and switches directly between models. If 3D fails, keep the project names and descriptions available.
- **Project choices** center a rendered miniature above a short label. Hover and selection reveal an orange baseline (5px). Hover lifts the miniature slightly over 260ms. Reduced motion removes the transition.
- **Project caption** replaces the controls with a description, project link and return action. Returning restores focus to the chosen project.
- **Terms and email** place the action and arrow at opposite ends of each row. The rates arrow points right. The email arrow points up and right.
- **Dialogs** use a white sheet with a close control at the upper right. Limit height to 85svh. Separate work entries with thin dividers and group each title with its kind and description.

## Do's and Don'ts

- Do keep the name readable where it meets the moving sculpture.
- Do preserve visible focus and text access to every project.
- Don't add shadows or rounded containers to the project choices.
- Don't rely on motion to communicate which project is selected.
