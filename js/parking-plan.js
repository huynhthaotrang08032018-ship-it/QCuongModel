// Metres, THREE Y up. Positive d points towards the end of the row.
// The hall follows the pitch boundary. The street gate keeps its own bearing.
export const theta=54*Math.PI/180;
const p=Math.sin(theta),q=Math.cos(theta);
export const hall=(x,d,h=0)=>[10.18+q*(x+7.5)-p*d,h,-70.35-p*(x+7.5)-q*d];
export function insideNX(x,z,pad=0){
 const u=q*(x-10.18)-p*(z+70.35)-7.5,d=-p*(x-10.18)-q*(z+70.35);
 return (x>20.57-pad&&x<56+pad&&z>-48-pad&&z<-36+pad)||(u>-12.7-pad&&u<5.9+pad&&d>3.4-pad&&d<21.8+pad)||
 (u>-5.6-pad&&u<11.1+pad&&d>-8.23-pad&&d<8.4+pad);
}
export const gateNX=(x,d,h=0)=>[10.18+Math.cos(1.038)*x+Math.sin(1.038)*d,h,-70.35+Math.sin(1.038)*x-Math.cos(1.038)*d];
const cam=(x,d,y,u,v,h,f,space=hall)=>[space(x,d,y),space(u,v,h),f,'Nhà để xe 1'];
export const parkingAngles={
 nxstreet:cam(1.49,-15.09,1.50,1.64,1,2.06,58.25,gateNX),
 nxgrove:cam(6.265,-7.345,1.81,6.83,2.72,.52,53,gateNX),
 nxside:cam(5.17,-8.45,1.85,7.97,2,1.24,50,gateNX),
 nxentrance:cam(1.15,-4.4,1.88,1.15,9,1.81,57,gateNX),
 nxin:cam(.2429,1.9694,1.8193,-1.4768,11.8204,.8403,56.6278),
 nxwide:cam(.3717,1.292,1.7818,-2.9323,10.7305,.8279,56.7879),
 nxcross:cam(.601,.3493,1.832,-6.6016,7.2864,.6196,55.895),
 nxsteel:cam(-.67,.11,1.84,-.75,10,4.46,57),
 nxoffice:cam(-3.97,7.81,1.84,-8.38,13.83,1.84,52),
 nxwalk:[[34.21,1.791,-40.59],[44.21,.695,-40.23],54.4,'H1'],
 nxtile:[[49.93,1.749,-42.488],[49.168,2.17,-31.74],53.06,'H1'],
 nxroot:[[49.74,1.749,-37.75],[57.74,.761,-39.23],54.8,'H1'],
 h1court:[[49.54,1.748,-39.11],[42.16,2.07,-31.46],51.8,'H1'],
 h1upper:[[40.32,1.784,-37.73],[42.86,14.191,-31.92],40.72,'H1'],
 h1curve:[[48.35,1.749,-36.46],[57.97,1.006,-36.81],53.2,'H1'],
 h1lotus:[[16.479,1.64,-27.506],[27.44,2.449,-34.465],51.4,'H1'],
 canteenroad:[[-16.25,1.659,-61.05],[0,3.189,-60.81],52.5,'Căn tin Chị Cương'],
 nxback:cam(.28,14.92,1.85,.27,1,1.74,53)
};
