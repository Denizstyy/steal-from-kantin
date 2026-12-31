# Steal from Kantin - procedural 3D character generator
# Run with: blender -b --python tools/generate_characters.py
import bpy, math, os
from mathutils import Vector
from math import radians

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "Characters"))
os.makedirs(ROOT, exist_ok=True)
for folder in ["Students","Teachers","Principal","CanteenWorker","Textures","Animations"]:
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)

# Shared stylized proportions; each character has unique silhouette, hair, clothing and props.
SPECS = [
("Students/Male_01","Male_01","student", "Efe", "short", "#d99b70","#2f7a63","#34404a","#24201e","#315f9b","backpack"),
("Students/Male_02","Male_02","student", "Mert", "spiky", "#f0c49a","#d56b35","#26364b","#3a2118","#d7b34a","glasses"),
("Students/Male_03","Male_03","student", "Aras", "curly", "#b97852","#4b6d9d","#493d36","#171717","#4d9a77","headphones"),
("Students/Female_01","Female_01","student", "Elif", "long", "#e8b995","#8b4568","#343a54","#5a2c20","#b85b76","hairclip"),
("Students/Female_02","Female_02","student", "Zeynep", "bob", "#d99b70","#d2a64b","#354d45","#30251f","#6b8eaa","glasses"),
("Students/Female_03","Female_03","student", "Ada", "ponytail", "#f0c49a","#548b82","#57465b","#8b5637","#d47c4b","ribbon"),
("Teachers/Teacher_01","Teacher_01","teacher", "Matematik","neat", "#d9a77e","#52677f","#333b47","#33251f","#7d2935","book"),
("Teachers/Teacher_02","Teacher_02","teacher", "Fen","messy", "#c98e68","#547c65","#39414a","#211d1b","#3c87a8","labcoat"),
("Teachers/Teacher_03","Teacher_03","teacher", "Türkçe","bun", "#e8b995","#7c4966","#443a48","#4a2c26","#b58a55","book"),
("Teachers/Teacher_04","Teacher_04","teacher", "İngilizce","shoulder", "#d99b70","#587f91","#3d4651","#6b4932","#c4a45d","scarf"),
("Principal/Principal","Principal","principal", "Müdür","silver", "#c98e68","#28394d","#222b36","#77716a","#9b2436","tie"),
("CanteenWorker/CanteenWorker","CanteenWorker","canteen", "Kantinci","receding", "#bd805c","#e8e1d2","#4b4a46","#3c2922","#b85b35","apron"),
]

def mat(name, color, metallic=0.0, rough=.55):
    m=bpy.data.materials.new(name); m.diffuse_color=(*tuple(int(color[i:i+2],16)/255 for i in (1,3,5)),1)
    m.use_nodes=True; p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=m.diffuse_color
    p.inputs["Metallic"].default_value=metallic; p.inputs["Roughness"].default_value=rough
    return m

