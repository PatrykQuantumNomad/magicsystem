---
name: Magic System
description: Landing site for an AI Forward Deployed Engineer, drawn as a mission flight plan in black ink and checklist yellow.
colors:
  paper: "#ffffff"
  sheet: "#f5f5f2"
  ink: "#0d0d0d"
  ink-muted: "#55575a"
  rule: "#d9d9d4"
  checklist: "#f5c400"
  field-ink: "#0d0d0d"
  field-muted: "#3d3a20"
  go-fill: "#0d0d0d"
  go-fill-hover: "#2e2e2e"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(46px, 6.6vw, 96px)"
    fontWeight: 850
    lineHeight: 0.94
    letterSpacing: "-0.035em"
    fontVariation: "\"wdth\" 80"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(36px, 5vw, 64px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 92"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(24px, 2.4vw, 32px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 95"
  lede:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(18px, 1.5vw, 21px)"
    fontWeight: 400
    lineHeight: 1.55
  statement:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(20px, 2vw, 26px)"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  close:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(40px, 6vw, 84px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "\"wdth\" 82"
  quote:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(30px, 3.8vw, 50px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.025em"
    fontVariation: "\"wdth\" 84"
  price:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(36px, 4vw, 52px)"
    fontWeight: 850
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "\"wdth\" 80"
    fontFeature: "\"tnum\""
  item:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.015em"
    fontVariation: "\"wdth\" 90"
  intro:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
    fontVariation: "\"wdth\" 100"
  small:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 650
    letterSpacing: "0.07em"
    fontFeature: "\"tnum\""
    fontVariation: "\"wdth\" 75"
  type:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "14px"
    fontWeight: 400
    letterSpacing: "0"
    fontFeature: "\"tnum\""
  type-met:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "clamp(30px, 3.4vw, 44px)"
    fontWeight: 700
    lineHeight: 1
rounded:
  control: "3px"
  dot: "50%"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  section: "clamp(80px, 10vw, 136px)"
  columns: "clamp(32px, 5vw, 72px)"
  row: "13px"
  rail: "148px"
  max: "1240px"
components:
  go-control:
    backgroundColor: "{colors.go-fill}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "16px 22px 16px 18px"
  go-control-hover:
    backgroundColor: "{colors.go-fill-hover}"
    textColor: "{colors.white}"
  go-control-active:
    backgroundColor: "{colors.checklist}"
    textColor: "{colors.ink}"
  go-control-compact:
    backgroundColor: "{colors.go-fill}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  stamp-planned:
    textColor: "{colors.field-muted}"
    typography: "{typography.type}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  stamp-go:
    backgroundColor: "{colors.go-fill}"
    textColor: "{colors.white}"
    typography: "{typography.type}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    padding: "13px 18px"
  checklist-field:
    backgroundColor: "{colors.checklist}"
    textColor: "{colors.field-ink}"
    padding: "clamp(72px, 9vw, 120px) 0"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.body}"
---

# Design System: Magic System

## Overview

**Creative North Star: "The Mission Flight Plan"**

Every surface is a printed flight-plan document: white paper, black ink, hairline rules, tabbed sheets clipped to the page, and a mission-elapsed-time column running down the left edge. Information is set the way an operations team would set it: parameter rows, go/no-go polls, manifests with a "verified by" column, crew records. Nothing floats; everything sits on a rule.

Density is document-like rather than marketing-like. Sections are separated by generous vertical air, but inside a section content is packed into ruled rows with tight, consistent padding. Two kinds of ground alternate: white paper and checklist yellow, an aviation-checklist field that runs full-bleed for the plan and the closing call. There is one colour beyond ink. Yellow is a marker: the checklist fields, sheet tabs, the highlighter under the goal line, the current position on the rail and text selection. GO is not a colour; it is black ink, stamped.

One variable family, Archivo, carries the whole hierarchy by moving along both weight and width. A typewriter face, Courier Prime, appears only where a machine or a mission clock would print: elapsed time, phase markers, gate conditions, status stamps.

**Key Characteristics:**
- Ruled paper ground with hairline (1px) and heavy (2px) ink rules as the primary structure.
- A fixed mission-time rail on the left edge, with a live T+ clock and a progress cursor.
- Full-bleed checklist-yellow fields for the plan and the close; white paper everywhere else.
- One colour beyond ink: checklist yellow, used as a marker (fields, tabs, highlighter, now, selection), never as type.
- GO is black: every GO control and GO stamp is an ink fill with white type.
- Archivo across widths (70 to 112) for all hierarchy; Courier Prime for mission time and record entries only.
- Square corners; the only softening is 3px on controls and stamps.
- The handshake M: two figures whose arms meet at a clasp in the middle, read as both the letter and the engagement (engineer and team).

## Colors

Black ink on white paper with a single checklist yellow. No navy, no orange, no gradient: the palette is what a printer and a highlighter would leave on a page.

### Primary
- **Checklist Yellow** (`checklist`): the full-bleed field behind the flight plan and the closing call, the tab clipped to each sheet, the highlighter band under "in production." in the display headline, the wash on the chosen poll column (20%), the current-phase dot and progress cursor on the desktop rail, and text selection. Ink on it reads 11.8:1.

### Neutral
- **Paper** (`paper`): page ground, rail ground, and the browser theme colour.
- **Sheet** (`sheet`): the faintly grey paper of a clipped-on sheet (parameter block, crew record, budget sheet, featured manifest row, the patch disc) and the hover wash on log entries.
- **Ink** (`ink`): body text, headings, heavy rules, the focus ring and the caret. Also the GO fill (`go-fill`), with `go-fill-hover` for its hover.
- **Pencil** (`ink-muted`): secondary copy, labels, column heads, dormant rail entries. 7.2:1 on paper.
- **Hairline** (`rule`): the 1px divider between rows inside a sheet, poll, manifest or log.
- **Field Ink / Field Pencil** (`field-ink`, `field-muted`): the two text tones on checklist yellow (11.8:1 and 7.0:1). Rules on yellow are ink at 22% alpha; gate boxes are dashed ink at 50%; dormant stamps carry a 30% ink border.
- **White** (`white`): type on GO fills.

### Named Rules
**The Highlighter Rule.** Yellow is a marker laid behind or around ink: a field, a tab, a band under a phrase, a dot, a selection. It never colours type, and type on it is always ink.

**The Ink-GO Rule.** GO is black. Every GO control and every GO stamp is an ink fill with white type; pressed, a GO control turns checklist yellow with ink type (white with ink type on a yellow field).

**The One Marker Rule.** Checklist yellow is the only colour beyond ink. Do not add a second accent; emphasis comes from weight, width, the highlighter or a black fill.

## Typography

**Display Font:** Archivo (with Helvetica Neue, Arial)
**Body Font:** Archivo (with Helvetica Neue, Arial)
**Label/Mono Font:** Courier Prime (with Courier New), for mission time only

**Character:** A grotesque that works like a stencil set: condensed and heavy for headings and labels, normal width for reading, wide only for the wordmark. The typewriter face is the document's machine voice, printing times and statuses beside the human copy.

### Hierarchy
- **Display** (850, clamp 46px to 96px, 0.94, width 80): the single objective headline at the top of the page. Tight negative tracking (-0.035em). Its goal clause sits on a checklist-yellow highlighter band (58% to 96% of the line box).
- **Headline** (800, clamp 36px to 64px, 1.0, width 92): section headings. The closing heading runs larger (clamp 40px to 84px, width 82) on the yellow field. A heading may drop a clause to `ink-muted` at width 70 to set a rejected option against the chosen one.
- **Title** (800, clamp 24px to 32px, width 95): phase names on the plan; manifest item names run at 22px, width 90.
- **Statement** (500, clamp 20px to 26px, 1.4): the crew note, a short first-person statement capped at 30ch.
- **Item** (800, 22px, width 90): manifest item names.
- **Quote** (800, clamp 30px to 50px, 1.02, width 84): the one quotation on the page, Clarke's third law on the designation band, set as its section heading with hanging opening punctuation (text-indent -0.42em) and capped at 20ch. Attribution beneath in Label style.
- **Price** (850, clamp 36px to 52px, width 80, tabular figures): published rates on the Mission budget sheet. The unit ("/ hour", "/ month") and "from" sit beside it in Intro size, `ink-muted`, at normal width.
- **Body** (400, 17px, 1.55): all reading copy and sheet values. **Intro** (19px) sets section intros in `ink-muted`, capped at 60ch, and the wordmark size; **Small** (15px) sets nav links, poll cells, log descriptions, channel links and the Verified-by column; the lede runs at clamp 18px to 21px, capped at 54ch; phase copy caps at 62ch.
- **Label** (650, 12.5px, 0.07em, uppercase, width 75, tabular figures): column heads, parameter keys, sheet headers and footers, log entry kinds, factory stages, and the document ID in the header.
- **Type** (Courier Prime 400 or 700, tabular figures): the MET clock (17px bold), rail phase list (13px), phase markers (clamp 30px to 44px bold), gate conditions (14px), and status stamps (14px bold, 0.1em, uppercase).

### Named Rules
**The One Family, Many Widths Rule.** Hierarchy comes from Archivo's width axis as much as its weight. Condensed (70 to 80) for display and labels, 90 to 95 for headings and titles, 100 for reading, 112 only for the wordmark. Do not introduce a second sans or a separate display face.

**The Typewriter Rule.** Courier Prime prints only what a mission clock or checklist would print: elapsed time, phase codes (T-1, T+0, EOM), gate conditions and statuses. It never sets a paragraph, a heading, or a button label.

## Layout

The page is a single document column, max 1240px, with a fluid side gutter (`spacing.gutter`), offset on desktop by the fixed 148px mission-time rail on the left. Sections are separated by `spacing.section` of top padding; two-column sections (objective, role, crew) split roughly 1.1 : 1 with a `spacing.columns` gap and collapse to one column below 1100px.

Checklist fields break out of the column and run full-bleed, re-centring their content on the same max width and gutter, so the column edge stays continuous across paper and yellow.

Inside a section, content lives in ruled rows. Sheets and records use a fixed key column (96px for parameters, 120px for crew records and phases) beside a fluid value column, with 13px vertical row padding. The flight log sets entries in two newspaper columns (48px gap) that drop to one below 860px.

Breakpoints: below 1100px the header drops its document ID and the two-column sections stack; below 860px the rail becomes a 46px top strip showing only the current phase with a horizontal ink progress bar along its bottom edge (ink, so it stays visible over the yellow field), the nav collapses to the GO control, and the manifest table reflows into stacked records; below 520px key/value rows stack.

**The MET Rail Rule.** The mission-time rail is the page's spine: fixed to the left edge on desktop, a top strip on mobile, always showing elapsed time and the current phase. Content never overlaps it, and nothing else is fixed.

## Elevation & Depth

The system is paper-flat. Depth is conveyed by ground changes (white paper, grey sheet, yellow field) and by rule weight (1px hairline inside, 1px ink around sheets, 2px ink as the top rule of tables and polls). The single shadow in the system sits under the GO control, a soft two-layer lift that disappears when the control is pressed.

### Shadow Vocabulary
- **GO lift** (`box-shadow: 0 1px 2px rgba(21,23,26,.25), 0 6px 14px -8px rgba(21,23,26,.45)`): the resting state of every GO control. Removed on press.

### Named Rules
**The Paper-Flat Rule.** Sheets, records, tables and fields carry no shadow. A sheet is distinguished by its lighter paper, its ink border and its tab, not by lift.

## Shapes

Corners are square. Sheets, tables, the rail, yellow fields and gate tags have no radius. The only rounding is 3px on GO controls and status stamps, enough to read as a rubber-stamped or moulded object. Phase dots on the rail are 7px circles. Status stamps are rotated -4deg, as if stamped by hand; gate conditions sit in a dashed 1px box; the GO control's stamp segment is divided from its label by a dashed rule. The rail carries a column of 1px graduations, like a ruled time scale.

**The Square-Cut Rule.** Nothing gets more than 3px of radius, and only controls and stamps get that. Containers are cut square.

## Components

### Buttons
The GO control: a two-part pressable tag, stamp on the left, action on the right.
- **Shape:** gently softened corners (3px).
- **Primary:** `go-fill` (ink) ground, white bold Archivo at 17px. A condensed, tracked "GO" stamp segment (width 75, 800, 0.1em) is separated from the label by a dashed white rule at 55% alpha. Label padding 16px 22px 16px 18px; the large variant runs clamp 18px to 24px with 22px 30px padding.
- **Hover / Focus:** hover lightens to `go-fill-hover` and lifts 1px; pressed drops 1px, turns checklist yellow with ink text, and loses its shadow (on the yellow field, pressed turns white with ink text). Focus is the global 2px ink outline at 3px offset. Transitions 0.2s on the system ease.
- **Compact:** the header GO is a single condensed, tracked segment (8px 16px, 14px).
- **Text link with arrow:** semibold, underlined at 0.3em offset, with an inline 16px stroke arrow that slides 4px right on hover. This is the only secondary action style.

### Status stamps
- **Style:** Courier Prime bold, 14px, uppercase, 0.1em tracking, 2px border, 3px radius, rotated -4deg.
- **State:** "Planned" sits in `field-muted` with a 30% ink border; when its phase scrolls past the reading line it flips to "GO" on an ink ground with white text, landing with a 0.45s stamp-in (scale 1.45 to 1, rotation -9deg to -4deg).

### Cards / Containers
The sheet, a document clipped onto the page.
- **Corner Style:** square.
- **Background:** `sheet` on the `paper` ground.
- **Shadow Strategy:** none (The Paper-Flat Rule).
- **Border:** 1px ink all round; internal rows divided by 1px hairlines; header and footer rows divided by ink.
- **Tab:** a `checklist` yellow tab with ink border, either a 56 by 10px notch near the top right or a full-width 14px strip.
- **Internal Padding:** 13px rows, 18px to 22px side padding; keys in Label style, values in body weight 500 to 600.

### Tables and polls
- **Style:** a 2px ink top rule, Label-style column heads in `ink-muted`, 1px hairline row dividers, no vertical rules and no zebra striping.
- **Poll cells:** condensed uppercase status words. No-go is struck through in `ink-muted`; hold values are plain `ink-muted`; GO is 800 weight ink, and the chosen column carries a 20% checklist-yellow wash.
- **Featured row:** a manifest row may sit on `sheet` paper, bled 20px past the table edge on both sides.

### Navigation
- **Header:** wordmark (circle-M mark plus Archivo 800 at width 112) on the left, document ID in Label style in the middle, then text links (15px, 500, `ink-muted`; ink and underlined on hover) ending in the compact GO. A 1px ink rule closes the header. Below 860px only the wordmark and GO remain.
- **Rail:** Courier Prime phase list with bold phase codes. Each entry has a 7px dot on a hairline: completed phases turn ink (dot and line), the current phase gets a checklist-yellow dot with an ink edge, upcoming phases stay `ink-muted` with hollow dots. A 3px checklist-yellow cursor grows from the first dot to the last as the reader moves through the plan.

### Mark and mission patch
The mark is a handshake M: a 1.5px ring around two figures (2.6-unit heads, stems from shoulder to foot) whose arms run down to a single rounded clasp at the centre. In the header it is `currentColor` at 34px; the favicon is white figures on an ink tile with a checklist-yellow clasp.
- **Mission patch** (designation band, 200px to 320px): the same figure scaled inside a lettered ring. `sheet` disc, 1.5px ink edge, 1px inner ring, a 60-tick graduation ring at 45% `ink-muted`, "Magic System" on the top arc (13px, 800, 0.32em) and "AI forward deployed engineering" reading left to right on the bottom arc (11px, 650, 0.14em), split by two ink dots at 3 and 9 o'clock. Paper-flat: no shadow.
- **Meeting moment:** when the patch is below the fold on load, the figures start 4.5 units apart with the clasp hidden; once the patch passes 70% of the viewport they slide together (1.2s, system ease) and the clasp lands 0.6s later. Already in view, or reduced motion, it simply renders met.

### Flight log entries
Ruled link rows: a Label-style kind in an 88px column, an 18px bold name, a 15px `ink-muted` description. On hover the row takes the `sheet` wash and the text slides 8px right, with the name underlined.

### Phase row (signature)
A three-part row on the yellow field: a large Courier Prime phase marker (`field-muted`, ink once passed), the phase title and copy with a dashed gate tag beneath, and a status stamp at the far right. Rows are divided by 22% ink rules. Below 860px the marker and stamp share the first line and the body runs full width beneath.

## Do's and Don'ts

### Do:
- **Do** put structure on rules: 1px `rule` between rows, 1px `ink` around sheets, 2px `ink` on the top edge of tables, polls and logs.
- **Do** keep checklist yellow as the only colour beyond ink (The One Marker Rule), laid behind ink and never as type (The Highlighter Rule).
- **Do** fill every GO control and GO stamp with ink and set it in white (The Ink-GO Rule).
- **Do** set every key, column head and sheet header in the Label style (12.5px, 650, uppercase, 0.07em, width 75, tabular figures).
- **Do** use Courier Prime for mission time, phase codes, gate conditions and statuses, and nothing else.
- **Do** run checklist fields full-bleed with content re-centred on the 1240px column, and use 22% ink rules on yellow.
- **Do** honour `prefers-reduced-motion`: the system turns off smooth scroll, transitions and the stamp animation entirely.
- **Do** keep the patch's meeting moment as the page's second and last authored motion, after the MET rail; no other section animates on entry.
- **Do** keep motion on the system ease (`cubic-bezier(.16, 1, .3, 1)`), 0.2s for controls, 0.3s for the rail, 0.35s to 0.5s for stamps.

### Don't:
- **Don't** set type in yellow, or put anything but ink type on a yellow ground.
- **Don't** bring back a navy field, an orange accent or an off-white/cream paper; the ground is white, the field is yellow, GO is black.
- **Don't** add a second accent colour, a gradient, or a coloured glow.
- **Don't** round containers or put shadows on sheets, tables or yellow fields; the GO lift is the only shadow.
- **Don't** set paragraphs, headings or button labels in Courier Prime.
- **Don't** introduce a second sans or a separate display face; reach for Archivo's width axis instead.
- **Don't** lay out capabilities or services as a grid of floating cards; they are rows in a ruled manifest or sheet.
- **Don't** add small uppercase kicker or eyebrow lines above section headings; the Label style is for keys, column heads and sheet edges.
