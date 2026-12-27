const streetV=(u,v,h,l,k,dh,angle=53)=>a4View(u,v,h,l,k,dh,angle);
const exitAngles={
 ra4san:streetV(2.9,10.48,1.73,24.3,10.13,1.43,46),
 ra4loi:streetV(12.85,10.68,1.73,38.6,11.8,1.72,49),
 ra4doi:streetV(15.84,11.65,1.73,39,11.21,2.18,46),
 ra4via:streetV(16.43,10.04,1.71,21.53,9.94,-.6,54),
 ra4mai:streetV(18.08,10.65,1.73,35.14,-5.12,2.16,46),
 ra4vach:streetV(18.81,9.22,1.71,29.6,-5.19,1.91,48),
 ra4ho:streetV(21.38,7.44,1.78,14.52,-26.5,3.61,42),
 ra4phai:streetV(16.4929,10.6654,1.7679,14.3359,25.5095,3.1315,33.8921),
 ra4cau:streetV(16.4337,13.5414,1.7859,18.147,28.4433,0.6416,33.5593),
 ra4chau:streetV(18.3483,17.4343,1.4646,16.2724,32.29,-4.7337,32.7614),
 ra4thap:streetV(19.901,18.9629,1.7463,17.5122,33.7715,1.5081,34.3817),
 ra4goc:streetV(17.2194,16.9139,1.5841,17.8356,24.8901,-4.1892,33.8081),
 ra4dau:streetV(13.5251,12.3111,1.7804,21.5187,12.6327,1.3979,32.2851),
 ra4cao:streetV(22,65,39,22,0,0,54),
};
for(const [k,v] of Object.entries(exitAngles)){
 courtAngles[k]=v;V[k]=v.slice(0,2);entryViews[k]='A4';h3Lens[k]=v[2];viewHours[k]=9.75
}
