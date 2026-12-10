# Pattern Studio (local demo)

Cloud asset infrastructure can be provisioned separately using the
[asset deployment guide](../../services/pattern-studio-assets/README.md).
Provisioning does not migrate assets or change this local library.

- **Asset Library** opens a searchable SVG decoration catalog with Ornaments
  and Borders tabs. Entries come from [the asset manifest](assets/ornaments/index.json):
  `name`, `file`, `tags`, `type`, `collection`, `preview_width`, `preview_height`.
  `file` is relative to `assets/ornaments/`; borders live in `borders/` and
  ornaments in `motifs/` (one folder level, e.g. `motifs/nouveau-corner.svg`).
  Preview dimensions are screen pixels. Non-null collections appear as folders;
  opening one shows its assets with a beige Back row. Search matches name/tags
  across all collections in the active tab (all search words must match).
  - **Info** opens a second dialog with a pixel-grid preview. Color, Background,
    and a 15-250-cell longest-side slider update it live. SVG viewBox proportions
    are preserved, with grid dimensions rounded to cells. Background is preview-only.
  - **Add to project** creates a separate SVG-backed layer at the canvas center.
    Its original filled paths are saved with the project, so reopening does not
    require the catalog file. Move, scale, rotate, snap, duplicate, align, and
    invert work like text layers. Asset color and Rasterize to pixels are in
    Tool options. Undo supports insertion, transforms, color edits, and rasterization.
    Image exports contain only the final visible grid pixels.
  - Pixel brushes and Cut cannot change scalable assets until rasterized; Copy
    uses the pixel clipboard, while layer duplication retains editable vectors.
    Existing locks, hierarchy, off-canvas retention and layer memory limits apply.
    At 2000 x 2000 a second pixel/asset layer exceeds the current memory budget.
  - This iteration supports monochrome filled SVG paths/groups, transforms and
    even-odd holes. Strokes must be outlined; scripts are discarded without execution.
    External resources, event handlers, masks, gradients and other unsupported SVG
    elements are rejected explicitly.
  - Border Info displays **Repeating: Yes/No** (`repeating`, default false).
    Repeating entries with a `repeat_layout` recipe render as frames. Older
    repeating entries without a recipe remain ordinary scalable SVG assets.
  - **Floral Repeating Border** uses the exact one-pixel-per-stitch references
    in `ref/border.png` (40 x 70) and `ref/border-edge.png` (44 x 67).
    `assets/ornaments/borders/floral-repeat-border.png` is a lossless transparent atlas
    containing a complete three-flower stem cluster, a scroll diamond,
    a corner and two geometric strips. No SVG tracing or smoothing is used.
    All supplied corner cells are retained; only the two missing columns at
    the cropped horizontal arm are completed from its matching vertical arm.
    The library shows an assembled frame rather than the atlas.
    Default and maximum thickness are **40 stitch cells**, not CSS screen pixels.
    Smaller thicknesses use nearest-neighbor sampling; repeats land on whole
    cells. A native 40 x 70 edge cycle reproduces every reference cell exactly.
    Color is applied at render time. Pixel grids and recipes are saved with
    the layer, so reopening does not depend on fetching the catalog.
    Existing asset layers retain their saved artwork; re-add the border from
    the library to use a revised catalog design.
  - A repeating frame initially fits all four outer project edges. Info shows
    the project dimensions and a **Border thickness** slider.
    Changing thickness keeps preview frame dimensions fixed, including when
    no project is open, so the slider does not move during a drag.
    After insertion, the frame is freely movable, rotatable and resizable; it is not pinned to
    later project dimension changes. Ordinary resizing preserves thickness and
    changes side lengths/repeat counts. **Shift-drag a corner** uniformly scales
    thickness and the entire frame up to the asset's thickness limit; at that
    limit only frame dimensions continue growing. Existing-layer Tool options also provide
    a thickness control, which keeps the outer dimensions unchanged.
    Requested thickness is 1-1000 stitch cells, subject to the frame's dimensions
    and optional asset maximum (40 for the floral pixel border).
    Both thickness controls cap to the largest whole-cell thickness that fits
    two complete corners; Tool options show this maximum. Larger typed values
    are capped with a notification rather than resizing the frame.
    Frames must fit two complete corners in both dimensions; an error
    asks the user to reduce thickness or enlarge the frame instead of overlapping
    corners. Thickness, used paths and layout recipes persist through Undo,
    duplication, recoloring, saving, JSON backups and rasterization.
  - **Rose Repeating Border** uses the pixel-perfect 76 x 39 motif in
    `ref/border-motif.webp`, converted losslessly to the transparent
    `assets/ornaments/borders/rose-repeat-border.png` (flipped top-bottom so the inner
    line faces the frame's center). Native thickness is **39 stitch cells**.
    It packs as many complete motifs as each side can hold, distributing
    leftover length between them without stretching the roses. Neighboring
    motifs may overlap by up to **15 cells** at native size to fit another rose;
    this limit scales with thickness. The border also uses complete leaf-only
    ornaments from the same pixel source to fill
    spare space between roses or beside a single centered rose. Leaves keep
    their native proportions and may overlap neighboring motifs by up to
    15 source cells; gaps too small for a complete leaf remain unfilled.
    Adjacent sides turn clockwise with a **2-cell overlap** at native size; overlap and
    decorative pieces scale with thickness. The innermost line forms a closed
    rectangle even when gaps are added. There is no native-thickness cap.
    At 39 cells thick, each frame dimension must be at least 113 cells to fit
    a complete motif and the turn; smaller frames require thinner borders.
  - Three additional **dense folk borders** reconstruct the stitch artwork in
    the supplied JPEG charts. These are monochrome transparent pixel atlases,
    not embedded scans or smoothed traces. JPEG compression and the small third
    reference make these stitch-grid reconstructions rather than pixel-exact
    originals. Chart paper, numbering and center watermarks are not artwork.
    Find them under **SVG > Asset library > Borders**:
    - **Pomegranate Floral Repeating Border**, from `download (2).jpg`:
      50-cell thickness, 55-cell corners holding the checker fruit and paired
      tulips. The 89-cell floral/fruit spray alternates with the complete
      57-cell vase-and-scroll medallion. Both fruit clusters and all flowers
      stay together; a continuous outer rail joins the fixed corners.
      Groups retain the original nonoverlapping spacing, with three main
      groups on each default long edge.
    - **Tulip Scroll Repeating Border**, from `download2.jpg`: 42-cell
      thickness, braided corner rails, a complete 71 x 37 tulip/scroll motif
      at depth 5, and small cross separators. The inner braid is interrupted
      under each tulip, rather than drawn through its scrollwork.
      The scattered crosses in the reference's center are not tiled into the
      working area.
    - **Leaf Scroll Repeating Border**, from `download (1).jpg`: 40-cell
      thickness, extended 44-cell leafy scroll corners, a 58-cell flowering
      vine group alternating with a 41-cell central flower medallion, a
      repeating outer picket and a continuous inner rail. Complete 13 x 12
      blossoms from the same reference fill spare gaps without overlapping
      the main motifs. Main groups on long sides may overlap by up to six
      source cells, increasing the default long edge from three to five groups.
    - All three use the existing `ornament.dense` sequence rules, zero minimum
      gap and a two-source-cell preferred maximum gap. The planner chooses the
      most densely occupied complete alternating sequence, which may begin
      with either motif. Short sides use whichever complete groups fit;
      corners and rails are retained even when neither group can fit.
      If preserving a whole motif requires a larger gap, fidelity wins over
      the preferred gap. These are reusable four-sided frames, not fixed-aspect
      copies of the reference layouts. Opposite sides have matching counts.
      Resizing changes repeats and symmetric spacing, never motif proportions;
      thickness changes uniformly scale every section with nearest-neighbor
      sampling. There is no native-thickness cap.
      The Pomegranate and Tulip designs keep nonoverlapping repeat spacing.
    - Atlas coordinates and repeat rules are in `assets/ornaments/index.json`;
      the PNGs live in `assets/ornaments/borders/`. As with other pixel borders,
      the layer saves its grid and recipe, so projects remain self-contained.
  - `repeat_layout` is a configurable recipe, not automatic image recognition:
    - `thickness`: source border thickness in stitch cells (1-500).
    - Optional `maxThickness`: maximum physical border thickness in cells.
      Controls and Shift-resizing respect it; oversized canvas transforms fail
      explicitly instead of blurring or upscaling the source.
    - Optional `nativeRepeat`: source rectangle containing one unchanged
      ornament-and-separator cycle. Pixel borders stamp this complete cycle
      directly whenever no extra gap is needed, preserving every reference
      cell and the original edge phase. With added gaps, the renderer uses
      the separated motifs and geometric strips instead.
    - Alternative perimeter recipe: `perimeterRepeat` is a complete motif
      `[x,y,width,height]`, whose height equals `thickness`. `cornerOverlap`
      controls the shared depth at each turn, and `innerEdge` is the number
      of innermost source rows to replace with a continuous rectangular line.
      This recipe does not need `corner`, `edges` or a separate ornament atlas.
      Complete motifs anchor both ends of a side; leftover space is distributed
      between them (a single motif is centered). The thickness limit accounts
      for both border depth and the minimum span needed for a complete motif.
      Optional `motifOverlap` allows neighboring complete motifs to overlap by
      up to that many source cells (default zero), scaled with thickness.
      The renderer packs the maximum repeat count within that limit and shares
      the overlap evenly, without clipping or shrinking motifs.
      Optional `gapFill` (`source`, `offset`, `depth`, `overlap`) repeats a
      secondary ornament inside leftover side gaps, permitting bounded overlap
      into the neighboring motifs. Only complete ornaments are placed; all
      dimensions scale with thickness and stay inside the side's extent.
    - `corner`: `[x,y,width,height]` inside the source viewBox; rotated to make four
      corners. Optional `cornerSize` reserves additional length along each edge
      for complete corner flowers (default: `thickness`, maximum 1000 source
      cells). The floral corner uses 50 cells with a 40-cell border.
    - Optional `ornament`: `source` rectangle, `offset` and `depth` in source
      stitch cells across the border, and `minGap`/`maxGap` along the edge.
      Complete motifs scale uniformly with thickness, never with added length.
      Equal end/inter-motif gaps keep the layout symmetric about the center.
      When the maximum gap is exceeded, another motif is added if it fits with
      minimum gaps. If both thresholds cannot be met, preserving complete motifs
      and fitting the available length take priority. Short sides omit a motif
      that cannot fit; corners remain intact.
      Optional `separator` (`source`, `offset`, `depth`) places a complete
      secondary motif between every group and at both ends, with symmetric
      spacing. The floral design uses scroll diamonds between three-flower
      clusters and corner flowers, preserving its original 70-cell sequence.
      Optional `dense: true` packs the most complete alternating motifs that
      fit, allowing either flowers or scrolls at the ends. Short sides that
      cannot fit a flower cluster pack multiple complete scrolls instead of
      leaving a single scroll surrounded by empty space. Artwork never stretches
      or clips to increase density. The floral pixel border enables this option.
      Optional `edgeCuts` (up to eight non-overlapping `[start,depth,length,height]` rectangles
      in source stitch cells) interrupt only geometric strips under a motif.
      The middle flower breaks the outer scallop, as in the reference; the
      inner rails remain continuous at their original depth.
    - `edges`: up to eight strips, each with a `source` rectangle, `offset`,
      `depth`, and `mode` (`repeat` or `stretch`). Repeat phase is anchored at
      both corners and grows toward the center; partial edge tiles are clipped
      only at the center seam. Stretch strips span the remaining edge length.
      These geometric strips operate independently of floral motif spacing.
      Optional `phaseAfterCut` restarts a repeat at that source-cell phase
      after each ornament cutout. The floral scallop restarts one cell into
      its four-cell tile, matching the reference after the middle flower.
      Omit `ornament` for geometric-only borders. Different corner/strip/motif
      designs can share the renderer by changing recipe rectangles and gaps.
    - Corner-based recipes can also declare `gapFill` with `source`, `offset`,
      `depth` and `overlap`, as for perimeter borders. Fillers are placed only
      after whole ornaments and separators have been positioned. They scale
      with thickness, remain inside the available side length, and never
      require clipping a main motif. Use zero overlap for strictly disjoint
      fillers; gaps smaller than a full filler remain empty. There is a limit
      of 8,192 fillers per side.
    - Optional `longSideOverlap` permits bounded overlap between complete
      alternating groups on the longest two edges (all four for square frames).
      It requires `ornament.dense`, a separator and zero `minGap`, and must be
      smaller than either group's width. Overlap is used only when it fits more
      main groups than the original spacing; equally many groups retain their
      original spacing. Corners, motif sizes and shorter-edge spacing remain
      unchanged. The limit scales with thickness and persists in saved layers.
      Re-add an existing border from the library to pick up a revised recipe.
    - Source rectangles use original viewBox units (one unit per cell for PNG
      grids; SVG units for vector assets). Offsets, depths and gaps use source stitch
      cells and scale with thickness. Invalid/out-of-bounds recipes and excessive
      repeat counts fail explicitly before unbounded rendering/allocation.
      Pixel sections reuse a cached monochrome canvas with nearest-neighbor
      sampling. Whole-cell strips use cached pattern fills instead of drawing
      each tiny repeat separately. Axis-aligned frame readback covers only the painted margins,
      not the empty central rectangle.
  - Non-repeating borders can declare `breakpoints`, for example
    `[{"axis":"x","position":0.5},{"axis":"y","position":0.5}]`.
    Coordinates are fractions of the original SVG viewBox, strictly between
    0 and 1. Up to eight unique cuts are supported. Decoration uniformly scales
    to fit the current dimensions using the original SVG aspect ratio.
    Only surplus width/height is shared
    equally among cuts on that axis. A narrow cross-section at each cut stretches
    into a connector; surrounding decoration is translated, not enlarged. Empty
    cross-sections simply become more empty space. An axis without cuts scales
    normally. Choose cuts through straight lines or blank space, not curved detail.
  - For breakpoint borders, **Size** sets initial dimensions and resets the
    independent **Width/Height** fields (1-2000 cells). Corner handles and numeric
    layer dimensions use the same SVG-relative fit. Shift-drag a corner to
    preserve proportions. Identical final boxes produce identical detail
    regardless of preview size or previous resizes; the preview's stored base
    dimensions are retained only for compatibility, not used as a scale limit.
    Source paths, cuts and base dimensions persist through saving, duplication,
    recoloring and Undo. Canvas/grid transforms still scale the entire design.
    Rendering reuses cached SVG paths and clipped sections, without generating
    a new path for every added stitch.

- **Delete** removes selected layers/folders, including folder contents, in one
  undoable action. Editable fields and dialogs keep their normal Delete behavior.
  Locked layers and deletion of the last pixel/text layer remain protected.
- **Cursor** highlights the active layer for movement without painting or
  resize/rotation handles. Drag inside the highlight to move; release saves the
  move as one undoable action. Arrow keys nudge one cell (Shift: ten cells).
  Existing layer locks, snapping and off-canvas retention apply to pixel, text
  and asset layers. Select another layer in the layer panel to move it.
  With several nonempty layers selected (Ctrl/Cmd-click), Cursor shows
  one combined frame with an outline per layer and moves them all together as
  one undoable step; every selected layer must have its position unlocked.
  Empty layers show no canvas selection until something is painted on them.
  **Move** remains the separate viewport-pan tool; Space-drag pans with Cursor.
- **Ctrl/Cmd+I** inverts RGB colors on all
  selected layers and folder contents, including off-canvas pixels. Transparency,
  opacity and blend modes remain unchanged; text stays editable with an inverted
  text color. Color/full locks block the whole action. Undo restores the colors.
- With Paint, Eraser, Dodge, Burn or Sponge, **Shift-click** connects the previous
  changed stroke's endpoint to the new point using the current brush size/settings.
  The endpoint is reused only for the same tool, layer and project. The connecting
  line and any continued drag form one undoable stroke.

[Pattern Studio](index.html) is a dependency-free JavaScript
pixel-art / tapestry crochet editor for tablet and desktop viewports (768px+).
Serve the repository over HTTP (localhost) or HTTPS; no build or backend is needed.
The existing Pages publishing workflow includes the tool automatically.
The editor loads the shared site stylesheet for its Warbler/Sabbath Black fonts,
gold text, forest-green texture, and dark panels. The right-hand dock contains
tool options, layers, and a magnifier button for zoom controls.

- Create new opens a dialog with Blank canvas and Reference image tabs: start
  a blank canvas with 1-2000 columns and rows, or upload a reference image.
  The existing four-million-layer-cell memory budget remains: a 2000 x 2000
  grid allows one pixel/text layer and no off-canvas pixels; smaller grids
  allow more layers. Folders do not consume pixel-layer capacity.
  JSON backup imports accept up to 96 MB to accommodate the larger grids.
  Uploaded references remain limited to 500 pixels on their longest edge;
  grid resolution is independent. Export images retain their 5000px-side limit.
  Use Left/Right arrows or Home/End to switch focused tabs.
  Blank projects need no image; internally a
  transparent backing keeps them compatible with existing backups and transforms.
- In Reference image, **Estimate a painted grid from this image** is opt-in.
  Leave it unchecked for the original manual-painting flow. Checked uploads
  stay in the dialog until **Create editable pattern** is confirmed; cancelling
  does not change or save the open project.
  - The preview shows the reference and estimated pattern. Width and height
    sliders/numbers preserve the image ratio, up to 2000 cells on the longest
    side, and show the total stitch count.
  - Maximum colors is a hard cap of 1-32, not a target: flat images and similar
    shades may need fewer colors. Fine-tuning includes blended-edge reduction, shade merging, minimum
    block size, minimum stitches per color, brightness, contrast, and image
    smoothing. Disable block cleanup to keep single-stitch accents.
  - Estimated image colors, Custom mix, the top five brand lines, and all other
    catalog lines are available as previews. Scores, usage weights, distinct
    yarn assignment, and custom-mix provenance use the editor's existing
    matcher. The color list includes stitch counts, not yardage.
  - Confirmation creates painted, manually editable cells while retaining the
    reference and original estimated colors. A chosen yarn line stays a
    view-only preview, just as in existing projects. It is not baked into the
    source colors. A catalog-load error is shown with a Retry button; estimated
    image colors still work without the catalog.
- Upload PNG, JPEG, WebP or GIF (20 MB maximum; animated images use a still frame),
  or try the built-in sample. The stored reference is resized to a longest edge
  of at most 500 pixels.
- Line placements use small, hollow endpoint handles so the final pixels remain
  visible. The line itself has no highlight; its invisible drag area and the
  endpoints' larger invisible hit areas remain available for moving/adjusting.
- The icon toolbar uses one square dropdown per group: Drawing (Cursor, Paint,
  Bucket fill, Eraser, Line, Shapes), Color adjustments (Dodge, Burn, Sponge),
  SVG (Text and Asset Library),
  Canvas (Move, Color sampler, Grid size, Crop), Selection/clipboard
  (Select, Copy, Paste, Cut), and History (Undo, Redo) groups.
  Hover or keyboard-focus a group to see its selected tool, or its category
  name if no tool in that group is selected. Individual tool descriptions appear
  after hovering or focusing for more than one second.
  Arrow keys navigate entries; Escape closes the dropdown and returns focus.
  The selected tool highlights its group. The toolbar stays on one row and
  scrolls horizontally when space is limited; dropdowns are not clipped by it.
  Invert remains available through its keyboard shortcut, not a toolbar button.
- **Text** creates a separate editable text layer, marked **T** in the layer
  list. If the active layer is already text, the tool reopens its options;
  **New text layer** creates another. Tool options contain a multiline text
  field, a font dropdown populated from [the font catalog](assets/fonts/index.json),
  font size in cells (1-500), and text color. Enter inside the text field adds
  a line. Each font name in the picker, including the selected name, previews
  its actual SVG glyphs at a uniform 20px lettering height, without font-metric
  whitespace. Use arrow keys to browse, Enter to select, and Escape
  to close the picker.
  Text is limited to 1000 characters. New layers start with "Text",
  a size suited to the grid, and the selected palette color (or black).
  Vertical bounds fit the actual glyphs (rounded up to whole cells).
  Descenders expand the box only when present. Multiline baselines remain
  1.2 em apart; trailing empty lines do not add selection padding. Empty or
  whitespace-only text retains a usable box. Existing saved text keeps its
  original layout until its content, font, size, or color is edited.
  Horizontal center-alignment and snap guides use the font's fixed lowercase
  x-height, halfway between the baseline and x-height line, rather than the
  characters' combined bounds. Capitals, ascenders, punctuation and descenders
  do not change this baseline-relative center. Multiline text centers the
  lowercase-body span from its first to last painted line. The center
  follows scaling/rotation. Fonts without an x-height
  metric use their x glyph's height above the baseline.
  Editable text can move by fractional cells to align or snap this center
  exactly; its SVG is rerendered into whole stitch cells. Raster layers keep
  their whole-cell movement restriction.
  The selection box still encloses all lettering;
  edge alignment and resize/rotation pivots remain unchanged. Existing projects
  automatically update old text-center metadata when opened, without changing
  glyph paths, raster pixels, selection bounds, or transforms. The font x-height
  is saved with the layer; center calculations use it and the painted-line
  baselines rather than an older cached selection-box center.
  - The bundled fonts are read directly as SVG fonts, not substituted with
    browser/system fonts. Glyph outlines, advances, multi-character glyphs,
    Unicode normalization, and explicit kerning pairs are used. Missing
    characters display the font's fallback box and an explicit warning.
    Complex script shaping, bidirectional layout, automatic wrapping, and
    additional typographic controls are not included in this iteration.
  - Text is rendered into stitch/pixel cells, with half-covered cells counted
    as painted. Original SVG outlines remain stored separately: changing font
    size, scaling a corner, or rotating regenerates the cells from vector paths
    rather than enlarging an old bitmap. Very small text may lose fine details;
    increase font size or grid resolution to preserve more of the lettering.
    The font-size value is the base em size; corner scaling is an additional
    transform and does not rewrite that value.
  - Select its layer to edit the text again. Drag the box to move, its corners
    to scale, or just outside a corner to rotate; arrow keys and snapping work
    as for painted layers. Moves/scales/rotations are pending placements until
    Enter, click-away, or switching tools commits them; Escape cancels them.
    Text changes update live and are undoable. Canvas resize, extension, mirror,
    rotation, crop, and alignment also preserve/rebase the vector text.
    Text outside the canvas remains editable but is not exported.
  - Text participates in folders, multiselection outlines, duplication,
    visibility, opacity, blending, compositing, previews, yarn suggestions,
    project saving, JSON backups and image exports. Saves include the used SVG
    outlines so saved text renders without re-fetching its font; changing its
    content/font requires the relevant catalog font to remain available.
    These are text-backed raster-stack entries, not a separate flattened image.
  - Paint, erase, adjustment brushes and pixel pastes cannot modify editable
    text. **Rasterize to pixels** explicitly converts it to a normal layer;
    Undo restores text editability. Copy produces a normal pixel clipboard
    image; Cut does not erase editable text. Delete removes its layer.
    Full/color/transparency locks block text edits; position locks block
    geometric transforms and font/size changes. Hidden text cannot be edited.
  - A text working box is limited to four million cells and 8192 cells per
    side, with up to one million characters of glyph-path data per text layer.
    Generated cells also obey the existing aggregate layer-cell budget.
- Tool settings appear in a fixed right-hand panel inside the canvas frame,
  above the layer list, rather than below the toolbar. Only one settings panel
  is visible at a time: choosing Grid, Crop, or a drawing/selection tool replaces
  the previous panel. The panel scrolls internally when needed and stays put
  while zooming or panning, without resizing the canvas viewport.
  Tools without settings show their icon and tool name.
  **Tool options** and **Layers** each start expanded. Click their heading/caret
  (or focus it and press Enter/Space) to collapse to a single line and reopen.
  On short screens the sidebar also scrolls, preserving space for usable layer
  rows and their drag targets rather than shrinking the list out of view.
- With Reference off, empty cells show an 8-screen-pixel gray checkerboard so
  white paint is distinguishable from transparency. It is display-only:
  exports, source pixels, reference sampling, and yarn comparisons are unchanged.
  The checkerboard remains anchored to the board and stays the same screen size
  as you zoom. Reference-on and sampling/cropping retain their white backing.
- Gridlines appear only when each cell is at least 6 CSS pixels wide and tall,
  with sufficient bitmap resolution as well. Below that threshold, only the
  pixel colors are drawn, preventing dense antialiased lines from muting colors.
  Gridlines return automatically when zoomed in; unchecking Gridlines still
  disables them at every zoom. Crossing the threshold invalidates the old
  raster immediately, so stale gridlines are not stretched while zoom settles.
- **Dodge / Burn / Sponge** are square-brush color adjustments on the active
  pixel layer; they do not alter the reference or require a selected palette color.
  Dodge lightens and Burn darkens with **0–100 Intensity** and a
  **Shadows / Midtones / Highlights** tonal range (default Midtones, intensity 50).
  Shadows/highlights use luminance-weighted falloff; midtones peak at middle
  luminance. These are predictable RGB adjustments, not an exact Photoshop
  exposure simulation. Sponge offers **Saturate / Desaturate** plus 0–100
  intensity, adjusting HSL saturation while preserving hue/lightness; neutral
  gray stays neutral when saturating. Each tool has its own brush size (1–20 cells)
  and remembers its settings during the current visit.
  Only existing painted cells inside the canvas are affected. Transparency and
  position locks permit recoloring; painted-color/full locks block it. Hidden
  layers/folders cannot be edited. A pixel is affected once per pointer stroke,
  even where brush stamps overlap; release and brush again to build the effect.
  Keyboard Space/Enter applies one stamp. Each changed stroke is one undo step;
  adjusted colors persist in saves/backups and participate in exports and yarn
  recommendations without automatically expanding the manually managed palette.
- Paint, Eraser, Dodge, Burn and Sponge show a grid-aligned hover outline of
  their exact brush footprint. A size-4 brush previews a 4 x 4 square, with
  even sizes biased right/down exactly as painting is. Eraser also supports
  brush sizes from 1 to 20 cells. The white/dark outline stays readable over different colors,
  follows zoom and scrolling, and clips to the canvas at its edges.
  It hides outside the canvas, during pan/crop/placement, and on touch release.
  This display-only overlay never changes pixels, saves, undo history or exports.
- Press **]** to increase brush size by one cell or **[** to decrease it
  (1–20 cells). This updates the active brush/line/shape outline width and its
  controls immediately, including any hover preview. The shortcuts also work
  with Tool options collapsed or its heading focused; reopening shows the
  updated size. Text inputs, menus,
  dialogs, cropping and modifier-key combinations are left alone.
- Layers are listed top-first, with an isolated thumbnail, inline editable name,
  visibility toggle, and selected-row border. The visibility eye is an unfilled
  outline: beige when visible, light gray when hidden, with no button background.
  The inline name editor fits its text, growing as you type up to the available
  row width; the remaining row space selects the layer rather than editing its name.
  The reference stays underneath the composite and is never listed as a layer.
  Painting, fill, erasing,
  shapes, lines, and clipboard edits affect only the active pixel layer;
  exports, project previews, and yarn recommendations use the visible composite.
  - Select a layer by its thumbnail, row, or name. Its painted bounding box
    becomes a canvas selection; an empty layer selects the entire grid.
    Drag its border to move, its small corner markers to resize, or the area
    just outside any corner to rotate around the center. A curved-arrow cursor
    indicates the invisible rotation zones; the separate rotation knob and
    on-canvas dimension label are omitted. Rotation zones can also be focused
    with Tab and adjusted with arrow keys. Numeric dimensions and rotation
    remain available in Tool options, as with pasted content.
    Enter/Apply commits and Escape cancels. Layer pixels outside the board are
    preserved, but hidden in the editor and omitted from the canvas export.
    Choose a drawing tool to finish this selection and resume painting.
    Move and Space-drag continue to pan the viewport.
  - Hold **Ctrl** (or **Cmd** on Mac) while clicking a row, name, grip, or
    thumbnail to add/remove it from the selection. At least one item remains
    selected. A normal row/thumbnail click selects only that item.
    Each included pixel layer has its own overlapping canvas outline, including
    nested contents of selected folders, even when folders are collapsed.
    Transform handles remain on the active pixel layer only; other outlines
    are display-only and do not intercept pointer input.
    All selected rows are highlighted; the active row has an additional inset
    border. The last added item is active, and painting and canvas transforms
    continue to affect only that active pixel layer.
    Dragging a selected item moves the selected stack items together, preserving
    order and treating a selected folder and its descendants as one group.
    Starting a drag on an unselected item switches to that item.
    Up/Down buttons and grip keyboard arrows move selected stack items.
    Footer copy/folder/trash drops apply to the entire selection; the folder
    button also groups multiple selected items into one folder at the first
    selected position. Copying a selected folder duplicates its full subtree.
    Deleting a selected folder still ungroups its children; explicitly selected
    pixel layers are deleted. Locked members or exceeded limits reject the
    entire operation without partial changes.
    Blend, opacity, and lock controls apply to all selected pixel layers,
    including descendants of selected folders. Mixed locks show a mixed state;
    clicking sets the lock for all. Mixed opacity/blend values show the active
    layer's value (or the first contained pixel layer for an active folder),
    with a mixed-value tooltip. Eye buttons toggle only their own row and keep
    the current tool and layer selection unchanged.
    Selection is preserved in saves/backups and restored with action undo/redo.
  - **Merge Layers**, right of the lock buttons, combines two or more selected
    layers into the top-most selected layer, which keeps its name, position in
    the stack, locks, blend mode and opacity. Upper layers win where cells
    overlap; off-canvas pixels are kept, and text/asset layers become pixels.
    If the selected layers' blend modes or opacities differ, a dialog offers
    **Use top layer's blend mode** or **Render blend modes**. Render bakes the
    on-screen colors (including visible layers below) into the merged layer and
    sets it to Normal at 100%. Hidden or fully locked layers, or a top layer
    with a color/transparency lock, block merging. Undo restores the layers.
  - **Render blend** (two-circles button beside Merge) bakes each selected
    layer's blend mode and opacity into its colors, then sets it to Normal at
    100%, so the on-screen appearance is unchanged. It is disabled when every
    selected layer is already Normal at 100%, or any is fully/color locked.
  - Six alignment buttons below the locks align **left / vertical center / right**
    or **top / horizontal center / bottom** to the painted bounds of the
    **bottom-most selected nonempty pixel layer in stack order**, which stays put.
    Selected folders recursively include their pixel layers; duplicates are
    ignored. Empty layers are ignored, including when choosing the anchor.
    Fewer than two participating layers shows a small **Select multiple layers**
    warning that dismisses after 3.5 seconds.
    If exact centering would require half a cell, a confirmation dialog lets the
    user cancel or approve nearest-cell rounding, with ties toward right/bottom.
    Alignment is atomic and undoable. Position/full locks block the operation
    only if a locked layer would actually move; a locked stationary anchor is fine.
  - **Snapping**, checked by default beside Reference and Gridlines, magnetically
    aligns a dragged layer's edges or center axes to the canvas or other visible,
    nonempty pixel layers (including visible folder contents). Red guides show
    the detected metric within 3% of canvas width horizontally or height
    vertically, independent of zoom. Each axis uses its nearest compatible metric.
    Continue dragging beyond this distance to release the snap. Guides disappear
    when the drag ends or is cancelled; they are never painted or exported.
    Snapping only affects pointer moves, not resizing, rotation or arrow-key
    nudges. It preserves whole-cell translations, skipping exact center matches
    that would require half a cell. Turning it off leaves movement unrestricted.
  - Layer moves now retain pixels at negative or beyond-board cell coordinates,
    including fully off-canvas layers. Dragging selection borders or using arrow
    keys can move beyond every canvas edge. Selection outlines/handles extend
    past the grid; layer thumbnails include hidden pixels. Moving the layer
    back reveals its original colors. Layer resize/rotation also retains the
    transformed off-canvas raster. Copy, Cut, Delete, duplication, history,
    IndexedDB saves and JSON backups include these pixels.
    The canvas is the fixed export window: composites, PNG/WebP/JPG, home previews,
    and yarn recommendations include only the board area.
    Off-canvas pixels count toward the existing four-million-layer-cell budget;
    transform/clipboard working bounds are limited to four million cells to
    prevent very large sparse selections from allocating unbounded memory.
    Whole-board extension, mirror, rotation, resize and crop rebase preserved
    outside coordinates with the board. Crop still removes in-board pixels
    outside its chosen area, as before; Undo restores the original board.
  - Checkerboard locks transparency: only existing painted cells can be
    recolored, and they cannot be erased. Brush locks painted colors: only
    transparent cells can be painted. Arrows lock layer transforms, not painting.
    The padlock blocks both pixel editing and transforms; its row badge replaces
    the other lock badges. Selecting both pixel locks blocks all pixel editing.
    Hidden layers/folders must be shown before editing their pixels.
  - The page button creates a blank layer above the selected sibling or inside
    the selected folder. The folder button creates a top-level folder.
    Drag the grip or any unused row space with mouse, pen, or touch to reorder.
    Clicking unused space without dragging selects the layer. The name editor,
    visibility eye, and thumbnail/folder controls retain their normal actions.
    A solid insertion line marks the exact drop position; dropping onto the
    middle of a folder highlights it and inserts the layer as its first child,
    expanding that folder. Dragging a folder moves its entire group.
    Drag a child to a top-level row, the left gutter beside another child, or
    the empty space below the list to ungroup it. The left gutter moves an item
    up one folder level; the empty space moves it to the root.
    Folders can be nested, but cannot contain themselves or their ancestors.
    Nested rows are indented by depth, and hiding/collapsing a folder affects
    all its descendants. Nested folders pass their pixels through in stack order.
    The list auto-scrolls near its upper/lower edges; Escape or releasing outside
    the list and footer targets cancels the drop. Fully locked layers cannot be dragged.
    Keyboard alternative: focus a grip, use Up/Down to reorder siblings,
    Left to ungroup, or Right to enter the nearest preceding folder.
    Click a folder's arrow to expand/collapse it. Up/down footer buttons also
    reorder siblings. Grouping and reordering are saved and undoable.
    The trash button deletes the selected layer, except the last pixel layer or
    a fully locked layer. Deleting a folder promotes its children to that folder's
    parent without deleting their pixels. These edits are undoable.
  - The footer icons also accept dragged layers and highlight before release:
    trash deletes the dragged layer (not a different selected layer); the page
    icon duplicates it immediately above the original in the same folder as
    **[name] copy**, including independent pixels, locks, visibility, opacity,
    and blend mode; the folder icon wraps it in **[name] folder** at the original
    stack position. Wrapping an already-grouped layer creates a nested folder.
    Copy/wrap targets accept layers and folders; dropping a folder onto trash uses
    the non-destructive ungrouping behavior above. Names are shortened only if
    needed to retain the suffix within the 80-character name limit.
    These actions honor layer-count/cell limits and last-layer/full-lock guards,
    are undoable/redoable, and persist in saves and backups.
  - All 27 blend modes are implemented from
    [the supplied mathematical guide](ref/photoshop_blend_modes.md), including
    per-channel modes, whole-pixel Darker/Lighter Color, and W3C-style Hue,
    Saturation, Color, and Luminosity. Computation uses normalized, stored
    (gamma-encoded) RGB, with rounding only for the final 8-bit raster.
    Soft Light and the non-separable modes follow the guide, not a claim of
    bit-for-bit equivalence with Photoshop's proprietary implementation.
  - Opacity is adjustable from 0-100% for each pixel layer and is undoable.
    Alpha is composited correctly even when lower layers are partially
    transparent. Dissolve uses a deterministic hash of the layer ID and cell
    index: the same pattern appears in the editor, saved previews, and exports,
    without flickering during zoom or redraw. At 100%, Dissolve is Normal;
    at 0%, the layer contributes nothing.
    Folders pass their children through; they do not have isolated group modes.
    The reference is never a blend backdrop, and layer thumbnails show the
    unchanged source pixels rather than a baked blend.
  - Native PNG/WebP exports retain composite alpha; JPG composites it onto the
    chosen export background. Yarn recommendations use the composite's
    appearance on white, without the reference. Yarn-color previews/exports
    replace painted cells with opaque yarn colors (a stitch is opaque).
    Source palette colors remain editable and no blend is baked into them.
  - Existing version-1 projects migrate to a single layer when opened. Version-2
    saves/backups preserve layer pixels, names, visibility, locks, folders,
    selection, opacity, and blend choices, plus a flattened compatibility preview
    on white. Actual saved-project thumbnails are rendered from the full layers,
    retaining alpha over the faded reference. Older layer saves with no opacity
    field default to 100%.
    Whole-project resize/crop/add/mirror/rotate edits transform every pixel
    layer (including locked layers) and preserve layer metadata. Per-layer
    transforms leave the reference and other layers unchanged.
  - Projects support up to 64 layer/folder entries and four million total
    raster-layer cells. Larger creations, imports, and grid resizes are rejected
    explicitly rather than discarding layers.
- The start screen lists saved projects in a scrollable menu below the intro,
  with **Create new** (blank canvas or reference image) at the top and projects newest
  first. Each row's background is the project preview (painted cells over a
  faded reference) scaled to the row width without stretching, showing the
  horizontal slice with the most painted cells. Click a row to open it; its ⋮
  menu offers Download and Delete. Try a sample and Import project backup are
  below the list.
