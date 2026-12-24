# Vertex occlusion from the undeformed mesh, evaluated offline with Blender.
import struct,gzip,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
with open('art/suit.raw','rb') as f:
 n,t=struct.unpack('II',f.read(8))
 vs=list(struct.iter_unpack('8f',f.read(n*32)))
 ids=f.read()
pos=[Vector(v[:3]) for v in vs]
tree=BVHTree.FromPolygons(pos,list(struct.iter_unpack('III',ids)),all_triangles=True)
out=bytearray()
rays=[]
for i in range(48):
 r=math.sqrt((i+.5)/48)
 a=2.39996323*i
 rays.append((r*math.cos(a),r*math.sin(a),math.sqrt(1-r*r)))
for i,rec in enumerate(vs):
 x,y,z,nx,ny,nz,m,g=rec
 N=Vector((nx,ny,nz)).normalized()
 T=N.orthogonal().normalized()
 B=N.cross(T)
 orig=pos[i]+N*.006
 occ=0
 if m not in (4,5,6,7):
  for u,v,w in rays:
   d=tree.ray_cast(orig,T*u+B*v+N*w,.89)[3]
   if d is not None:occ+=(1-d/.89)**2
 ao=max(0,1-1.03*occ/48)
 out.extend(struct.pack('<hhhhhhBBBB',round(x*10000),round(y*10000),round(z*10000),round(nx*30000),round(ny*30000),round(nz*30000),int(m),int(g),round(255*ao),0))
with gzip.GzipFile(filename='assets/astro.mesh',mode='wb',mtime=0) as f:
 f.write(struct.pack('<II',n,t));f.write(out);f.write(ids)
