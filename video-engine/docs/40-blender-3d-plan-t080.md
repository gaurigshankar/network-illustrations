# Plan: a 3D version of T080 (RAKE receiver), made with Blender

Status: plan reviewed by Codex on 2026-12-27 (section 10). Nothing is built except the look test in `spikes/blender-t080/look_test.py`.

## 1. Decision in short

- **Video:** T080, "RAKE Receiver Explained: Using Multipath in 3G" (37 s). Same script, same voice, same facts. Only the pictures change.
- **Why this one:** a signal bouncing between buildings is a 3D event. Depth explains it; it is not decoration.
- **How:** Blender draws the 3D pictures from a Python script. The existing studio adds titles, labels, captions and voice on top, and runs its checks.
- **Renderer:** EEVEE in the installed Blender 4.0.2.
- **Safe:** the finished 2D T080 is not touched until the author chooses the 3D version.

## 2. What was measured on this computer (Intel i7-4790, HD Graphics 4600, 15 GB memory)

City test shot, 75 buildings, full size 1080x1920:

| Setting | Time per frame | Use |
|---|---|---|
| EEVEE, 16 samples, no screen-space reflections | 3.2 to 4.0 s | **final** |
| EEVEE, 16 samples, with reflections | 5.3 s | only if a shot needs it |
| EEVEE, 32 samples, with reflections | 9 to 15 s | no |
| EEVEE, 16 samples, 67% size | 2.1 s | not needed |
| Cycles, 32 samples, **half** size | 13 s, and grainy | no: this Blender build has no denoiser |

- The video is 1,101 frames (36.673 s x 30, rounded up). Drawing them: **about 1 to 1.6 hours**, unattended. Adding titles, labels and captions: about 0.7 s a frame, so 15 minutes more. This is provisional: only the city shot was timed. Step 1 times frames from every shot and gives a new total, including assembly and checks.
- Peak memory 470 MB. The same frame rendered in two separate Blender sessions was identical, pixel by pixel.
- The studio's browser loaded Blender frames correctly, in any order, and refused a missing frame.

**Stay on Blender 4.0.2.** It is installed and proven here. Blender's current requirements page asks for Intel Broadwell or newer; this processor is Haswell, one generation older, so a newer Blender may not work. Also, bloom (the glow) is a simple EEVEE setting in 4.0; from 4.2 it must be built in the compositor. The script stops on any other version. The build, graphics chip and driver are recorded with every render.

## 3. Shot list

Times come from `words.json`, so the picture lands on the spoken word.

**Frame rule.** One Blender timeline covers the whole video. Frame `i` is the picture at `i / 30` seconds, starting at 0. An action at time `t` gets its key at `t x 30` (fractions are allowed). A shot starts at the first whole frame at or after its start time: `ceil(start x 30)`. Never `round`: shot 3 starts at 14.545 s, which is frame 437, not 436.