- The top-right File dropdown contains Back to projects, Download project, and Export
  pattern. It is hidden until a project is open. Selecting an action,
  clicking/tapping outside, or pressing Escape closes the dropdown.
  Back to projects finalizes pending placements and saves before returning to
  the start screen. A failed save warns before allowing unsaved work to be discarded.
- The Canvas dropdown beside File edits the whole pattern; each change is one
  undo step:
  - Add column left/right and Add row above/below add one blank line of cells.
    Add multiple columns/rows opens a small dialog for a count and side. Grids
    are limited to 2000 cells per side.
  - Mirror horizontal flips left-right across the central vertical axis; Mirror
    vertical flips top-bottom. An odd center column/row stays in place.
  - Rotate right/left turns the pattern 90 degrees.
  - Adding cells never resamples or moves the reference image: new cells sit
    on blank white board space beyond it, so the original work and the
    reference's aspect ratio are preserved. Mirror and rotate flip or turn the
    reference's exact pixels along with the grid. Cropping a padded board
    bakes any blank space inside the crop into the new reference.
- The Layer dropdown, between Canvas and File, mirrors or rotates only the
  selected layers (selected folders include their layers). Each layer flips or
  turns 90 degrees around the center of its own painted bounds, including
  off-canvas pixels; empty layers are skipped. Text and assets stay editable.
  When a quarter turn would land on half cells, wide layers snap up-left and
  tall layers snap down-right, so Rotate left exactly reverses Rotate right and
  four turns return a layer to its start. Position or full locks on any
  selected layer block the action. Each use is one undo step; the reference
  image is not changed.
