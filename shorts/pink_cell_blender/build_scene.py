"""Build the 4 key benchmark shots of The Pink Prison Cell Experiment in Blender 5.3 EEVEE
with real volumetric god-rays, recessed barred windows, chalk-white cel-shaded characters,
custom 2D face/tie/prop textures, and EL4CTEO toon_setup + composite bloom."""
import math
import os
import sys
import bpy
from mathutils import Vector

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(OUT_DIR, "tex")


def load_tex(name):
    return bpy.data.images.load(os.path.join(TEX_DIR, name), check_existing=True)


def mat_flat(name, col, roughness=0.55, emit=0.0):
    m = bpy.data.materials.new(name)
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = col + (1.0,)
    bsdf.inputs["Roughness"].default_value = roughness
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = col + (1.0,)
        bsdf.inputs["Emission Strength"].default_value = emit
    return m


def mat_tex(name, img, roughness=0.55, emit=0.0, scale_uv=(1.0, 1.0)):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    if scale_uv != (1.0, 1.0):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (scale_uv[0], scale_uv[1], 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if emit > 0:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emit
    return m


def add_box(name, loc, scale, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = scale
    ob.data.materials.append(mat)
    return ob


def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), seg=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=radius, depth=depth, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    return ob


def add_barred_window_recessed(prefix, loc, w, h, frame_mat, glow_mat):
    add_box(f"{prefix}_glass", (loc[0], loc[1] + 0.08, loc[2]), (w, 0.04, h), glow_mat)
    add_box(f"{prefix}_top", (loc[0], loc[1] - 0.04, loc[2] + h / 2), (w + 0.14, 0.24, 0.08), frame_mat)
    add_box(f"{prefix}_bot", (loc[0], loc[1] - 0.04, loc[2] - h / 2), (w + 0.14, 0.24, 0.08), frame_mat)
    add_box(f"{prefix}_L", (loc[0] - w / 2, loc[1] - 0.04, loc[2]), (0.08, 0.24, h), frame_mat)
    add_box(f"{prefix}_R", (loc[0] + w / 2, loc[1] - 0.04, loc[2]), (0.08, 0.24, h), frame_mat)
    for i in range(1, 5):
        bx = loc[0] - w / 2 + i * (w / 5)
        add_cyl(f"{prefix}_v{i}", (bx, loc[1] - 0.02, loc[2]), 0.014, h, frame_mat, seg=8)
    add_cyl(f"{prefix}_h1", (loc[0], loc[1] - 0.02, loc[2]), 0.014, w, frame_mat, rot=(0, math.pi / 2, 0), seg=8)


def build_cartoon_char(prefix, ox, oy, oz, shirt_mat, face_mat, hair_col=None, hat_kind=None, toon_list=None):
    ink_m = mat_flat(f"{prefix}_ink", (0.11, 0.10, 0.12), roughness=0.9)
    for sx in (-0.11, 0.11):
        add_cyl(f"{prefix}_leg_{sx}", (ox + sx, oy, oz + 0.36), 0.022, 0.72, ink_m, seg=12)
        add_cyl(f"{prefix}_foot_{sx}", (ox + sx, oy - 0.04, oz + 0.02), 0.022, 0.10, ink_m, rot=(math.pi / 2, 0, 0), seg=10)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.22, location=(ox, oy, oz + 0.90))
    torso = bpy.context.active_object
    torso.name = f"{prefix}_torso"
    torso.scale = (0.95, 0.65, 1.38)
    torso.rotation_euler = (0, 0, -math.pi * 0.5)  # center UV facing -Y camera!
    torso.data.materials.append(shirt_mat)

    armL = add_cyl(f"{prefix}_armL", (ox - 0.24, oy, oz + 0.88), 0.020, 0.44, ink_m, rot=(0, 0.45, 0), seg=10)
    armR = add_cyl(f"{prefix}_armR", (ox + 0.24, oy, oz + 0.88), 0.020, 0.44, ink_m, rot=(0, -0.45, 0), seg=10)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=20, radius=0.275, location=(ox, oy, oz + 1.44))
    head = bpy.context.active_object
    head.name = f"{prefix}_head"
    head.rotation_euler = (0, 0, -math.pi * 0.5)
    head.data.materials.append(face_mat)

    if hair_col is not None:
        hmat = mat_flat(f"{prefix}_hair_mat", hair_col, roughness=0.7)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.288, location=(ox, oy + 0.035, oz + 1.54))
        hair = bpy.context.active_object
        hair.name = f"{prefix}_hair"
        hair.scale = (1.03, 0.96, 0.70)
        hair.data.materials.append(hmat)
        # Signature front swoop curl matching Scientist hair!
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.11, location=(ox - 0.05, oy - 0.16, oz + 1.66))
        swoop = bpy.context.active_object
        swoop.name = f"{prefix}_swoop"
        swoop.scale = (1.45, 0.75, 0.65)
        swoop.rotation_euler = (0, 0.25, 0)
        swoop.data.materials.append(hmat)
        if toon_list is not None:
            toon_list.extend([torso, head, hair, swoop])
    elif toon_list is not None:
        toon_list.extend([torso, head])

    if hat_kind == "police":
        navy_m = mat_flat(f"{prefix}_cap_navy", (0.12, 0.20, 0.34), roughness=0.5)
        visor_m = mat_flat(f"{prefix}_cap_visor", (0.06, 0.08, 0.12), roughness=0.2)
        gold_m = mat_flat(f"{prefix}_cap_gold", (0.92, 0.76, 0.20), roughness=0.3)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.29, location=(ox, oy + 0.01, oz + 1.58))
        cap = bpy.context.active_object
        cap.name = f"{prefix}_cap"
        cap.scale = (1.02, 1.0, 0.56)
        cap.data.materials.append(navy_m)
        add_cyl(f"{prefix}_visor", (ox, oy - 0.16, oz + 1.54), 0.24, 0.03, visor_m, seg=20)
        add_cyl(f"{prefix}_badge", (ox, oy - 0.27, oz + 1.63), 0.042, 0.02, gold_m, rot=(math.pi / 2, 0, 0), seg=6)
        if toon_list is not None:
            toon_list.append(cap)

    return {"torso": torso, "head": head, "armL": armL, "armR": armR}


