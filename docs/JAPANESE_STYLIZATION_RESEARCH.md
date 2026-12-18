# Japanese Stylization Research — Head, Face and デフォルメ

**Research record:** 1.0  
**Reviewed:** 2026-12-16  
**Purpose:** Support the eli_lab M0.9 / M1.0 geometry decisions and subsequent style-guide milestones.

## 1. Scope and method

This is a synthesis of public drawing tutorials, including Japanese-language material from Palmie and English-language CLIP STUDIO TIPS articles. It is not a claim that all Japanese illustrators use one set of rules. The tutorials offer different teaching methods, example styles and use cases.

The record separates:

- **Source finding:** what the referenced tutorial explicitly teaches.
- **eli_lab interpretation:** how that observation should influence our software architecture.
- **Implementation boundary:** whether the idea belongs in M0.9/M1.0 or a later milestone.

## 2. Japanese-language source findings

### 2.1 Palmie — 顔の描き方！パーツの比率や目・鼻を描くコツを覚えよう

Source: [Palmie — 顔の描き方！パーツの比率や目・鼻を描くコツを覚えよう](https://www.palmie.jp/lessons/301)

The lesson uses a head-construction explanation by illustrator Date Naoto (ダテナオト). Its main points include:

- A head can be simplified into three planes: the face/front, the side and the top. It adds the underside-of-chin plane as another useful structural cue.
- A stylized head still uses the same basic structural idea; デフォルメ changes the representation, not the need for underlying form.
- The face sits on a curved surface. When the head turns, the far-side eye becomes compressed; drawing both eyes with identical width on a turned head can make the face appear flat.
- The article offers a halving-based proportion guide: hairline from crown-to-glabella midpoint; nose tip from glabella-to-chin midpoint; mouth from nose-to-chin midpoint; and further intermediate landmarks. The article presents this as a guide for finding placement, not as a requirement that every style must obey.
- It describes the 2D nose cross-section as more triangular than the trapezoidal real-nose section in its teaching comparison. It encourages choosing which structural lines to keep: a strong simplification may retain only the nose tip, while a more explicit design may include nostril and centreline marks.
- Eye corners and eye shape can be considered through simple polygonal structure. Raising the outer corner gives a つり目 (upturned-eye) impression; lowering it gives a たれ目 (downturned-eye) impression.

**eli_lab interpretation:** M0.9 separates upper skull mass, temple, cheekbone, mandible, chin and neck. M1.0 stores feature relationships and a brow landmark rather than unrelated absolute positions. M1.4 must implement far-eye compression through actual face-surface projection, not a fake front-view horizontal shift.

### 2.2 Palmie — 簡単なミニキャラの描き方。かわいく2・3頭身にデフォルメするコツ

Source: [Palmie — 簡単なミニキャラの描き方。かわいく2・3頭身にデフォルメするコツ](https://www.palmie.jp/lessons/94)

This lesson focuses specifically on 2–3-head-tall mini characters, so its proportions must not be treated as universal anime rules.

It recommends analysing a character into identifying traits before stylizing. Examples include distinctive eye type, brows, hairstyle, clothing and colour. The most recognizable features can then be exaggerated while fitting the chosen chibi ratio. For its 2-head and 3-head examples, it discusses enlarging the head and eyes, fuller cheeks and a shorter/slimmer neck; it also discusses lowering facial features and avoiding an overly angular chin for a cute chibi result.

**eli_lab interpretation:** a style system should let the artist exaggerate a character's identifying traits rather than apply a global “anime” switch. The chibi examples belong on a future style-profile axis and should not silently become the standard 1.0 proportions.

### 2.3 Japanese terminology used in this project

| Term       | Reading / meaning                                  | Use in eli_lab                                   |
| ---------- | -------------------------------------------------- | ------------------------------------------------ |
| デフォルメ | _deformē_ — stylized exaggeration / simplification | Style operation, not one fixed style             |
| 立体感     | _rittai-kan_ — sense of volume                     | Head planes and coherent feature placement       |
| 正中線     | _seichūsen_ — centreline                           | Front-view symmetry and future curved centreline |
| つり目     | _tsurime_ — upturned eyes                          | Eye-corner shape axis                            |
| たれ目     | _tareme_ — downturned eyes                         | Eye-corner shape axis                            |
| 鼻尖       | _bishin_ — nose tip                                | One possible minimal nose mark                   |
| アゴ下     | _ago-shita_ — underside of the chin                | Under-chin plane / jaw-to-neck transition        |

## 3. Additional visual-construction sources

### 3.1 CLIP STUDIO TIPS — How To Draw Anime Style Eyes

Source: [CLIP STUDIO TIPS — How To Draw Anime Style Eyes](https://tips.clip-studio.com/en-us/articles/11807)

This tutorial explicitly distinguishes Chibi, Shoujo, Shounen and semi-realistic eye treatments, with different simplification, softness, upper-lid strength and anatomical emphasis. It recommends simplifying the eye into a controllable base shape before adding lashes, iris and highlights. It also says stylized eye placement is still grounded in anatomical logic: front-view eyes generally share a horizontal line, with the eye area around the middle of the head as a useful starting guide.

**eli_lab interpretation:** eye silhouette, eye size, eye span, eye spacing, upper-lid emphasis and detail density should be separate controls. M1.1 adds face-level eye presentation options; the original AdjustableEye component stays source-owned.

### 3.2 CLIP STUDIO TIPS — UNDERSTANDING THE PROFILE

Source: [CLIP STUDIO TIPS — UNDERSTANDING THE PROFILE](https://tips.clip-studio.com/en-us/articles/8051)

The article treats stylization as a mix of proportions, ratios and line quality. It also compares profile conventions associated with masculine/feminine character design. Those comparisons are artistic heuristics in the article, not universal anatomical rules and not objective labels.

**eli_lab interpretation:** implement independent shape and line axes, not binary gender presets. Head, jaw, lip and brow parameters should be recombinable without an identity category deciding their values.

### 3.3 CLIP STUDIO TIPS — How to draw anime-styled portraits!

Source: [CLIP STUDIO TIPS — How to draw anime-styled portraits!](https://tips.clip-studio.com/en-us/articles/4035)

The author presents Loomis construction as a useful baseline, not a fixed rule. The lesson discusses the upper skull as a rounded mass with the sides cut off and stresses how facial features wrap around the head when it turns.

**eli_lab interpretation:** retain a structural head frame but do not lock character proportions to one drawing method. The current implementation is a front-view foundation; proper wrap and far-side compression remain M1.4.

### 3.4 CLIP STUDIO TIPS — Structure and Variations of Portraits

Source: [CLIP STUDIO TIPS — Structure and Variations of Portraits](https://tips.clip-studio.com/en-us/articles/4010)

The article connects proportion guides with structural deconstruction. It notes that a face is almost symmetrical rather than mechanically identical, and that the centreline should follow the head's undulation when the face turns.

**eli_lab interpretation:** the front view can use mirrored eyes as a stable construction constraint. Later views should use a projected centreline and view-dependent feature transforms rather than treating symmetry as absolute in every angle.

## 4. What these sources do — and do not — establish

They support several useful principles:

- head planes remain useful even in simplified art;
- face features must agree with head direction;
- stylization changes shape, size, line quality and detail selection;
- eye position can use anatomical reference points even when eye design is exaggerated;
- a turned face requires surface-aware feature projection;
- character identity can be preserved by selectively exaggerating distinctive elements.

They do **not** establish a universal anime head ratio, universal eye-size rule, a single Japanese style, or a reliable mapping from gender/age/personality to jaw/eye geometry. eli_lab's 1.10 × 1.50 u frame and landmark positions remain the user's supplied design reference, not measurements claimed by these sources.

## 5. Implementation trace

| Finding                                               | eli_lab response                                               | Milestone |
| ----------------------------------------------------- | -------------------------------------------------------------- | --------- |
| Head needs front/side/top structural thinking         | Separate cranium, temple, cheek, jaw, chin and neck parameters | M0.9      |
| Face must agree with contour and landmark flow        | Relationship-driven layout and live landmark validation        | M1.0      |
| Eyes are stylized after their base form is understood | Independent face-level eye presentation profiles               | M1.1      |
| Nose simplification selects retained marks            | Visual nose-construction bank                                  | M1.2      |
| Chibi exaggeration is one style, not every style      | Separate style axes and named profiles                         | M1.3      |
| Turned face wraps around a curved surface             | Three-quarter/profile projection and far-eye compression       | M1.4      |
| Simplification should retain identity                 | Coordinated expression and style-profile tests                 | M1.3      |

## 6. Source access record

The URLs above were reviewed on 2026-12-16. Palmie pages are Japanese drawing tutorials; CLIP STUDIO TIPS pages are community tutorials hosted by CELSYS. Some of the CLIP STUDIO pages are user-authored rather than official anatomy standards. They are used here as practical drawing references, not scientific consensus.

## 7. Rechecking the gender-neutral design approach

The new review distinguishes a **mixable visual language** from a gender template. Androgyny is not simply a numerical midpoint between two fixed face presets. Individual visual cues should be selectable and combinable without the system classifying the resulting face.

### 7.1 MediBang — 男女の描き分け（その① 顔のパーツ）

Source: [MediBang Paint — 男女の描き分け（その① 顔のパーツ）](https://medibangpaint.com/use/2020/10/tips-for-drawing-the-difference-between-men-and-women-1/)

The Japanese tutorial lists drawing conventions around eyebrow direction/thickness, brow-to-eye interval, eye size, upper/lower lid emphasis, nose detail, mouth shape/placement and neck width. It also describes combining cues from its two example sets to create different character impressions.

**Source limitation:** the lesson is framed around binary gender differentiation. Its conventions are not universal anatomy, objective gender markers or rules about real people.

**eli_lab interpretation:** use the useful design principle—features can be mixed independently—without adopting gender-labeled templates. Brow shape, eye size, lid emphasis, nose reduction, mouth placement, jaw, chin and neck remain independent artistic decisions.

### 7.2 MediBang — 男女の描き分け（その③ いろいろな顔）

Source: [MediBang Paint — 男女の描き分け（その③ いろいろな顔）](https://medibangpaint.com/use/2020/12/tips-for-drawing-the-difference-between-men-and-women-3/)

This article demonstrates varied face shapes and discusses jaw size, neck width, brow/eye positions and cheekbone details as drawing choices. It reinforces that character appearance comes from combinations of cues, not from a single outline.

**eli_lab interpretation:** jaw, chin, cheek, neck, brow and eye parameters must not be bundled together by a preset. M1.1–M1.3 should continue this independent-component approach.

### 7.3 Review of the uploaded SVG and revised default

The previous exported face read hard and masculine to the user. This was not caused by one isolated slider: the old baseline combined a low cranium side-break, near-maximum cheek width, a narrow chin, highly exposed ears, a long rectangular neck, strong internal cheek/jaw lines, a heavy outline, a thick assembled upper lid and an off-axis nose slash.

The revised Balanced baseline therefore uses a higher, rounder cranium transition, moderate cheeks, gradual lower-face flow, a rounder moderately wide chin, smaller/partially occluded ears, a shorter tapered neck, lighter contour/anatomy lines, a centered point nose and lower upper-lid opacity in face assembly. The standalone AdjustableEye source renderer remains unchanged.

These values are eli_lab design decisions based on the user's exported example. The tutorials do not prescribe these exact numeric proportions and do not establish a universal androgynous anime face.

## 8. What the research does not establish

The sources do not establish a universal androgynous anime ratio, a fixed neutral jaw width, or an objective relationship between gender and facial geometry. The numbers in schema 2.5.0 are authored software defaults, not findings extracted from the tutorials. Artist acceptance remains necessary.

## 9. M1.1 implementation trace — brows and face-eye presentation

Japanese drawing references discuss brow shape, brow-to-eye interval, upper/lower eyelid emphasis and eye form as separately mixable visual cues. The implementation deliberately does not translate these into gender-labeled presets.

M1.1 adds four face-eye presentation profiles (Soft, Open, Narrow, Focused), four brow line families (Straight, Soft, Arched, Angled) and independent brow parameters. The face assembly owns these presentation choices. The source AdjustableEye remains unchanged in Eye Lab.

The exact values and shape families are eli_lab design decisions informed by the user's construction sheet and the referenced drawing heuristics; the research sources do not establish them as a universal Japanese anime standard.
