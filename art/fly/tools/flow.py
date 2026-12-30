import cv2, numpy as np, sys, json
a,b=sys.argv[1],sys.argv[2]
V={'sky':([862,420],1),'bird':([843,330],1.96),'roof':([840,432],1.96*1.46)}
L=lambda n: cv2.imread(f'/home/user/savage-bastard/intro/fly/{n}.webp')
A,B=L(a),L(b); h,w=B.shape[:2]
(aa,ka),(bb,kb)=V[a],V[b]; k=kb/ka
# similarity: B coords -> A coords
M=np.float32([[1/k,0,aa[0]-bb[0]/k],[0,1/k,aa[1]-bb[1]/k]])
Aw=cv2.warpAffine(A,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
g=lambda im: cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(0,0),2)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_ULTRAFAST if 0 else cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
F=dis.calc(g(B),g(Aw),None)   # for each B pixel, where in Aw it is
F=cv2.GaussianBlur(F,(0,0),25)
gx,gy=np.meshgrid(np.arange(w),np.arange(h)); mx=(gx+F[...,0]).astype(np.float32); my=(gy+F[...,1]).astype(np.float32)
Aw2=cv2.remap(Aw,mx,my,cv2.INTER_LINEAR)
cv2.imwrite('blend0.jpg',cv2.addWeighted(Aw,0.5,B,0.5,0)); cv2.imwrite('blend1.jpg',cv2.addWeighted(Aw2,0.5,B,0.5,0))
np.save(f'F_{a}_{b}.npy',F); print(np.abs(F).mean(), np.abs(F).max())