- Paint by click, stylus, or drag, use connected four-neighbor bucket fill,
  or erase individual cells. Arrow keys and Space
  provide keyboard painting. Undo/redo includes strokes, fills, and grid resizing.
  Use Ctrl+Z to undo and Ctrl+Shift+Z to redo (Command on Mac), or the toolbar
  buttons. Shortcuts leave text/form editing and open dialogs alone.
- Line draws from the starting cell to the cell where the drag ends. It remains
  a floating preview: drag either endpoint dot to refine it, or drag the line to
  move it. Selecting/adding a palette color recolors the entire preview.
- Shapes offers Rectangle, Circle/Oval, Triangle, and five-point Star, with
  Outline or Filled styles. Drag out a shape, then resize its corner handles or
  enter Width/Height (1-2000 cells). The rotation handle or Rotation field
  (0-359 degrees clockwise) rotates around its center. Equal width/height makes
  the oval a circle in grid coordinates. Style, shape, and palette color remain
  editable until placement is finalized.
- Pencil, Line, and outline Shapes each remember their own width (1-20 cells),
  set with the slider or number field in the Tool settings panel (labelled Brush
  size, Line width, or Outline width). The pencil uses a square brush centered on
  the cell (even sizes extend right/down); lines stamp that brush along their
  path; outlines grow inward so the shape keeps its size. Changing Line/Outline
  width updates the floating preview before it is placed. Filled shapes hide the
  control. Widths are kept in this browser's local storage.
