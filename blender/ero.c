#include <math.h>
#include <stdlib.h>
static unsigned s=7;static float R(){s=s*1664525u+1013904223u;return (s>>8)/16777216.f;}
void erode(float*h,int n,int N){ // gotas de chuva
 for(int k=0;k<N;k++){float x=R()*(n-3)+1,y=R()*(n-3)+1,dx=0,dy=0,v=1,w=1,sd=0;
  for(int t=0;t<56;t++){int i=x,j=y;float u=x-i,z=y-j;float*p=h+j*n+i;float a=p[0],b=p[1],c=p[n],d=p[n+1];float gx=(b-a)*(1-z)+(d-c)*z,gy=(c-a)*(1-u)+(d-b)*u,H=a*(1-u)*(1-z)+b*u*(1-z)+c*(1-u)*z+d*u*z;
   dx=dx*.08f-gx*.92f;dy=dy*.08f-gy*.92f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-9f)break;dx/=l;dy/=l;float X=x+dx,Y=y+dy;if(X<1||Y<1||X>=n-2||Y>=n-2)break;
   int I=X,J=Y;float U=X-I,Z=Y-J;float*q=h+J*n+I;float H2=q[0]*(1-U)*(1-Z)+q[1]*U*(1-Z)+q[n]*(1-U)*Z+q[n+1]*U*Z,dh=H2-H;float cp=fmaxf(-dh,.0006f)*v*w*5.f;
   if(sd>cp||dh>0){float dp=dh>0?fminf(dh,sd):(sd-cp)*.12f;sd-=dp;p[0]+=dp*(1-u)*(1-z);p[1]+=dp*u*(1-z);p[n]+=dp*(1-u)*z;p[n+1]+=dp*u*z;}
   else{float er=fminf((cp-sd)*.35f,-dh);sd+=er;for(int b2=-1;b2<=2;b2++)for(int a2=-1;a2<=2;a2++){int ii=i+a2,jj=j+b2;if(ii<0||jj<0||ii>=n||jj>=n)continue;float dd=hypotf(a2-u,b2-z);float ww=fmaxf(0,2-dd)/8.4f;h[jj*n+ii]-=er*ww;}}
   v=sqrtf(fmaxf(0,v*v-dh*9));w*=.985f;x=X;y=Y;}}}