| Shot | Frames | Voice | 3D picture | Key moments |
|---|---|---|---|---|
| **1 City** (b01) | 0-153 | One signal can reach a phone as several delayed echoes. Can the receiver use them? | Dusk city. A Node B on a roof sends once. Three pulses leave together: one direct, two bounce off tall walls. | Send 0.35 s. Direct arrives 2.2 s ("delayed"), echo one 2.7 s, echo two 3.3 s. Phone glows once per arrival. "?" at 3.94 s ("receiver"). |
| **2 Test model** (b02) | 154-436 | One 3GPP test model has four paths. The last lands 781 nanoseconds late, nine decibels weaker on average. | Clean dark studio, **no city**. Four solid columns rise along a delay rail. Straight-on camera **without perspective** (orthographic), so heights can be compared. | Columns rise from 7.63 s ("four"). The last one is highlighted at 9.03 s ("last"). "781 ns" 9.67 s, "-9 dB" 12.29 s. |
| **3 Fingers** (b03) | 437-668 | In classic 3G, a RAKE receiver has fingers. In one evaluation, they were set to the strongest path timings found. | Five new pulses on a rail. A four-finger metal rake comes down and one finger locks on each of the four strongest. The fifth goes dim. | Rake appears 16.27 s ("RAKE"). Fingers open 17.19 s ("fingers"). They lock 20.25 to 20.9 s ("strongest"). |
| **4 Combine** (b04) | 669-879 | Maximum ratio combining then brings those paths together. Multipath becomes a form of diversity. | The same four fingers, same colours. Each hands over **its own cleaned-up result**, not the raw radio pulse. The results are lined up, turned to the same phase, weighted, then added. | See the four steps below. Hold still from 26.9 s ("Multipath"). |
| **5 Answer** (b05) | 880-1100 | So yes, a RAKE can use echoes. HSDPA also has equaliser-based performance requirements. | Back in the city: the pulses reach the phone, now with a green tick. The camera settles and two flat cards appear. | Tick 30.8 s ("echoes"). Card two 31.33 s ("HSDPA"). |

**Shot 4, step by step** (banner words are those of the finished 2D video):

| Time | Banner | Picture |
|---|---|---|
| 22.3-23.3 s | Fingers despread each delay | At each finger, the wide received signal passes the code matched to **that finger's delay** and comes out as one narrow disc: its own symbol estimate. All four fingers do this, each at its own delay. The fifth path gets none. |
| 23.3-24.3 s | Line up the symbol timing | The four discs slide to one shared time mark. |
| 24.3-25.3 s | Align phase, weight symbols | Each pointer turns back by its own path's estimated phase, so all four agree. Then the weights are applied. |
| 25.36-25.9 s | Sum: max ratio combining | The four weighted results add up to one block whose height is the sum of the four: "Combined, not to scale". |
| from 26.9 s | Multipath gives diversity | Still. |

What the disc means: **pointer = phase** that the path added; **disc size = strength**. Finger numbers, colours and strengths a = 1, 0.8, 0.6, 0.45 are carried over from shot 3 (its fifth path is 0.3). Weighting multiplies each result by its own path strength, so the sizes become a x a = 1, 0.64, 0.36, 0.20. This is maximum ratio weighting for equal noise on every finger. No numbers are shown.

**Shot 5 has its own keys.** Shot 1's pulses are finished by then. Copy its pulse, path-line and phone-glow keys, with the same routes and speed, and a send time of 27.85 s, before the shot begins. The pulses are then already flying at the cut and arrive, each with its line and glow, at 29.7, 30.2 and **30.8 s, the tick**.

**Cuts.** Shots 1 to 2 and 4 to 5 dip to dark: the background fades out over the last 3 frames of one shot (151-153 and 877-879) and in over the first 3 of the next (154-156 and 880-882), at 67%, 33%, 0%, then 0%, 33%, 67%. The studio's `blender-clip` scene does this, by setting the background image's opacity from the frame number, over a solid dark backing. Titles and captions do not darken, and the dips can change without a new Blender render. The other cuts are straight.

### Rules that keep the pictures true
1. **City has three paths, not four.** Four would look like the 3GPP test model.
2. **All pulses leave together and move at one speed.** A later arrival is then caused by a longer path. Wall positions are calculated so that each echo lands on its word; the pulses are never sped up or slowed down.
3. **Bounces obey the mirror rule** (angle in = angle out), and the bounce point must lie on the real wall face, away from its rounded edge.
4. **No path passes through a building.** Tested for every leg before rendering.
5. **Column positions are to scale:** 0, 260, 521, 781 ns = 0, 0.333, 0.667, 1 along the rail.
6. **Column heights are exact:** 1, 0.708, 0.501, 0.355 (relative RMS amplitude for 0, -3, -6, -9 dB mean power), with no overshoot. Label "Taller = stronger on average", plus the dB values.
7. **Shot 3 is an illustration, not the evaluation.** The evaluation picked four of **eight** candidates using two antennas; our picture has five pulses. The label "Illustrative: not the evaluation's counts" stays on screen for the whole shot. Nothing says that every RAKE has four fingers.
8. **Shot 4 never shows raw pulses simply piling up.** That is not how a RAKE works.
9. **Shot 5 card two says "HSDPA type 2 requirements: equaliser-based".** Not "HSDPA: equaliser", because not every HSDPA receiver uses one.
10. **"Not to scale" on the city.** No distances and no nanoseconds there.