- Select highlights an inclusive rectangular section with a dimension label.
  Use Copy then Paste, or Ctrl/Cmd+C and Ctrl/Cmd+V, to create an independent,
  floating duplicate at the visible view center. Pasted sections retain the
  copied colors; empty cells leave existing paint underneath intact. Move,
  resize (nearest-neighbor), or rotate the duplicate like a shape. The clipboard
  is local to this editor tab, supports repeat pastes and different projects,
  and resets on reload; it does not read or write the device's system clipboard.
  Text/form fields retain their native clipboard shortcuts.
- Cut (scissors icon or Ctrl/Cmd+X) copies the selected section and clears the
  original grid cells to transparency, revealing the reference if enabled.
  Paste places the cut section using the same adjustable preview as Copy.
  Cutting is one undo step; Undo restores the removed pixels without clearing
  the clipboard. Cutting an already-empty selection creates no undo step.
- Delete removes selected layers rather than clearing selected pixels.
  Use Cut or Eraser to remove pixels without deleting the layer.
- Click away from a floating line/shape/paste inside the pixel-grid viewport
  (on the grid or the empty area around it) to finalize it, or use Apply
  placement. Clicking away on the canvas places it without starting a second
  drawing on the same click. Scrollbars, Space-drag panning, zoom, the palette, placement settings,
  and controls outside the viewport leave it adjustable, so you can scroll to
  make edits beyond the visible area (choosing another tool still finalizes
  it). Each finalized placement is one undo step. Cancel,
  Escape, Backspace (for a line, shape, or paste), or Undo while adjusting
  discards only the preview. Arrow keys move a
  focused placement or adjust a focused handle (Shift moves farther); Enter
  applies when the canvas or a handle is focused. Space/Enter on a grid cell
  starts a keyboard line, shape, or selection with its end/corner handle focused.
  Pixels outside the grid are clipped, not wrapped. Exports, backups, grid
  resizing, cropping, and project switching finalize pending placements first.
  Autosave stores finalized paint, not editable previews; leaving with a
  preview still open triggers the unsaved-work warning.
