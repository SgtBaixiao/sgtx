# Bright Risograph Palette and Entrance-Only Homepage

Status: accepted (supersedes the palette and placeholder-room parts of ADR-0003)

The site moved from the Purple–Silver–Crimson collage palette to a bright Risograph-inspired palette: warm cream paper, sky/cobalt blue, sunflower yellow, tangerine orange, deep-sea navy ink, and leaf green. All visual primitives, token names, CSS classes, shadows, illustrations, and seed demo content were migrated together so no purple, metallic silver, or red visual language remains. The homepage keeps only sections a visitor can actually enter: Articles, Fengying, Letters, Write (Owner editor / visitor letter prompt), plus the editable Turntable display and the covert Secret Paper Ball. The four placeholder rooms (`音乐室`, `放映室`, `听歌记录`, `艺术工具`) and their routes were removed.

## Considered Options

- **Bright Risograph palette + entrance-only homepage (chosen)**: Matches the Owner's newer direction for a more cheerful site while preserving the handmade ticket-stub collage craft; removing dead rooms lowers clutter and makes the four real entrances the visual focus.
- **Keep the purple/silver/crimson palette and only recolor accents**: Smaller diff, but leaves heavy metallic purple surfaces and contradicts the explicit request to move away from purple/silver/red.
- **Keep placeholder rooms as atmosphere**: Preserves reference-video layout, but the rooms have no real content or functional entrance and compete with working sections.

## Consequences

- Visual tokens now live under cobalt/skysoft/deepsea/skymist/sunsoft/slateblue/tangerine/ember/leaf names; `PavementFrame` and `SilverPaperclip` were renamed to `CollageFrame` and `Paperclip`.
- Removing the placeholder routes means old URLs `/music`, `/cinema`, `/listening`, `/tools` return 404; any future room must ship with real content and a working entrance before returning to the homepage.
- Demo seed titles, covers, and E2E expectations use the new palette vocabulary.