## 4. Look

| Item | Choice |
|---|---|
| Style | Low-poly, dark navy dusk, soft bevels, glowing signals. Only signals and lit windows glow. |
| Brand colours | background `#0e1726`, cyan `#38bdf8`, violet `#a78bfa`, pink `#f472b6`, teal `#2dd4bf`, gold `#fbbf24` |
| Colour setting | View Transform **Standard**. AgX turned the coloured pulses white in the test. |
| Glow | Emission strength 1.2 for pulses, bloom 0.06. At 2.5 the violet pulse looked pink. |
| Brightness | Brighter than the look test. The phone must be the second thing the eye finds, after the pulses: a larger phone, nothing in front of it, fewer lit windows near it. |
| First second | The Node B sends at 0.35 s. No slow opening move. |
| Camera | Slow moves, one per shot, no shake. Vertical sensor fit. City 29 mm. Shot 2 orthographic. Shots 3 and 4 about 60 mm. |
| Text | **None in Blender.** Labels are drawn by the studio, so they stay sharp, editable and covered by the existing text checks. |
| Free areas | Title at y 340, banner y 1338-1430, captions above y 1590. Important objects stay inside x 90-990, y 420-1290. |

## 5. Blender instructions

### 5.1 Settings (menu path, and the same in Python)

| Setting | Where in Blender | Python |
|---|---|---|
| Engine EEVEE | Render Properties > Render Engine | `scene.render.engine = 'BLENDER_EEVEE'` |
| Samples 16 | Render > Sampling > Render | `scene.eevee.taa_render_samples = 16` |
| Ambient occlusion, 3 m | Render > Ambient Occlusion | `eevee.use_gtao = True; eevee.gtao_distance = 3` |
| Bloom | Render > Bloom | `eevee.use_bloom = True; eevee.bloom_threshold = 1.0; eevee.bloom_intensity = 0.06` |
| Reflections off | Render > Screen Space Reflections | `eevee.use_ssr = False` |
| Sun shadows 2048 | Render > Shadows > Cascade Size | `eevee.shadow_cascade_size = '2048'` |
| Colours | Render > Color Management > View Transform | `scene.view_settings.view_transform = 'Standard'` |
| Size and rate | Output > Format | `resolution_x, resolution_y = 1080, 1920; fps = 30` |
| Frames 0-1100 | Output > Frame Range | `scene.frame_start, scene.frame_end = 0, 1100` |
| PNG, RGB, 8 bit | Output > Output | `image_settings.file_format = 'PNG'; color_mode = 'RGB'; color_depth = '8'` |

Render **PNG frames, never a video file**, so one bad shot can be redone alone.

