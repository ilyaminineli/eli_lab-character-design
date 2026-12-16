# Visual Reading Review

**Implementation:** 1.3.0  
**Character schema:** 2.7.0

## Purpose

The Visual Review workspace examines how a constructed character reads across views and selected presentation conditions. It is not an identity classifier, a gender detector, or a substitute for drawing the whole character.

The approach follows a central distinction from [THE UNFIXED](https://github.com/ilyaminineli/eli_lab-unfixed): self-definition, presentation, social reading, narrative framing and context are related, but none can be safely collapsed into another.

## What the workspace checks

### 1. Multi-view continuity

The comparison renders one character definition at five yaw positions:

- Front: 0°
- Three-quarter left: −45°
- Three-quarter right: +45°
- Profile left: −90°
- Profile right: +90°

Only the view transform changes. Head proportions, facial layout and feature parameters remain the same. This is intended to reveal discontinuities, feature drift, or accidental changes in facial character between views.

### 2. Head-only and assembled-face comparison

The head-only rendering isolates outer contour, ears and neck connection. The assembled-face rendering places brows, eyes, nose and mouth back into the same construction. Compare both: a readable facial arrangement can still sit on an inconsistent silhouette, and a compelling silhouette can still contain poorly related features.

### 3. Grayscale inspection

Grayscale is a CSS preview filter. It does not edit the authored palette, character definition, SVG output or package export. Use it to inspect value hierarchy, contrast distribution and whether facial marks remain legible without hue.

### 4. Critique worksheet

The worksheet separates four questions:

1. What visual qualities are intended?
2. What does the current design actually communicate?
3. Which visible cues dominate that reading?
4. What cannot be inferred from appearance?

Worksheet values are transient page state. They are not saved to local character definitions and are not included in JSON or package exports. This is deliberate: an observer's reading must not be silently promoted into a character identity field.

## Interpretation rules

- Do not infer gender, nonbinary identity, personality, age or social role from face geometry.
- Do not treat androgyny as a midpoint between two supposed visual poles.
- Do not assume that a soft contour, narrow jaw, large eye or particular brow shape has a universal gender meaning.
- Do not turn an observer's interpretation into a statement of self-definition.
- Treat conflicting or ambiguous readings as useful observations, not automatically as design defects.
- Make culturally specific visual claims only with an identified context and supporting references.

## Current limitation

This workspace renders head and face geometry only. It cannot yet assess whole-body silhouette, clothing, gesture, pose, stance, hair, accessories, props, voice, scene composition or narrative framing. Those must be reviewed using the full character artwork and its intended medium/context.

## Suggested artist review sequence

1. Begin with the front view and record the intended visual qualities without using identity labels.
2. Inspect both three-quarter views and both profiles. Check whether skull, cheek, jaw, chin, nose, eye placement and ear attachment remain coherent.
3. Compare head-only and assembled-face views. Look for the source of a visual reading rather than just naming the reading.
4. Inspect grayscale at thumbnail, normal working and presentation sizes.
5. Ask a separate reviewer what they read, without prompting a gender category. Record their words as audience interpretation, not as truth about the character.
6. Compare that reading with the character's authored self-definition and narrative context. If they diverge, decide whether the divergence is intentional, acceptable, or a cue to revise.
7. Review the complete design: body, clothing, pose, gesture, props and scene.

The system can help inspect visual construction. It cannot certify identity, neutrality, authenticity or cultural correctness.