- Scale the display from 35% to 800% of fit-to-frame (100%) using the +/- buttons
  overlaid at the bottom-right inside the canvas window, above its scrollbars,
  with Ctrl/Cmd + `+`/`=` and Ctrl/Cmd + `-`, or with Ctrl/Cmd + mouse wheel or a
  trackpad pinch over the canvas (zooms toward the pointer). These replace browser
  page zoom while a project is open.
  Scroll horizontally/vertically with extra space beyond every canvas edge:
  the outermost row or column can reach the center of the viewport, including
  while zoomed in. Zooming out to 35% makes the canvas smaller than its frame.
  Zoom preserves the view center and does not alter the grid, saved
  painting, undo history, or export dimensions. Opening a project resets to
  centered 100% fit. Crop mode temporarily uses a fitted view without extra margins;
  cancelling restores the previous zoom and scroll position.
- Select Move to drag the zoomed canvas within its frame using touch, a stylus,
  or a mouse, without painting. Arrow keys pan too (Shift moves farther).
  Move only changes the view, not the pattern or undo history. Choose Paint to
  draw again; touch painting suppresses native scrolling on the canvas.
- With any tool, hold Space while the pointer is over the canvas window and drag
  to pan, like Move. It never paints, samples, starts a placement, or counts as a
  click-away, so a floating line/shape/paste stays adjustable. When the keyboard
  cell cursor is active on the canvas, Space keeps painting/sampling that cell.
