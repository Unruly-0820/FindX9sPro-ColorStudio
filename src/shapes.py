from pathlib import Path
import numpy as np,json,sys
import manifold3d as md
M=md.Manifold
from shapely.geometry.polygon import orient
def loft(rings):
 n=len(rings[0]);f=[];k=n*(len(rings)-1)
 f.extend(md.triangulate([rings[0][:,:2]])[:,::-1]);f.extend(k+md.triangulate([rings[-1][:,:2]]))
 for l in range(len(rings)-1):
  for i in range(n):
   a=l*n+i;b=l*n+(i+1)%n
   f.extend([(a,b,b+n),(a,b+n,a+n)])
 b=M(md.Mesh(np.vstack(rings).astype('f'),np.array(f,'I')))
 assert b.volume()>0
 return b

from shapely.geometry import Polygon
base=Path(__file__).resolve().parent
def make(rings):
 a=[]
 for z,xy in rings:
  p=Polygon(xy);assert p.is_valid
  xy=np.asarray(orient(p).exterior.coords)[:-1]
  a.append(np.column_stack((xy,np.full(len(xy),z))))
 m=loft(a);assert m.genus()==0 and len(m.decompose())==1
 o=m.to_mesh();return [np.asarray(o.vert_properties,dtype=float).round(5).ravel().tolist(),o.tri_verts.ravel().tolist()]
def wave(sign):
 # Rounded continuous rail with eight low lobes, offset through Z for oblique grip.
 rings=[]
 for z,t in [(2.95,0),(3.35,.085),(3.8,.29),(4.4,.65),(5,.91),(5.6,1),(6.6,1),(7.6,1),(8.2,.91),(8.8,.65),(9.4,.29),(9.85,.085),(10.25,0)]:
  u=np.linspace(0,1,129);y=-60+62*u+(z-6.6)*.55
  amp=np.sin(np.pi*np.clip(u*7,0,1)/2)**2*np.sin(np.pi*np.clip((1-u)*7,0,1)/2)**2
  x=37.32+amp*(.51+.39*np.sin(8*np.pi*u)**2)*t
  rings.append((z,np.vstack((np.column_stack((sign*x,y)),[[sign*36.95,y[-1]],[sign*36.95,y[0]]]))))
 return make(rings)
def pod(sx,sy):
 # Let the bumper wrap onto the two straight rails, with longer tail on the grip side.
 rings=[];a=np.linspace(0,np.pi/2,41)
 for z,t in [(2.9,0),(3.3,.04),(3.8,.16),(4.4,.39),(5.1,.7),(5.8,.915),(6.45,1),(7.35,1),(8,.94),(8.7,.78),(9.45,.52),(10.2,.25),(10.8,.07),(11.1,0)]:
  r=9.88+t*(1.35+1.15*np.sin(2*a)**2)
  v=np.linspace(0,np.pi/2,12,endpoint=False)
  x=np.r_[9.88+1.35*t*np.sin(v)**2,r,-6*(1-v[::-1]*2/np.pi)]
  y=np.r_[-11*(1-v*2/np.pi),np.zeros(len(a)),9.88+1.35*t*np.sin(v[::-1])**2]
  x[12:-12]=r*np.cos(a);y[12:-12]=r*np.sin(a)
  inside=np.array([[-6,9.55],*zip(9.55*np.cos(a[::-1]),9.55*np.sin(a[::-1])),[9.55,-11]])
  xy=(np.vstack((np.column_stack((x,y)),inside))+[27.45,66.85])*[sx,sy]
  rings.append((z,xy))
 return make(rings)
parts=[[],[],[wave(sx) for sx in [-1,1]],[pod(sx,sy) for sx in [-1,1] for sy in [-1,1]]]
(base/'ridges.json').write_text(json.dumps(parts,separators=(',',':')))