def build_all():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.render.resolution_percentage = 100
    scene.eevee.taa_render_samples = 24
    scene.view_settings.view_transform = "Standard"

    world = bpy.data.worlds.new("PrisonWorld")
    scene.world = world
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.36, 0.50, 0.58, 1.0)
    bg.inputs["Strength"].default_value = 0.75

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 24.0
    cam_ob = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_ob)
    scene.camera = cam_ob

    toon_subjects = []

    # ------------------------------------------------------------
    # SHOT A: CELLBLOCK (X = 0) -> Frame 15 & Frame 590
    # ------------------------------------------------------------
    cb_wall_m = mat_tex("cb_wall", load_tex("cb.png"), roughness=0.7, scale_uv=(2.5, 2.0))
    cb_floor_m = mat_flat("cb_floor", (0.40, 0.50, 0.54), roughness=0.45)
    pink_int_m = mat_tex("pink_int", load_tex("pink_int.png"), roughness=0.6, emit=0.16, scale_uv=(1.5, 1.5))
    steel_m = mat_flat("dark_steel", (0.16, 0.22, 0.28), roughness=0.35)
    stone_win_m = mat_flat("stone_win", (0.50, 0.58, 0.64), roughness=0.6)
    win_glow_m = mat_flat("win_glow", (0.88, 0.96, 1.0), emit=4.2)

    add_box("cb_floor", (0, 0, -0.05), (14, 10, 0.1), cb_floor_m)
    add_box("cb_yellow_line", (0, -0.45, 0.005), (12, 0.16, 0.01), mat_flat("y_line", (0.88, 0.74, 0.18), 0.4))
    add_box("cb_wall_L", (-3.5, 1.6, 2.5), (5.8, 0.25, 5.0), cb_wall_m)
    add_box("cb_wall_R", (4.0, 1.6, 2.5), (6.8, 0.25, 5.0), cb_wall_m)
    add_box("cb_wall_top", (0.0, 1.6, 3.85), (1.3, 0.25, 2.9), cb_wall_m)

    add_box("cb_pink_back", (0.0, 3.6, 1.4), (3.0, 0.2, 2.8), pink_int_m)
    add_box("cb_pink_L", (-1.4, 2.6, 1.4), (0.2, 2.2, 2.8), pink_int_m)
    add_box("cb_pink_R", (1.4, 2.6, 1.4), (0.2, 2.2, 2.8), pink_int_m)
    add_box("cb_pink_floor", (0.0, 2.6, 0.01), (2.8, 2.0, 0.02), mat_flat("pink_fl", (0.94, 0.64, 0.78), 0.4))

    add_box("cb_door", (-0.98, 1.18, 1.15), (1.05, 0.07, 2.3), steel_m, rot=(0, 0, -0.85))
    add_barred_window_recessed("cb_winL", (-2.2, 1.48, 3.2), 1.45, 0.62, stone_win_m, win_glow_m)
    add_barred_window_recessed("cb_winR", (2.2, 1.48, 3.2), 1.45, 0.62, stone_win_m, win_glow_m)

    # Real EEVEE volumetric light haze + angled spotlight!
    vol_mat = bpy.data.materials.new("VolHaze")
    vol_mat.node_tree.nodes.clear()
    out_n = vol_mat.node_tree.nodes.new("ShaderNodeOutputMaterial")
    pv = vol_mat.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Color"].default_value = (0.76, 0.90, 1.0, 1.0)
    pv.inputs["Density"].default_value = 0.032
    pv.inputs["Anisotropy"].default_value = 0.65
    vol_mat.node_tree.links.new(pv.outputs["Volume"], out_n.inputs["Volume"])
    add_box("cb_vol", (0.5, 0.2, 2.0), (10, 5.5, 4.5), vol_mat)

    spot_d = bpy.data.lights.new("Cellbeam", "SPOT")
    spot_d.energy = 1200
    spot_d.color = (0.80, 0.94, 1.0)
    spot_d.spot_size = 0.95
    spot_d.spot_blend = 0.65
    spot_d.shadow_soft_size = 0.35
    spot_ob = bpy.data.objects.new("Cellbeam", spot_d)
    spot_ob.location = (-2.2, 2.2, 3.6)
    spot_ob.rotation_euler = (math.radians(54), 0, math.radians(-22))
    scene.collection.objects.link(spot_ob)

    pink_l = bpy.data.lights.new("PinkGlow", "POINT")
    pink_l.energy = 120
    pink_l.color = (1.0, 0.56, 0.78)
    pink_ob = bpy.data.objects.new("PinkGlow", pink_l)
    pink_ob.location = (0.0, 2.3, 1.6)
    scene.collection.objects.link(pink_ob)

    # Guard 1 rolling pink paint (f15)
    g1_shirt = mat_tex("guard_shirt", load_tex("guard_shirt.png"), 0.6)
    g1_face = mat_tex("guard_face", load_tex("g_f.png"), 0.85)
    build_cartoon_char("cb_guard", 0.92, 0.55, 0.0, g1_shirt, g1_face, hat_kind="police", toon_list=toon_subjects)
    add_cyl("cb_roller_pole", (0.62, 0.45, 1.25), 0.015, 1.45, mat_flat("pole", (0.55, 0.60, 0.65)), rot=(0, 0.65, 0), seg=10)
    add_cyl("cb_roller_pad", (0.14, 0.52, 1.72), 0.055, 0.24, mat_flat("pink_pad", (0.96, 0.32, 0.64), emit=0.15), rot=(0, math.pi / 2, 0), seg=14)

    # Scientist isolated right for f590 Stopwatch close-up
    sci_shirt = mat_tex("sci_shirt", load_tex("sci_shirt.png"), 0.65)
    sci_face = mat_tex("sci_face", load_tex("sci_f.png"), 0.85)
    build_cartoon_char("cb_sci", 3.6, 0.65, 0.0, sci_shirt, sci_face, hair_col=(0.24, 0.14, 0.09), toon_list=toon_subjects)
    chrome_m = mat_flat("chrome", (0.85, 0.88, 0.92), roughness=0.18)
    add_cyl("cb_watch_body", (3.94, 0.38, 1.44), 0.155, 0.045, chrome_m, rot=(math.pi / 2, 0, 0), seg=24)
    add_cyl("cb_watch_crown", (3.94, 0.38, 1.62), 0.03, 0.05, chrome_m, seg=12)
    bpy.ops.mesh.primitive_plane_add(size=0.27, location=(3.94, 0.354, 1.44), rotation=(math.pi / 2, 0, 0))
    dial_p = bpy.context.active_object
    dial_p.name = "cb_watch_dial"
    dial_p.data.materials.append(mat_tex("watch_face", load_tex("stopwatch.png"), 0.35))

    # ------------------------------------------------------------
    # SHOT B: OVERHEAD PAINT MIXING (X = 100) -> Frame 210 (balanced non-blown lighting!)
    # ------------------------------------------------------------
    add_box("shop_table", (100, 0, 0.85), (3.4, 1.4, 0.1), mat_flat("oak", (0.52, 0.34, 0.18), 0.45))
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(100, 0.02, 0.905))
    mat_plane = bpy.context.active_object
    mat_plane.name = "shop_mat"
    mat_plane.scale = (1.3, 0.95, 1.0)
    mat_plane.data.materials.append(mat_tex("mat", load_tex("cutting_mat.png"), 0.55))

    add_cyl("shop_bucket", (100, 0.05, 1.08), 0.24, 0.34, mat_flat("gal_can", (0.78, 0.80, 0.82), 0.35), seg=28)
    bpy.ops.mesh.primitive_circle_add(vertices=32, radius=0.22, fill_type="TRIFAN", location=(100, 0.05, 1.253))
    pool = bpy.context.active_object
    pool.name = "shop_paint_pool"
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.uv.unwrap()
    bpy.ops.object.mode_set(mode="OBJECT")
    pool.data.materials.append(mat_tex("swirl", load_tex("swirl_paint.png"), 0.18))

    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(99.64, -0.02, 0.935))
    sc_p = bpy.context.active_object
    sc_p.name = "shop_scale"
    sc_p.scale = (0.30, 0.36, 1.0)
    sc_p.data.materials.append(mat_tex("scale", load_tex("scale_top.png"), 0.35))

    add_cyl("shop_lid", (100.42, -0.22, 0.92), 0.20, 0.03, mat_flat("lid", (0.80, 0.82, 0.84), 0.35), seg=24)
    add_box("shop_stick", (100.14, 0.02, 1.28), (0.36, 0.025, 0.012), mat_flat("wood_st", (0.78, 0.58, 0.38), 0.4), rot=(0, -0.15, -0.28))
    add_cyl("shop_red_can", (100.32, 0.34, 1.54), 0.10, 0.20, mat_flat("red_c", (0.78, 0.12, 0.12), 0.35), rot=(0.95, 0.2, 0.4), seg=20)
    add_cyl("shop_stream", (100.15, 0.14, 1.38), 0.022, 0.30, mat_flat("red_st", (0.82, 0.08, 0.10), 0.15), rot=(0.3, 0, -0.2), seg=12)
    shop_l = bpy.data.lights.new("ShopSun", "AREA")
    shop_l.energy = 85
    shop_l.size = 2.2
    shop_l_ob = bpy.data.objects.new("ShopSun", shop_l)
    shop_l_ob.location = (100.6, -0.6, 2.8)
    scene.collection.objects.link(shop_l_ob)

    # ------------------------------------------------------------
    # SHOT C: WRONG COAT CELL C-4 + P-618 SWATCH CARD (X = 200) -> Frame 270 / 315
    # ------------------------------------------------------------
    wrong_m = mat_tex("wrong_pink", load_tex("wrong.png"), roughness=0.6, scale_uv=(2.0, 2.0))
    add_box("ci_floor", (200, 0, -0.05), (8, 8, 0.1), mat_flat("ci_fl", (0.64, 0.48, 0.56), 0.4))
    add_box("ci_back", (200, 1.6, 2.2), (5.5, 0.2, 4.4), wrong_m)
    add_box("ci_L", (197.8, 0.4, 2.2), (0.2, 4.5, 4.4), wrong_m)
    add_box("ci_R", (202.2, 0.4, 2.2), (0.2, 4.5, 4.4), wrong_m)
    add_barred_window_recessed("ci_win", (200, 1.48, 2.38), 1.35, 0.55, stone_win_m, win_glow_m)
    ci_l = bpy.data.lights.new("CellInLight", "AREA")
    ci_l.energy = 180
    ci_l.size = 2.6
    ci_l_ob = bpy.data.objects.new("CellInLight", ci_l)
    ci_l_ob.location = (200, -0.4, 3.3)
    scene.collection.objects.link(ci_l_ob)

    sci_unimpressed = mat_tex("sci_unimp", load_tex("sci_u.png"), 0.85)
    build_cartoon_char("ci_sci", 200.0, 0.55, 0.0, sci_shirt, sci_unimpressed, hair_col=(0.24, 0.14, 0.09), toon_list=toon_subjects)
    g_shock = mat_tex("g_shock", load_tex("g_sh.png"), 0.85)
    build_cartoon_char("ci_g1", 198.95, 0.45, 0.0, g1_shirt, g_shock, hat_kind="police", toon_list=toon_subjects)
    build_cartoon_char("ci_g2", 201.05, 0.45, 0.0, g1_shirt, g_shock, hat_kind="police", toon_list=toon_subjects)
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(199.64, 0.28, 1.28), rotation=(math.pi / 2, 0, 0))
    sw = bpy.context.active_object
    sw.name = "ci_swatch"
    sw.scale = (0.34, 0.46, 1.0)
    sw.data.materials.append(mat_tex("swatch", load_tex("p618_swatch.png"), 0.45))

    # Apply EL4CTEO toon_setup cel shading + bolder ink contours onto characters!
    toon_dir = r"C:\Users\pavan\.gemini\config\skills\blender-stylized-npr\scripts"
    comp_dir = r"C:\Users\pavan\.gemini\config\skills\blender-compositing\scripts"
    for p in (toon_dir, comp_dir):
        if p not in sys.path:
            sys.path.insert(0, p)
    import toon_setup
    import composite

    res_t = toon_setup.run(
        objects=[ob.name for ob in toon_subjects],
        bands=2,
        lighting="scene",
        threshold=-0.12,
        softness=0.04,
        shadow_tint=(0.82, 0.85, 0.92),
        outline=0.009,
        outline_color=(0.06, 0.05, 0.07),
    )
    print("toon_setup:", res_t)

    res_c = composite.run(apply=True, name="RickBloom", exposure=0.05, saturation=1.04, bloom=0.10, threshold=1.8)
    print("composite:", res_c)

    shots = [
        ("b_f15", (0.28, -2.05, 1.48), (0.45, 1.4, 1.35), 25.0),
        ("b_f210", (100.0, -0.05, 2.02), (100.0, 0.05, 0.95), 28.0),
        ("b_f270", (200.0, -2.25, 1.46), (200.0, 0.55, 1.30), 23.0),
        ("b_f315", (199.88, -0.78, 1.40), (199.88, 0.55, 1.38), 28.0),
        ("b_f590", (3.76, -0.64, 1.44), (3.78, 0.55, 1.42), 30.0),
    ]
    for name, loc, tgt, lens in shots:
        cam_ob.location = loc
        direction = Vector(tgt) - Vector(loc)
        cam_ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        cam_data.lens = lens
        scene.render.filepath = os.path.join(OUT_DIR, f"{name}.png")
        bpy.ops.render.render(write_still=True)
        print("Rendered:", scene.render.filepath)


if __name__ == "__main__":
    build_all()