- Row and column numbers frame the grid in knitting-chart order: columns count
  right to left and rows bottom to top, with odd rows on the right and even rows
  on the left. The bands hug the grid and stay pinned to the edges of the canvas
  window while zoomed in, and the labels grow and shrink with zoom (showing every
  Nth number when cells are too small to label each one). They are hidden while
  cropping.
- New projects start with an empty palette (existing projects keep their colors).
  The collapsible Palette menu overlays the bottom-left inside the canvas window;
  its closed state shows the selected color. Open it to select project colors
  or use Add color. Select a swatch and use the trash button to remove it from
  the palette without changing painted pixels. Another remaining swatch is
  selected automatically; removing the last color leaves the palette empty.
  Palette removals autosave and can be re-added manually or with Color sampler.
  It stays in place while the canvas scrolls; Escape or
  clicking/tapping outside the menu closes it.
  Palette and zoom controls are hidden until a project is loaded.
  Add up to 32 colors manually or choose Color sampler. Sampling temporarily
  hides gridlines and painted cells and shows the full-opacity reference, even
  if Reference is unchecked. An eyedropper cursor and live hex/swatch preview
  follow the pointer; clicking/tapping adds and selects the reference color
  without painting. Repeated colors reuse the existing swatch.
  Transparent reference pixels are sampled over white, as displayed.
  Choose Paint or another tool to restore the normal display; reference/grid
  checkbox preferences are preserved. Arrow keys and Space/Enter also sample
  at the selected cell's center. Painting requires a selected palette color.
