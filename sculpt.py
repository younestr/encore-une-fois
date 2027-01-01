"""Build the neutral hand mesh. Units match the tabletop rig."""
import numpy as np, json
step=.014
origin=np.array([-.55,-.28,-.28])
X,Y,Z=np.mgrid[:66,:36,:100]*step+origin[:,None,None,None]
def oval(x,y,z,a,b,c):
 return (np.sqrt(((X-x)/a)**2+((Y-y)/b)**2+((Z-z)/c)**2)-1)*min(a,b,c)
def union(a,b,k):
 return np.minimum(a,b)-np.maximum(k-abs(a-b),0)**2/(4*k)
def link(p,q,r,R,k=.022):
 global field
 v=np.subtract(q,p)
 t=np.clip(((X-p[0])*v[0]+(Y-p[1])*v[1]+(Z-p[2])*v[2])/v.dot(v),0,1)
 d=np.sqrt((X-p[0]-t*v[0])**2+(Y-p[1]-t*v[1])**2+(Z-p[2]-t*v[2])**2)
 field=union(field,d-r-t*(R-r),k)
field=union(oval(0,0,.22,.256,.113,.319),oval(0,0,.015,.161,.117,.236),.073)
field=union(field,oval(-.115,-.028,.228,.143,.115,.191),.035)
digits=[]
for i,(x,L,r) in enumerate(zip([-.171,-.051,.067,.173],[.46,.502,.466,.374],[.061,.061,.055,.049])):
 z=.438-.038*(i==3)
 pts=[[x+x*.63*t,-.005-.094*t**1.7,z+t*L] for t in [0,.45,.75,1]]
 link([x*.56,.008,.196],pts[0],r*1.32,r*1.15,.042)
 link([x*.35,.099,.132],[x,.053,z],.009,.015,.012)
 for j in range(3):link(pts[j],pts[j+1],r*(1-.088*j),r*(.89-.075*j),.014)
 digits.append(pts)
pts=[[-.171,-.008,.188],[-.286,-.019,.288],[-.345,-.066,.421],[-.36,-.097,.543]]
for j in range(3):link(pts[j],pts[j+1],.102-.018*j,.084-.017*j,.032)
digits.append(pts)
# Surface nets place one shared vertex in each intersected cell.
shape=np.array(field.shape)-1
acc=np.zeros((*shape,3));count=np.zeros(shape)
faces=[]
for a in range(3):
 b,c=(a+1)%3,(a+2)%3
 p,q=np.take(field,range(shape[a]),axis=a),np.take(field,range(1,shape[a]+1),axis=a)
 ix=np.array(np.where((p<0)!=(q<0))).T
 key=tuple(ix.T)
 points=ix.astype(float);points[:,a]+=p[key]/(p[key]-q[key])
 quad=[]
 for u,v in [(0,0),(1,0),(1,1),(0,1)]:
  n=ix.copy();n[:,b]-=u;n[:,c]-=v
  idx=tuple(n.T);acc[idx]+=points;count[idx]+=1
  quad.append(n)
 faces.append((np.stack(quad,axis=1),p[key]<0))
valid=count>0
ids=np.cumsum(valid).reshape(shape)-1
vertices=acc[valid]/count[valid,None]*step+origin
tris=[]
for quad,sign in faces:
 f=ids[tuple(quad.transpose(2,0,1))]
 f[~sign]=f[~sign,::-1]
 tris.extend(f[:,[0,1,2,0,2,3]].flatten().tolist())
json.dump(dict(points=vertices.round(5).flatten().tolist(),indices=tris,digits=digits),open('hand.json','w'),separators=(',',':'))
print(len(vertices))
