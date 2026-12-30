import numpy as np, json
NX,NY=17,10
out={}
for a,b in [('sky','bird'),('bird','roof')]:
  F=np.load(f'F_{a}_{b}.npy'); h,w=F.shape[:2]
  rows=[]
  for j in range(NY):
    y=min(h-1,round(j*(h-1)/(NY-1))); r=[]
    for i in range(NX):
      x=min(w-1,round(i*(w-1)/(NX-1))); r+= [round(float(F[y,x,0]),1), round(float(F[y,x,1]),1)]
    rows.append(r)
  out[b]=rows
s='// How the paintings line up past the plain match in FLY_VIEWS: for each picture, a 17 x 10 grid over it\n// of [dx, dy] (its own pixels) to the same spot as painted in the picture before it (made with optical flow, art/fly/tools/flow.py)\nconst FLY_WARP = {\n'
for k,v in out.items():
  s+=f'  {k}: [\n'+''.join('    ['+', '.join(str(x) for x in r)+'],\n' for r in v)+'  ],\n'
s+='};\n'
open('warp.js','w').write(s); print(len(s))