- The grid-size toggle exposes a 4-2000 cell longest-side slider and a typed
  numeric field. Decimals always round down before range validation; letters
  (including exponent notation), non-numbers, and out-of-range values show an
  inline error. Enter or Apply size commits valid input; invalid input restores
  the previously applied value without changing the pattern.
  Applying it nearest-neighbor resamples existing paint;
  row/column counts round to whole cells while the canvas retains reference proportions.
- Crop overrides the reference proportions with Free form, 1:1, 3:2, 4:3, or
  16:9. A bordered frame and translucent black excluded area preview the crop;
  drag the frame to move it or drag a corner to resize. Free-form Width/Height
  fields work independently, and presets have a Size slider and ratio-locked
  corner handles. Presets snap to whole-pixel multiples for exact proportions;
  references too small for a preset show an error.
  Focus the frame and use arrow keys to move it, or focus a corner and use arrows
  to resize (Shift speeds up). Enter applies; Escape/Cancel leaves the project
  unchanged. Other editing tools are disabled until the crop is applied/cancelled.
  Applying crops the reference and resamples paint at approximately the previous
  cell density; Undo/redo restores both image dimensions and painting. Saved
  projects, sampling, grid resizing, and exports use the cropped dimensions.
- Projects autosave to IndexedDB after edits and can be reopened in Projects.
  Only the resized reference is retained, not the original upload.
  Browser saves are device/origin-specific and can be cleared or evicted;
  use Download project for portable JSON backups, then Import project backup
  to restore an editable copy. Storage failures are shown explicitly, and
  unsaved changes trigger a navigation warning where browsers support it.
- Export PNG/WebP with transparent unpainted cells, or JPG with a chosen
  background. Only painted cells are rendered, without reference or gridlines.
  Scale choices are 1/10/20 pixels per cell on the longest side, capped at 5,000px.
  JPEG is lossy; PNG is recommended for exact pixel colors.
- **Printing a chart** produces browser-printable pages (or use the browser's
  Save as PDF destination), with numbered rows and columns, gridlines and an
  optional legend. Heavier gridlines mark every five columns from the left and
  every five rows from the bottom, continuing consistently across page breaks.
  Gridlines are white over dark cells and dark over light cells; at boundaries
  between them, each side contrasts with its own cell.
  Choose A4/US Letter, orientation and margins. The default
  page's longest grid dimension is 60 cells; an approximate page count scales
  the tiles while omitting empty pages. The legend may add pages. Chart export
  is limited to 500 chart pages and 4,096 distinct rendered colors.
- **Written instructions** show an editable name for each rendered color and a
  preview of the first 20 rows; printing or downloading HTML includes all rows.
  Choose colored stitch-count blocks or named stitch counts. Row 1 begins at the
  bottom, proceeds right to left on the right side, and alternates direction on
  subsequent rows. A selectable background (white by default) fills empty cells
  and composites translucent cells. Instructions are limited to 400,000 color
  runs and 4,096 rendered colors. The reference image is excluded from all exports.

No cloud service, account, tracking, or image upload is used. AWS integration
is deliberately deferred; any future cloud saving must be opt-in with explicit
image-storage and personal-use consent. This is a manual drawing demo, not
automatic image tracing.
Avoid editing the same saved project in multiple tabs simultaneously.

For model/storage tests, serve the repository locally and open
[tests/pattern-studio.html](../../tests/pattern-studio.html). The tests use an isolated,
temporary IndexedDB database and remove it afterwards.
They cover all blend formulas against the supplied guide, alpha/opacity,
deterministic Dissolve, layer migration, locks, transforms, and persistence.
The existing 3EB approximation regression additionally needs its chart fixture
in `feature-reference` (recoverable from Git history if that folder was removed).

[blending.js](blending.js) contains the pure RGB/RGBA formulas;
[layers.js](layers.js) supplies the shared layer compositor used by the canvas,
saved previews, yarn matching, and exports. Bounded per-pass caches reuse repeated
color combinations without retaining unbounded image data.

Brush strokes, line/shape/paste previews and the keyboard cursor repaint only
the cells they touch instead of the whole canvas. Cells are drawn from a
one-pixel-per-cell layer in a single scaled draw, and after a zoom only the
tiles near the viewport are painted (the rest fill in as you scroll). While
zooming in, each step only rescales the existing canvas; the sharp
full-resolution redraw runs once zooming pauses for 150 ms (zooming far out
redraws immediately at the smaller size). This keeps
painting, placing, selecting, panning and Ctrl+wheel zoom responsive on large
(e.g. 339 x 500) grids at high zoom. Layer transforms repaint the composite so
vacated pixels reveal the correct lower layers. To measure latency, open the editor, load
`tests/pattern-studio-benchmark.js` from the browser console (for example by
appending a `<script>` tag), and run
`await patternStudioBenchmark.run({ painted: true, flush: true, moves: 60 })`
for brush strokes, or
`await patternStudioBenchmark.scenarios({ painted: true, flush: true, moves: 40 })`
for line, shape, select, move and wheel-zoom timings.
`await patternStudioBenchmark.zoomSweep({ direction: 'in' })` reports per-frame
times for a full Ctrl+wheel zoom sweep (keep the tab visible). These import a temporary
benchmark project into this browser's saved projects.

