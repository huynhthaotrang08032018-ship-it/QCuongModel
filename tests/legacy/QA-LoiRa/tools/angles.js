const streetV=(u,v,h,l,k,dh,angle=53)=>a4View(u,v,h,l,k,dh,angle);
const exitAngles={
 ra4san:streetV(2.9,10.48,1.73,24.3,10.13,1.43,46),
 ra4loi:streetV(12.85,10.68,1.73,38.6,11.8,1.72,49),
 ra4doi:streetV(15.84,11.65,1.73,39,11.21,2.18,46),
 ra4via:streetV(16.43,10.04,1.71,21.53,9.94,-.6,54),
 ra4mai:streetV(18.08,10.65,1.73,35.14,-5.12,2.16,46),
 ra4vach:streetV(18.81,9.22,1.71,29.6,-5.19,1.91,48),
 ra4ho:streetV(21.38,7.44,1.78,14.52,-26.5,3.61,42),
 ra4phai:streetV(16.19,11.57,1.72,15.71,30.5,1.91,49),
 ra4cau:streetV(16.31,14,1.72,16.55,27.59,1.06,47),
 ra4chau:streetV(16.93,17.11,1.7,18.18,19.79,.34,53),
 ra4thap:streetV(18.87,27.34,1.72,16.21,42.88,3.56,47),
 ra4cao:streetV(22,65,39,22,0,0,54),
};
for(const [k,v] of Object.entries(exitAngles)){
 courtAngles[k]=v;V[k]=v.slice(0,2);entryViews[k]='A4';h3Lens[k]=v[2];viewHours[k]=9.75
}
