# ELI LAB Character Construction — Design Philosophy

**Version:** 1.2.0  
**Status:** Independent front body + parametric head + relational face layout + source-faithful feature instruments

## 1. Construction before styling

A convincing stylized face is not an outline with eyes and a mouth dropped inside it. Build a head volume first, understand its front/side/top planes, then place facial features so their direction agrees with the head contour.

ELI LAB therefore separates head construction from face layout and separates both from source component geometry.

## 2. A style is a controlled combination

“Anime” is not one proportion preset. The design language is formed by combining:
- cranium and forehead emphasis;
- temple, cheek and jaw silhouette;
- eye shape and prominence;
- feature spacing;
- nose and mouth simplification;
- line weight, taper and detail density.

A profile is a reproducible starting combination, not a fixed rule or a substitute for character-specific decisions.

## 3. Simplification must preserve identity

When simplifying a character, first identify which features carry its identity. Exaggerate those selectively; reduce less important information. A simplified nose is a choice of structural marks to retain, not simply a smaller realistic nose. Eyes should preserve their characteristic tilt, width, upper-lid weight and expression.

Chibi-specific proportion advice (large head, large eyes, fuller cheeks, shorter neck) is useful for a chibi target, but it is not a universal rule for all anime or manga construction.

## 4. The front face is a projected surface

The eye pair and feature lines are aligned for the front view. A human face is curved; a three-quarter view compresses the far-side eye and changes feature spacing. These projection behaviors will be implemented in the multi-angle milestone, not guessed in the frontal workspace.

## 5. Four geometry responsibilities

- **Head base** establishes cranium, temple, cheekbone, mandible, chin and neck construction.
- **Face layout** places brow/eye/nose/mouth landmarks relationally.
- **Eyes** carry gaze and a substantial portion of expression; face-level presentation profiles remain separate from the source Eye instrument.
- **Brows** are an independent layer that adds another expressive cue without being baked into the eye component.
- **Nose and mouth** communicate selected structural details and articulation.

All these parts remain inspectable and independently editable. The existing source Eye and Mouth instruments remain intact.

## 6. 2D first, depth-aware

Canonical assets are transparent SVG layers with a shared coordinate frame. They can be edited independently and later mapped into planes or curves. Do not flatten independent features into one bitmap when they can remain separate geometry.

## 7. Non-deterministic character design

No shape control should claim to determine gender, age, ethnicity, personality or character role. The Balanced profile is a moderate starting point, not a gender category, and androgyny is not an arithmetic midpoint between two fixed templates. Keep brow, eye, nose, jaw, chin, neck and line cues independently mixable. Do not overcorrect a masculine-looking face by automatically adding every stereotypically feminine cue. Preserve the artist's ability to make mixed, unconventional and ambiguous combinations.

## 8. Release principle

A geometry milestone is complete when its parameters are stored, rendering is deterministic, layouts validate, old definitions migrate and layer exports remain aligned. Visual acceptance by the artist and import validation in target illustration software remain distinct gates.


## 9. Balanced default revision

The 1.0.2 default uses a higher upper-cranium transition, moderate cheeks, a slightly narrower lower face, gradual cheek-to-chin flow and a rounded chin, smaller partially occluded ears, a shorter tapered neck, restrained internal marks, a centered point nose and reduced, user-adjustable upper-lid opacity in face assembly. This is a starting profile for artist review, not a universal model of gender-neutral faces.


## 10. Self-definition, presentation and reading are separate

The character system may define visible presentation, but it must not claim to determine identity. Keep these questions separate:

- **Self-definition:** how a character describes themself in the story. This is authored narrative data, not inferred from a face.
- **Presentation:** visible design choices—silhouette, hair, clothing, face, gesture, color, voice and style.
- **Social reading:** what an observer interprets from those choices in a specific context. It may be mistaken, multiple or contradictory.
- **Narrative framing:** what the work tells the audience about the character and their position.
- **Context:** culture, era, genre, medium, scene and audience knowledge.

The Visual Reading workspace critiques visible presentation and social reading. It does not classify the character. Its notes remain outside the reusable face definition so a visual guess cannot silently become an identity attribute.


## 11. Whole-character construction

The body is a connected structure, not a preset category. Its authored dimensions remain independent across shoulder girdle, thorax, waist, pelvis, limbs and hands/feet. A character may combine any of these proportions; one region must not silently determine another.

Use body dimensions to describe the individual figure and its intended drawing language. Do not infer identity from shoulder span, waist-to-pelvis relationship, limb mass, posture or height. Do not make "neutral" an average of two supposed body templates.

The body model is not clothing. Garment volume, cut, padding, drape and layering belong to independent presentation geometry. The same body should support different clothing silhouettes without rewriting the body definition.

Pose and acting are also separate. Stance, joint articulation, weight shift, support foot, centre of mass and gesture should change the figure's spatial arrangement without silently changing its underlying proportions. Camera projection and framing remain separate again.

The current Body Lab implements a front-reference body construction only. It is a structural base, not a complete rig, anatomy simulator or certification of a neutral visual reading.