## Product-line color matching

[palette.js](palette.js) exports `findClosestColor(inputColor, palette)` for
future palette-tool integration. Pass a six-digit sRGB hex color and an array
from [yarn-palettes.json](yarn-palettes.json):

```js
import { findClosestColor } from './palette.js';

const closest = findClosestColor('#d1ccc8', palettes["Aunt Lydia's Baby Shower"]);
// '#d0cbc7'
```

The matcher converts sRGB to Oklab and chooses the smallest Euclidean distance
to approximate visual similarity, rather than comparing raw RGB channels.
It returns the original palette entry; ties keep the first entry in list order.
Inputs are case-insensitive `#rrggbb` strings. An empty/missing palette or any
invalid color throws an explicit error, including invalid entries after an
exact match. Neither the palette nor the current painting is modified.
Screen colors are approximations, not a guarantee of a physical yarn match.

## Image approximation

The initial implementation uses [color quantization](https://en.wikipedia.org/wiki/Color_quantization):
deterministic frequency-weighted farthest seeds followed by eight bounded Lloyd/k-means refinement
passes in [Oklab](https://bottosson.github.io/posts/oklab/). Perceptual lightness
and chroma distances distinguish several shades of a hue instead of treating
all reds or blues as one color. Close clusters are merged at the selected
Oklab threshold (slider value divided by 100). A five-bit RGB histogram limits
the work to 32,768 bins, independent of the number of stitches. Palette analysis
uses a separate thumbnail capped at 100px, so raising stitch resolution adds
shape detail rather than extra yarns for image grid lines and blended boundaries.
Disabling blended-edge reduction instead analyzes colors at the selected stitch
resolution, which can retain smaller accents but require more yarn colors.
The seed weighting balances frequency against color diversity so small,
distinct hues such as yellow lettering are not automatically lost to large reds.

With **Reduce blended edge shades** enabled, small clusters (up to 15% of the
largest cluster's usage) close to a color segment between two established shades
are reassigned instead of becoming extra yarns. Rare hue extremes are retained.
This is a conservative heuristic, not semantic understanding: intentional small
intermediate shades can also be removed, so disable it when those are important.
The supplied 3EB chart is regression-tested to produce three reds, yellow,
black, and white at 100, 200, and 500 cells per side, with color caps of 6, 16,
and 32. The actual matched screen shades remain approximations, not canonical
hexes or guarantees about physical yarn.

Rare colors can be reassigned to the nearest retained cluster. A separate
four-connected component pass replaces blocks smaller than the requested
size with their most common bordering color. It deliberately does not dither:
dithering can simulate gradients with alternating pixels, but creates more
isolated yarn changes. This cleanup can also remove small intentional details;
lower it to 0 to preserve those. It is not semantic object/background detection
and does not guarantee every region is at least the chosen size after cleanup.

Sampling uses a reference limited to 500px, with optional browser image smoothing.
Fully transparent sampled cells stay empty; partial transparency is composited
over white before color reduction. A fully transparent image reports an error.
Image color clustering runs in a module Web Worker, with debounced controls;
superseded workers are terminated so a slower result cannot overwrite newer
settings. No image data leaves the browser. Yarn ranking reuses the cached
catalog and the existing matching functions, not a separate scoring formula.

The pure algorithm is in [approximation.js](approximation.js), its worker is in
[approximation-worker.js](approximation-worker.js), and the disposable dialog
state lives in [import-preview.js](import-preview.js). Model tests in
[pattern-studio.html](../../tests/pattern-studio.html) cover color limits,
multi-shade preservation, transparency, block cleanup, rare colors, deterministic
output, settings validation, and aspect-locked sizing.

## Yarn match

The **Yarn** button beside Palette opens a modal dialog using
[yarn-palettes.json](yarn-palettes.json) (loaded on first open). Three sections
show the original palette and hex values, a **Custom Palette** across brands,
and ranked brand product lines with an all-lines selector. Yarn details show
available line names, swatches, hex values, and match scores; the catalog does
not include shade names, weights, fibers, or prices. Selecting a custom palette
or product line shows an original-hex-to-yarn-hex translation key underneath.

Selections are drafts until **Confirm** applies a reversible display substitution
in one undoable, autosaved edit. **Cancel** or Escape leaves the selection unchanged.
Project cells, original palette hex values, hidden/off-canvas content, editable
text/assets, and the reference image are never recolored by palette switching.
Every line is matched against the same original colors, not the previous line's
substitutions. **Keep original colors** turns substitution off. The selected line
and earlier yarn additions survive saving, backups, and reopening. If the catalog
cannot be loaded, the editor reports the error and displays preserved source colors.

While a yarn palette is active, Palette offers all shades in that product line;
Custom Palette offers the deduplicated full catalog, ordered by hue and shade
(neutrals last). The list scrolls without rendering the entire catalog at once.
The fixed catalog cannot be edited or extended. Sampling the reference chooses
the nearest available yarn shade. Painted cells retain their source hex; switching
to another line substitutes shades absent from that line, while **Keep original
colors** restores source hexes and enables the editable original palette again.
Palette switching supports undo/redo.

The dialog ranks every line for the current project and shows the top five. A
line's score works like this:

- **Per-color score.** Each color gets `100 * max(0, 1 - d / 0.3)`, where `d`
  is the Oklab distance to its yarn. This replaces a plain RGB percentage,
  which overstates some differences and understates others. Roughly, 0.02 is
  barely noticeable (93), 0.05 a close substitute (83), and 0.1 clearly
  different (67).
- **Yarn matching.** Existing exact shades in the chosen line stay exact.
  Other colors are matched to different yarns, closest pairs first; where a
  line has too few shades, extras use their nearest shade with a score of 0.
  Exact shades may share a yarn with another matched color.
- **Near-duplicates share.** Colors closer than 0.04 (nearly identical on
  screen) share one yarn instead of competing for two.
- **Coverage weighting.** The line score is a weighted average: half of each
  color's weight is equal across colors and half follows how many cells use it.
  A poor match for a background color therefore costs more than one for a few
  accent pixels, but rarely used colors still count. Unpainted palette colors
  are included.
- **Usable colors.** A color is usable when its own yarn scores 70 or more.
  Ties are broken by more usable colors, then larger lines.

Alongside the top matches, a **Custom Palette** builds a palette that ignores brand
lines: each color gets the closest yarn from all ~28,000 yarns, with the same
scoring and weighting. Distinct colors still get distinct yarns (each color
considers its 8 nearest yarns, heaviest colors pick first), and identical hexes
sold by different lines count once. Selecting it displays the mix, and the color
table lists each yarn's brand line and hex as a shopping list. Because it can
pick from every line, it normally scores at least as high as the best single
line. The trade-off is buying from several brands, which can mean different
weights and fibers.

Exports can use the substitution through **Use selected yarn colors**, or retain
source colors when unchecked. Import-time yarn previews use the same reversible
substitution. The
scoring functions (`colorUsage`, `prepareYarnLines`, `matchYarnLine`,
`rankYarnLines`, `matchCustomMix`, `closestYarn`) live in [palette.js](palette.js).
Ranking all lines takes about 30 ms for 16 colors and about 125 ms for the
32-color maximum; the custom mix adds about 15 ms.
