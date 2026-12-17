#include <cmath>
#include <cstdint>
extern "C" void deform(int n, float *base,float *norm, uint8_t *J,float *W,float *m, float *out){
 for(int i=0;i<n;i++,base+=3,norm+=3,J+=4,W+=4,out+=10){
   float v[6]={};
   for(int j=0;j<4 && W[j]>0;j++){
    const float *a=m+16*J[j]; float w=W[j];
    for(int k=0;k<3;k++,a+=4){
     v[k]+=w*(a[0]*base[0]+a[1]*base[1]+a[2]*base[2]+a[3]);
     v[k+3]+=w*(a[0]*norm[0]+a[1]*norm[1]+a[2]*norm[2]);
    }
   }
   float inv=1/std::sqrt(1e-16f+v[3]*v[3]+v[4]*v[4]+v[5]*v[5]);
   for(int k=0;k<3;k++){out[k]=v[k];out[k+3]=v[k+3]*inv;}
 }
}
