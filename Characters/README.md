# Character asset generation

This project contains a procedural Blender generator for the 12 named characters.

## Requirements
- Blender 4.x with bundled Python
- glTF 2.0 exporter (bundled with Blender)
- FBX exporter (bundled with Blender)

## Generate
From the repository root:

```bash
blender -b --python tools/generate_characters.py
```

The script creates `Characters/` with one folder per character and exports:
- `.blend` editable Blender scene
- `.glb` rigged glTF model with keyframed actions
- `.fbx` rigged interchange model (when Blender's FBX exporter is available)
- `*_preview.png` rendered preview

The models use procedural PBR materials and separate mesh parts parented to a humanoid armature. Animation clips generated: Idle, Walk, Run, Jump, Fall, Sit, Talk and Turn. The Turn clip can be used for left/right turning by reversing its playback direction.

## Character roster
Students: Male_01, Male_02, Male_03, Female_01, Female_02, Female_03.
Teachers: Teacher_01 (Mathematics), Teacher_02 (Science), Teacher_03 (Turkish), Teacher_04 (English).
Also: Principal, CanteenWorker.

The generated assets are not committed as binary exports by this source-only change. Run the command above in a Blender-enabled environment to produce the actual files.