def uv(name, loc, scale, material, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    if parent: o.parent=parent
    for f in o.data.polygons: f.use_smooth=True
    return o

def cube(name, loc, scale, material, bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(material)
    if bevel:
        mod=o.modifiers.new("Soft tailored edges","BEVEL"); mod.width=bevel; mod.segments=3
        o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return o

def cylinder(name, loc, radius, depth, material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=depth, location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    bevel=o.modifiers.new("Rounded edges","BEVEL"); bevel.width=.025; bevel.segments=2
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL"); return o

def build(spec):
    folder, ident, role, label, hair_style, skin_hex, shirt_hex, pants_hex, hair_hex, accent_hex, accessory=spec
    # Clear scene and create character collection.
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
    col=bpy.data.collections.new(ident); bpy.context.scene.collection.children.link(col)
    skin=mat(ident+"_Skin",skin_hex,0,.62); shirt=mat(ident+"_Cloth",shirt_hex,0,.78)
    pants=mat(ident+"_Trousers",pants_hex,0,.8); hair=mat(ident+"_Hair",hair_hex,0,.72)
    accent=mat(ident+"_Accent",accent_hex,0,.55); white=mat("Eye_White", "#fff4e8")
    iris=mat("Iris", "#49302a"); dark=mat("Dark_Details","#201b1a")
    shoe=mat("Shoes","#282a30"); gold=mat("Metal_Detail","#c5a45d",.65,.28)
    parts=[]
    def add(o, bone=None):
        # all meshes are collected and parented to the rig after creation
        o["attach_bone"]=bone or "spine"; parts.append(o); return o
    # Feet, legs, torso and arms are separate meshes, suitable for skinning.
    add(uv("Head",(0,1.62,0),(.29,.34,.255),skin),"head")
    add(uv("Neck",(0,1.30,0),(.105,.15,.105),skin),"spine")
    add(uv("Torso",(0,1.00,0),(.34,.39,.22),shirt),"spine")
    add(uv("Pelvis",(0,.69,0),(.29,.17,.20),pants),"pelvis")
    for side in (-1,1):
        x=side
        add(uv("UpperLeg",(x*.145,.43,0),(.13,.30,.14),pants),"thigh.L" if x<0 else "thigh.R")
        add(uv("LowerLeg",(x*.145,.17,.015),(.105,.23,.115),pants),"shin.L" if x<0 else "shin.R")
        add(uv("Shoe",(x*.145,.055,.075),(.13,.09,.22),shoe),"foot.L" if x<0 else "foot.R")
        add(uv("UpperArm",(x*.405,1.08,0),(.12,.27,.13),shirt),"upper_arm.L" if x<0 else "upper_arm.R")
        add(uv("Forearm",(x*.46,.79,.025),(.095,.23,.105),skin),"forearm.L" if x<0 else "forearm.R")
        add(uv("Hand",(x*.47,.60,.05),(.095,.105,.07),skin),"hand.L" if x<0 else "hand.R")
        add(uv("Ear",(x*.285,1.62,0),(.07,.105,.055),skin),"head")
        add(uv("Eye",(x*.105,1.67,.226),(.055,.072,.035),white),"head")
        add(uv("Iris",(x*.105,1.665,.257),(.026,.039,.012),iris),"head")
        add(uv("Pupil",(x*.105,1.665,.266),(.012,.023,.008),dark),"head")
        add(cube("Eyebrow",(x*.105,1.765,.231),(.095,.025,.025),hair,.012),"head")
    add(uv("Nose",(0,1.59,.26),(.055,.075,.055),skin),"head")
    add(uv("Mouth",(0,1.48,.245),(.075,.018,.018),dark),"head")
    # Distinct hairstyles and silhouette.
    if hair_style in ("long","bob","shoulder"):
        add(uv("HairCap",(0,1.83,-.005),(.305,.22,.27),hair),"head")
        for x in (-1,1):
            length=.72 if hair_style=="long" else .43
            add(uv("HairSide",(x*.245,1.57-length*.25,-.005),(.09,length*.68,.16),hair),"head")
    elif hair_style=="ponytail":
        add(uv("HairCap",(0,1.84,0),(.30,.20,.26),hair),"head")
        add(uv("Ponytail",(.0,1.55,-.30),(.12,.34,.13),hair),"head")
    elif hair_style=="bun":
        add(uv("HairCap",(0,1.84,0),(.30,.20,.26),hair),"head")
        add(uv("HairBun",(0,2.06,-.04),(.13,.14,.13),hair),"head")
    elif hair_style=="curly":
        for i in range(9):
            a=i*math.tau/9
            add(uv("Curl",(math.cos(a)*.22,1.82+math.sin(a)*.08,math.sin(a)*.18),(.12,.13,.12),hair),"head")
    elif hair_style=="spiky":
        add(uv("HairCap",(0,1.84,0),(.29,.17,.24),hair),"head")
        for i in range(5):
            add(uv("Spike",((i-2)*.09,1.99-(abs(i-2)*.015),.01),(.07,.17,.075),hair),"head")
    elif hair_style=="silver":
        add(uv("HairCap",(0,1.84,0),(.30,.18,.25),hair),"head")
        for x in (-1,1): add(uv("SideHair",(x*.25,1.68,0),(.08,.15,.16),hair),"head")
    elif hair_style=="receding":
        for x in (-1,1): add(uv("HairSide",(x*.20,1.78,-.02),(.12,.10,.20),hair),"head")
    else:
        add(uv("HairCap",(0,1.84,0),(.30,.19,.25),hair),"head")
        add(uv("Fringe",(0,1.76,.20),(.22,.11,.10),hair),"head")
    # Role-specific clothes and readable props.
    if role=="principal":
        add(cube("SuitJacket",(0,1.02,.195),(.61,.62,.07),pants),"spine")
        add(cube("Shirt",(0,1.12,.24),(.25,.42,.035),white),"spine")
        add(cube("Tie",(0,.99,.27),(.075,.30,.035),accent),"spine")
        add(cube("TieKnot",(0,1.19,.27),(.10,.09,.04),accent),"spine")
        add(cube("PocketSquare",(.22,1.20,.24),(.10,.06,.025),white),"spine")
    elif role=="teacher":
        if label=="Fen":
            add(cube("LabCoat",(0,1.02,.21),(.68,.62,.055),white),"spine")
            add(cube("CoatPocket",(-.19,.94,.25),(.13,.12,.02),accent),"spine")
        elif label=="İngilizce":
            add(uv("Scarf",(0,1.24,.20),(.22,.08,.06),accent),"spine")
        else:
            add(cube("TeacherCard",(.22,1.20,.23),(.13,.09,.025),accent),"spine")
    elif role=="canteen":
        add(cube("Apron",(0,.95,.245),(.48,.53,.045),white),"spine")
        add(cube("ApronPocket",(0,.80,.275),(.22,.12,.025),accent),"spine")
        add(uv("ChefCap",(0,2.00,0),(.27,.10,.23),white),"head")
    else:
        add(cube("Backpack",(0,1.02,-.235),(.42,.48,.19),accent),"spine")
        if accessory=="glasses":
            for x in (-1,1): add(cylinder("GlassesLens",(x*.105,1.66,.27),.075,.018,dark),"head")
        if accessory=="headphones":
            add(uv("HeadphoneBand",(0,1.92,0),(.32,.055,.27),dark),"head")
            for x in (-1,1): add(uv("EarCup",(x*.29,1.62,0),(.07,.12,.10),accent),"head")
        if accessory in ("hairclip","ribbon"):
            add(uv("HairAccessory",(.20,1.84,.16),(.10,.045,.045),accent),"head")
        if accessory=="book":
            add(cube("Book",(.56,.87,.04),(.20,.26,.07),accent),"hand.R")
    # Move created parts to character collection.
    for o in parts:
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
    # Humanoid armature.
    armdata=bpy.data.armatures.new(ident+"_Humanoid"); rig=bpy.data.objects.new(ident+"_Rig",armdata); col.objects.link(rig)
    bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode="EDIT")
    bones=[
      ("root",(0,0,0),(0,0,.1),None),("pelvis",(0,.65,0),(0,.85,0),"root"),
      ("spine",(0,.85,0),(0,1.28,0),"pelvis"),("head",(0,1.28,0),(0,1.82,0),"spine"),
    ]
    for side in ("L","R"):
        s=-1 if side=="L" else 1
        bones += [(f"thigh.{side}",(s*.145,.68,0),(s*.145,.35,0),"pelvis"),
          (f"shin.{side}",(s*.145,.35,0),(s*.145,.12,0),f"thigh.{side}"),
          (f"foot.{side}",(s*.145,.12,0),(s*.145,.06,.20),f"shin.{side}"),
          (f"upper_arm.{side}",(s*.30,1.24,0),(s*.42,.98,0),"spine"),
          (f"forearm.{side}",(s*.42,.98,0),(s*.46,.72,0),f"upper_arm.{side}"),
          (f"hand.{side}",(s*.46,.72,0),(s*.47,.60,.05),f"forearm.{side}")]
    for name,head,tail,parent in bones:
        b=armdata.edit_bones.new(name); b.head=head; b.tail=tail
        if parent: b.parent=armdata.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    # Parent each mesh to its intended bone with a rigid weight. This gives a valid editable humanoid rig.
    for o in parts:
        bone=o.get("attach_bone","spine")
        if bone not in armdata.bones: bone="spine"
        vg=o.vertex_groups.new(name=bone); vg.add(list(range(len(o.data.vertices))),1.0,"REPLACE")
        mod=o.modifiers.new("Humanoid Skin","ARMATURE"); mod.object=rig
        o.parent=rig
    # Keep the complete character and armature in the same Y-up coordinate
    # system used by the mesh and bone definitions. Rotating the rig here
    # also rolls the rendered character because the child meshes are authored
    # in Y-up coordinates already.
    rig.rotation_mode="XYZ"
    rig.rotation_euler=(0,0,0)
    rig.show_in_front=True
    # Keyframed base actions; gameplay-specific actions can be layered by engine state.
    def action(name, frames, pose):
        bpy.context.view_layer.objects.active=rig
        bpy.ops.object.mode_set(mode="POSE")
        for frame,phase in frames:
            bpy.context.scene.frame_set(frame)
            for bn,rot in pose(phase).items():
                pb=rig.pose.bones.get(bn)
                if pb:
                    pb.rotation_mode="XYZ"; pb.rotation_euler=rot
                    pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=bn)
        bpy.ops.object.mode_set(mode="OBJECT")
        if rig.animation_data and rig.animation_data.action:
            rig.animation_data.action.name=ident+"_"+name
            act=rig.animation_data.action
            # Blender 5 uses layered Actions and no longer exposes Action.fcurves.
            # Keyframes created by keyframe_insert already use Bezier interpolation by default.
            # Avoid the removed legacy API so this also runs on Blender 4/5.
            # Store action in a dedicated NLA track, then clear active slot.
            track=rig.animation_data.nla_tracks.new(); track.name=name
            strip=track.strips.new(name,1,act)
            rig.animation_data.action=None
    walkframes=[(1,0),(7,1),(13,0),(19,-1),(25,0)]
    def gait(p):
        v=math.sin(p*math.pi/2)*.55
        return {"thigh.L":(v,0,0),"thigh.R":(-v,0,0),"upper_arm.L":(-v*.7,0,0),"upper_arm.R":(v*.7,0,0)}
    action("Walk",walkframes,gait)
    action("Run",[(1,0),(5,1),(9,0),(13,-1),(17,0)],lambda p:{k:tuple(v*1.65 for v in r) for k,r in gait(p).items()})
    action("Idle",[(1,0),(12,1),(24,0)],lambda p:{"spine":(math.sin(p*math.pi)*.025,0,0),"head":(0,math.sin(p*math.pi)*.04,0)})
    action("Talk",[(1,0),(6,1),(12,0),(18,-1),(24,0)],lambda p:{"upper_arm.R":(-.55+abs(p)*.25,0,-.25),"head":(.035*p,0,0)})
    action("Jump",[(1,0),(5,1),(10,0),(15,0)],lambda p:{"thigh.L":(-.45,0,0),"thigh.R":(-.45,0,0),"upper_arm.L":(.8,0,0),"upper_arm.R":(.8,0,0)})
    action("Fall",[(1,0),(10,1),(20,0)],lambda p:{"spine":(.45,0,0),"upper_arm.L":(-.8,0,-.4),"upper_arm.R":(-.8,0,.4)})
    action("Sit",[(1,0),(8,1),(16,0)],lambda p:{"thigh.L":(-1.25,0,0),"thigh.R":(-1.25,0,0),"spine":(.08,0,0)})
    action("Turn",[(1,0),(8,1),(16,0)],lambda p:{"spine":(0,0,.65*p),"head":(0,0,.3*p)})
    # Export editable Blender scene and interchange formats.
    out=os.path.join(ROOT,folder); os.makedirs(out,exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.scene.render.engine="BLENDER_EEVEE"
    bpy.context.scene.render.resolution_x=640; bpy.context.scene.render.resolution_y=640
    bpy.context.scene.render.resolution_percentage=100
    bpy.context.scene.world.color=(.12,.12,.12)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,ident+".glb"),export_format="GLB",use_selection=False,export_animations=True)
    try: bpy.ops.export_scene.fbx(filepath=os.path.join(out,ident+".fbx"),use_selection=False,add_leaf_bones=False,bake_anim=True)
    except Exception as e: print("FBX exporter unavailable:",e)
    # Thumbnail camera and lighting are stored in the .blend scene.
    bpy.ops.object.camera_add(location=(4.2,2.65,7.0)); cam=bpy.context.object
    # Character geometry is authored Y-up. Keep camera up aligned to world Y
    # and view the face from positive Z so the body axis remains vertical.
    cam.rotation_euler=(Vector((0,1.02,0))-cam.location).to_track_quat("-Z","Y").to_euler()
    bpy.context.scene.camera=cam; cam.data.lens=55
    bpy.ops.object.light_add(type="AREA",location=(2.5,3,4)); bpy.context.object.data.energy=450
    bpy.ops.object.light_add(type="AREA",location=(-3,2,1)); bpy.context.object.data.energy=220
    bpy.context.scene.render.filepath=os.path.join(out,ident+"_preview.png")
    bpy.ops.render.render(write_still=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,ident+".blend"))
    print("Generated",ident,"->",out)

for spec in SPECS:
    build(spec)
print("Generated 12 character scenes under",ROOT)
