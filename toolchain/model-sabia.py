"""Generate the deployed metric model and the two images used by Mission Control."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
(ROOT / "build").mkdir(exist_ok=True)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, rgb, metallic=0, roughness=.38):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*rgb, 1)
    node.inputs['Metallic'].default_value = metallic
    node.inputs['Roughness'].default_value = roughness
    return mat

silver = material('Reflector and machined aluminum', (.69,.75,.80), .64, .29)
bare = material('Titanium fittings', (.20,.26,.31), .76)
black = material('Carbon composite and radiator panels', (.021,.032,.045), .32)
gold = material('Gold polyimide MLI', (.59,.34,.09), .65)
white = material('White thermal surface', (.65,.70,.73), .18)
screen = material('Optical aperture', (.016,.115,.17), .55, .19)
orange = material('Inboard markings', (.65,.18,.035), .4)

def finish(obj, name, mat, bevel=0):
    obj.name = name
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Small manufactured edge radius', 'BEVEL')
        mod.width, mod.segments = bevel, 3
        normals = obj.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
        normals.keep_sharp = True
    return obj

def box(name, loc, dims, mat, bevel=.016):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj,name,mat,bevel)

def tube(name, a, b, radius, mat, vertices=24):
    a,b=Vector(a),Vector(b)
    direction=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=direction.length, location=(a+b)/2)
    obj=bpy.context.object
    obj.rotation_euler=direction.to_track_quat('Z','Y').to_euler()
    return finish(obj,name,mat,min(radius*.2,.012))

def dish():
    rings=20
    samples=112
    vertices=[(0,0,.80)]
    for j in range(1,rings+1):
        r = 1.5*j/rings
        z = .80+.55*(r/1.5)**2
        vertices.extend((r*math.cos(i*math.tau/samples),r*math.sin(i*math.tau/samples),z) for i in range(samples))
    faces=[(0,1+i,1+(i+1)%samples) for i in range(samples)]
    for j in range(rings-1):
        inner=1+j*samples
        outer=inner+samples
        faces.extend((inner+i,outer+i,outer+(i+1)%samples,inner+(i+1)%samples) for i in range(samples))
    mesh=bpy.data.meshes.new('Three-meter paraboloid')
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new('X-band high-gain reflector',mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj,obj.name,silver)
    # Twelve gore sectors on the deployed parabolic surface. RF mesh is
    # represented by a continuous skin at this level of detail.
    for name, color in [('Amber mesh', (.51,.29,.075)), ('Pale mesh', (.69,.46,.15))]:
        obj.data.materials.append(material(name, color, .57, .48))
    for face in mesh.polygons:
        theta = math.atan2(face.center.y, face.center.x) % math.tau
        face.material_index = 1 + int(theta / (math.tau / 12)) % 2
    for sector in range(12):
        theta = sector * math.tau / 12
        points = []
        for j in range(7):
            radius = .16 + 1.33 * j / 6
            points.append((radius*math.cos(theta), radius*math.sin(theta), .80 + .55*(radius/1.5)**2 + .01))
        curve = bpy.data.curves.new('Reflector tension rib', 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = .009
        curve.bevel_resolution = 1
        spline = curve.splines.new('POLY')
        spline.points.add(len(points)-1)
        for point, xyz in zip(spline.points, points):
            point.co = (*xyz, 1)
        rib = bpy.data.objects.new('Reflector radial rib', curve)
        bpy.context.collection.objects.link(rib)
        curve.materials.append(bare)
        rib['subsystem'] = 'antenna'
    for face in obj.data.polygons:
        face.use_smooth=True
    mod=obj.modifiers.new('Reflector shell','SOLIDIFY')
    mod.thickness=.025
    bpy.ops.mesh.primitive_torus_add(location=(0,0,1.35), major_radius=1.486, minor_radius=.014, major_segments=112)
    finish(bpy.context.object,'Reflector rim',white)
    for i in range(3):
        t=i*math.tau/3+.3
        tube('Reflector feed support',(1.43*math.cos(t),1.43*math.sin(t),1.304),(0,0,1.78),.016,bare)
    tube('X-band feed',(0,0,1.71),(0,0,1.82),.08,bare)
    tube('Antenna mount',(0,0,.63),(0,0,.83),.25,bare)

box('Aluminum bus with insulated side faces',(0,0,0),(1.8,1.6,1.3),gold)
for z in (-.60,.60):
    box('Structural deck',(0,0,z),(1.79,1.59,.09),bare)
for x in (-.84,.84):
    for y in (-.74,.74):
        box('Bus corner rail',(x,y,0),(.10,.10,1.23),silver)
for y in (-.807,.807):
    box('Radiator face',(-.12,y,.01),(.92,.026,.64),black)
    for i in range(10):
        box('Radiator ribs',(-.52+i*.09,y*1.018,.01),(.016,.014,.60),bare,.004)
for x,y,z in [(.72,-.69,-.38),(.72,.69,-.38),(-.72,-.69,-.38),(-.72,.69,-.38)]:
    tube('Illustrative attitude thruster',(x,y,z),(x*1.31,y*1.35,z-.10),.043,bare)
tube('Launch adapter interface',(0,0,-.85),(0,0,-.65),.57,bare,64)
dish()

for x,y in [(-2.70,0),(-1.65,1.65),(-1.65,-1.65)]:
    y0=max(-.66,min(.66,y))
    tube('RTG deployable support',(-.86,y0,.06),(x,y,.06),.047,bare)
    tube('RTG deployable brace',(-.86,y0,-.48),(x,y,-.19),.025,silver)
    tube('MMRTG-class body',(x,y,-.225),(x,y,.465),.17,bare,40)
    for i in range(8):
        t=i*math.tau/8
        panel=box('RTG radiator fin',(x+.241*math.cos(t),y+.241*math.sin(t),.12),(.175,.023,.64),black,.005)
        panel.rotation_euler.z=t
    for z in (-.21,.45):
        tube('RTG end fitting',(x,y,z-.014),(x,y,z+.014),.196,silver)

for side in (-1,1):
    tube('Magnetometer boom longeron',(.9,side*.07,.12),(8.9,side*.04,.12),.018,bare)
for i in range(16):
    a=.9+i*.5
    tube('Magnetometer boom diagonal',(a,.069*(-1)**i,.12),(a+.5,-.069*(-1)**i,.12),.010,silver)
for x in (6.8,8.82):
    box('Fluxgate sensor concept',(x,0,.12),(.16,.16,.16),orange)
tube('Optical terminal outrigger',(.59,-.79,.39),(.59,-1.70,.39),.035,bare)
box('Optical terminal allocation',(.59,-1.70,.49),(.42,.32,.24),white)
tube('Optical aperture',(.59,-1.70,.61),(.59,-1.70,.66),.11,screen)
# Open baffled telescope with a recessed 0.22 m optical aperture.
cx, cy = .59, -1.70
for z, radius in [(.65,.135),(.78,.146),(.91,.155)]:
    bpy.ops.mesh.primitive_torus_add(location=(cx,cy,z),major_radius=radius,minor_radius=.011)
    finish(bpy.context.object,'Optical baffle lip',bare)
vertices = [(cx+r*math.cos(a*math.tau/32),cy+r*math.sin(a*math.tau/32),z)
            for z,r in [(.65,.135),(.91,.155)] for a in range(32)]
mesh = bpy.data.meshes.new('Open telescope housing')
mesh.from_pydata(vertices,[],[(i,(i+1)%32,32+(i+1)%32,32+i) for i in range(32)])
baffle = bpy.data.objects.new('Optical terminal stray-light baffle',mesh)
bpy.context.collection.objects.link(baffle)
finish(baffle,baffle.name,black)
box('Plasma instrument aperture',(.23,.81,.18),(.34,.17,.26),silver)

# Square sail behind the bus. Four triangular quadrants span 80 m² in projection.
half_side = math.sqrt(80) / 2
sail_z = -1.12
hub = (0, 0, sail_z)
corners = [(half_side*x, half_side*y, sail_z) for x,y in [(1,1),(-1,1),(-1,-1),(1,-1)]]
film = material('Aluminized sail film', (.62,.69,.74), .65, .29)
tube('Sail hub support',(0,0,-.85),hub,.13,bare)
for index, corner in enumerate(corners):
    other = corners[(index+1) % 4]
    # Shallow facets convey membrane billow while preserving projected area.
    center = ((corner[0]+other[0])/3, (corner[1]+other[1])/3, sail_z-.09)
    mesh = bpy.data.meshes.new('Triangular membrane')
    mesh.from_pydata([hub,corner,other,center], [], [(0,1,3),(1,2,3),(2,0,3)])
    panel = bpy.data.objects.new('Sail membrane quadrant',mesh)
    bpy.context.collection.objects.link(panel)
    finish(panel,panel.name,film)
    tube('Sail composite boom',hub,corner,.025,black)

scene=bpy.context.scene
world=bpy.data.worlds.new('Cool studio backdrop')
scene.world=world
world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.027,.042,.067,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.62

def area(name, location, target, power, size, color):
    bpy.ops.object.light_add(type='AREA',location=location)
    obj=bpy.context.object
    obj.name=name
    obj.data.energy=power
    obj.data.shape='DISK'
    obj.data.size=size
    obj.data.color=color
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

area('Key', (1,-5,9),(1,0,0),2200,6,(.83,.91,1))
area('Soft fill', (-5,-2,4),(0,0,0),1000,5,(1,.81,.62))
area('Rim', (1,5,5),(3,0,0),2000,5,(.62,.79,1))
bpy.ops.object.camera_add(location=(3.45,-8,13))
camera=bpy.context.object
camera.rotation_euler=(Vector((2.35,0,.30))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO'
camera.data.ortho_scale=17.5
scene.camera=camera

scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.use_denoising=False
scene.render.resolution_x=1440
scene.render.resolution_y=800
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(ROOT / 'docs/sabia-1/sabia-1-concept.png')
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.unit_settings.length_unit = 'METERS'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
for obj in bpy.context.scene.objects:
    if obj.type != 'MESH':
        continue
    for prefix, system in [
        (('Sail',), 'sail'),
        (('Fluxgate', 'Magnetometer', 'Plasma'), 'instruments'),
        (('Antenna', 'Reflector', 'X-band'), 'antenna'),
        (('MMRTG', 'RTG'), 'generators'),
    ]:
        if obj.name.startswith(prefix):
            obj['subsystem'] = system
            break
bpy.ops.export_scene.gltf(filepath=str(ROOT / 'web/sabia-1.glb'), export_extras=True, export_apply=True, export_cameras=False, export_lights=False)

bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'build/sabia-1.blend'))
bpy.ops.render.render(write_still=True)
scene.render.resolution_x = 640
scene.render.resolution_y = 356
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 82
scene.render.filepath = str(ROOT / 'web/sabia-photo.jpg')
bpy.ops.render.render(write_still=True)