### 5.2 Build order for the script
1. Start from an empty file: `bpy.ops.wm.read_factory_settings(use_empty=True)`. Check the version.
2. Convert brand colours from hex (sRGB) to linear before giving them to Blender. Without this they come out too pale.
3. Make shared materials once: building, reflecting wall, ground, window, steel, glass, and one per signal colour (Principled BSDF; Blender 4 calls the glow inputs `Emission Color` and `Emission Strength`).
4. Build geometry from code: boxes with a Bevel modifier (width 0.12, 2 segments). Fixed random seed 80, so the city is the same every time.
5. One collection per shot: `S1_city`, `S2_model`, `S3_fingers`, `S4_combine`. Shot 5 reuses the city. Put studio sets far from the city and give each its own camera and lights.
6. **Render one shot per Blender run.** At the start of the run, set `hide_render` for every collection and light (only this shot's are visible) and set `scene.camera` to this shot's camera. This avoids a wrong light or set leaking across a cut. A camera marker alone would switch only the camera.
7. Shot 5 has its own camera in the city, separate from shot 1's.
8. Lights: cool sun as key (strength 2.2), large cyan area light behind the city as rim, small warm light at the phone.
9. Animate, then check, then render.

### 5.3 How each move is made
- **Pulses:** a small sphere with location keys at send, bounce and arrival. Key times = path length / one shared speed. Set these keys to **Linear**; Blender's default (Bezier) would make a signal slow down and speed up. Key `hide_render` (interpolation Constant) so the pulse is invisible before the send and after its arrival.
- **Path lines:** poly curves with a 0.07 bevel, revealed by animating `bevel_factor_end` from 0 to 1 between the same send and arrival times. Set `bevel_factor_mapping_end = 'SPLINE'`, so the line grows by length and stays behind the pulse.
- **Bounce point (mirror rule):** mirror the Node B in the wall, draw a straight line from that image to the phone, and take the point where it crosses the wall:
  ```python
  def bounce(axis, wall):
      im = TX.copy(); im[axis] = 2 * wall - TX[axis]
      den = RX[axis] - im[axis]; assert abs(den) > 1e-9
      k = (wall - im[axis]) / den
      assert 0 < k < 1 and (TX[axis] - wall) * (RX[axis] - wall) > 0   # both ends on the same side of the wall
      return im.lerp(RX, k)
  ```
- **Wall position from the wanted arrival time:** path length = speed x (arrival - send); solve for the wall. The look test gives exactly 2.2, 2.7 and 3.3 s.
- **Clear path test:** keep a list of every building and wall when it is made, and build a `BVHTree` (Blender's fast shape lookup) of each one's final shape, rounded edges included. Then, for every leg:
  - cast a ray against each building, and check that both ends are outside it;
  - check that the **whole pulse** (radius 0.62, wider than the line) fits past it. Points are 0.2 apart, and the required gap is 0.1 larger than the pulse, so nothing can be missed between two points;
  - allow contact only with the bounce wall, and only within the short distance where a pulse must touch it;
  - check that the bounce lies on the flat wall face, not on its rounded edge, with both ends on the street side.

  *Already in the look test. Repeat it for shot 5 and after any change to the city.*
- **Columns:** solid, opaque, separate. No glass: see-through objects sort badly in this renderer and would hide the heights. Put the origin at the base and scale Z from 0.001 to the final value with ease-out, no overshoot. Hold still while the voice gives the number.
- **Rake:** a steel bar with four fingers; each finger is parented to its own Empty. Move the Empties down 4 frames apart, with ease-out.
- **Phone glow:** key the screen's emission from 1.6 to 4 and back over 8 frames at each arrival.
- **Combine:** discs parented to the finger ends in shot 3's positions, so the viewer recognises them. Position, then pointer rotation, then size, then stacking: one kind of change at a time.
- **Camera:** two keys per shot, ease-in-out. Aim at an Empty with a Track To constraint instead of keying rotation.

### 5.4 Labels that follow 3D objects
`world_to_camera_view()` turns a 3D position into a place on screen. For **every** frame, the script does this for each labelled object with the shot's own camera, flips the vertical direction (Blender counts from the bottom, the studio from the top), and writes `anchors.json`. The studio then draws "781 ns" in the right place.

The look test already does this for the centres of four objects in shot 1. The full script must also check, for every frame: the whole outline of each important object, that it is in front of the camera and not cut off, and that no building hides it. The studio checks the label boxes against each other.

### 5.5 Commands
Look test (already run successfully, 15 seconds):
```bash
mkdir -p renders/blender/look-test    # run from video-engine/
systemd-run --user --scope -q -p MemoryMax=3G -p MemorySwapMax=0 choom -n 1000 -- \
  blender -b --factory-startup --python-exit-code 3 -P spikes/blender-t080/look_test.py -- \
  16 100 40,66,81,97 renders/blender/look-test/city
```
Full render (script to be written), same wrapper:
```bash
blender -b --factory-startup --python-exit-code 3 -P blender/t080/build.py -- --mode preview   # half size, 8 samples, every 2nd frame
blender -b --factory-startup --python-exit-code 3 -P blender/t080/build.py -- --mode final --shot s1
```
- `--python-exit-code 3` must come **before** `-P`. Without it a broken script can still look successful.
- Everything after the lone `--` belongs to our script.
- One Blender at a time, never beside another studio job. This computer ran out of memory once from parallel work.
- Run inside the desktop session (EEVEE uses the graphics chip).
- **Continuing after a stop** does not come free with PNG files; the script must do it. Write each frame to a temporary name in the same folder, then rename it. Keep one fingerprint of everything that affects the picture: every script it imports, any asset files, `words.json`, all render settings, Blender build, graphics chip, driver and OpenGL version. On restart, keep a frame only if the fingerprint matches and its size and hash are right.

To look at it by hand: add `--save` to write `t080.blend`, open it in Blender, press Numpad 0 for the camera, Z > Rendered, then Space to play. Changes made by hand are not kept: change the script instead.

## 6. Fitting it into the studio

1. **New scene `scenes/blender-clip/`.** Shows the Blender frame as the background and draws title, labels and banner with the shared drawing code.
2. **`tools/render.mjs` passes the frame number.** It calls `await seek(t, { frame })`, where `frame` is the output frame number, or twice that number for a 15-frames-a-second draft. The Blender scene uses only `frame`. It ignores `t`, because the renderer may stretch `t` to fit the beat. The existing scenes ignore the new value.
3. **Loading.** The renderer gives the scene the full `file://` address of the clips folder. `seek` loads the image, waits for `decode()`, checks width and height, and fails on a missing or broken frame. Any page error also fails the run. It keeps one image at a time, never all 1,101. The renderer waits for `seek` inside the page, then fits the text, then takes the picture, strictly one frame after another. *The loading method is tested; the real scene must pass the tests in point 10.*
4. **`tools/lib/scene-check.mjs` needs changes:** open a `file://` page (its present blank page cannot load the frames; tested), wait for `seek` and pass it the same frame numbers and clips folder as the renderer, treat missing images and page errors as failures, switch the text checks on for this scene (they run only for scenes built on the shared drawings), and check labels against the caption and banner areas as well as each other.
5. **Prove nothing else changed.** Render one existing episode before and after: `frame_digest` must be the same. Run the full test suite.
6. **Approvals must notice a changed picture. This does not happen by itself.**
   - Each shot folder gets a versioned `clip.json`: the hash of every frame, of `anchors.json` and of any other outside file that affects the picture, plus the fingerprint from 5.5.
   - Each beat's `params` holds the clip's name, its version and the hash of its `clip.json`. `params` is the only place the storyboard's rules allow.
   - `clip-check` opens the named `clip.json`, compares it with the storyboard, and recalculates every listed hash **before rendering and before the final approval**. It refuses anything missing or different.
   - When a frame or input changes, `clip.json` is made again and the storyboard is updated, so approvals reset as today. The present check on the final MP4 stays.
7. **`clip-check` also tests:** all frames 0 to 1100 present once, 1080x1920, none black except in the dips, and the first and last frame at every cut come from the right shot.
8. **The side-edge check needs a 3D version.** `tools/lib/edge-margin.mjs` fails a video when anything but plain background touches the side edges, so a full-screen 3D picture always fails. For `blender-clip` shots, check the label layer alone, plus the positions in `anchors.json`. Other videos keep the present check. (Found while making the look pictures.)
9. **Pictures are also looked at.** Text checks cannot see a hidden phone or a dark shot, so the frame review gets frames from every shot, plus those before, during and after both dips.
10. **Tests to add:** first and last frame at every cut; the same frame asked for twice; frames out of order; a missing frame; a changed frame; draft (15) and final (30) rates; both dips at both rates.
11. **What is kept:** scripts in `blender/`, committed when the author asks. Frames in `renders/blender/`, not committed (about 2 GB).

## 7. Steps, with stops for the author

| Step | Work | Done when |
|---|---|---|
| 1. Look | Move the building that hides part of the phone, brighten the city. One still for each of the 5 shots, timed. Shot 1 as a moving 5-second clip, showing all three arrivals, the lines growing with them and three phone glows. | **Author says the look is right.** Nothing more is built before this. |
| 2. Preview | Build all five shots and the studio changes in section 6. Half-size preview with the real voice, labels and captions. | Moments match the shot list; **author watches it** |
| 3. Checks | Codex checks contact sheets of every shot against the script, the claims and the rules in section 3. Frame review as usual. | No open serious points |
| 4. Final | Render 1,101 frames, assemble, all existing checks plus `clip-check`. | All checks pass |
| 5. Phone test | Watch the final MP4 on a phone at normal brightness, once with sound and once without. Watch **every shot** in motion, above all the chart, the change from fingers to combining, and the last half-second. Look for: hook clear in the first 3 seconds, direct and bounced paths easy to tell apart, labels readable, captions and the app's own buttons not covering the action, clean cuts, no flicker, no dark bands in the sky. | Nothing on the list fails |
| 6. Choice | Author compares 2D and 3D side by side. | Author picks one, then approves it gate by gate |

Steps 1 and 2 are where the look is decided. Changing it after step 4 costs a full render.

**Only one version is uploaded.** Two near-identical videos on the channel would compete with each other. If 3D wins, T080's storyboard is switched to it and all approval gates start again. Until the choice, T080 stays out of the upload pack.

## 8. Risks

| Risk | Answer |
|---|---|
| It looks good but teaches less | Compare both with the sound on and off. The 3D version must answer "what is a finger doing?" at least as clearly. |
| Pictures say more than the sources | Rules in section 3; Codex checks frames, not only text. |
| Some shots render slower than the test | Step 1 times each one. Limit 6 s per frame; simplify above that. |
| Flicker between frames | Reflections off, fixed seed, no soft moving shadows. Check a 60-frame sample at step 1. |
| Dark bands in the sky after compression | Keep Blender's dither at 1.0; look at the final MP4 on a phone. |
| System update changes Blender | Script stops on any version other than 4.0.2. |
| Time spent on one video | Stop after step 1 or 2 if it is not clearly better. |

## 9. After the pilot

Reuse is the point. Phone, Node B, city, rail, columns, lights and camera moves go into `blender/lib/`, so a second 3D video needs mostly new animation. Good next candidates: T085 cell breathing, T081 soft handover, T077 near-far. Diagrams, message flows and timers stay in 2D: depth adds nothing there.

One video cannot prove that 3D performs better. Compare its viewed-to-the-end figure with similar 2D videos after two weeks, and decide after three 3D videos.

## 10. Codex review record (2026-12-27)

| Round | Verdict | What changed |
|---|---|---|
| 1 | Not ready, 18 points | Shot 4 now shows how a RAKE really combines; frame rule; exact echo timing; loading and approval rules; dips; HSDPA wording |
| 2 | Not ready, 1 new point | Shot 5 got its own pulse timing; pulse width added to the path test; stricter tests for the studio changes |
| 3 | **Ready after fixes**, 5 exact corrections | All five applied. Not sent to Codex a fourth time. |

Codex reviewed the plan, the look test and its frames. It has not reviewed shots 2 to 5, which do not exist yet; step 3 does that. No human 3G expert has reviewed this.
