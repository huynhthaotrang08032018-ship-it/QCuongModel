// CPU light transport for B1–B5. World X, Z, Y, six cells per metre.
// g++ -O3 -std=c++17 b_light.cpp -o b_light && ./b_light triangles.bin visibility.raw
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <array>
using namespace std;
constexpr int W=240,D=960,H=72,N=W*H*D;
using V=array<float,3>;
float len(V u){return sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);}
V operator-(V a,V b){return {a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
V operator+(V a,V b){return {a[0]+b[0],a[1]+b[1],a[2]+b[2]};}
V operator*(V a,float d){return {a[0]*d,a[1]*d,a[2]*d};}
vector<float> field(N),block(N),tmp(N);
const int sz[]={W,D,H},stride[]={1,W,D*W};
void raster(V a,V b,V c){
 V v=b-a,w=c-a;
 float mx=max(len(v),len(w));
 if(mx<.42)return;
 V cross={v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]};
 float width=len(cross)/mx;
 if(width<.23)return;
 int steps=ceil(2.15f*mx);
 for(int i=0;i<=steps;i++)for(int j=0;j<=steps-i;j++){
  V p=a+v*(float(i)/steps)+w*(float(j)/steps);
  int x=floor(p[0]),z=floor(p[1]),y=floor(p[2]);
  if(x<0||z<0||y<0||x>=W||z>=D||y>=H)continue;
  int idx=x+z*W+y*D*W;
  block[idx]=max(block[idx],min(.985f,width*.86f));
 }
}
// Sweep along the major axis, interpolate the previous cross section,
// and attenuate each occluder with distance to account for indirect light.
void sweep(V dir,float weight){
 int k=0;for(int j=1;j<3;j++)if(abs(dir[j])>abs(dir[k]))k=j;
 int i=k?0:1,j=3-k-i;
 int a=dir[i]>0?stride[i]:-stride[i],b=dir[j]>0?stride[j]:-stride[j],d=dir[k]>0?stride[k]:-stride[k];
 float x=abs(dir[i]/dir[k]),y=abs(dir[j]/dir[k]);
 float f=expf(-1.f/(21.f*abs(dir[k])));
 for(int l=0;l<sz[k];l++){
  int L=dir[k]>0?sz[k]-1-l:l;
  for(int t=0;t<sz[j];t++){
   int p=L*stride[k]+t*stride[j];
   int q=p+d;
   for(int s=0;s<sz[i];s++,p+=stride[i],q+=stride[i]){
    float occ=0;
    if(l&&t>0&&t<sz[j]-1&&s>0&&s<sz[i]-1){
     occ=f*((1-y)*((1-x)*tmp[q]+x*tmp[q+a])+y*((1-x)*tmp[q+b]+x*tmp[q+a+b]));
    }
    field[p]+=occ*weight;
    tmp[p]=occ+(1-occ)*block[p];
   }
  }
 }
}
int main(int argc,char** argv){
 if(argc!=3)return 2;
 FILE* in=fopen(argv[1],"rb");if(!in)return 1;
 V v[3];while(fread(v,sizeof(v),1,in)){
  for(auto& p:v)p={(p[0]+56)*6,(p[2]+71)*6,(p[1]-.216f)*6};
  raster(v[0],v[1],v[2]);
 }
 fclose(in);float total=0;
 for(int i=0;i<56;i++){
  float h=2*(i+.5f)/56-1,a=2.39996323f*i,r=sqrtf(1-h*h);
  float weight=.84f+h*.44f;
  sweep({r*cosf(a),r*sinf(a),h},weight);
  total+=weight;
 }
 vector<unsigned char> save(N);
 for(int i=0;i<N;i++)save[i]=clamp(int(255.f*(1-field[i]/total)),0,255);
 auto out=fopen(argv[2],"wb");if(!out)return 2;
 fwrite(save.data(),1,N,out);fclose(out);
}
