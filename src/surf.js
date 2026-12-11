// acabado "mar, sal y arena" para lo que se mueve: personajes, zombis, armas, camioneta, cofres, objetos.
// Se mide en las coordenadas del propio modelo (en reposo), asi no "nada" al animarse
// interruptor solo para el diagnostico de rendimiento
export const SURF_OFF={value:0};
export const SK={cloth:0,skin:1,leather:2,metal:3,rubber:4,paint:5,hair:6,wood:7,organic:8,keep:9};
const GLSL=`
varying vec3 sp_,sn_;
float sh_(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float sv_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh_(i),sh_(i+vec3(1,0,0)),f.x),mix(sh_(i+vec3(0,1,0)),sh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh_(i+vec3(0,0,1)),sh_(i+vec3(1,0,1)),f.x),mix(sh_(i+vec3(0,1,1)),sh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sf_(vec3 p){return sv_(p)*.57+sv_(p*2.13+7.)*.29+sv_(p*4.41+3.)*.14;}
// detalle que se apaga cuando es mas fino que un pixel
float sd_(vec3 p,float f){return mix(sv_(p*f),.5,smoothstep(.35,.9,length(fwidth(p))*f));}
`;
const BODY=`
{
 #ifdef SKIND
 const int k_=SKIND;
 #else
 int k_=int(vsk_+.5);
 #endif
 vec3 p_=sp_*sfU_.x;vec3 c_=diffuseColor.rgb;float big_=sf_(p_*4.3),mid_=sf_(p_*13.+5.),fine_=sd_(p_,58.);
 // aristas: donde la normal gira deprisa para lo que avanza la superficie
 float cur_=length(fwidth(normalize(vNormal)))/max(length(fwidth(vViewPosition)),1e-5)/sfU_.x;
 float ed_=smoothstep(13.,34.,cur_)*(1.-smoothstep(90.,160.,cur_));
 if(k_==0){ // tela: aguas, pliegues desteñidos, trama y mugre
  c_*=.62+.76*big_;float l_=dot(c_,vec3(.3,.55,.15));c_=mix(c_,vec3(l_*1.75,l_*1.62,l_*1.3)+.012,smoothstep(.52,.72,mid_)*.62);
  float wv_=sd_(vec3(p_.x*1.,p_.y*.32,p_.z),150.),wh_=sd_(vec3(p_.x*.32,p_.y*1.,p_.z*.32),150.);c_*=.86+.14*wv_+.14*wh_;
  float fo_=sf_(vec3(p_.x*8.,p_.y*23.,p_.z*8.));c_*=1.-.52*smoothstep(.57,.74,fo_)*smoothstep(.34,.6,big_);c_*=1.+.34*smoothstep(.57,.74,sf_(vec3(p_.x*8.,p_.y*23.-1.3,p_.z*8.)))*smoothstep(.34,.6,big_);
  c_=mix(c_,c_*.45+vec3(.012,.006,0.),smoothstep(.58,.74,sf_(p_*6.5+19.)));c_=mix(c_,c_*2.+.035,ed_*.7);roughnessFactor=.96;}
 else if(k_==1){ // piel
  c_*=.91+.18*mid_;c_=mix(c_,c_*vec3(1.12,.84,.76),smoothstep(.5,.75,sf_(p_*9.+31.))*.55);c_*=.95+.1*sd_(p_,95.);roughnessFactor=.62;}
 else if(k_==2){ // cuero: arrugas, roces claros y brillo irregular
  float cr_=sf_(vec3(p_.x*17.,p_.y*41.,p_.z*17.));c_*=.76+.48*big_;c_*=1.-.4*(1.-smoothstep(.0,.045,abs(cr_-.52)));
  float sc_=smoothstep(.6,.76,sf_(p_*23.+9.));c_=mix(c_,c_*1.8+.025,max(sc_*.5,ed_*.75));roughnessFactor=mix(.42,.85,max(sc_,mid_));}
 else if(k_==3){ // metal pavonado: aristas bruñidas, rayas y grasa
  float sc_=smoothstep(.72,.82,sd_(vec3(p_.x*.16+p_.y*.5,p_.y,p_.z),74.))*smoothstep(.42,.66,mid_);
  c_*=.84+.32*big_;c_=mix(c_,vec3(.46,.44,.40),clamp(ed_*(.5+.6*mid_)+sc_*.4,0.,.85));
  float ru_=smoothstep(.69,.8,sf_(p_*8.+43.));c_=mix(c_,vec3(.17,.075,.028),ru_*.5);
  roughnessFactor=mix(.28,.68,big_);metalnessFactor=mix(max(metalnessFactor,.5),.2,ru_);}
 else if(k_==4){ // goma y plastico
  c_*=.82+.36*mid_;c_*=.93+.14*fine_;c_=mix(c_,c_*1.8+.018,ed_*.55);roughnessFactor=.82;}
 else if(k_==5){ // chapa pintada: desconchones con imprimacion y oxido, chorretones
  float ch_=sf_(p_*5.6+sfU_.z)+ed_*.17+(fine_-.5)*.1;float drip_=sv_(vec3(p_.x*19.,p_.y*1.9,p_.z*19.));
  c_*=.9+.2*big_;float l_=dot(c_,vec3(.3,.55,.15));c_=mix(c_,vec3(l_*1.08,l_*1.04,l_*.96),smoothstep(.5,.78,sf_(p_*1.9+3.))*.38);
  float ru_=smoothstep(.735,.775,ch_);vec3 ox_=mix(vec3(.15,.046,.014),vec3(.34,.135,.04),mid_);
  c_=mix(c_,ox_,smoothstep(.6,.86,drip_)*smoothstep(.58,.73,ch_)*.6);c_=mix(c_,vec3(.30,.28,.25),smoothstep(.71,.73,ch_)*(1.-ru_));c_=mix(c_,ox_,ru_);
  c_=mix(c_,c_*1.35+.07,ed_*.45*(1.-ru_));float sw_=smoothstep(.71,.8,sd_(vec3(p_.x*.1,p_.y*1.3,p_.z*.4),55.))*smoothstep(.5,.7,mid_);c_=mix(c_,c_*1.4+.05,sw_*.5);
  roughnessFactor=mix(.34,.95,max(ru_,smoothstep(.5,.75,big_)*.45));metalnessFactor=mix(.3,.04,ru_);}
 else if(k_==6){c_*=.62+.76*sd_(vec3(p_.x*2.6,p_.y*.5,p_.z*2.6),34.);roughnessFactor=.9;}
 else if(k_==7){ // madera
  float w_=sf_(vec3(p_.x*2.2,p_.y*17.,p_.z*17.)),li_=sd_(vec3(p_.x*.09,p_.y,p_.z),52.);c_*=.72+.56*w_;c_*=1.-.36*smoothstep(.6,.8,li_);
  c_*=1.-.4*smoothstep(.76,.86,sf_(p_*vec3(5.,12.,12.)+21.));c_=mix(c_,c_*1.8+.045,ed_*.7);roughnessFactor=mix(.5,.9,big_);}
 else if(k_==8){ // carne del nido: venas, moteado y brillo humedo
  vec3 q_=p_*2.6+vec3(sf_(p_*3.1),sf_(p_*3.1+5.),sf_(p_*3.1+9.))*1.7;float v1_=1.-smoothstep(.015,.06,abs(sf_(q_*1.5)-.5)),v2_=1.-smoothstep(.008,.035,abs(sf_(q_*3.7+13.)-.5));
  c_*=.66+.68*big_;c_=mix(c_,vec3(.045,.006,.016),v1_*.85);c_=mix(c_,vec3(.33,.10,.13),v2_*.65);c_=mix(c_,vec3(.40,.30,.17),smoothstep(.68,.8,sf_(p_*7.+27.))*.6);
  c_=mix(c_,c_*1.6+.02,ed_*.5);roughnessFactor=mix(.16,.6,mid_);}
 // arena y polvo en la parte baja, y posada en lo que mira arriba
 if(sfU_.w>0.){float low_=1.-smoothstep(.0,sfU_.w*(.65+.7*big_),sp_.y+(mid_-.5)*.22);float up_=smoothstep(.62,.97,sn_.y);
  vec3 sa_=vec3(.55,.36,.17)*(.85+.3*fine_);float am_=clamp(low_*(.42+.4*smoothstep(.35,.65,mid_))+up_*smoothstep(.55,.8,sf_(p_*6.+51.))*.17,0.,.8);
  if(k_!=1&&k_!=8){if(k_==2)am_*=.45;if(k_==4)am_*=.55;c_=mix(c_,sa_,am_);roughnessFactor=mix(roughnessFactor,1.,am_);metalnessFactor*=1.-am_;}}
 diffuseColor.rgb=c_;
}`;
// luz de contorno: separa la figura del suelo
const RIM=`if(sfOff_<.5){float fr_=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),3.);outgoingLight+=vec3(1.,.82,.58)*fr_*sfU_.y*(.35+.65*clamp(dot(normalize(vNormal),vec3(.35,.8,.2)),0.,1.))*(.4+diffuseColor.rgb);}
#include <opaque_fragment>`;
export function surface(m,kind,{dust=0,scale=1,rim=.12,seed=0}={}){
 if(m.userData.surf)return m;m.userData.surf=true;
 const prev=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m),has=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'),base=has?(Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?pk():prev.toString()):'';
 // las cifras van en uniformes para compartir programa; la clase, fija, para que cada uno compile solo su rama
 const attr=kind==='attr',key=`surf|${kind}|${base}`,u={sfU_:{value:new Float32Array([scale,rim,seed,dust])}};
 m.onBeforeCompile=(s,r)=>{if(has)prev.call(m,s,r);s.uniforms.sfU_=u.sfU_;s.uniforms.sfOff_=SURF_OFF;
  s.vertexShader='varying vec3 sp_,sn_;\n'+(attr?'attribute float aK;varying float vsk_;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsp_=position;sn_=normal;'+(attr?'vsk_=aK;':''));
  s.fragmentShader=(attr?'varying float vsk_;\n':`#define SKIND ${SK[kind]}\n`)+'uniform vec4 sfU_;uniform float sfOff_;\n'+GLSL+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(sfOff_<.5)'+BODY).replace('#include <opaque_fragment>',RIM)};
 m.customProgramCacheKey=()=>key;m.needsUpdate=true;return m}
