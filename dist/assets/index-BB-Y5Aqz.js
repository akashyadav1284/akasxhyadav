(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&n(s)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();const Wt=Object.freeze({LOADING:"LOADING",FORMING:"FORMING",INTERACTIVE:"INTERACTIVE",REVEALING:"REVEALING",REVEALED:"REVEALED",REVERSING:"REVERSING"});class zd{constructor(){this._state=Wt.LOADING,this._listeners=new Map}get state(){return this._state}setState(e){if(!Object.values(Wt).includes(e))throw new Error(`Invalid animation state: ${e}`);if(this._state===e)return;const t=this._state;this._state=e,this._emit("stateChange",{state:e,previous:t}),e===Wt.REVEALED&&this._emit("revealComplete",{state:e})}on(e,t){return this._listeners.has(e)||this._listeners.set(e,new Set),this._listeners.get(e).add(t),()=>{var n;return(n=this._listeners.get(e))==null?void 0:n.delete(t)}}onRevealComplete(e){return this.on("revealComplete",e)}_emit(e,t){const n=this._listeners.get(e);if(n)for(const i of n)i(t)}}const Vd=new Set(["ArrowUp","ArrowDown","PageUp","PageDown","Space"," ","Home","End"]);class Hd{constructor(){this._locked=!0,this._onWheel=this._prevent.bind(this),this._onTouchMove=this._prevent.bind(this),this._onKeyDown=this._handleKeyDown.bind(this),this.lock()}get isLocked(){return this._locked}lock(){this._locked=!0,document.body.classList.add("scroll-locked"),window.addEventListener("wheel",this._onWheel,{passive:!1}),window.addEventListener("touchmove",this._onTouchMove,{passive:!1}),window.addEventListener("keydown",this._onKeyDown,{passive:!1})}unlock(){this._locked=!1,document.body.classList.remove("scroll-locked"),window.removeEventListener("wheel",this._onWheel),window.removeEventListener("touchmove",this._onTouchMove),window.removeEventListener("keydown",this._onKeyDown)}_prevent(e){this._locked&&e.preventDefault()}_handleKeyDown(e){this._locked&&Vd.has(e.key)&&e.preventDefault()}dispose(){this.unlock()}}function Gd(){const o=window.matchMedia("(max-width: 768px)").matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent),e=navigator.hardwareConcurrency||4,t=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let n=9e4;o||t?n=0:e<=4&&(n=6e4);const i=o?1.5:2;return{targetParticles:n,dustParticles:o?160:360,dpr:Math.min(window.devicePixelRatio||1,i),isMobile:o,reducedMotion:t,revealDurationSec:t?.4:3.6,formingDurationSec:t?.4:2.6}}const eu=[{key:"photo",path:"/assets/photo.png",label:"photo.png (Original portrait)"},{key:"clayFront",path:"/assets/clay-front.png",label:"clay-front.png (Front-facing clay sculpture)"},{key:"claySide",path:"/assets/clay-side.png",label:"clay-side.png (90-degree side-facing clay sculpture)"}];class Xh extends Error{constructor(e){super(`Missing required portrait assets: ${e.join(", ")}`),this.name="MissingAssetsError",this.missingFiles=e}}async function Wd(o){const e=[],t=new Map,n=eu.length,i=new Array(n).fill(0),r=()=>{const u=i.reduce((d,h)=>d+h,0),f=Math.min(100,Math.round(u/n*100));o==null||o(f)};if(await Promise.all(eu.map(async(u,f)=>{try{const d=await fetch(u.path,{cache:"no-cache"});if(!d.ok){e.push(u.label);return}const h=Number(d.headers.get("content-length"))||0;if(!d.body||!h){const _=await d.blob();i[f]=1,r(),t.set(u.key,_);return}const g=d.body.getReader(),p=[];let m=0;for(;;){const{done:_,value:x}=await g.read();if(_)break;p.push(x),m+=x.byteLength,i[f]=Math.min(1,m/h),r()}i[f]=1,r(),t.set(u.key,new Blob(p))}catch{e.push(u.label)}})),e.length>0)throw new Xh(e);const[s,a,l]=await Promise.all([uo(t.get("photo")),uo(t.get("clayFront")),uo(t.get("claySide"))]),c=512;return{photoImg:s,photoData:ho(s,c,c),clayFrontData:ho(a,c,c),claySideData:ho(l,c,c),size:c}}function uo(o){return new Promise((e,t)=>{const n=URL.createObjectURL(o),i=new Image;i.onload=()=>{URL.revokeObjectURL(n),e(i)},i.onerror=()=>{URL.revokeObjectURL(n),t(new Error("Failed to decode portrait image."))},i.src=n})}function ho(o,e,t){const n=document.createElement("canvas");n.width=e,n.height=t;const i=n.getContext("2d",{willReadFrequently:!0}),r=Math.min(e/o.width,t/o.height),s=o.width*r,a=o.height*r,l=(e-s)*.5,c=(t-a)*.5;return i.clearRect(0,0,e,t),i.drawImage(o,l,c,s,a),i.getImageData(0,0,e,t)}class Xd{constructor(){this.targetX=0,this.targetY=0,this.currentX=0,this.currentY=0,this.enabled=!1,this.pointerInside=!1,this.scatterStrength=0,this._onPointerMove=this._handlePointerMove.bind(this),this._onPointerLeave=()=>{this.pointerInside=!1},window.addEventListener("pointermove",this._onPointerMove,{passive:!0}),document.addEventListener("pointerleave",this._onPointerLeave,{passive:!0})}_handlePointerMove(e){this.enabled&&(this.pointerInside=!0,this.targetX=e.clientX/window.innerWidth*2-1,this.targetY=-(e.clientY/window.innerHeight*2-1))}disableAndRestore(){this.enabled=!1,this.pointerInside=!1}update(e){const t=1-Math.exp(-10*e);this.currentX+=(this.targetX-this.currentX)*t,this.currentY+=(this.targetY-this.currentY)*t;const n=this.enabled&&this.pointerInside?1:0,i=n>this.scatterStrength?8:3.2;this.scatterStrength+=(n-this.scatterStrength)*(1-Math.exp(-i*e))}dispose(){window.removeEventListener("pointermove",this._onPointerMove),document.removeEventListener("pointerleave",this._onPointerLeave)}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const hc="172",Yd=0,tu=1,qd=2,Yh=1,qh=2,ei=3,ci=0,Xt=1,Cn=2,bi=0,Ur=1,Ri=2,nu=3,iu=4,Kd=5,Zi=100,jd=101,$d=102,Zd=103,Jd=104,Qd=200,ep=201,tp=202,np=203,al=204,ol=205,ip=206,rp=207,sp=208,ap=209,op=210,lp=211,cp=212,up=213,hp=214,ll=0,cl=1,ul=2,Hr=3,hl=4,fl=5,dl=6,pl=7,Kh=0,fp=1,dp=2,Ci=0,pp=1,mp=2,gp=3,_p=4,vp=5,xp=6,yp=7,ru="attached",Sp="detached",jh=300,Gr=301,Wr=302,ml=303,gl=304,eo=306,Xr=1e3,Mi=1001,Oa=1002,Yt=1003,$h=1004,Ss=1005,cn=1006,Aa=1007,si=1008,ui=1009,Zh=1010,Jh=1011,Is=1012,fc=1013,sr=1014,Ln=1015,Xs=1016,dc=1017,pc=1018,Yr=1020,Qh=35902,ef=1021,tf=1022,Sn=1023,nf=1024,rf=1025,Nr=1026,qr=1027,mc=1028,gc=1029,sf=1030,_c=1031,vc=1033,ba=33776,Ra=33777,Ca=33778,Pa=33779,_l=35840,vl=35841,xl=35842,yl=35843,Sl=36196,Ml=37492,Tl=37496,El=37808,wl=37809,Al=37810,bl=37811,Rl=37812,Cl=37813,Pl=37814,Il=37815,Ll=37816,Dl=37817,Ul=37818,Nl=37819,Fl=37820,Ol=37821,Ia=36492,Bl=36494,kl=36495,af=36283,zl=36284,Vl=36285,Hl=36286,Mp=2200,Tp=2201,Ep=2202,Ls=2300,Ds=2301,fo=2302,Rr=2400,Cr=2401,Ba=2402,xc=2500,wp=2501,Ap=0,of=1,Gl=2,bp=3200,Rp=3201,lf=0,Cp=1,yi="",yt="srgb",Kt="srgb-linear",ka="linear",st="srgb",hr=7680,su=519,Pp=512,Ip=513,Lp=514,cf=515,Dp=516,Up=517,Np=518,Fp=519,Wl=35044,au="300 es",ai=2e3,za=2001;class or{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const i=this._listeners[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,s=i.length;r<s;r++)i[r].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ou=1234567;const ws=Math.PI/180,Kr=180/Math.PI;function Un(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ft[o&255]+Ft[o>>8&255]+Ft[o>>16&255]+Ft[o>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]).toLowerCase()}function We(o,e,t){return Math.max(e,Math.min(t,o))}function yc(o,e){return(o%e+e)%e}function Op(o,e,t,n,i){return n+(o-e)*(i-n)/(t-e)}function Bp(o,e,t){return o!==e?(t-o)/(e-o):0}function As(o,e,t){return(1-t)*o+t*e}function kp(o,e,t,n){return As(o,e,1-Math.exp(-t*n))}function zp(o,e=1){return e-Math.abs(yc(o,e*2)-e)}function Vp(o,e,t){return o<=e?0:o>=t?1:(o=(o-e)/(t-e),o*o*(3-2*o))}function Hp(o,e,t){return o<=e?0:o>=t?1:(o=(o-e)/(t-e),o*o*o*(o*(o*6-15)+10))}function Gp(o,e){return o+Math.floor(Math.random()*(e-o+1))}function Wp(o,e){return o+Math.random()*(e-o)}function Xp(o){return o*(.5-Math.random())}function Yp(o){o!==void 0&&(ou=o);let e=ou+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function qp(o){return o*ws}function Kp(o){return o*Kr}function jp(o){return(o&o-1)===0&&o!==0}function $p(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function Zp(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function Jp(o,e,t,n,i){const r=Math.cos,s=Math.sin,a=r(t/2),l=s(t/2),c=r((e+n)/2),u=s((e+n)/2),f=r((e-n)/2),d=s((e-n)/2),h=r((n-e)/2),g=s((n-e)/2);switch(i){case"XYX":o.set(a*u,l*f,l*d,a*c);break;case"YZY":o.set(l*d,a*u,l*f,a*c);break;case"ZXZ":o.set(l*f,l*d,a*u,a*c);break;case"XZX":o.set(a*u,l*g,l*h,a*c);break;case"YXY":o.set(l*h,a*u,l*g,a*c);break;case"ZYZ":o.set(l*g,l*h,a*u,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Pn(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function rt(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const Qp={DEG2RAD:ws,RAD2DEG:Kr,generateUUID:Un,clamp:We,euclideanModulo:yc,mapLinear:Op,inverseLerp:Bp,lerp:As,damp:kp,pingpong:zp,smoothstep:Vp,smootherstep:Hp,randInt:Gp,randFloat:Wp,randFloatSpread:Xp,seededRandom:Yp,degToRad:qp,radToDeg:Kp,isPowerOfTwo:jp,ceilPowerOfTwo:$p,floorPowerOfTwo:Zp,setQuaternionFromProperEuler:Jp,normalize:rt,denormalize:Pn};class Fe{constructor(e=0,t=0){Fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,s=this.y-e.y;return this.x=r*n-s*i+e.x,this.y=r*i+s*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ne{constructor(e,t,n,i,r,s,a,l,c){Ne.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,s,a,l,c)}set(e,t,n,i,r,s,a,l,c){const u=this.elements;return u[0]=e,u[1]=i,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=s,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,s=n[0],a=n[3],l=n[6],c=n[1],u=n[4],f=n[7],d=n[2],h=n[5],g=n[8],p=i[0],m=i[3],_=i[6],x=i[1],T=i[4],S=i[7],v=i[2],w=i[5],E=i[8];return r[0]=s*p+a*x+l*v,r[3]=s*m+a*T+l*w,r[6]=s*_+a*S+l*E,r[1]=c*p+u*x+f*v,r[4]=c*m+u*T+f*w,r[7]=c*_+u*S+f*E,r[2]=d*p+h*x+g*v,r[5]=d*m+h*T+g*w,r[8]=d*_+h*S+g*E,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*s*u-t*a*c-n*r*u+n*a*l+i*r*c-i*s*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],a=e[5],l=e[6],c=e[7],u=e[8],f=u*s-a*c,d=a*l-u*r,h=c*r-s*l,g=t*f+n*d+i*h;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const p=1/g;return e[0]=f*p,e[1]=(i*c-u*n)*p,e[2]=(a*n-i*s)*p,e[3]=d*p,e[4]=(u*t-i*l)*p,e[5]=(i*r-a*t)*p,e[6]=h*p,e[7]=(n*l-c*t)*p,e[8]=(s*t-n*r)*p,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,s,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*s+c*a)+s+e,-i*c,i*l,-i*(-c*s+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(po.makeScale(e,t)),this}rotate(e){return this.premultiply(po.makeRotation(-e)),this}translate(e,t){return this.premultiply(po.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const po=new Ne;function uf(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Us(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function em(){const o=Us("canvas");return o.style.display="block",o}const lu={};function br(o){o in lu||(lu[o]=!0,console.warn(o))}function tm(o,e,t){return new Promise(function(n,i){function r(){switch(o.clientWaitSync(e,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:i();break;case o.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function nm(o){const e=o.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function im(o){const e=o.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const cu=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),uu=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function rm(){const o={enabled:!0,workingColorSpace:Kt,spaces:{},convert:function(i,r,s){return this.enabled===!1||r===s||!r||!s||(this.spaces[r].transfer===st&&(i.r=li(i.r),i.g=li(i.g),i.b=li(i.b)),this.spaces[r].primaries!==this.spaces[s].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[s].fromXYZ)),this.spaces[s].transfer===st&&(i.r=Fr(i.r),i.g=Fr(i.g),i.b=Fr(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===yi?ka:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,s){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[s].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return o.define({[Kt]:{primaries:e,whitePoint:n,transfer:ka,toXYZ:cu,fromXYZ:uu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:yt},outputColorSpaceConfig:{drawingBufferColorSpace:yt}},[yt]:{primaries:e,whitePoint:n,transfer:st,toXYZ:cu,fromXYZ:uu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:yt}}}),o}const $e=rm();function li(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Fr(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let fr;class sm{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{fr===void 0&&(fr=Us("canvas")),fr.width=e.width,fr.height=e.height;const n=fr.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=fr}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Us("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let s=0;s<r.length;s++)r[s]=li(r[s]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(li(t[n]/255)*255):t[n]=li(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let am=0;class hf{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:am++}),this.uuid=Un(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let s=0,a=i.length;s<a;s++)i[s].isDataTexture?r.push(mo(i[s].image)):r.push(mo(i[s]))}else r=mo(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function mo(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?sm.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let om=0;class Et extends or{constructor(e=Et.DEFAULT_IMAGE,t=Et.DEFAULT_MAPPING,n=Mi,i=Mi,r=cn,s=si,a=Sn,l=ui,c=Et.DEFAULT_ANISOTROPY,u=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=Un(),this.name="",this.source=new hf(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=s,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==jh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xr:e.x=e.x-Math.floor(e.x);break;case Mi:e.x=e.x<0?0:1;break;case Oa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xr:e.y=e.y-Math.floor(e.y);break;case Mi:e.y=e.y<0?0:1;break;case Oa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Et.DEFAULT_IMAGE=null;Et.DEFAULT_MAPPING=jh;Et.DEFAULT_ANISOTROPY=1;class Qe{constructor(e=0,t=0,n=0,i=1){Qe.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i+s[12]*r,this.y=s[1]*t+s[5]*n+s[9]*i+s[13]*r,this.z=s[2]*t+s[6]*n+s[10]*i+s[14]*r,this.w=s[3]*t+s[7]*n+s[11]*i+s[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const l=e.elements,c=l[0],u=l[4],f=l[8],d=l[1],h=l[5],g=l[9],p=l[2],m=l[6],_=l[10];if(Math.abs(u-d)<.01&&Math.abs(f-p)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(f+p)<.1&&Math.abs(g+m)<.1&&Math.abs(c+h+_-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,S=(h+1)/2,v=(_+1)/2,w=(u+d)/4,E=(f+p)/4,A=(g+m)/4;return T>S&&T>v?T<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(T),i=w/n,r=E/n):S>v?S<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(S),n=w/i,r=A/i):v<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(v),n=E/r,i=A/r),this.set(n,i,r,t),this}let x=Math.sqrt((m-g)*(m-g)+(f-p)*(f-p)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(f-p)/x,this.z=(d-u)/x,this.w=Math.acos((c+h+_-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class lm extends or{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Qe(0,0,e,t),this.scissorTest=!1,this.viewport=new Qe(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Et(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const s=n.count;for(let a=0;a<s;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;const t=Object.assign({},e.texture.image);return this.texture.source=new hf(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ar extends lm{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class ff extends Et{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class cm extends Et{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Nn{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,s,a){let l=n[i+0],c=n[i+1],u=n[i+2],f=n[i+3];const d=r[s+0],h=r[s+1],g=r[s+2],p=r[s+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=f;return}if(a===1){e[t+0]=d,e[t+1]=h,e[t+2]=g,e[t+3]=p;return}if(f!==p||l!==d||c!==h||u!==g){let m=1-a;const _=l*d+c*h+u*g+f*p,x=_>=0?1:-1,T=1-_*_;if(T>Number.EPSILON){const v=Math.sqrt(T),w=Math.atan2(v,_*x);m=Math.sin(m*w)/v,a=Math.sin(a*w)/v}const S=a*x;if(l=l*m+d*S,c=c*m+h*S,u=u*m+g*S,f=f*m+p*S,m===1-a){const v=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=v,c*=v,u*=v,f*=v}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,i,r,s){const a=n[i],l=n[i+1],c=n[i+2],u=n[i+3],f=r[s],d=r[s+1],h=r[s+2],g=r[s+3];return e[t]=a*g+u*f+l*h-c*d,e[t+1]=l*g+u*d+c*f-a*h,e[t+2]=c*g+u*h+a*d-l*f,e[t+3]=u*g-a*f-l*d-c*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,s=e._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(i/2),f=a(r/2),d=l(n/2),h=l(i/2),g=l(r/2);switch(s){case"XYZ":this._x=d*u*f+c*h*g,this._y=c*h*f-d*u*g,this._z=c*u*g+d*h*f,this._w=c*u*f-d*h*g;break;case"YXZ":this._x=d*u*f+c*h*g,this._y=c*h*f-d*u*g,this._z=c*u*g-d*h*f,this._w=c*u*f+d*h*g;break;case"ZXY":this._x=d*u*f-c*h*g,this._y=c*h*f+d*u*g,this._z=c*u*g+d*h*f,this._w=c*u*f-d*h*g;break;case"ZYX":this._x=d*u*f-c*h*g,this._y=c*h*f+d*u*g,this._z=c*u*g-d*h*f,this._w=c*u*f+d*h*g;break;case"YZX":this._x=d*u*f+c*h*g,this._y=c*h*f+d*u*g,this._z=c*u*g-d*h*f,this._w=c*u*f-d*h*g;break;case"XZY":this._x=d*u*f-c*h*g,this._y=c*h*f-d*u*g,this._z=c*u*g+d*h*f,this._w=c*u*f+d*h*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],s=t[1],a=t[5],l=t[9],c=t[2],u=t[6],f=t[10],d=n+a+f;if(d>0){const h=.5/Math.sqrt(d+1);this._w=.25/h,this._x=(u-l)*h,this._y=(r-c)*h,this._z=(s-i)*h}else if(n>a&&n>f){const h=2*Math.sqrt(1+n-a-f);this._w=(u-l)/h,this._x=.25*h,this._y=(i+s)/h,this._z=(r+c)/h}else if(a>f){const h=2*Math.sqrt(1+a-n-f);this._w=(r-c)/h,this._x=(i+s)/h,this._y=.25*h,this._z=(l+u)/h}else{const h=2*Math.sqrt(1+f-n-a);this._w=(s-i)/h,this._x=(r+c)/h,this._y=(l+u)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,s=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+s*a+i*c-r*l,this._y=i*u+s*l+r*a-n*c,this._z=r*u+s*c+n*l-i*a,this._w=s*u-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,r=this._z,s=this._w;let a=s*e._w+n*e._x+i*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=s,this._x=n,this._y=i,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const h=1-t;return this._w=h*s+t*this._w,this._x=h*n+t*this._x,this._y=h*i+t*this._y,this._z=h*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,a),f=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=s*f+this._w*d,this._x=n*f+this._x*d,this._y=i*f+this._y*d,this._z=r*f+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class V{constructor(e=0,t=0,n=0){V.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(hu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(hu.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,s=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*s,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*s,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*s,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,s=e.y,a=e.z,l=e.w,c=2*(s*i-a*n),u=2*(a*t-r*i),f=2*(r*n-s*t);return this.x=t+l*c+s*f-a*u,this.y=n+l*u+a*c-r*f,this.z=i+l*f+r*u-s*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,s=t.x,a=t.y,l=t.z;return this.x=i*l-r*a,this.y=r*s-n*l,this.z=n*a-i*s,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return go.copy(this).projectOnVector(e),this.sub(go)}reflect(e){return this.sub(go.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const go=new V,hu=new Nn;class Fn{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(An.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(An.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=An.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let s=0,a=r.count;s<a;s++)e.isMesh===!0?e.getVertexPosition(s,An):An.fromBufferAttribute(r,s),An.applyMatrix4(e.matrixWorld),this.expandByPoint(An);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Js.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Js.copy(n.boundingBox)),Js.applyMatrix4(e.matrixWorld),this.union(Js)}const i=e.children;for(let r=0,s=i.length;r<s;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,An),An.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(us),Qs.subVectors(this.max,us),dr.subVectors(e.a,us),pr.subVectors(e.b,us),mr.subVectors(e.c,us),di.subVectors(pr,dr),pi.subVectors(mr,pr),Bi.subVectors(dr,mr);let t=[0,-di.z,di.y,0,-pi.z,pi.y,0,-Bi.z,Bi.y,di.z,0,-di.x,pi.z,0,-pi.x,Bi.z,0,-Bi.x,-di.y,di.x,0,-pi.y,pi.x,0,-Bi.y,Bi.x,0];return!_o(t,dr,pr,mr,Qs)||(t=[1,0,0,0,1,0,0,0,1],!_o(t,dr,pr,mr,Qs))?!1:(ea.crossVectors(di,pi),t=[ea.x,ea.y,ea.z],_o(t,dr,pr,mr,Qs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,An).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(An).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Kn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Kn=[new V,new V,new V,new V,new V,new V,new V,new V],An=new V,Js=new Fn,dr=new V,pr=new V,mr=new V,di=new V,pi=new V,Bi=new V,us=new V,Qs=new V,ea=new V,ki=new V;function _o(o,e,t,n,i){for(let r=0,s=o.length-3;r<=s;r+=3){ki.fromArray(o,r);const a=i.x*Math.abs(ki.x)+i.y*Math.abs(ki.y)+i.z*Math.abs(ki.z),l=e.dot(ki),c=t.dot(ki),u=n.dot(ki);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}const um=new Fn,hs=new V,vo=new V;class Wn{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):um.setFromPoints(e).getCenter(n);let i=0;for(let r=0,s=e.length;r<s;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hs.subVectors(e,this.center);const t=hs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(hs,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(vo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hs.copy(e.center).add(vo)),this.expandByPoint(hs.copy(e.center).sub(vo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const jn=new V,xo=new V,ta=new V,mi=new V,yo=new V,na=new V,So=new V;class to{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,jn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=jn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(jn.copy(this.origin).addScaledVector(this.direction,t),jn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){xo.copy(e).add(t).multiplyScalar(.5),ta.copy(t).sub(e).normalize(),mi.copy(this.origin).sub(xo);const r=e.distanceTo(t)*.5,s=-this.direction.dot(ta),a=mi.dot(this.direction),l=-mi.dot(ta),c=mi.lengthSq(),u=Math.abs(1-s*s);let f,d,h,g;if(u>0)if(f=s*l-a,d=s*a-l,g=r*u,f>=0)if(d>=-g)if(d<=g){const p=1/u;f*=p,d*=p,h=f*(f+s*d+2*a)+d*(s*f+d+2*l)+c}else d=r,f=Math.max(0,-(s*d+a)),h=-f*f+d*(d+2*l)+c;else d=-r,f=Math.max(0,-(s*d+a)),h=-f*f+d*(d+2*l)+c;else d<=-g?(f=Math.max(0,-(-s*r+a)),d=f>0?-r:Math.min(Math.max(-r,-l),r),h=-f*f+d*(d+2*l)+c):d<=g?(f=0,d=Math.min(Math.max(-r,-l),r),h=d*(d+2*l)+c):(f=Math.max(0,-(s*r+a)),d=f>0?r:Math.min(Math.max(-r,-l),r),h=-f*f+d*(d+2*l)+c);else d=s>0?-r:r,f=Math.max(0,-(s*d+a)),h=-f*f+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(xo).addScaledVector(ta,d),h}intersectSphere(e,t){jn.subVectors(e.center,this.origin);const n=jn.dot(this.direction),i=jn.dot(jn)-n*n,r=e.radius*e.radius;if(i>r)return null;const s=Math.sqrt(r-i),a=n-s,l=n+s;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,s,a,l;const c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,s=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,s=(e.min.y-d.y)*u),n>s||r>i||((r>n||isNaN(n))&&(n=r),(s<i||isNaN(i))&&(i=s),f>=0?(a=(e.min.z-d.z)*f,l=(e.max.z-d.z)*f):(a=(e.max.z-d.z)*f,l=(e.min.z-d.z)*f),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,jn)!==null}intersectTriangle(e,t,n,i,r){yo.subVectors(t,e),na.subVectors(n,e),So.crossVectors(yo,na);let s=this.direction.dot(So),a;if(s>0){if(i)return null;a=1}else if(s<0)a=-1,s=-s;else return null;mi.subVectors(this.origin,e);const l=a*this.direction.dot(na.crossVectors(mi,na));if(l<0)return null;const c=a*this.direction.dot(yo.cross(mi));if(c<0||l+c>s)return null;const u=-a*mi.dot(So);return u<0?null:this.at(u/s,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Oe{constructor(e,t,n,i,r,s,a,l,c,u,f,d,h,g,p,m){Oe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,s,a,l,c,u,f,d,h,g,p,m)}set(e,t,n,i,r,s,a,l,c,u,f,d,h,g,p,m){const _=this.elements;return _[0]=e,_[4]=t,_[8]=n,_[12]=i,_[1]=r,_[5]=s,_[9]=a,_[13]=l,_[2]=c,_[6]=u,_[10]=f,_[14]=d,_[3]=h,_[7]=g,_[11]=p,_[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Oe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/gr.setFromMatrixColumn(e,0).length(),r=1/gr.setFromMatrixColumn(e,1).length(),s=1/gr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*s,t[9]=n[9]*s,t[10]=n[10]*s,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,s=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),u=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const d=s*u,h=s*f,g=a*u,p=a*f;t[0]=l*u,t[4]=-l*f,t[8]=c,t[1]=h+g*c,t[5]=d-p*c,t[9]=-a*l,t[2]=p-d*c,t[6]=g+h*c,t[10]=s*l}else if(e.order==="YXZ"){const d=l*u,h=l*f,g=c*u,p=c*f;t[0]=d+p*a,t[4]=g*a-h,t[8]=s*c,t[1]=s*f,t[5]=s*u,t[9]=-a,t[2]=h*a-g,t[6]=p+d*a,t[10]=s*l}else if(e.order==="ZXY"){const d=l*u,h=l*f,g=c*u,p=c*f;t[0]=d-p*a,t[4]=-s*f,t[8]=g+h*a,t[1]=h+g*a,t[5]=s*u,t[9]=p-d*a,t[2]=-s*c,t[6]=a,t[10]=s*l}else if(e.order==="ZYX"){const d=s*u,h=s*f,g=a*u,p=a*f;t[0]=l*u,t[4]=g*c-h,t[8]=d*c+p,t[1]=l*f,t[5]=p*c+d,t[9]=h*c-g,t[2]=-c,t[6]=a*l,t[10]=s*l}else if(e.order==="YZX"){const d=s*l,h=s*c,g=a*l,p=a*c;t[0]=l*u,t[4]=p-d*f,t[8]=g*f+h,t[1]=f,t[5]=s*u,t[9]=-a*u,t[2]=-c*u,t[6]=h*f+g,t[10]=d-p*f}else if(e.order==="XZY"){const d=s*l,h=s*c,g=a*l,p=a*c;t[0]=l*u,t[4]=-f,t[8]=c*u,t[1]=d*f+p,t[5]=s*u,t[9]=h*f-g,t[2]=g*f-h,t[6]=a*u,t[10]=p*f+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hm,e,fm)}lookAt(e,t,n){const i=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),gi.crossVectors(n,sn),gi.lengthSq()===0&&(Math.abs(n.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),gi.crossVectors(n,sn)),gi.normalize(),ia.crossVectors(sn,gi),i[0]=gi.x,i[4]=ia.x,i[8]=sn.x,i[1]=gi.y,i[5]=ia.y,i[9]=sn.y,i[2]=gi.z,i[6]=ia.z,i[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,s=n[0],a=n[4],l=n[8],c=n[12],u=n[1],f=n[5],d=n[9],h=n[13],g=n[2],p=n[6],m=n[10],_=n[14],x=n[3],T=n[7],S=n[11],v=n[15],w=i[0],E=i[4],A=i[8],M=i[12],y=i[1],b=i[5],C=i[9],I=i[13],D=i[2],U=i[6],N=i[10],O=i[14],B=i[3],Z=i[7],ie=i[11],oe=i[15];return r[0]=s*w+a*y+l*D+c*B,r[4]=s*E+a*b+l*U+c*Z,r[8]=s*A+a*C+l*N+c*ie,r[12]=s*M+a*I+l*O+c*oe,r[1]=u*w+f*y+d*D+h*B,r[5]=u*E+f*b+d*U+h*Z,r[9]=u*A+f*C+d*N+h*ie,r[13]=u*M+f*I+d*O+h*oe,r[2]=g*w+p*y+m*D+_*B,r[6]=g*E+p*b+m*U+_*Z,r[10]=g*A+p*C+m*N+_*ie,r[14]=g*M+p*I+m*O+_*oe,r[3]=x*w+T*y+S*D+v*B,r[7]=x*E+T*b+S*U+v*Z,r[11]=x*A+T*C+S*N+v*ie,r[15]=x*M+T*I+S*O+v*oe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],s=e[1],a=e[5],l=e[9],c=e[13],u=e[2],f=e[6],d=e[10],h=e[14],g=e[3],p=e[7],m=e[11],_=e[15];return g*(+r*l*f-i*c*f-r*a*d+n*c*d+i*a*h-n*l*h)+p*(+t*l*h-t*c*d+r*s*d-i*s*h+i*c*u-r*l*u)+m*(+t*c*f-t*a*h-r*s*f+n*s*h+r*a*u-n*c*u)+_*(-i*a*u-t*l*f+t*a*d+i*s*f-n*s*d+n*l*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],s=e[4],a=e[5],l=e[6],c=e[7],u=e[8],f=e[9],d=e[10],h=e[11],g=e[12],p=e[13],m=e[14],_=e[15],x=f*m*c-p*d*c+p*l*h-a*m*h-f*l*_+a*d*_,T=g*d*c-u*m*c-g*l*h+s*m*h+u*l*_-s*d*_,S=u*p*c-g*f*c+g*a*h-s*p*h-u*a*_+s*f*_,v=g*f*l-u*p*l-g*a*d+s*p*d+u*a*m-s*f*m,w=t*x+n*T+i*S+r*v;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/w;return e[0]=x*E,e[1]=(p*d*r-f*m*r-p*i*h+n*m*h+f*i*_-n*d*_)*E,e[2]=(a*m*r-p*l*r+p*i*c-n*m*c-a*i*_+n*l*_)*E,e[3]=(f*l*r-a*d*r-f*i*c+n*d*c+a*i*h-n*l*h)*E,e[4]=T*E,e[5]=(u*m*r-g*d*r+g*i*h-t*m*h-u*i*_+t*d*_)*E,e[6]=(g*l*r-s*m*r-g*i*c+t*m*c+s*i*_-t*l*_)*E,e[7]=(s*d*r-u*l*r+u*i*c-t*d*c-s*i*h+t*l*h)*E,e[8]=S*E,e[9]=(g*f*r-u*p*r-g*n*h+t*p*h+u*n*_-t*f*_)*E,e[10]=(s*p*r-g*a*r+g*n*c-t*p*c-s*n*_+t*a*_)*E,e[11]=(u*a*r-s*f*r-u*n*c+t*f*c+s*n*h-t*a*h)*E,e[12]=v*E,e[13]=(u*p*i-g*f*i+g*n*d-t*p*d-u*n*m+t*f*m)*E,e[14]=(g*a*i-s*p*i-g*n*l+t*p*l+s*n*m-t*a*m)*E,e[15]=(s*f*i-u*a*i+u*n*l-t*f*l-s*n*d+t*a*d)*E,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,s=e.x,a=e.y,l=e.z,c=r*s,u=r*a;return this.set(c*s+n,c*a-i*l,c*l+i*a,0,c*a+i*l,u*a+n,u*l-i*s,0,c*l-i*a,u*l+i*s,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,s){return this.set(1,n,r,0,e,1,s,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,s=t._y,a=t._z,l=t._w,c=r+r,u=s+s,f=a+a,d=r*c,h=r*u,g=r*f,p=s*u,m=s*f,_=a*f,x=l*c,T=l*u,S=l*f,v=n.x,w=n.y,E=n.z;return i[0]=(1-(p+_))*v,i[1]=(h+S)*v,i[2]=(g-T)*v,i[3]=0,i[4]=(h-S)*w,i[5]=(1-(d+_))*w,i[6]=(m+x)*w,i[7]=0,i[8]=(g+T)*E,i[9]=(m-x)*E,i[10]=(1-(d+p))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let r=gr.set(i[0],i[1],i[2]).length();const s=gr.set(i[4],i[5],i[6]).length(),a=gr.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],bn.copy(this);const c=1/r,u=1/s,f=1/a;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=u,bn.elements[5]*=u,bn.elements[6]*=u,bn.elements[8]*=f,bn.elements[9]*=f,bn.elements[10]*=f,t.setFromRotationMatrix(bn),n.x=r,n.y=s,n.z=a,this}makePerspective(e,t,n,i,r,s,a=ai){const l=this.elements,c=2*r/(t-e),u=2*r/(n-i),f=(t+e)/(t-e),d=(n+i)/(n-i);let h,g;if(a===ai)h=-(s+r)/(s-r),g=-2*s*r/(s-r);else if(a===za)h=-s/(s-r),g=-s*r/(s-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=h,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,s,a=ai){const l=this.elements,c=1/(t-e),u=1/(n-i),f=1/(s-r),d=(t+e)*c,h=(n+i)*u;let g,p;if(a===ai)g=(s+r)*f,p=-2*f;else if(a===za)g=r*f,p=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-h,l[2]=0,l[6]=0,l[10]=p,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const gr=new V,bn=new Oe,hm=new V(0,0,0),fm=new V(1,1,1),gi=new V,ia=new V,sn=new V,fu=new Oe,du=new Nn;class Hn{constructor(e=0,t=0,n=0,i=Hn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],s=i[4],a=i[8],l=i[1],c=i[5],u=i[9],f=i[2],d=i[6],h=i[10];switch(t){case"XYZ":this._y=Math.asin(We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,h),this._z=Math.atan2(-s,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-We(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,h),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,h),this._z=Math.atan2(-s,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-We(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,h),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-s,c));break;case"YZX":this._z=Math.asin(We(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,h));break;case"XZY":this._z=Math.asin(-We(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return du.setFromEuler(this),this.setFromQuaternion(du,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Hn.DEFAULT_ORDER="XYZ";class df{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let dm=0;const pu=new V,_r=new Nn,$n=new Oe,ra=new V,fs=new V,pm=new V,mm=new Nn,mu=new V(1,0,0),gu=new V(0,1,0),_u=new V(0,0,1),vu={type:"added"},gm={type:"removed"},vr={type:"childadded",child:null},Mo={type:"childremoved",child:null};class pt extends or{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=Un(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=pt.DEFAULT_UP.clone();const e=new V,t=new Hn,n=new Nn,i=new V(1,1,1);function r(){n.setFromEuler(t,!1)}function s(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Oe},normalMatrix:{value:new Ne}}),this.matrix=new Oe,this.matrixWorld=new Oe,this.matrixAutoUpdate=pt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new df,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return _r.setFromAxisAngle(e,t),this.quaternion.multiply(_r),this}rotateOnWorldAxis(e,t){return _r.setFromAxisAngle(e,t),this.quaternion.premultiply(_r),this}rotateX(e){return this.rotateOnAxis(mu,e)}rotateY(e){return this.rotateOnAxis(gu,e)}rotateZ(e){return this.rotateOnAxis(_u,e)}translateOnAxis(e,t){return pu.copy(e).applyQuaternion(this.quaternion),this.position.add(pu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(mu,e)}translateY(e){return this.translateOnAxis(gu,e)}translateZ(e){return this.translateOnAxis(_u,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4($n.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ra.copy(e):ra.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$n.lookAt(fs,ra,this.up):$n.lookAt(ra,fs,this.up),this.quaternion.setFromRotationMatrix($n),i&&($n.extractRotation(i.matrixWorld),_r.setFromRotationMatrix($n),this.quaternion.premultiply(_r.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(vu),vr.child=e,this.dispatchEvent(vr),vr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(gm),Mo.child=e,this.dispatchEvent(Mo),Mo.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),$n.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),$n.multiply(e.parent.matrixWorld)),e.applyMatrix4($n),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(vu),vr.child=e,this.dispatchEvent(vr),vr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const s=this.children[n].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,e,pm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,mm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(r(e.animations,l))}}if(t){const a=s(e.geometries),l=s(e.materials),c=s(e.textures),u=s(e.images),f=s(e.shapes),d=s(e.skeletons),h=s(e.animations),g=s(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),h.length>0&&(n.animations=h),g.length>0&&(n.nodes=g)}return n.object=i,n;function s(a){const l=[];for(const c in a){const u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}pt.DEFAULT_UP=new V(0,1,0);pt.DEFAULT_MATRIX_AUTO_UPDATE=!0;pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Rn=new V,Zn=new V,To=new V,Jn=new V,xr=new V,yr=new V,xu=new V,Eo=new V,wo=new V,Ao=new V,bo=new Qe,Ro=new Qe,Co=new Qe;class In{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Rn.subVectors(e,t),i.cross(Rn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Rn.subVectors(i,t),Zn.subVectors(n,t),To.subVectors(e,t);const s=Rn.dot(Rn),a=Rn.dot(Zn),l=Rn.dot(To),c=Zn.dot(Zn),u=Zn.dot(To),f=s*c-a*a;if(f===0)return r.set(0,0,0),null;const d=1/f,h=(c*l-a*u)*d,g=(s*u-a*l)*d;return r.set(1-h-g,g,h)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Jn)===null?!1:Jn.x>=0&&Jn.y>=0&&Jn.x+Jn.y<=1}static getInterpolation(e,t,n,i,r,s,a,l){return this.getBarycoord(e,t,n,i,Jn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Jn.x),l.addScaledVector(s,Jn.y),l.addScaledVector(a,Jn.z),l)}static getInterpolatedAttribute(e,t,n,i,r,s){return bo.setScalar(0),Ro.setScalar(0),Co.setScalar(0),bo.fromBufferAttribute(e,t),Ro.fromBufferAttribute(e,n),Co.fromBufferAttribute(e,i),s.setScalar(0),s.addScaledVector(bo,r.x),s.addScaledVector(Ro,r.y),s.addScaledVector(Co,r.z),s}static isFrontFacing(e,t,n,i){return Rn.subVectors(n,t),Zn.subVectors(e,t),Rn.cross(Zn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Rn.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return In.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return In.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return In.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return In.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return In.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let s,a;xr.subVectors(i,n),yr.subVectors(r,n),Eo.subVectors(e,n);const l=xr.dot(Eo),c=yr.dot(Eo);if(l<=0&&c<=0)return t.copy(n);wo.subVectors(e,i);const u=xr.dot(wo),f=yr.dot(wo);if(u>=0&&f<=u)return t.copy(i);const d=l*f-u*c;if(d<=0&&l>=0&&u<=0)return s=l/(l-u),t.copy(n).addScaledVector(xr,s);Ao.subVectors(e,r);const h=xr.dot(Ao),g=yr.dot(Ao);if(g>=0&&h<=g)return t.copy(r);const p=h*c-l*g;if(p<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(n).addScaledVector(yr,a);const m=u*g-h*f;if(m<=0&&f-u>=0&&h-g>=0)return xu.subVectors(r,i),a=(f-u)/(f-u+(h-g)),t.copy(i).addScaledVector(xu,a);const _=1/(m+p+d);return s=p*_,a=d*_,t.copy(n).addScaledVector(xr,s).addScaledVector(yr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const pf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_i={h:0,s:0,l:0},sa={h:0,s:0,l:0};function Po(o,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?o+(e-o)*6*t:t<1/2?e:t<2/3?o+(e-o)*6*(2/3-t):o}class Ce{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=yt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,$e.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=$e.workingColorSpace){return this.r=e,this.g=t,this.b=n,$e.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=$e.workingColorSpace){if(e=yc(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,s=2*n-r;this.r=Po(s,r,e+1/3),this.g=Po(s,r,e),this.b=Po(s,r,e-1/3)}return $e.toWorkingColorSpace(this,i),this}setStyle(e,t=yt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const s=i[1],a=i[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(s===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=yt){const n=pf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=li(e.r),this.g=li(e.g),this.b=li(e.b),this}copyLinearToSRGB(e){return this.r=Fr(e.r),this.g=Fr(e.g),this.b=Fr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=yt){return $e.fromWorkingColorSpace(Ot.copy(this),e),Math.round(We(Ot.r*255,0,255))*65536+Math.round(We(Ot.g*255,0,255))*256+Math.round(We(Ot.b*255,0,255))}getHexString(e=yt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=$e.workingColorSpace){$e.fromWorkingColorSpace(Ot.copy(this),t);const n=Ot.r,i=Ot.g,r=Ot.b,s=Math.max(n,i,r),a=Math.min(n,i,r);let l,c;const u=(a+s)/2;if(a===s)l=0,c=0;else{const f=s-a;switch(c=u<=.5?f/(s+a):f/(2-s-a),s){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=$e.workingColorSpace){return $e.fromWorkingColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=yt){$e.fromWorkingColorSpace(Ot.copy(this),e);const t=Ot.r,n=Ot.g,i=Ot.b;return e!==yt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(_i),this.setHSL(_i.h+e,_i.s+t,_i.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_i),e.getHSL(sa);const n=As(_i.h,sa.h,t),i=As(_i.s,sa.s,t),r=As(_i.l,sa.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new Ce;Ce.NAMES=pf;let _m=0;class Vn extends or{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=Un(),this.name="",this.type="Material",this.blending=Ur,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=al,this.blendDst=ol,this.blendEquation=Zi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=su,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=hr,this.stencilZFail=hr,this.stencilZPass=hr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ur&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==al&&(n.blendSrc=this.blendSrc),this.blendDst!==ol&&(n.blendDst=this.blendDst),this.blendEquation!==Zi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Hr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==su&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==hr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==hr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==hr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const s=[];for(const a in r){const l=r[a];delete l.metadata,s.push(l)}return s}if(t){const r=i(e.textures),s=i(e.images);r.length>0&&(n.textures=r),s.length>0&&(n.images=s)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class oi extends Vn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.combine=Kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Mt=new V,aa=new Fe;class Ye{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Wl,this.updateRanges=[],this.gpuType=Ln,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyMatrix3(e),this.setXY(t,aa.x,aa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix3(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix4(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyNormalMatrix(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.transformDirection(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Pn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=rt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Pn(t,this.array)),t}setX(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Pn(t,this.array)),t}setY(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Pn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Pn(t,this.array)),t}setW(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array),i=rt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array),i=rt(i,this.array),r=rt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Wl&&(e.usage=this.usage),e}}class mf extends Ye{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class gf extends Ye{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class qt extends Ye{constructor(e,t,n){super(new Float32Array(e),t,n)}}let vm=0;const _n=new Oe,Io=new pt,Sr=new V,an=new Fn,ds=new Fn,bt=new V;class Ct extends or{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=Un(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(uf(e)?gf:mf)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ne().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return _n.makeRotationFromQuaternion(e),this.applyMatrix4(_n),this}rotateX(e){return _n.makeRotationX(e),this.applyMatrix4(_n),this}rotateY(e){return _n.makeRotationY(e),this.applyMatrix4(_n),this}rotateZ(e){return _n.makeRotationZ(e),this.applyMatrix4(_n),this}translate(e,t,n){return _n.makeTranslation(e,t,n),this.applyMatrix4(_n),this}scale(e,t,n){return _n.makeScale(e,t,n),this.applyMatrix4(_n),this}lookAt(e){return Io.lookAt(e),Io.updateMatrix(),this.applyMatrix4(Io.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Sr).negate(),this.translate(Sr.x,Sr.y,Sr.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const s=e[i];n.push(s.x,s.y,s.z||0)}this.setAttribute("position",new qt(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(bt.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(bt),bt.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(bt)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Wn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(e){const n=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let r=0,s=t.length;r<s;r++){const a=t[r];ds.setFromBufferAttribute(a),this.morphTargetsRelative?(bt.addVectors(an.min,ds.min),an.expandByPoint(bt),bt.addVectors(an.max,ds.max),an.expandByPoint(bt)):(an.expandByPoint(ds.min),an.expandByPoint(ds.max))}an.getCenter(n);let i=0;for(let r=0,s=e.count;r<s;r++)bt.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(bt));if(t)for(let r=0,s=t.length;r<s;r++){const a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)bt.fromBufferAttribute(a,c),l&&(Sr.fromBufferAttribute(e,c),bt.add(Sr)),i=Math.max(i,n.distanceToSquared(bt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ye(new Float32Array(4*n.count),4));const s=this.getAttribute("tangent"),a=[],l=[];for(let A=0;A<n.count;A++)a[A]=new V,l[A]=new V;const c=new V,u=new V,f=new V,d=new Fe,h=new Fe,g=new Fe,p=new V,m=new V;function _(A,M,y){c.fromBufferAttribute(n,A),u.fromBufferAttribute(n,M),f.fromBufferAttribute(n,y),d.fromBufferAttribute(r,A),h.fromBufferAttribute(r,M),g.fromBufferAttribute(r,y),u.sub(c),f.sub(c),h.sub(d),g.sub(d);const b=1/(h.x*g.y-g.x*h.y);isFinite(b)&&(p.copy(u).multiplyScalar(g.y).addScaledVector(f,-h.y).multiplyScalar(b),m.copy(f).multiplyScalar(h.x).addScaledVector(u,-g.x).multiplyScalar(b),a[A].add(p),a[M].add(p),a[y].add(p),l[A].add(m),l[M].add(m),l[y].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let A=0,M=x.length;A<M;++A){const y=x[A],b=y.start,C=y.count;for(let I=b,D=b+C;I<D;I+=3)_(e.getX(I+0),e.getX(I+1),e.getX(I+2))}const T=new V,S=new V,v=new V,w=new V;function E(A){v.fromBufferAttribute(i,A),w.copy(v);const M=a[A];T.copy(M),T.sub(v.multiplyScalar(v.dot(M))).normalize(),S.crossVectors(w,M);const b=S.dot(l[A])<0?-1:1;s.setXYZW(A,T.x,T.y,T.z,b)}for(let A=0,M=x.length;A<M;++A){const y=x[A],b=y.start,C=y.count;for(let I=b,D=b+C;I<D;I+=3)E(e.getX(I+0)),E(e.getX(I+1)),E(e.getX(I+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ye(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,h=n.count;d<h;d++)n.setXYZ(d,0,0,0);const i=new V,r=new V,s=new V,a=new V,l=new V,c=new V,u=new V,f=new V;if(e)for(let d=0,h=e.count;d<h;d+=3){const g=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);i.fromBufferAttribute(t,g),r.fromBufferAttribute(t,p),s.fromBufferAttribute(t,m),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(p,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,h=t.count;d<h;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),s.fromBufferAttribute(t,d+2),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)bt.fromBufferAttribute(e,t),bt.normalize(),e.setXYZ(t,bt.x,bt.y,bt.z)}toNonIndexed(){function e(a,l){const c=a.array,u=a.itemSize,f=a.normalized,d=new c.constructor(l.length*u);let h=0,g=0;for(let p=0,m=l.length;p<m;p++){a.isInterleavedBufferAttribute?h=l[p]*a.data.stride+a.offset:h=l[p]*u;for(let _=0;_<u;_++)d[g++]=c[h++]}return new Ye(d,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Ct,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=e(l,n);t.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let u=0,f=c.length;u<f;u++){const d=c[u],h=e(d,n);l.push(h)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;const s=this.groups;for(let a=0,l=s.length;a<l;a++){const c=s[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let f=0,d=c.length;f<d;f++){const h=c[f];u.push(h.toJSON(e.data))}u.length>0&&(i[l]=u,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const s=this.groups;s.length>0&&(e.data.groups=JSON.parse(JSON.stringify(s)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const c in i){const u=i[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],f=r[c];for(let d=0,h=f.length;d<h;d++)u.push(f[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const s=e.groups;for(let c=0,u=s.length;c<u;c++){const f=s[c];this.addGroup(f.start,f.count,f.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const yu=new Oe,zi=new to,oa=new Wn,Su=new V,la=new V,ca=new V,ua=new V,Lo=new V,ha=new V,Mu=new V,fa=new V;class _t extends pt{constructor(e=new Ct,t=new oi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=i.length;r<s;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,s=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const a=this.morphTargetInfluences;if(r&&a){ha.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=a[l],f=r[l];u!==0&&(Lo.fromBufferAttribute(f,e),s?ha.addScaledVector(Lo,u):ha.addScaledVector(Lo.sub(t),u))}t.add(ha)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),oa.copy(n.boundingSphere),oa.applyMatrix4(r),zi.copy(e.ray).recast(e.near),!(oa.containsPoint(zi.origin)===!1&&(zi.intersectSphere(oa,Su)===null||zi.origin.distanceToSquared(Su)>(e.far-e.near)**2))&&(yu.copy(r).invert(),zi.copy(e.ray).applyMatrix4(yu),!(n.boundingBox!==null&&zi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,zi)))}_computeIntersections(e,t,n){let i;const r=this.geometry,s=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,d=r.groups,h=r.drawRange;if(a!==null)if(Array.isArray(s))for(let g=0,p=d.length;g<p;g++){const m=d[g],_=s[m.materialIndex],x=Math.max(m.start,h.start),T=Math.min(a.count,Math.min(m.start+m.count,h.start+h.count));for(let S=x,v=T;S<v;S+=3){const w=a.getX(S),E=a.getX(S+1),A=a.getX(S+2);i=da(this,_,e,n,c,u,f,w,E,A),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,h.start),p=Math.min(a.count,h.start+h.count);for(let m=g,_=p;m<_;m+=3){const x=a.getX(m),T=a.getX(m+1),S=a.getX(m+2);i=da(this,s,e,n,c,u,f,x,T,S),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(s))for(let g=0,p=d.length;g<p;g++){const m=d[g],_=s[m.materialIndex],x=Math.max(m.start,h.start),T=Math.min(l.count,Math.min(m.start+m.count,h.start+h.count));for(let S=x,v=T;S<v;S+=3){const w=S,E=S+1,A=S+2;i=da(this,_,e,n,c,u,f,w,E,A),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,h.start),p=Math.min(l.count,h.start+h.count);for(let m=g,_=p;m<_;m+=3){const x=m,T=m+1,S=m+2;i=da(this,s,e,n,c,u,f,x,T,S),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function xm(o,e,t,n,i,r,s,a){let l;if(e.side===Xt?l=n.intersectTriangle(s,r,i,!0,a):l=n.intersectTriangle(i,r,s,e.side===ci,a),l===null)return null;fa.copy(a),fa.applyMatrix4(o.matrixWorld);const c=t.ray.origin.distanceTo(fa);return c<t.near||c>t.far?null:{distance:c,point:fa.clone(),object:o}}function da(o,e,t,n,i,r,s,a,l,c){o.getVertexPosition(a,la),o.getVertexPosition(l,ca),o.getVertexPosition(c,ua);const u=xm(o,e,t,n,la,ca,ua,Mu);if(u){const f=new V;In.getBarycoord(Mu,la,ca,ua,f),i&&(u.uv=In.getInterpolatedAttribute(i,a,l,c,f,new Fe)),r&&(u.uv1=In.getInterpolatedAttribute(r,a,l,c,f,new Fe)),s&&(u.normal=In.getInterpolatedAttribute(s,a,l,c,f,new V),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new V,materialIndex:0};In.getNormal(la,ca,ua,d.normal),u.face=d,u.barycoord=f}return u}class Ys extends Ct{constructor(e=1,t=1,n=1,i=1,r=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:s};const a=this;i=Math.floor(i),r=Math.floor(r),s=Math.floor(s);const l=[],c=[],u=[],f=[];let d=0,h=0;g("z","y","x",-1,-1,n,t,e,s,r,0),g("z","y","x",1,-1,n,t,-e,s,r,1),g("x","z","y",1,1,e,n,t,i,s,2),g("x","z","y",1,-1,e,n,-t,i,s,3),g("x","y","z",1,-1,e,t,n,i,r,4),g("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(u,3)),this.setAttribute("uv",new qt(f,2));function g(p,m,_,x,T,S,v,w,E,A,M){const y=S/E,b=v/A,C=S/2,I=v/2,D=w/2,U=E+1,N=A+1;let O=0,B=0;const Z=new V;for(let ie=0;ie<N;ie++){const oe=ie*b-I;for(let ue=0;ue<U;ue++){const ee=ue*y-C;Z[p]=ee*x,Z[m]=oe*T,Z[_]=D,c.push(Z.x,Z.y,Z.z),Z[p]=0,Z[m]=0,Z[_]=w>0?1:-1,u.push(Z.x,Z.y,Z.z),f.push(ue/E),f.push(1-ie/A),O+=1}}for(let ie=0;ie<A;ie++)for(let oe=0;oe<E;oe++){const ue=d+oe+U*ie,ee=d+oe+U*(ie+1),G=d+(oe+1)+U*(ie+1),K=d+(oe+1)+U*ie;l.push(ue,ee,K),l.push(ee,G,K),B+=6}a.addGroup(h,B,M),h+=B,d+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ys(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function jr(o){const e={};for(const t in o){e[t]={};for(const n in o[t]){const i=o[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Gt(o){const e={};for(let t=0;t<o.length;t++){const n=jr(o[t]);for(const i in n)e[i]=n[i]}return e}function ym(o){const e=[];for(let t=0;t<o.length;t++)e.push(o[t].clone());return e}function _f(o){const e=o.getRenderTarget();return e===null?o.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:$e.workingColorSpace}const Sm={clone:jr,merge:Gt};var Mm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Zt extends Vn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mm,this.fragmentShader=Tm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=jr(e.uniforms),this.uniformsGroups=ym(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const s=this.uniforms[i].value;s&&s.isTexture?t.uniforms[i]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[i]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[i]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[i]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[i]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[i]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[i]={type:"m4",value:s.toArray()}:t.uniforms[i]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class vf extends pt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Oe,this.projectionMatrix=new Oe,this.projectionMatrixInverse=new Oe,this.coordinateSystem=ai}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const vi=new V,Tu=new Fe,Eu=new Fe;class Rt extends vf{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Kr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ws*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Kr*2*Math.atan(Math.tan(ws*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vi.x,vi.y).multiplyScalar(-e/vi.z),vi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vi.x,vi.y).multiplyScalar(-e/vi.z)}getViewSize(e,t){return this.getViewBounds(e,Tu,Eu),t.subVectors(Eu,Tu)}setViewOffset(e,t,n,i,r,s){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ws*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const s=this.view;if(this.view!==null&&this.view.enabled){const l=s.fullWidth,c=s.fullHeight;r+=s.offsetX*i/l,t-=s.offsetY*n/c,i*=s.width/l,n*=s.height/c}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Mr=-90,Tr=1;class Em extends pt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Rt(Mr,Tr,e,t);i.layers=this.layers,this.add(i);const r=new Rt(Mr,Tr,e,t);r.layers=this.layers,this.add(r);const s=new Rt(Mr,Tr,e,t);s.layers=this.layers,this.add(s);const a=new Rt(Mr,Tr,e,t);a.layers=this.layers,this.add(a);const l=new Rt(Mr,Tr,e,t);l.layers=this.layers,this.add(l);const c=new Rt(Mr,Tr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,s,a,l]=t;for(const c of t)this.remove(c);if(e===ai)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===za)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,s,a,l,c,u]=this.children,f=e.getRenderTarget(),d=e.getActiveCubeFace(),h=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const p=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,s),e.setRenderTarget(n,2,i),e.render(t,a),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=p,e.setRenderTarget(n,5,i),e.render(t,u),e.setRenderTarget(f,d,h),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class xf extends Et{constructor(e,t,n,i,r,s,a,l,c,u){e=e!==void 0?e:[],t=t!==void 0?t:Gr,super(e,t,n,i,r,s,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class wm extends ar{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new xf(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:cn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ys(5,5,5),r=new Zt({name:"CubemapFromEquirect",uniforms:jr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Xt,blending:bi});r.uniforms.tEquirect.value=t;const s=new _t(i,r),a=t.minFilter;return t.minFilter===si&&(t.minFilter=cn),new Em(1,10,this).update(e,s),t.minFilter=a,s.geometry.dispose(),s.material.dispose(),this}clear(e,t,n,i){const r=e.getRenderTarget();for(let s=0;s<6;s++)e.setRenderTarget(this,s),e.clear(t,n,i);e.setRenderTarget(r)}}class Va{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ce(e),this.density=t}clone(){return new Va(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class $r extends pt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Hn,this.environmentIntensity=1,this.environmentRotation=new Hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Am{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Wl,this.updateRanges=[],this.version=0,this.uuid=Un()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Un()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Un()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Vt=new V;class Sc{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.applyMatrix4(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.applyNormalMatrix(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.transformDirection(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Pn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=rt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Pn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Pn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Pn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Pn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array),i=rt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),n=rt(n,this.array),i=rt(i,this.array),r=rt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new Ye(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Sc(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const wu=new V,Au=new Qe,bu=new Qe,bm=new V,Ru=new Oe,pa=new V,Do=new Wn,Cu=new Oe,Uo=new to;class Rm extends _t{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ru,this.bindMatrix=new Oe,this.bindMatrixInverse=new Oe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Fn),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,pa),this.boundingBox.expandByPoint(pa)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Wn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,pa),this.boundingSphere.expandByPoint(pa)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Do.copy(this.boundingSphere),Do.applyMatrix4(i),e.ray.intersectsSphere(Do)!==!1&&(Cu.copy(i).invert(),Uo.copy(e.ray).applyMatrix4(Cu),!(this.boundingBox!==null&&Uo.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Uo)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new Qe,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ru?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Sp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,i=this.geometry;Au.fromBufferAttribute(i.attributes.skinIndex,e),bu.fromBufferAttribute(i.attributes.skinWeight,e),wu.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const s=bu.getComponent(r);if(s!==0){const a=Au.getComponent(r);Ru.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(bm.copy(wu).applyMatrix4(Ru),s)}}return t.applyMatrix4(this.bindMatrixInverse)}}class yf extends pt{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Sf extends Et{constructor(e=null,t=1,n=1,i,r,s,a,l,c=Yt,u=Yt,f,d){super(null,s,a,l,c,u,i,r,f,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Pu=new Oe,Cm=new Oe;class Mc{constructor(e=[],t=[]){this.uuid=Un(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Oe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Oe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,s=e.length;r<s;r++){const a=e[r]?e[r].matrixWorld:Cm;Pu.multiplyMatrices(a,t[r]),Pu.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new Mc(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Sf(t,e,e,Sn,Ln);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){const r=e.bones[n];let s=t[r];s===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),s=new yf),this.bones.push(s),this.boneInverses.push(new Oe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){const s=t[i];e.bones.push(s.uuid);const a=n[i];e.boneInverses.push(a.toArray())}return e}}class Xl extends Ye{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Er=new Oe,Iu=new Oe,ma=[],Lu=new Fn,Pm=new Oe,ps=new _t,ms=new Wn;class Im extends _t{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Xl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Pm)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Fn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Er),Lu.copy(e.boundingBox).applyMatrix4(Er),this.boundingBox.union(Lu)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Wn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Er),ms.copy(e.boundingSphere).applyMatrix4(Er),this.boundingSphere.union(ms)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,s=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[s+a]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(ps.geometry=this.geometry,ps.material=this.material,ps.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ms.copy(this.boundingSphere),ms.applyMatrix4(n),e.ray.intersectsSphere(ms)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Er),Iu.multiplyMatrices(n,Er),ps.matrixWorld=Iu,ps.raycast(e,ma);for(let s=0,a=ma.length;s<a;s++){const l=ma[s];l.instanceId=r,l.object=this,t.push(l)}ma.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Xl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Sf(new Float32Array(i*this.count),i,this.count,mc,Ln));const r=this.morphTexture.source.data.data;let s=0;for(let c=0;c<n.length;c++)s+=n[c];const a=this.geometry.morphTargetsRelative?1:1-s,l=i*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}const No=new V,Lm=new V,Dm=new Ne;class Ki{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=No.subVectors(n,t).cross(Lm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(No),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Dm.getNormalMatrix(e),i=this.coplanarPoint(No).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Vi=new Wn,ga=new V;class Tc{constructor(e=new Ki,t=new Ki,n=new Ki,i=new Ki,r=new Ki,s=new Ki){this.planes=[e,t,n,i,r,s]}set(e,t,n,i,r,s){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(s),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ai){const n=this.planes,i=e.elements,r=i[0],s=i[1],a=i[2],l=i[3],c=i[4],u=i[5],f=i[6],d=i[7],h=i[8],g=i[9],p=i[10],m=i[11],_=i[12],x=i[13],T=i[14],S=i[15];if(n[0].setComponents(l-r,d-c,m-h,S-_).normalize(),n[1].setComponents(l+r,d+c,m+h,S+_).normalize(),n[2].setComponents(l+s,d+u,m+g,S+x).normalize(),n[3].setComponents(l-s,d-u,m-g,S-x).normalize(),n[4].setComponents(l-a,d-f,m-p,S-T).normalize(),t===ai)n[5].setComponents(l+a,d+f,m+p,S+T).normalize();else if(t===za)n[5].setComponents(a,f,p,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Vi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Vi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Vi)}intersectsSprite(e){return Vi.center.set(0,0,0),Vi.radius=.7071067811865476,Vi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Vi)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(ga.x=i.normal.x>0?e.max.x:e.min.x,ga.y=i.normal.y>0?e.max.y:e.min.y,ga.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ga)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Mf extends Vn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ha=new V,Ga=new V,Du=new Oe,gs=new to,_a=new Wn,Fo=new V,Uu=new V;class Ec extends pt{constructor(e=new Ct,t=new Mf){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Ha.fromBufferAttribute(t,i-1),Ga.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ha.distanceTo(Ga);e.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,s=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_a.copy(n.boundingSphere),_a.applyMatrix4(i),_a.radius+=r,e.ray.intersectsSphere(_a)===!1)return;Du.copy(i).invert(),gs.copy(e.ray).applyMatrix4(Du);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const h=Math.max(0,s.start),g=Math.min(u.count,s.start+s.count);for(let p=h,m=g-1;p<m;p+=c){const _=u.getX(p),x=u.getX(p+1),T=va(this,e,gs,l,_,x);T&&t.push(T)}if(this.isLineLoop){const p=u.getX(g-1),m=u.getX(h),_=va(this,e,gs,l,p,m);_&&t.push(_)}}else{const h=Math.max(0,s.start),g=Math.min(d.count,s.start+s.count);for(let p=h,m=g-1;p<m;p+=c){const _=va(this,e,gs,l,p,p+1);_&&t.push(_)}if(this.isLineLoop){const p=va(this,e,gs,l,g-1,h);p&&t.push(p)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=i.length;r<s;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function va(o,e,t,n,i,r){const s=o.geometry.attributes.position;if(Ha.fromBufferAttribute(s,i),Ga.fromBufferAttribute(s,r),t.distanceSqToSegment(Ha,Ga,Fo,Uu)>n)return;Fo.applyMatrix4(o.matrixWorld);const l=e.ray.origin.distanceTo(Fo);if(!(l<e.near||l>e.far))return{distance:l,point:Uu.clone().applyMatrix4(o.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:o}}const Nu=new V,Fu=new V;class Um extends Ec{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Nu.fromBufferAttribute(t,i),Fu.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Nu.distanceTo(Fu);e.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Nm extends Ec{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Wa extends Vn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Ou=new Oe,Yl=new to,xa=new Wn,ya=new V;class Or extends pt{constructor(e=new Ct,t=new Wa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,s=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xa.copy(n.boundingSphere),xa.applyMatrix4(i),xa.radius+=r,e.ray.intersectsSphere(xa)===!1)return;Ou.copy(i).invert(),Yl.copy(e.ray).applyMatrix4(Ou);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){const d=Math.max(0,s.start),h=Math.min(c.count,s.start+s.count);for(let g=d,p=h;g<p;g++){const m=c.getX(g);ya.fromBufferAttribute(f,m),Bu(ya,m,l,i,e,t,this)}}else{const d=Math.max(0,s.start),h=Math.min(f.count,s.start+s.count);for(let g=d,p=h;g<p;g++)ya.fromBufferAttribute(f,g),Bu(ya,g,l,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=i.length;r<s;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Bu(o,e,t,n,i,r,s){const a=Yl.distanceSqToPoint(o);if(a<t){const l=new V;Yl.closestPointToPoint(o,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:s})}}class Dn extends pt{constructor(){super(),this.isGroup=!0,this.type="Group"}}class Fm extends Et{constructor(e,t,n,i,r,s,a,l,c){super(e,t,n,i,r,s,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Tf extends Et{constructor(e,t,n,i,r,s,a,l,c,u=Nr){if(u!==Nr&&u!==qr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Nr&&(n=sr),n===void 0&&u===qr&&(n=Yr),super(null,i,r,s,a,l,u,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Yt,this.minFilter=l!==void 0?l:Yt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class lr extends Ct{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,s=t/2,a=Math.floor(n),l=Math.floor(i),c=a+1,u=l+1,f=e/a,d=t/l,h=[],g=[],p=[],m=[];for(let _=0;_<u;_++){const x=_*d-s;for(let T=0;T<c;T++){const S=T*f-r;g.push(S,-x,0),p.push(0,0,1),m.push(T/a),m.push(1-_/l)}}for(let _=0;_<l;_++)for(let x=0;x<a;x++){const T=x+c*_,S=x+c*(_+1),v=x+1+c*(_+1),w=x+1+c*_;h.push(T,S,w),h.push(S,v,w)}this.setIndex(h),this.setAttribute("position",new qt(g,3)),this.setAttribute("normal",new qt(p,3)),this.setAttribute("uv",new qt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new lr(e.width,e.height,e.widthSegments,e.heightSegments)}}class Pr extends Ct{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,s=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:s,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(s+a,Math.PI);let c=0;const u=[],f=new V,d=new V,h=[],g=[],p=[],m=[];for(let _=0;_<=n;_++){const x=[],T=_/n;let S=0;_===0&&s===0?S=.5/t:_===n&&l===Math.PI&&(S=-.5/t);for(let v=0;v<=t;v++){const w=v/t;f.x=-e*Math.cos(i+w*r)*Math.sin(s+T*a),f.y=e*Math.cos(s+T*a),f.z=e*Math.sin(i+w*r)*Math.sin(s+T*a),g.push(f.x,f.y,f.z),d.copy(f).normalize(),p.push(d.x,d.y,d.z),m.push(w+S,1-T),x.push(c++)}u.push(x)}for(let _=0;_<n;_++)for(let x=0;x<t;x++){const T=u[_][x+1],S=u[_][x],v=u[_+1][x],w=u[_+1][x+1];(_!==0||s>0)&&h.push(T,S,w),(_!==n-1||l<Math.PI)&&h.push(S,v,w)}this.setIndex(h),this.setAttribute("position",new qt(g,3)),this.setAttribute("normal",new qt(p,3)),this.setAttribute("uv",new qt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Qi extends Vn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lf,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Xn extends Qi{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Fe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return We(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Om extends Vn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Bm extends Vn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Sa(o,e,t){return!o||!t&&o.constructor===e?o:typeof e.BYTES_PER_ELEMENT=="number"?new e(o):Array.prototype.slice.call(o)}function km(o){return ArrayBuffer.isView(o)&&!(o instanceof DataView)}function zm(o){function e(i,r){return o[i]-o[r]}const t=o.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function ku(o,e,t){const n=o.length,i=new o.constructor(n);for(let r=0,s=0;s!==n;++r){const a=t[r]*e;for(let l=0;l!==e;++l)i[s++]=o[a+l]}return i}function Ef(o,e,t,n){let i=1,r=o[0];for(;r!==void 0&&r[n]===void 0;)r=o[i++];if(r===void 0)return;let s=r[n];if(s!==void 0)if(Array.isArray(s))do s=r[n],s!==void 0&&(e.push(r.time),t.push.apply(t,s)),r=o[i++];while(r!==void 0);else if(s.toArray!==void 0)do s=r[n],s!==void 0&&(e.push(r.time),s.toArray(t,t.length)),r=o[i++];while(r!==void 0);else do s=r[n],s!==void 0&&(e.push(r.time),t.push(s)),r=o[i++];while(r!==void 0)}class qs{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],r=t[n-1];e:{t:{let s;n:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break t}s=t.length;break n}if(!(e>=r)){const a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break t}s=n,n=0;break n}break e}for(;n<s;){const a=n+s>>>1;e<t[a]?s=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let s=0;s!==i;++s)t[s]=n[r+s];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class Vm extends qs{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Rr,endingEnd:Rr}}intervalChanged_(e,t,n){const i=this.parameterPositions;let r=e-2,s=e+1,a=i[r],l=i[s];if(a===void 0)switch(this.getSettings_().endingStart){case Cr:r=e,a=2*t-n;break;case Ba:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Cr:s=e,l=2*n-t;break;case Ba:s=1,l=n+i[1]-i[0];break;default:s=e-1,l=t}const c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=s*u}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,h=this._weightNext,g=(n-t)/(i-t),p=g*g,m=p*g,_=-d*m+2*d*p-d*g,x=(1+d)*m+(-1.5-2*d)*p+(-.5+d)*g+1,T=(-1-h)*m+(1.5+h)*p+.5*g,S=h*m-h*p;for(let v=0;v!==a;++v)r[v]=_*s[u+v]+x*s[c+v]+T*s[l+v]+S*s[f+v];return r}}class wf extends qs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(n-t)/(i-t),f=1-u;for(let d=0;d!==a;++d)r[d]=s[c+d]*f+s[l+d]*u;return r}}class Hm extends qs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class Yn{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Sa(t,this.TimeBufferType),this.values=Sa(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sa(e.times,Array),values:Sa(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Hm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new wf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Vm(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ls:t=this.InterpolantFactoryMethodDiscrete;break;case Ds:t=this.InterpolantFactoryMethodLinear;break;case fo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ls;case this.InterpolantFactoryMethodLinear:return Ds;case this.InterpolantFactoryMethodSmooth:return fo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let r=0,s=i-1;for(;r!==i&&n[r]<e;)++r;for(;s!==-1&&n[s]>t;)--s;if(++s,r!==0||s!==i){r>=s&&(s=Math.max(s,1),r=s-1);const a=this.getValueSize();this.times=n.slice(r,s),this.values=this.values.slice(r*a,s*a)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let s=null;for(let a=0;a!==r;a++){const l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(s!==null&&s>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,s),e=!1;break}s=l}if(i!==void 0&&km(i))for(let a=0,l=i.length;a!==l;++a){const c=i[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===fo,r=e.length-1;let s=1;for(let a=1;a<r;++a){let l=!1;const c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(i)l=!0;else{const f=a*n,d=f-n,h=f+n;for(let g=0;g!==n;++g){const p=t[f+g];if(p!==t[d+g]||p!==t[h+g]){l=!0;break}}}if(l){if(a!==s){e[s]=e[a];const f=a*n,d=s*n;for(let h=0;h!==n;++h)t[d+h]=t[f+h]}++s}}if(r>0){e[s]=e[r];for(let a=r*n,l=s*n,c=0;c!==n;++c)t[l+c]=t[a+c];++s}return s!==e.length?(this.times=e.slice(0,s),this.values=t.slice(0,s*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}}Yn.prototype.TimeBufferType=Float32Array;Yn.prototype.ValueBufferType=Float32Array;Yn.prototype.DefaultInterpolation=Ds;class ss extends Yn{constructor(e,t,n){super(e,t,n)}}ss.prototype.ValueTypeName="bool";ss.prototype.ValueBufferType=Array;ss.prototype.DefaultInterpolation=Ls;ss.prototype.InterpolantFactoryMethodLinear=void 0;ss.prototype.InterpolantFactoryMethodSmooth=void 0;class Af extends Yn{}Af.prototype.ValueTypeName="color";class Zr extends Yn{}Zr.prototype.ValueTypeName="number";class Gm extends qs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=(n-t)/(i-t);let c=e*a;for(let u=c+a;c!==u;c+=4)Nn.slerpFlat(r,0,s,c-a,s,c,l);return r}}class Jr extends Yn{InterpolantFactoryMethodLinear(e){return new Gm(this.times,this.values,this.getValueSize(),e)}}Jr.prototype.ValueTypeName="quaternion";Jr.prototype.InterpolantFactoryMethodSmooth=void 0;class as extends Yn{constructor(e,t,n){super(e,t,n)}}as.prototype.ValueTypeName="string";as.prototype.ValueBufferType=Array;as.prototype.DefaultInterpolation=Ls;as.prototype.InterpolantFactoryMethodLinear=void 0;as.prototype.InterpolantFactoryMethodSmooth=void 0;class Qr extends Yn{}Qr.prototype.ValueTypeName="vector";class ql{constructor(e="",t=-1,n=[],i=xc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Un(),this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,i=1/(e.fps||1);for(let s=0,a=n.length;s!==a;++s)t.push(Xm(n[s]).scale(i));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){const t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,s=n.length;r!==s;++r)t.push(Yn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){const r=t.length,s=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);const u=zm(l);l=ku(l,1,u),c=ku(c,1,u),!i&&l[0]===0&&(l.push(r),c.push(c[0])),s.push(new Zr(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,s)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){const c=e[a],u=c.name.match(r);if(u&&u.length>1){const f=u[1];let d=i[f];d||(i[f]=d=[]),d.push(c)}}const s=[];for(const a in i)s.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return s}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(f,d,h,g,p){if(h.length!==0){const m=[],_=[];Ef(h,m,_,g),m.length!==0&&p.push(new f(d,m,_))}},i=[],r=e.name||"default",s=e.fps||30,a=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let f=0;f<c.length;f++){const d=c[f].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const h={};let g;for(g=0;g<d.length;g++)if(d[g].morphTargets)for(let p=0;p<d[g].morphTargets.length;p++)h[d[g].morphTargets[p]]=-1;for(const p in h){const m=[],_=[];for(let x=0;x!==d[g].morphTargets.length;++x){const T=d[g];m.push(T.time),_.push(T.morphTarget===p?1:0)}i.push(new Zr(".morphTargetInfluence["+p+"]",m,_))}l=h.length*s}else{const h=".bones["+t[f].name+"]";n(Qr,h+".position",d,"pos",i),n(Jr,h+".quaternion",d,"rot",i),n(Qr,h+".scale",d,"scl",i)}}return i.length===0?null:new this(r,l,i,a)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,i=e.length;n!==i;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function Wm(o){switch(o.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Zr;case"vector":case"vector2":case"vector3":case"vector4":return Qr;case"color":return Af;case"quaternion":return Jr;case"bool":case"boolean":return ss;case"string":return as}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+o)}function Xm(o){if(o.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=Wm(o.type);if(o.times===void 0){const t=[],n=[];Ef(o.keys,t,n,"value"),o.times=t,o.values=n}return e.parse!==void 0?e.parse(o):new e(o.name,o.times,o.values,o.interpolation)}const Ti={enabled:!1,files:{},add:function(o,e){this.enabled!==!1&&(this.files[o]=e)},get:function(o){if(this.enabled!==!1)return this.files[o]},remove:function(o){delete this.files[o]},clear:function(){this.files={}}};class Ym{constructor(e,t,n){const i=this;let r=!1,s=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(u){a++,r===!1&&i.onStart!==void 0&&i.onStart(u,s,a),r=!0},this.itemEnd=function(u){s++,i.onProgress!==void 0&&i.onProgress(u,s,a),s===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){const f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,d=c.length;f<d;f+=2){const h=c[f],g=c[f+1];if(h.global&&(h.lastIndex=0),h.test(u))return g}return null}}}const qm=new Ym;class os{constructor(e){this.manager=e!==void 0?e:qm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}os.DEFAULT_MATERIAL_NAME="__DEFAULT";const Qn={};class Km extends Error{constructor(e,t){super(e),this.response=t}}class bf extends os{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=Ti.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Qn[e]!==void 0){Qn[e].push({onLoad:t,onProgress:n,onError:i});return}Qn[e]=[],Qn[e].push({onLoad:t,onProgress:n,onError:i});const s=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),a=this.mimeType,l=this.responseType;fetch(s).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=Qn[e],f=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),h=d?parseInt(d):0,g=h!==0;let p=0;const m=new ReadableStream({start(_){x();function x(){f.read().then(({done:T,value:S})=>{if(T)_.close();else{p+=S.byteLength;const v=new ProgressEvent("progress",{lengthComputable:g,loaded:p,total:h});for(let w=0,E=u.length;w<E;w++){const A=u[w];A.onProgress&&A.onProgress(v)}_.enqueue(S),x()}},T=>{_.error(T)})}}});return new Response(m)}else throw new Km(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a===void 0)return c.text();{const f=/charset="?([^;"\s]*)"?/i.exec(a),d=f&&f[1]?f[1].toLowerCase():void 0,h=new TextDecoder(d);return c.arrayBuffer().then(g=>h.decode(g))}}}).then(c=>{Ti.add(e,c);const u=Qn[e];delete Qn[e];for(let f=0,d=u.length;f<d;f++){const h=u[f];h.onLoad&&h.onLoad(c)}}).catch(c=>{const u=Qn[e];if(u===void 0)throw this.manager.itemError(e),c;delete Qn[e];for(let f=0,d=u.length;f<d;f++){const h=u[f];h.onError&&h.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class jm extends os{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,s=Ti.get(e);if(s!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(s),r.manager.itemEnd(e)},0),s;const a=Us("img");function l(){u(),Ti.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(f){u(),i&&i(f),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}}class Kl extends os{constructor(e){super(e)}load(e,t,n,i){const r=new Et,s=new jm(this.manager);return s.setCrossOrigin(this.crossOrigin),s.setPath(this.path),s.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}}class no extends pt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}const Oo=new Oe,zu=new V,Vu=new V;class wc{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.map=null,this.mapPass=null,this.matrix=new Oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Tc,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new Qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;zu.setFromMatrixPosition(e.matrixWorld),t.position.copy(zu),Vu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Vu),t.updateMatrixWorld(),Oo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Oo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Oo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class $m extends wc{constructor(){super(new Rt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,n=Kr*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class Rf extends no{constructor(e,t,n=0,i=Math.PI/3,r=0,s=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.target=new pt,this.distance=n,this.angle=i,this.penumbra=r,this.decay=s,this.map=null,this.shadow=new $m}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Hu=new Oe,_s=new V,Bo=new V;class Zm extends wc{constructor(){super(new Rt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Fe(4,2),this._viewportCount=6,this._viewports=[new Qe(2,1,1,1),new Qe(0,1,1,1),new Qe(3,1,1,1),new Qe(1,1,1,1),new Qe(3,0,1,1),new Qe(1,0,1,1)],this._cubeDirections=[new V(1,0,0),new V(-1,0,0),new V(0,0,1),new V(0,0,-1),new V(0,1,0),new V(0,-1,0)],this._cubeUps=[new V(0,1,0),new V(0,1,0),new V(0,1,0),new V(0,1,0),new V(0,0,1),new V(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),_s.setFromMatrixPosition(e.matrixWorld),n.position.copy(_s),Bo.copy(n.position),Bo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Bo),n.updateMatrixWorld(),i.makeTranslation(-_s.x,-_s.y,-_s.z),Hu.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Hu)}}class Jm extends no{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Zm}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class io extends vf{constructor(e=-1,t=1,n=1,i=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,s=n+e,a=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,s=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,s,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Qm extends wc{constructor(){super(new io(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class jl extends no{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.target=new pt,this.shadow=new Qm}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Gu extends no{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class bs{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,i=e.length;n<i;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class eg extends os{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,s=Ti.get(e);if(s!==void 0){if(r.manager.itemStart(e),s.then){s.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{i&&i(c)});return}return setTimeout(function(){t&&t(s),r.manager.itemEnd(e)},0),s}const a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader;const l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ti.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),Ti.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Ti.add(e,l),r.manager.itemStart(e)}}class tg extends Rt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Cf{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Wu(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=Wu();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function Wu(){return performance.now()}class ng{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,r,s;switch(t){case"quaternion":i=this._slerp,r=this._slerpAdditive,s=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,s=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,s=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=s,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){const n=this.buffer,i=this.valueSize,r=e*i+i;let s=this.cumulativeWeight;if(s===0){for(let a=0;a!==i;++a)n[r+a]=n[a];s=t}else{s+=t;const a=t/s;this._mixBufferRegion(n,r,0,a,i)}this.cumulativeWeight=s}accumulateAdditive(e){const t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){const t=this.valueSize,n=this.buffer,i=e*t+t,r=this.cumulativeWeight,s=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){const l=t*this._origIndex;this._mixBufferRegion(n,i,l,1-r,t)}s>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,i);break}}saveOriginalState(){const e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let r=n,s=i;r!==s;++r)t[r]=t[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){const e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,r){if(i>=.5)for(let s=0;s!==r;++s)e[t+s]=e[n+s]}_slerp(e,t,n,i){Nn.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,r){const s=this._workIndex*r;Nn.multiplyQuaternionsFlat(e,s,e,t,e,n),Nn.slerpFlat(e,t,e,t,e,s,i)}_lerp(e,t,n,i,r){const s=1-i;for(let a=0;a!==r;++a){const l=t+a;e[l]=e[l]*s+e[n+a]*i}}_lerpAdditive(e,t,n,i,r){for(let s=0;s!==r;++s){const a=t+s;e[a]=e[a]+e[n+s]*i}}}const Ac="\\[\\]\\.:\\/",ig=new RegExp("["+Ac+"]","g"),bc="[^"+Ac+"]",rg="[^"+Ac.replace("\\.","")+"]",sg=/((?:WC+[\/:])*)/.source.replace("WC",bc),ag=/(WCOD+)?/.source.replace("WCOD",rg),og=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bc),lg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bc),cg=new RegExp("^"+sg+ag+og+lg+"$"),ug=["material","materials","bones","map"];class hg{constructor(e,t,n){const i=n||nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class nt{constructor(e,t,n){this.path=t,this.parsedPath=n||nt.parseTrackName(t),this.node=nt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new nt.Composite(e,t,n):new nt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ig,"")}static parseTrackName(e){const t=cg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const r=n.nodeName.substring(i+1);ug.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let s=0;s<r.length;s++){const a=r[s];if(a.name===t||a.uuid===t)return a;const l=n(a.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,i=t.propertyName;let r=t.propertyIndex;if(e||(e=nt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const s=e[i];if(s===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=s,this.propertyIndex=r}else s.fromArray!==void 0&&s.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=s):Array.isArray(s)?(l=this.BindingType.EntireArray,this.resolvedProperty=s):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}nt.Composite=hg;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class fg{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;const r=t.tracks,s=r.length,a=new Array(s),l={endingStart:Rr,endingEnd:Rr};for(let c=0;c!==s;++c){const u=r[c].createInterpolant(null);a[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(s),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Tp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){const i=this._clip.duration,r=e._clip.duration,s=r/i,a=i/r;e.warp(1,s,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){const e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){const i=this._mixer,r=i.time,s=this.timeScale;let a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);const l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/s,c[1]=t/s,this}stopWarping(){const e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}const r=this._startTime;if(r!==null){const l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);const s=this._updateTime(t),a=this._updateWeight(e);if(a>0){const l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case wp:for(let u=0,f=l.length;u!==f;++u)l[u].evaluate(s),c[u].accumulateAdditive(a);break;case xc:default:for(let u=0,f=l.length;u!==f;++u)l[u].evaluate(s),c[u].accumulate(i,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;const n=this._weightInterpolant;if(n!==null){const i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){const t=this._clip.duration,n=this.loop;let i=this.time+e,r=this._loopCount;const s=n===Ep;if(e===0)return r===-1?i:s&&(r&1)===1?t-i:i;if(n===Mp){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,s)):this._setEndings(this.repetitions===0,!0,s)),i>=t||i<0){const a=Math.floor(i/t);i-=t*a,r+=Math.abs(a);const l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){const c=e<0;this._setEndings(c,!c,s)}else this._setEndings(!1,!1,s);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this.time=i;if(s&&(r&1)===1)return t-i}return i}_setEndings(e,t,n){const i=this._interpolantSettings;n?(i.endingStart=Cr,i.endingEnd=Cr):(e?i.endingStart=this.zeroSlopeAtStart?Cr:Rr:i.endingStart=Ba,t?i.endingEnd=this.zeroSlopeAtEnd?Cr:Rr:i.endingEnd=Ba)}_scheduleFading(e,t,n){const i=this._mixer,r=i.time;let s=this._weightInterpolant;s===null&&(s=i._lendControlInterpolant(),this._weightInterpolant=s);const a=s.parameterPositions,l=s.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=n,this}}const dg=new Float32Array(1);class pg extends or{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){const n=e._localRoot||this._root,i=e._clip.tracks,r=i.length,s=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName;let u=c[l];u===void 0&&(u={},c[l]=u);for(let f=0;f!==r;++f){const d=i[f],h=d.name;let g=u[h];if(g!==void 0)++g.referenceCount,s[f]=g;else{if(g=s[f],g!==void 0){g._cacheIndex===null&&(++g.referenceCount,this._addInactiveBinding(g,l,h));continue}const p=t&&t._propertyBindings[f].binding.parsedPath;g=new ng(nt.create(n,h,p),d.ValueTypeName,d.getValueSize()),++g.referenceCount,this._addInactiveBinding(g,l,h),s[f]=g}a[f].resultBuffer=g.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){const n=(e._localRoot||this._root).uuid,i=e._clip.uuid,r=this._actionsByClip[i];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,i,n)}const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){const t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){const i=this._actions,r=this._actionsByClip;let s=r[t];if(s===void 0)s={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=s;else{const a=s.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=i.length,i.push(e),s.actionByRoot[n]=e}_removeInactiveAction(e){const t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;const r=e._clip.uuid,s=this._actionsByClip,a=s[r],l=a.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;const f=a.actionByRoot,d=(e._localRoot||this._root).uuid;delete f[d],l.length===0&&delete s[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){const t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){const r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){const t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){const t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){const i=this._bindingsByRootAndName,r=this._bindings;let s=i[t];s===void 0&&(s={},i[t]=s),s[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){const t=this._bindings,n=e.binding,i=n.rootNode.uuid,r=n.path,s=this._bindingsByRootAndName,a=s[i],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete a[r],Object.keys(a).length===0&&delete s[i]}_lendBinding(e){const t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){const t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){const e=this._controlInterpolants,t=this._nActiveControlInterpolants++;let n=e[t];return n===void 0&&(n=new wf(new Float32Array(2),new Float32Array(2),1,dg),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){const t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,r=t[i];e.__cacheIndex=i,t[i]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){const i=t||this._root,r=i.uuid;let s=typeof e=="string"?ql.findByName(i,e):e;const a=s!==null?s.uuid:e,l=this._actionsByClip[a];let c=null;if(n===void 0&&(s!==null?n=s.blendMode:n=xc),l!==void 0){const f=l.actionByRoot[r];if(f!==void 0&&f.blendMode===n)return f;c=l.knownActions[0],s===null&&(s=c._clip)}if(s===null)return null;const u=new fg(this,s,t,n);return this._bindAction(u,c),this._addInactiveAction(u,a,r),u}existingAction(e,t){const n=t||this._root,i=n.uuid,r=typeof e=="string"?ql.findByName(n,e):e,s=r?r.uuid:e,a=this._actionsByClip[s];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){const e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;const t=this._actions,n=this._nActiveActions,i=this.time+=e,r=Math.sign(e),s=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(i,e,r,s);const a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(s);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){const t=this._actions,n=e.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){const s=r.knownActions;for(let a=0,l=s.length;a!==l;++a){const c=s[a];this._deactivateAction(c);const u=c._cacheIndex,f=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,f._cacheIndex=u,t[u]=f,t.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(e){const t=e.uuid,n=this._actionsByClip;for(const s in n){const a=n[s].actionByRoot,l=a[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}const i=this._bindingsByRootAndName,r=i[t];if(r!==void 0)for(const s in r){const a=r[s];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){const n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}function Xu(o,e,t,n){const i=mg(n);switch(t){case ef:return o*e;case nf:return o*e;case rf:return o*e*2;case mc:return o*e/i.components*i.byteLength;case gc:return o*e/i.components*i.byteLength;case sf:return o*e*2/i.components*i.byteLength;case _c:return o*e*2/i.components*i.byteLength;case tf:return o*e*3/i.components*i.byteLength;case Sn:return o*e*4/i.components*i.byteLength;case vc:return o*e*4/i.components*i.byteLength;case ba:case Ra:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Ca:case Pa:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case vl:case yl:return Math.max(o,16)*Math.max(e,8)/4;case _l:case xl:return Math.max(o,8)*Math.max(e,8)/2;case Sl:case Ml:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*8;case Tl:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case El:return Math.floor((o+3)/4)*Math.floor((e+3)/4)*16;case wl:return Math.floor((o+4)/5)*Math.floor((e+3)/4)*16;case Al:return Math.floor((o+4)/5)*Math.floor((e+4)/5)*16;case bl:return Math.floor((o+5)/6)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((o+5)/6)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((o+7)/8)*Math.floor((e+4)/5)*16;case Pl:return Math.floor((o+7)/8)*Math.floor((e+5)/6)*16;case Il:return Math.floor((o+7)/8)*Math.floor((e+7)/8)*16;case Ll:return Math.floor((o+9)/10)*Math.floor((e+4)/5)*16;case Dl:return Math.floor((o+9)/10)*Math.floor((e+5)/6)*16;case Ul:return Math.floor((o+9)/10)*Math.floor((e+7)/8)*16;case Nl:return Math.floor((o+9)/10)*Math.floor((e+9)/10)*16;case Fl:return Math.floor((o+11)/12)*Math.floor((e+9)/10)*16;case Ol:return Math.floor((o+11)/12)*Math.floor((e+11)/12)*16;case Ia:case Bl:case kl:return Math.ceil(o/4)*Math.ceil(e/4)*16;case af:case zl:return Math.ceil(o/4)*Math.ceil(e/4)*8;case Vl:case Hl:return Math.ceil(o/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function mg(o){switch(o){case ui:case Zh:return{byteLength:1,components:1};case Is:case Jh:case Xs:return{byteLength:2,components:1};case dc:case pc:return{byteLength:2,components:4};case sr:case fc:case Ln:return{byteLength:4,components:1};case Qh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:hc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=hc);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Pf(){let o=null,e=!1,t=null,n=null;function i(r,s){t(r,s),n=o.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=o.requestAnimationFrame(i),e=!0)},stop:function(){o.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){o=r}}}function gg(o){const e=new WeakMap;function t(a,l){const c=a.array,u=a.usage,f=c.byteLength,d=o.createBuffer();o.bindBuffer(l,d),o.bufferData(l,c,u),a.onUploadCallback();let h;if(c instanceof Float32Array)h=o.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?h=o.HALF_FLOAT:h=o.UNSIGNED_SHORT;else if(c instanceof Int16Array)h=o.SHORT;else if(c instanceof Uint32Array)h=o.UNSIGNED_INT;else if(c instanceof Int32Array)h=o.INT;else if(c instanceof Int8Array)h=o.BYTE;else if(c instanceof Uint8Array)h=o.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)h=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:h,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,l,c){const u=l.array,f=l.updateRanges;if(o.bindBuffer(c,a),f.length===0)o.bufferSubData(c,0,u);else{f.sort((h,g)=>h.start-g.start);let d=0;for(let h=1;h<f.length;h++){const g=f[d],p=f[h];p.start<=g.start+g.count+1?g.count=Math.max(g.count,p.start+p.count-g.start):(++d,f[d]=p)}f.length=d+1;for(let h=0,g=f.length;h<g;h++){const p=f[h];o.bufferSubData(c,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=e.get(a);l&&(o.deleteBuffer(l.buffer),e.delete(a))}function s(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:s}}var _g=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,xg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,yg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Sg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Mg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Eg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,wg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ag=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Pg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ig=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Lg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Dg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ug=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ng=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Fg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Og=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Bg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,kg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,zg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Vg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Hg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Gg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Yg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,qg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Kg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,jg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,$g=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Zg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Jg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,e_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,t_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,n_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,i_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,r_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,s_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,a_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,o_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,l_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,c_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,u_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,h_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,f_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,d_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,p_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,m_=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,g_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,__=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,v_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,x_=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,y_=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,S_=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,M_=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,T_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,E_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,w_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,A_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,b_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,R_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,C_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,P_=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,I_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,L_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,D_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,U_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,N_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,F_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,O_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,B_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,k_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,z_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,V_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,H_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,G_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,W_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,X_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Y_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,q_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,K_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,j_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Z_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,J_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Q_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,e0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,t0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,n0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,i0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,r0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,s0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,a0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,o0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,l0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,c0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,u0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,h0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,f0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,d0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,p0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,m0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const g0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,x0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,S0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,M0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,T0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,E0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,w0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,A0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,b0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,C0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,P0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,I0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,L0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,D0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,N0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,F0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,O0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,B0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,k0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,z0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,V0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,G0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,W0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,X0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Y0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,q0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,K0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,j0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ke={alphahash_fragment:_g,alphahash_pars_fragment:vg,alphamap_fragment:xg,alphamap_pars_fragment:yg,alphatest_fragment:Sg,alphatest_pars_fragment:Mg,aomap_fragment:Tg,aomap_pars_fragment:Eg,batching_pars_vertex:wg,batching_vertex:Ag,begin_vertex:bg,beginnormal_vertex:Rg,bsdfs:Cg,iridescence_fragment:Pg,bumpmap_pars_fragment:Ig,clipping_planes_fragment:Lg,clipping_planes_pars_fragment:Dg,clipping_planes_pars_vertex:Ug,clipping_planes_vertex:Ng,color_fragment:Fg,color_pars_fragment:Og,color_pars_vertex:Bg,color_vertex:kg,common:zg,cube_uv_reflection_fragment:Vg,defaultnormal_vertex:Hg,displacementmap_pars_vertex:Gg,displacementmap_vertex:Wg,emissivemap_fragment:Xg,emissivemap_pars_fragment:Yg,colorspace_fragment:qg,colorspace_pars_fragment:Kg,envmap_fragment:jg,envmap_common_pars_fragment:$g,envmap_pars_fragment:Zg,envmap_pars_vertex:Jg,envmap_physical_pars_fragment:c_,envmap_vertex:Qg,fog_vertex:e_,fog_pars_vertex:t_,fog_fragment:n_,fog_pars_fragment:i_,gradientmap_pars_fragment:r_,lightmap_pars_fragment:s_,lights_lambert_fragment:a_,lights_lambert_pars_fragment:o_,lights_pars_begin:l_,lights_toon_fragment:u_,lights_toon_pars_fragment:h_,lights_phong_fragment:f_,lights_phong_pars_fragment:d_,lights_physical_fragment:p_,lights_physical_pars_fragment:m_,lights_fragment_begin:g_,lights_fragment_maps:__,lights_fragment_end:v_,logdepthbuf_fragment:x_,logdepthbuf_pars_fragment:y_,logdepthbuf_pars_vertex:S_,logdepthbuf_vertex:M_,map_fragment:T_,map_pars_fragment:E_,map_particle_fragment:w_,map_particle_pars_fragment:A_,metalnessmap_fragment:b_,metalnessmap_pars_fragment:R_,morphinstance_vertex:C_,morphcolor_vertex:P_,morphnormal_vertex:I_,morphtarget_pars_vertex:L_,morphtarget_vertex:D_,normal_fragment_begin:U_,normal_fragment_maps:N_,normal_pars_fragment:F_,normal_pars_vertex:O_,normal_vertex:B_,normalmap_pars_fragment:k_,clearcoat_normal_fragment_begin:z_,clearcoat_normal_fragment_maps:V_,clearcoat_pars_fragment:H_,iridescence_pars_fragment:G_,opaque_fragment:W_,packing:X_,premultiplied_alpha_fragment:Y_,project_vertex:q_,dithering_fragment:K_,dithering_pars_fragment:j_,roughnessmap_fragment:$_,roughnessmap_pars_fragment:Z_,shadowmap_pars_fragment:J_,shadowmap_pars_vertex:Q_,shadowmap_vertex:e0,shadowmask_pars_fragment:t0,skinbase_vertex:n0,skinning_pars_vertex:i0,skinning_vertex:r0,skinnormal_vertex:s0,specularmap_fragment:a0,specularmap_pars_fragment:o0,tonemapping_fragment:l0,tonemapping_pars_fragment:c0,transmission_fragment:u0,transmission_pars_fragment:h0,uv_pars_fragment:f0,uv_pars_vertex:d0,uv_vertex:p0,worldpos_vertex:m0,background_vert:g0,background_frag:_0,backgroundCube_vert:v0,backgroundCube_frag:x0,cube_vert:y0,cube_frag:S0,depth_vert:M0,depth_frag:T0,distanceRGBA_vert:E0,distanceRGBA_frag:w0,equirect_vert:A0,equirect_frag:b0,linedashed_vert:R0,linedashed_frag:C0,meshbasic_vert:P0,meshbasic_frag:I0,meshlambert_vert:L0,meshlambert_frag:D0,meshmatcap_vert:U0,meshmatcap_frag:N0,meshnormal_vert:F0,meshnormal_frag:O0,meshphong_vert:B0,meshphong_frag:k0,meshphysical_vert:z0,meshphysical_frag:V0,meshtoon_vert:H0,meshtoon_frag:G0,points_vert:W0,points_frag:X0,shadow_vert:Y0,shadow_frag:q0,sprite_vert:K0,sprite_frag:j0},le={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},Bn={basic:{uniforms:Gt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:Gt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ce(0)}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:Gt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:Gt([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:Gt([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new Ce(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:Gt([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:Gt([le.points,le.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:Gt([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:Gt([le.common,le.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:Gt([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:Gt([le.sprite,le.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distanceRGBA:{uniforms:Gt([le.common,le.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distanceRGBA_vert,fragmentShader:ke.distanceRGBA_frag},shadow:{uniforms:Gt([le.lights,le.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};Bn.physical={uniforms:Gt([Bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};const Ma={r:0,b:0,g:0},Hi=new Hn,$0=new Oe;function Z0(o,e,t,n,i,r,s){const a=new Ce(0);let l=r===!0?0:1,c,u,f=null,d=0,h=null;function g(T){let S=T.isScene===!0?T.background:null;return S&&S.isTexture&&(S=(T.backgroundBlurriness>0?t:e).get(S)),S}function p(T){let S=!1;const v=g(T);v===null?_(a,l):v&&v.isColor&&(_(v,1),S=!0);const w=o.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,s),(o.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function m(T,S){const v=g(S);v&&(v.isCubeTexture||v.mapping===eo)?(u===void 0&&(u=new _t(new Ys(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:jr(Bn.backgroundCube.uniforms),vertexShader:Bn.backgroundCube.vertexShader,fragmentShader:Bn.backgroundCube.fragmentShader,side:Xt,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),Hi.copy(S.backgroundRotation),Hi.x*=-1,Hi.y*=-1,Hi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Hi.y*=-1,Hi.z*=-1),u.material.uniforms.envMap.value=v,u.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4($0.makeRotationFromEuler(Hi)),u.material.toneMapped=$e.getTransfer(v.colorSpace)!==st,(f!==v||d!==v.version||h!==o.toneMapping)&&(u.material.needsUpdate=!0,f=v,d=v.version,h=o.toneMapping),u.layers.enableAll(),T.unshift(u,u.geometry,u.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new _t(new lr(2,2),new Zt({name:"BackgroundMaterial",uniforms:jr(Bn.background.uniforms),vertexShader:Bn.background.vertexShader,fragmentShader:Bn.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=$e.getTransfer(v.colorSpace)!==st,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(f!==v||d!==v.version||h!==o.toneMapping)&&(c.material.needsUpdate=!0,f=v,d=v.version,h=o.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function _(T,S){T.getRGB(Ma,_f(o)),n.buffers.color.setClear(Ma.r,Ma.g,Ma.b,S,s)}function x(){u!==void 0&&(u.geometry.dispose(),u.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return a},setClearColor:function(T,S=1){a.set(T),l=S,_(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(T){l=T,_(a,l)},render:p,addToRenderList:m,dispose:x}}function J0(o,e){const t=o.getParameter(o.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,s=!1;function a(y,b,C,I,D){let U=!1;const N=f(I,C,b);r!==N&&(r=N,c(r.object)),U=h(y,I,C,D),U&&g(y,I,C,D),D!==null&&e.update(D,o.ELEMENT_ARRAY_BUFFER),(U||s)&&(s=!1,S(y,b,C,I),D!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function l(){return o.createVertexArray()}function c(y){return o.bindVertexArray(y)}function u(y){return o.deleteVertexArray(y)}function f(y,b,C){const I=C.wireframe===!0;let D=n[y.id];D===void 0&&(D={},n[y.id]=D);let U=D[b.id];U===void 0&&(U={},D[b.id]=U);let N=U[I];return N===void 0&&(N=d(l()),U[I]=N),N}function d(y){const b=[],C=[],I=[];for(let D=0;D<t;D++)b[D]=0,C[D]=0,I[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:C,attributeDivisors:I,object:y,attributes:{},index:null}}function h(y,b,C,I){const D=r.attributes,U=b.attributes;let N=0;const O=C.getAttributes();for(const B in O)if(O[B].location>=0){const ie=D[B];let oe=U[B];if(oe===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(oe=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(oe=y.instanceColor)),ie===void 0||ie.attribute!==oe||oe&&ie.data!==oe.data)return!0;N++}return r.attributesNum!==N||r.index!==I}function g(y,b,C,I){const D={},U=b.attributes;let N=0;const O=C.getAttributes();for(const B in O)if(O[B].location>=0){let ie=U[B];ie===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(ie=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(ie=y.instanceColor));const oe={};oe.attribute=ie,ie&&ie.data&&(oe.data=ie.data),D[B]=oe,N++}r.attributes=D,r.attributesNum=N,r.index=I}function p(){const y=r.newAttributes;for(let b=0,C=y.length;b<C;b++)y[b]=0}function m(y){_(y,0)}function _(y,b){const C=r.newAttributes,I=r.enabledAttributes,D=r.attributeDivisors;C[y]=1,I[y]===0&&(o.enableVertexAttribArray(y),I[y]=1),D[y]!==b&&(o.vertexAttribDivisor(y,b),D[y]=b)}function x(){const y=r.newAttributes,b=r.enabledAttributes;for(let C=0,I=b.length;C<I;C++)b[C]!==y[C]&&(o.disableVertexAttribArray(C),b[C]=0)}function T(y,b,C,I,D,U,N){N===!0?o.vertexAttribIPointer(y,b,C,D,U):o.vertexAttribPointer(y,b,C,I,D,U)}function S(y,b,C,I){p();const D=I.attributes,U=C.getAttributes(),N=b.defaultAttributeValues;for(const O in U){const B=U[O];if(B.location>=0){let Z=D[O];if(Z===void 0&&(O==="instanceMatrix"&&y.instanceMatrix&&(Z=y.instanceMatrix),O==="instanceColor"&&y.instanceColor&&(Z=y.instanceColor)),Z!==void 0){const ie=Z.normalized,oe=Z.itemSize,ue=e.get(Z);if(ue===void 0)continue;const ee=ue.buffer,G=ue.type,K=ue.bytesPerElement,$=G===o.INT||G===o.UNSIGNED_INT||Z.gpuType===fc;if(Z.isInterleavedBufferAttribute){const te=Z.data,re=te.stride,ce=Z.offset;if(te.isInstancedInterleavedBuffer){for(let he=0;he<B.locationSize;he++)_(B.location+he,te.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let he=0;he<B.locationSize;he++)m(B.location+he);o.bindBuffer(o.ARRAY_BUFFER,ee);for(let he=0;he<B.locationSize;he++)T(B.location+he,oe/B.locationSize,G,ie,re*K,(ce+oe/B.locationSize*he)*K,$)}else{if(Z.isInstancedBufferAttribute){for(let te=0;te<B.locationSize;te++)_(B.location+te,Z.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let te=0;te<B.locationSize;te++)m(B.location+te);o.bindBuffer(o.ARRAY_BUFFER,ee);for(let te=0;te<B.locationSize;te++)T(B.location+te,oe/B.locationSize,G,ie,oe*K,oe/B.locationSize*te*K,$)}}else if(N!==void 0){const ie=N[O];if(ie!==void 0)switch(ie.length){case 2:o.vertexAttrib2fv(B.location,ie);break;case 3:o.vertexAttrib3fv(B.location,ie);break;case 4:o.vertexAttrib4fv(B.location,ie);break;default:o.vertexAttrib1fv(B.location,ie)}}}}x()}function v(){A();for(const y in n){const b=n[y];for(const C in b){const I=b[C];for(const D in I)u(I[D].object),delete I[D];delete b[C]}delete n[y]}}function w(y){if(n[y.id]===void 0)return;const b=n[y.id];for(const C in b){const I=b[C];for(const D in I)u(I[D].object),delete I[D];delete b[C]}delete n[y.id]}function E(y){for(const b in n){const C=n[b];if(C[y.id]===void 0)continue;const I=C[y.id];for(const D in I)u(I[D].object),delete I[D];delete C[y.id]}}function A(){M(),s=!0,r!==i&&(r=i,c(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:A,resetDefaultState:M,dispose:v,releaseStatesOfGeometry:w,releaseStatesOfProgram:E,initAttributes:p,enableAttribute:m,disableUnusedAttributes:x}}function Q0(o,e,t){let n;function i(c){n=c}function r(c,u){o.drawArrays(n,c,u),t.update(u,n,1)}function s(c,u,f){f!==0&&(o.drawArraysInstanced(n,c,u,f),t.update(u,n,f))}function a(c,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,f);let h=0;for(let g=0;g<f;g++)h+=u[g];t.update(h,n,1)}function l(c,u,f,d){if(f===0)return;const h=e.get("WEBGL_multi_draw");if(h===null)for(let g=0;g<c.length;g++)s(c[g],u[g],d[g]);else{h.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,f);let g=0;for(let p=0;p<f;p++)g+=u[p]*d[p];t.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=s,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function ev(o,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");i=o.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function s(E){return!(E!==Sn&&n.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const A=E===Xs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==ui&&n.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Ln&&!A)}function l(E){if(E==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const f=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),h=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),g=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=o.getParameter(o.MAX_TEXTURE_SIZE),m=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),_=o.getParameter(o.MAX_VERTEX_ATTRIBS),x=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),T=o.getParameter(o.MAX_VARYING_VECTORS),S=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),v=g>0,w=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:s,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:d,maxTextures:h,maxVertexTextures:g,maxTextureSize:p,maxCubemapSize:m,maxAttributes:_,maxVertexUniforms:x,maxVaryings:T,maxFragmentUniforms:S,vertexTextures:v,maxSamples:w}}function tv(o){const e=this;let t=null,n=0,i=!1,r=!1;const s=new Ki,a=new Ne,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){const h=f.length!==0||d||n!==0||i;return i=d,n=f.length,h},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){t=u(f,d,0)},this.setState=function(f,d,h){const g=f.clippingPlanes,p=f.clipIntersection,m=f.clipShadows,_=o.get(f);if(!i||g===null||g.length===0||r&&!m)r?u(null):c();else{const x=r?0:n,T=x*4;let S=_.clippingState||null;l.value=S,S=u(g,d,T,h);for(let v=0;v!==T;++v)S[v]=t[v];_.clippingState=S,this.numIntersection=p?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(f,d,h,g){const p=f!==null?f.length:0;let m=null;if(p!==0){if(m=l.value,g!==!0||m===null){const _=h+p*4,x=d.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<_)&&(m=new Float32Array(_));for(let T=0,S=h;T!==p;++T,S+=4)s.copy(f[T]).applyMatrix4(x,a),s.normal.toArray(m,S),m[S+3]=s.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=p,e.numIntersection=0,m}}function nv(o){let e=new WeakMap;function t(s,a){return a===ml?s.mapping=Gr:a===gl&&(s.mapping=Wr),s}function n(s){if(s&&s.isTexture){const a=s.mapping;if(a===ml||a===gl)if(e.has(s)){const l=e.get(s).texture;return t(l,s.mapping)}else{const l=s.image;if(l&&l.height>0){const c=new wm(l.height);return c.fromEquirectangularTexture(o,s),e.set(s,c),s.addEventListener("dispose",i),t(c.texture,s.mapping)}else return null}}return s}function i(s){const a=s.target;a.removeEventListener("dispose",i);const l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Ir=4,Yu=[.125,.215,.35,.446,.526,.582],Ji=20,ko=new io,qu=new Ce;let zo=null,Vo=0,Ho=0,Go=!1;const ji=(1+Math.sqrt(5))/2,wr=1/ji,Ku=[new V(-ji,wr,0),new V(ji,wr,0),new V(-wr,0,ji),new V(wr,0,ji),new V(0,ji,-wr),new V(0,ji,wr),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)];class ju{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){zo=this._renderer.getRenderTarget(),Vo=this._renderer.getActiveCubeFace(),Ho=this._renderer.getActiveMipmapLevel(),Go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,i,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ju(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(zo,Vo,Ho),this._renderer.xr.enabled=Go,e.scissorTest=!1,Ta(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gr||e.mapping===Wr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),zo=this._renderer.getRenderTarget(),Vo=this._renderer.getActiveCubeFace(),Ho=this._renderer.getActiveMipmapLevel(),Go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:cn,minFilter:cn,generateMipmaps:!1,type:Xs,format:Sn,colorSpace:Kt,depthBuffer:!1},i=$u(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$u(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=iv(r)),this._blurMaterial=rv(r,e,t)}return i}_compileMaterial(e){const t=new _t(this._lodPlanes[0],e);this._renderer.compile(t,ko)}_sceneToCubeUV(e,t,n,i){const a=new Rt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(qu),u.toneMapping=Ci,u.autoClear=!1;const h=new oi({name:"PMREM.Background",side:Xt,depthWrite:!1,depthTest:!1}),g=new _t(new Ys,h);let p=!1;const m=e.background;m?m.isColor&&(h.color.copy(m),e.background=null,p=!0):(h.color.copy(qu),p=!0);for(let _=0;_<6;_++){const x=_%3;x===0?(a.up.set(0,l[_],0),a.lookAt(c[_],0,0)):x===1?(a.up.set(0,0,l[_]),a.lookAt(0,c[_],0)):(a.up.set(0,l[_],0),a.lookAt(0,0,c[_]));const T=this._cubeSize;Ta(i,x*T,_>2?T:0,T,T),u.setRenderTarget(i),p&&u.render(g,a),u.render(e,a)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=d,u.autoClear=f,e.background=m}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===Gr||e.mapping===Wr;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ju()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Zu());const r=i?this._cubemapMaterial:this._equirectMaterial,s=new _t(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const l=this._cubeSize;Ta(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(s,ko)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const s=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Ku[(i-r-1)%Ku.length];this._blur(e,r-1,r,s,a)}t.autoClear=n}_blur(e,t,n,i,r){const s=this._pingPongRenderTarget;this._halfBlur(e,s,t,n,i,"latitudinal",r),this._halfBlur(s,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,s,a){const l=this._renderer,c=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,f=new _t(this._lodPlanes[i],c),d=c.uniforms,h=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*h):2*Math.PI/(2*Ji-1),p=r/g,m=isFinite(r)?1+Math.floor(u*p):Ji;m>Ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ji}`);const _=[];let x=0;for(let E=0;E<Ji;++E){const A=E/p,M=Math.exp(-A*A/2);_.push(M),E===0?x+=M:E<m&&(x+=2*M)}for(let E=0;E<_.length;E++)_[E]=_[E]/x;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=_,d.latitudinal.value=s==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:T}=this;d.dTheta.value=g,d.mipInt.value=T-n;const S=this._sizeLods[i],v=3*S*(i>T-Ir?i-T+Ir:0),w=4*(this._cubeSize-S);Ta(t,v,w,3*S,2*S),l.setRenderTarget(t),l.render(f,ko)}}function iv(o){const e=[],t=[],n=[];let i=o;const r=o-Ir+1+Yu.length;for(let s=0;s<r;s++){const a=Math.pow(2,i);t.push(a);let l=1/a;s>o-Ir?l=Yu[s-o+Ir-1]:s===0&&(l=0),n.push(l);const c=1/(a-2),u=-c,f=1+c,d=[u,u,f,u,f,f,u,u,f,f,u,f],h=6,g=6,p=3,m=2,_=1,x=new Float32Array(p*g*h),T=new Float32Array(m*g*h),S=new Float32Array(_*g*h);for(let w=0;w<h;w++){const E=w%3*2/3-1,A=w>2?0:-1,M=[E,A,0,E+2/3,A,0,E+2/3,A+1,0,E,A,0,E+2/3,A+1,0,E,A+1,0];x.set(M,p*g*w),T.set(d,m*g*w);const y=[w,w,w,w,w,w];S.set(y,_*g*w)}const v=new Ct;v.setAttribute("position",new Ye(x,p)),v.setAttribute("uv",new Ye(T,m)),v.setAttribute("faceIndex",new Ye(S,_)),e.push(v),i>Ir&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function $u(o,e,t){const n=new ar(o,e,t);return n.texture.mapping=eo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ta(o,e,t,n,i){o.viewport.set(e,t,n,i),o.scissor.set(e,t,n,i)}function rv(o,e,t){const n=new Float32Array(Ji),i=new V(0,1,0);return new Zt({name:"SphericalGaussianBlur",defines:{n:Ji,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Zu(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Ju(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Rc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function sv(o){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===ml||l===gl,u=l===Gr||l===Wr;if(c||u){let f=e.get(a);const d=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new ju(o)),f=c?t.fromEquirectangular(a,f):t.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),f.texture;if(f!==void 0)return f.texture;{const h=a.image;return c&&h&&h.height>0||u&&h&&i(h)?(t===null&&(t=new ju(o)),f=c?t.fromEquirectangular(a):t.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,e.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function i(a){let l=0;const c=6;for(let u=0;u<c;u++)a[u]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function s(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:s}}function av(o){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=o.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&br("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function ov(o,e,t,n){const i={},r=new WeakMap;function s(f){const d=f.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",s),delete i[d.id];const h=r.get(d);h&&(e.remove(h),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(f,d){return i[d.id]===!0||(d.addEventListener("dispose",s),i[d.id]=!0,t.memory.geometries++),d}function l(f){const d=f.attributes;for(const h in d)e.update(d[h],o.ARRAY_BUFFER)}function c(f){const d=[],h=f.index,g=f.attributes.position;let p=0;if(h!==null){const x=h.array;p=h.version;for(let T=0,S=x.length;T<S;T+=3){const v=x[T+0],w=x[T+1],E=x[T+2];d.push(v,w,w,E,E,v)}}else if(g!==void 0){const x=g.array;p=g.version;for(let T=0,S=x.length/3-1;T<S;T+=3){const v=T+0,w=T+1,E=T+2;d.push(v,w,w,E,E,v)}}else return;const m=new(uf(d)?gf:mf)(d,1);m.version=p;const _=r.get(f);_&&e.remove(_),r.set(f,m)}function u(f){const d=r.get(f);if(d){const h=f.index;h!==null&&d.version<h.version&&c(f)}else c(f);return r.get(f)}return{get:a,update:l,getWireframeAttribute:u}}function lv(o,e,t){let n;function i(d){n=d}let r,s;function a(d){r=d.type,s=d.bytesPerElement}function l(d,h){o.drawElements(n,h,r,d*s),t.update(h,n,1)}function c(d,h,g){g!==0&&(o.drawElementsInstanced(n,h,r,d*s,g),t.update(h,n,g))}function u(d,h,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,g);let m=0;for(let _=0;_<g;_++)m+=h[_];t.update(m,n,1)}function f(d,h,g,p){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let _=0;_<d.length;_++)c(d[_]/s,h[_],p[_]);else{m.multiDrawElementsInstancedWEBGL(n,h,0,r,d,0,p,0,g);let _=0;for(let x=0;x<g;x++)_+=h[x]*p[x];t.update(_,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function cv(o){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,s,a){switch(t.calls++,s){case o.TRIANGLES:t.triangles+=a*(r/3);break;case o.LINES:t.lines+=a*(r/2);break;case o.LINE_STRIP:t.lines+=a*(r-1);break;case o.LINE_LOOP:t.lines+=a*r;break;case o.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",s);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function uv(o,e,t){const n=new WeakMap,i=new Qe;function r(s,a,l){const c=s.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0;let d=n.get(a);if(d===void 0||d.count!==f){let y=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",y)};var h=y;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,_=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],T=a.morphAttributes.color||[];let S=0;g===!0&&(S=1),p===!0&&(S=2),m===!0&&(S=3);let v=a.attributes.position.count*S,w=1;v>e.maxTextureSize&&(w=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);const E=new Float32Array(v*w*4*f),A=new ff(E,v,w,f);A.type=Ln,A.needsUpdate=!0;const M=S*4;for(let b=0;b<f;b++){const C=_[b],I=x[b],D=T[b],U=v*w*4*b;for(let N=0;N<C.count;N++){const O=N*M;g===!0&&(i.fromBufferAttribute(C,N),E[U+O+0]=i.x,E[U+O+1]=i.y,E[U+O+2]=i.z,E[U+O+3]=0),p===!0&&(i.fromBufferAttribute(I,N),E[U+O+4]=i.x,E[U+O+5]=i.y,E[U+O+6]=i.z,E[U+O+7]=0),m===!0&&(i.fromBufferAttribute(D,N),E[U+O+8]=i.x,E[U+O+9]=i.y,E[U+O+10]=i.z,E[U+O+11]=D.itemSize===4?i.w:1)}}d={count:f,texture:A,size:new Fe(v,w)},n.set(a,d),a.addEventListener("dispose",y)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)l.getUniforms().setValue(o,"morphTexture",s.morphTexture,t);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const p=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(o,"morphTargetBaseInfluence",p),l.getUniforms().setValue(o,"morphTargetInfluences",c)}l.getUniforms().setValue(o,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(o,"morphTargetsTextureSize",d.size)}return{update:r}}function hv(o,e,t,n){let i=new WeakMap;function r(l){const c=n.render.frame,u=l.geometry,f=e.get(l,u);if(i.get(f)!==c&&(e.update(f),i.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(t.update(l.instanceMatrix,o.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,o.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return f}function s(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:s}}const If=new Et,Qu=new Tf(1,1),Lf=new ff,Df=new cm,Uf=new xf,eh=[],th=[],nh=new Float32Array(16),ih=new Float32Array(9),rh=new Float32Array(4);function ls(o,e,t){const n=o[0];if(n<=0||n>0)return o;const i=e*t;let r=eh[i];if(r===void 0&&(r=new Float32Array(i),eh[i]=r),e!==0){n.toArray(r,0);for(let s=1,a=0;s!==e;++s)a+=t,o[s].toArray(r,a)}return r}function wt(o,e){if(o.length!==e.length)return!1;for(let t=0,n=o.length;t<n;t++)if(o[t]!==e[t])return!1;return!0}function At(o,e){for(let t=0,n=e.length;t<n;t++)o[t]=e[t]}function ro(o,e){let t=th[e];t===void 0&&(t=new Int32Array(e),th[e]=t);for(let n=0;n!==e;++n)t[n]=o.allocateTextureUnit();return t}function fv(o,e){const t=this.cache;t[0]!==e&&(o.uniform1f(this.addr,e),t[0]=e)}function dv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;o.uniform2fv(this.addr,e),At(t,e)}}function pv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(wt(t,e))return;o.uniform3fv(this.addr,e),At(t,e)}}function mv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;o.uniform4fv(this.addr,e),At(t,e)}}function gv(o,e){const t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;o.uniformMatrix2fv(this.addr,!1,e),At(t,e)}else{if(wt(t,n))return;rh.set(n),o.uniformMatrix2fv(this.addr,!1,rh),At(t,n)}}function _v(o,e){const t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;o.uniformMatrix3fv(this.addr,!1,e),At(t,e)}else{if(wt(t,n))return;ih.set(n),o.uniformMatrix3fv(this.addr,!1,ih),At(t,n)}}function vv(o,e){const t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;o.uniformMatrix4fv(this.addr,!1,e),At(t,e)}else{if(wt(t,n))return;nh.set(n),o.uniformMatrix4fv(this.addr,!1,nh),At(t,n)}}function xv(o,e){const t=this.cache;t[0]!==e&&(o.uniform1i(this.addr,e),t[0]=e)}function yv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;o.uniform2iv(this.addr,e),At(t,e)}}function Sv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;o.uniform3iv(this.addr,e),At(t,e)}}function Mv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;o.uniform4iv(this.addr,e),At(t,e)}}function Tv(o,e){const t=this.cache;t[0]!==e&&(o.uniform1ui(this.addr,e),t[0]=e)}function Ev(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;o.uniform2uiv(this.addr,e),At(t,e)}}function wv(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;o.uniform3uiv(this.addr,e),At(t,e)}}function Av(o,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;o.uniform4uiv(this.addr,e),At(t,e)}}function bv(o,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i);let r;this.type===o.SAMPLER_2D_SHADOW?(Qu.compareFunction=cf,r=Qu):r=If,t.setTexture2D(e||r,i)}function Rv(o,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Df,i)}function Cv(o,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||Uf,i)}function Pv(o,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Lf,i)}function Iv(o){switch(o){case 5126:return fv;case 35664:return dv;case 35665:return pv;case 35666:return mv;case 35674:return gv;case 35675:return _v;case 35676:return vv;case 5124:case 35670:return xv;case 35667:case 35671:return yv;case 35668:case 35672:return Sv;case 35669:case 35673:return Mv;case 5125:return Tv;case 36294:return Ev;case 36295:return wv;case 36296:return Av;case 35678:case 36198:case 36298:case 36306:case 35682:return bv;case 35679:case 36299:case 36307:return Rv;case 35680:case 36300:case 36308:case 36293:return Cv;case 36289:case 36303:case 36311:case 36292:return Pv}}function Lv(o,e){o.uniform1fv(this.addr,e)}function Dv(o,e){const t=ls(e,this.size,2);o.uniform2fv(this.addr,t)}function Uv(o,e){const t=ls(e,this.size,3);o.uniform3fv(this.addr,t)}function Nv(o,e){const t=ls(e,this.size,4);o.uniform4fv(this.addr,t)}function Fv(o,e){const t=ls(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,t)}function Ov(o,e){const t=ls(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,t)}function Bv(o,e){const t=ls(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,t)}function kv(o,e){o.uniform1iv(this.addr,e)}function zv(o,e){o.uniform2iv(this.addr,e)}function Vv(o,e){o.uniform3iv(this.addr,e)}function Hv(o,e){o.uniform4iv(this.addr,e)}function Gv(o,e){o.uniform1uiv(this.addr,e)}function Wv(o,e){o.uniform2uiv(this.addr,e)}function Xv(o,e){o.uniform3uiv(this.addr,e)}function Yv(o,e){o.uniform4uiv(this.addr,e)}function qv(o,e,t){const n=this.cache,i=e.length,r=ro(t,i);wt(n,r)||(o.uniform1iv(this.addr,r),At(n,r));for(let s=0;s!==i;++s)t.setTexture2D(e[s]||If,r[s])}function Kv(o,e,t){const n=this.cache,i=e.length,r=ro(t,i);wt(n,r)||(o.uniform1iv(this.addr,r),At(n,r));for(let s=0;s!==i;++s)t.setTexture3D(e[s]||Df,r[s])}function jv(o,e,t){const n=this.cache,i=e.length,r=ro(t,i);wt(n,r)||(o.uniform1iv(this.addr,r),At(n,r));for(let s=0;s!==i;++s)t.setTextureCube(e[s]||Uf,r[s])}function $v(o,e,t){const n=this.cache,i=e.length,r=ro(t,i);wt(n,r)||(o.uniform1iv(this.addr,r),At(n,r));for(let s=0;s!==i;++s)t.setTexture2DArray(e[s]||Lf,r[s])}function Zv(o){switch(o){case 5126:return Lv;case 35664:return Dv;case 35665:return Uv;case 35666:return Nv;case 35674:return Fv;case 35675:return Ov;case 35676:return Bv;case 5124:case 35670:return kv;case 35667:case 35671:return zv;case 35668:case 35672:return Vv;case 35669:case 35673:return Hv;case 5125:return Gv;case 36294:return Wv;case 36295:return Xv;case 36296:return Yv;case 35678:case 36198:case 36298:case 36306:case 35682:return qv;case 35679:case 36299:case 36307:return Kv;case 35680:case 36300:case 36308:case 36293:return jv;case 36289:case 36303:case 36311:case 36292:return $v}}class Jv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Iv(t.type)}}class Qv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zv(t.type)}}class ex{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,s=i.length;r!==s;++r){const a=i[r];a.setValue(e,t[a.id],n)}}}const Wo=/(\w+)(\])?(\[|\.)?/g;function sh(o,e){o.seq.push(e),o.map[e.id]=e}function tx(o,e,t){const n=o.name,i=n.length;for(Wo.lastIndex=0;;){const r=Wo.exec(n),s=Wo.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&s+2===i){sh(t,c===void 0?new Jv(a,o,e):new Qv(a,o,e));break}else{let f=t.map[a];f===void 0&&(f=new ex(a),sh(t,f)),t=f}}}class La{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=e.getActiveUniform(t,i),s=e.getUniformLocation(t,r.name);tx(r,s,this)}}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,s=t.length;r!==s;++r){const a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const s=e[i];s.id in t&&n.push(s)}return n}}function ah(o,e,t){const n=o.createShader(e);return o.shaderSource(n,t),o.compileShader(n),n}const nx=37297;let ix=0;function rx(o,e){const t=o.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let s=i;s<r;s++){const a=s+1;n.push(`${a===e?">":" "} ${a}: ${t[s]}`)}return n.join(`
`)}const oh=new Ne;function sx(o){$e._getMatrix(oh,$e.workingColorSpace,o);const e=`mat3( ${oh.elements.map(t=>t.toFixed(4))} )`;switch($e.getTransfer(o)){case ka:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[e,"LinearTransferOETF"]}}function lh(o,e,t){const n=o.getShaderParameter(e,o.COMPILE_STATUS),i=o.getShaderInfoLog(e).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const s=parseInt(r[1]);return t.toUpperCase()+`

`+i+`

`+rx(o.getShaderSource(e),s)}else return i}function ax(o,e){const t=sx(e);return[`vec4 ${o}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function ox(o,e){let t;switch(e){case pp:t="Linear";break;case mp:t="Reinhard";break;case gp:t="Cineon";break;case _p:t="ACESFilmic";break;case xp:t="AgX";break;case yp:t="Neutral";break;case vp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+o+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ea=new V;function lx(){$e.getLuminanceCoefficients(Ea);const o=Ea.x.toFixed(4),e=Ea.y.toFixed(4),t=Ea.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cx(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ms).join(`
`)}function ux(o){const e=[];for(const t in o){const n=o[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function hx(o,e){const t={},n=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=o.getActiveAttrib(e,i),s=r.name;let a=1;r.type===o.FLOAT_MAT2&&(a=2),r.type===o.FLOAT_MAT3&&(a=3),r.type===o.FLOAT_MAT4&&(a=4),t[s]={type:r.type,location:o.getAttribLocation(e,s),locationSize:a}}return t}function Ms(o){return o!==""}function ch(o,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function uh(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const fx=/^[ \t]*#include +<([\w\d./]+)>/gm;function $l(o){return o.replace(fx,px)}const dx=new Map;function px(o,e){let t=ke[e];if(t===void 0){const n=dx.get(e);if(n!==void 0)t=ke[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return $l(t)}const mx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function hh(o){return o.replace(mx,gx)}function gx(o,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function fh(o){let e=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function _x(o){let e="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===Yh?e="SHADOWMAP_TYPE_PCF":o.shadowMapType===qh?e="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===ei&&(e="SHADOWMAP_TYPE_VSM"),e}function vx(o){let e="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case Gr:case Wr:e="ENVMAP_TYPE_CUBE";break;case eo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function xx(o){let e="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case Wr:e="ENVMAP_MODE_REFRACTION";break}return e}function yx(o){let e="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Kh:e="ENVMAP_BLENDING_MULTIPLY";break;case fp:e="ENVMAP_BLENDING_MIX";break;case dp:e="ENVMAP_BLENDING_ADD";break}return e}function Sx(o){const e=o.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Mx(o,e,t,n){const i=o.getContext(),r=t.defines;let s=t.vertexShader,a=t.fragmentShader;const l=_x(t),c=vx(t),u=xx(t),f=yx(t),d=Sx(t),h=cx(t),g=ux(r),p=i.createProgram();let m,_,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ms).join(`
`),m.length>0&&(m+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ms).join(`
`),_.length>0&&(_+=`
`)):(m=[fh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ms).join(`
`),_=[fh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ci?"#define TONE_MAPPING":"",t.toneMapping!==Ci?ke.tonemapping_pars_fragment:"",t.toneMapping!==Ci?ox("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,ax("linearToOutputTexel",t.outputColorSpace),lx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ms).join(`
`)),s=$l(s),s=ch(s,t),s=uh(s,t),a=$l(a),a=ch(a,t),a=uh(a,t),s=hh(s),a=hh(a),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,_=["#define varying in",t.glslVersion===au?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===au?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);const T=x+m+s,S=x+_+a,v=ah(i,i.VERTEX_SHADER,T),w=ah(i,i.FRAGMENT_SHADER,S);i.attachShader(p,v),i.attachShader(p,w),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function E(b){if(o.debug.checkShaderErrors){const C=i.getProgramInfoLog(p).trim(),I=i.getShaderInfoLog(v).trim(),D=i.getShaderInfoLog(w).trim();let U=!0,N=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(U=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(i,p,v,w);else{const O=lh(i,v,"vertex"),B=lh(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+C+`
`+O+`
`+B)}else C!==""?console.warn("THREE.WebGLProgram: Program Info Log:",C):(I===""||D==="")&&(N=!1);N&&(b.diagnostics={runnable:U,programLog:C,vertexShader:{log:I,prefix:m},fragmentShader:{log:D,prefix:_}})}i.deleteShader(v),i.deleteShader(w),A=new La(i,p),M=hx(i,p)}let A;this.getUniforms=function(){return A===void 0&&E(this),A};let M;this.getAttributes=function(){return M===void 0&&E(this),M};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(p,nx)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ix++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=w,this}let Tx=0;class Ex{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),s=this._getShaderCacheForMaterial(e);return s.has(i)===!1&&(s.add(i),i.usedTimes++),s.has(r)===!1&&(s.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new wx(e),t.set(e,n)),n}}class wx{constructor(e){this.id=Tx++,this.code=e,this.usedTimes=0}}function Ax(o,e,t,n,i,r,s){const a=new df,l=new Ex,c=new Set,u=[],f=i.logarithmicDepthBuffer,d=i.vertexTextures;let h=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,y,b,C,I){const D=C.fog,U=I.geometry,N=M.isMeshStandardMaterial?C.environment:null,O=(M.isMeshStandardMaterial?t:e).get(M.envMap||N),B=O&&O.mapping===eo?O.image.height:null,Z=g[M.type];M.precision!==null&&(h=i.getMaxPrecision(M.precision),h!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",h,"instead."));const ie=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,oe=ie!==void 0?ie.length:0;let ue=0;U.morphAttributes.position!==void 0&&(ue=1),U.morphAttributes.normal!==void 0&&(ue=2),U.morphAttributes.color!==void 0&&(ue=3);let ee,G,K,$;if(Z){const it=Bn[Z];ee=it.vertexShader,G=it.fragmentShader}else ee=M.vertexShader,G=M.fragmentShader,l.update(M),K=l.getVertexShaderID(M),$=l.getFragmentShaderID(M);const te=o.getRenderTarget(),re=o.state.buffers.depth.getReversed(),ce=I.isInstancedMesh===!0,he=I.isBatchedMesh===!0,De=!!M.map,we=!!M.matcap,qe=!!O,F=!!M.aoMap,It=!!M.lightMap,ze=!!M.bumpMap,Ve=!!M.normalMap,Te=!!M.displacementMap,Ge=!!M.emissiveMap,Me=!!M.metalnessMap,L=!!M.roughnessMap,R=M.anisotropy>0,W=M.clearcoat>0,J=M.dispersion>0,ne=M.iridescence>0,j=M.sheen>0,Ee=M.transmission>0,fe=R&&!!M.anisotropyMap,ge=W&&!!M.clearcoatMap,He=W&&!!M.clearcoatNormalMap,ae=W&&!!M.clearcoatRoughnessMap,xe=ne&&!!M.iridescenceMap,Re=ne&&!!M.iridescenceThicknessMap,Pe=j&&!!M.sheenColorMap,ye=j&&!!M.sheenRoughnessMap,je=!!M.specularMap,Be=!!M.specularColorMap,lt=!!M.specularIntensityMap,k=Ee&&!!M.transmissionMap,de=Ee&&!!M.thicknessMap,q=!!M.gradientMap,Q=!!M.alphaMap,_e=M.alphaTest>0,me=!!M.alphaHash,Ue=!!M.extensions;let mt=Ci;M.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(mt=o.toneMapping);const Nt={shaderID:Z,shaderType:M.type,shaderName:M.name,vertexShader:ee,fragmentShader:G,defines:M.defines,customVertexShaderID:K,customFragmentShaderID:$,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:h,batching:he,batchingColor:he&&I._colorsTexture!==null,instancing:ce,instancingColor:ce&&I.instanceColor!==null,instancingMorph:ce&&I.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:te===null?o.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Kt,alphaToCoverage:!!M.alphaToCoverage,map:De,matcap:we,envMap:qe,envMapMode:qe&&O.mapping,envMapCubeUVHeight:B,aoMap:F,lightMap:It,bumpMap:ze,normalMap:Ve,displacementMap:d&&Te,emissiveMap:Ge,normalMapObjectSpace:Ve&&M.normalMapType===Cp,normalMapTangentSpace:Ve&&M.normalMapType===lf,metalnessMap:Me,roughnessMap:L,anisotropy:R,anisotropyMap:fe,clearcoat:W,clearcoatMap:ge,clearcoatNormalMap:He,clearcoatRoughnessMap:ae,dispersion:J,iridescence:ne,iridescenceMap:xe,iridescenceThicknessMap:Re,sheen:j,sheenColorMap:Pe,sheenRoughnessMap:ye,specularMap:je,specularColorMap:Be,specularIntensityMap:lt,transmission:Ee,transmissionMap:k,thicknessMap:de,gradientMap:q,opaque:M.transparent===!1&&M.blending===Ur&&M.alphaToCoverage===!1,alphaMap:Q,alphaTest:_e,alphaHash:me,combine:M.combine,mapUv:De&&p(M.map.channel),aoMapUv:F&&p(M.aoMap.channel),lightMapUv:It&&p(M.lightMap.channel),bumpMapUv:ze&&p(M.bumpMap.channel),normalMapUv:Ve&&p(M.normalMap.channel),displacementMapUv:Te&&p(M.displacementMap.channel),emissiveMapUv:Ge&&p(M.emissiveMap.channel),metalnessMapUv:Me&&p(M.metalnessMap.channel),roughnessMapUv:L&&p(M.roughnessMap.channel),anisotropyMapUv:fe&&p(M.anisotropyMap.channel),clearcoatMapUv:ge&&p(M.clearcoatMap.channel),clearcoatNormalMapUv:He&&p(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ae&&p(M.clearcoatRoughnessMap.channel),iridescenceMapUv:xe&&p(M.iridescenceMap.channel),iridescenceThicknessMapUv:Re&&p(M.iridescenceThicknessMap.channel),sheenColorMapUv:Pe&&p(M.sheenColorMap.channel),sheenRoughnessMapUv:ye&&p(M.sheenRoughnessMap.channel),specularMapUv:je&&p(M.specularMap.channel),specularColorMapUv:Be&&p(M.specularColorMap.channel),specularIntensityMapUv:lt&&p(M.specularIntensityMap.channel),transmissionMapUv:k&&p(M.transmissionMap.channel),thicknessMapUv:de&&p(M.thicknessMap.channel),alphaMapUv:Q&&p(M.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Ve||R),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(De||Q),fog:!!D,useFog:M.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:re,skinning:I.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:oe,morphTextureStride:ue,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:M.dithering,shadowMapEnabled:o.shadowMap.enabled&&b.length>0,shadowMapType:o.shadowMap.type,toneMapping:mt,decodeVideoTexture:De&&M.map.isVideoTexture===!0&&$e.getTransfer(M.map.colorSpace)===st,decodeVideoTextureEmissive:Ge&&M.emissiveMap.isVideoTexture===!0&&$e.getTransfer(M.emissiveMap.colorSpace)===st,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Cn,flipSided:M.side===Xt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ue&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ue&&M.extensions.multiDraw===!0||he)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function _(M){const y=[];if(M.shaderID?y.push(M.shaderID):(y.push(M.customVertexShaderID),y.push(M.customFragmentShaderID)),M.defines!==void 0)for(const b in M.defines)y.push(b),y.push(M.defines[b]);return M.isRawShaderMaterial===!1&&(x(y,M),T(y,M),y.push(o.outputColorSpace)),y.push(M.customProgramCacheKey),y.join()}function x(M,y){M.push(y.precision),M.push(y.outputColorSpace),M.push(y.envMapMode),M.push(y.envMapCubeUVHeight),M.push(y.mapUv),M.push(y.alphaMapUv),M.push(y.lightMapUv),M.push(y.aoMapUv),M.push(y.bumpMapUv),M.push(y.normalMapUv),M.push(y.displacementMapUv),M.push(y.emissiveMapUv),M.push(y.metalnessMapUv),M.push(y.roughnessMapUv),M.push(y.anisotropyMapUv),M.push(y.clearcoatMapUv),M.push(y.clearcoatNormalMapUv),M.push(y.clearcoatRoughnessMapUv),M.push(y.iridescenceMapUv),M.push(y.iridescenceThicknessMapUv),M.push(y.sheenColorMapUv),M.push(y.sheenRoughnessMapUv),M.push(y.specularMapUv),M.push(y.specularColorMapUv),M.push(y.specularIntensityMapUv),M.push(y.transmissionMapUv),M.push(y.thicknessMapUv),M.push(y.combine),M.push(y.fogExp2),M.push(y.sizeAttenuation),M.push(y.morphTargetsCount),M.push(y.morphAttributeCount),M.push(y.numDirLights),M.push(y.numPointLights),M.push(y.numSpotLights),M.push(y.numSpotLightMaps),M.push(y.numHemiLights),M.push(y.numRectAreaLights),M.push(y.numDirLightShadows),M.push(y.numPointLightShadows),M.push(y.numSpotLightShadows),M.push(y.numSpotLightShadowsWithMaps),M.push(y.numLightProbes),M.push(y.shadowMapType),M.push(y.toneMapping),M.push(y.numClippingPlanes),M.push(y.numClipIntersection),M.push(y.depthPacking)}function T(M,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),M.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),M.push(a.mask)}function S(M){const y=g[M.type];let b;if(y){const C=Bn[y];b=Sm.clone(C.uniforms)}else b=M.uniforms;return b}function v(M,y){let b;for(let C=0,I=u.length;C<I;C++){const D=u[C];if(D.cacheKey===y){b=D,++b.usedTimes;break}}return b===void 0&&(b=new Mx(o,y,M,r),u.push(b)),b}function w(M){if(--M.usedTimes===0){const y=u.indexOf(M);u[y]=u[u.length-1],u.pop(),M.destroy()}}function E(M){l.remove(M)}function A(){l.dispose()}return{getParameters:m,getProgramCacheKey:_,getUniforms:S,acquireProgram:v,releaseProgram:w,releaseShaderCache:E,programs:u,dispose:A}}function bx(){let o=new WeakMap;function e(s){return o.has(s)}function t(s){let a=o.get(s);return a===void 0&&(a={},o.set(s,a)),a}function n(s){o.delete(s)}function i(s,a,l){o.get(s)[a]=l}function r(){o=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function Rx(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.z!==e.z?o.z-e.z:o.id-e.id}function dh(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function ph(){const o=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function s(f,d,h,g,p,m){let _=o[e];return _===void 0?(_={id:f.id,object:f,geometry:d,material:h,groupOrder:g,renderOrder:f.renderOrder,z:p,group:m},o[e]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=h,_.groupOrder=g,_.renderOrder=f.renderOrder,_.z=p,_.group=m),e++,_}function a(f,d,h,g,p,m){const _=s(f,d,h,g,p,m);h.transmission>0?n.push(_):h.transparent===!0?i.push(_):t.push(_)}function l(f,d,h,g,p,m){const _=s(f,d,h,g,p,m);h.transmission>0?n.unshift(_):h.transparent===!0?i.unshift(_):t.unshift(_)}function c(f,d){t.length>1&&t.sort(f||Rx),n.length>1&&n.sort(d||dh),i.length>1&&i.sort(d||dh)}function u(){for(let f=e,d=o.length;f<d;f++){const h=o[f];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:a,unshift:l,finish:u,sort:c}}function Cx(){let o=new WeakMap;function e(n,i){const r=o.get(n);let s;return r===void 0?(s=new ph,o.set(n,[s])):i>=r.length?(s=new ph,r.push(s)):s=r[i],s}function t(){o=new WeakMap}return{get:e,dispose:t}}function Px(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new V,color:new Ce};break;case"SpotLight":t={position:new V,direction:new V,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new V,halfWidth:new V,halfHeight:new V};break}return o[e.id]=t,t}}}function Ix(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=t,t}}}let Lx=0;function Dx(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function Ux(o){const e=new Px,t=Ix(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new V);const i=new V,r=new Oe,s=new Oe;function a(c){let u=0,f=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let h=0,g=0,p=0,m=0,_=0,x=0,T=0,S=0,v=0,w=0,E=0;c.sort(Dx);for(let M=0,y=c.length;M<y;M++){const b=c[M],C=b.color,I=b.intensity,D=b.distance,U=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)u+=C.r*I,f+=C.g*I,d+=C.b*I;else if(b.isLightProbe){for(let N=0;N<9;N++)n.probe[N].addScaledVector(b.sh.coefficients[N],I);E++}else if(b.isDirectionalLight){const N=e.get(b);if(N.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){const O=b.shadow,B=t.get(b);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,n.directionalShadow[h]=B,n.directionalShadowMap[h]=U,n.directionalShadowMatrix[h]=b.shadow.matrix,x++}n.directional[h]=N,h++}else if(b.isSpotLight){const N=e.get(b);N.position.setFromMatrixPosition(b.matrixWorld),N.color.copy(C).multiplyScalar(I),N.distance=D,N.coneCos=Math.cos(b.angle),N.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),N.decay=b.decay,n.spot[p]=N;const O=b.shadow;if(b.map&&(n.spotLightMap[v]=b.map,v++,O.updateMatrices(b),b.castShadow&&w++),n.spotLightMatrix[p]=O.matrix,b.castShadow){const B=t.get(b);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,n.spotShadow[p]=B,n.spotShadowMap[p]=U,S++}p++}else if(b.isRectAreaLight){const N=e.get(b);N.color.copy(C).multiplyScalar(I),N.halfWidth.set(b.width*.5,0,0),N.halfHeight.set(0,b.height*.5,0),n.rectArea[m]=N,m++}else if(b.isPointLight){const N=e.get(b);if(N.color.copy(b.color).multiplyScalar(b.intensity),N.distance=b.distance,N.decay=b.decay,b.castShadow){const O=b.shadow,B=t.get(b);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,B.shadowCameraNear=O.camera.near,B.shadowCameraFar=O.camera.far,n.pointShadow[g]=B,n.pointShadowMap[g]=U,n.pointShadowMatrix[g]=b.shadow.matrix,T++}n.point[g]=N,g++}else if(b.isHemisphereLight){const N=e.get(b);N.skyColor.copy(b.color).multiplyScalar(I),N.groundColor.copy(b.groundColor).multiplyScalar(I),n.hemi[_]=N,_++}}m>0&&(o.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=le.LTC_FLOAT_1,n.rectAreaLTC2=le.LTC_FLOAT_2):(n.rectAreaLTC1=le.LTC_HALF_1,n.rectAreaLTC2=le.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=d;const A=n.hash;(A.directionalLength!==h||A.pointLength!==g||A.spotLength!==p||A.rectAreaLength!==m||A.hemiLength!==_||A.numDirectionalShadows!==x||A.numPointShadows!==T||A.numSpotShadows!==S||A.numSpotMaps!==v||A.numLightProbes!==E)&&(n.directional.length=h,n.spot.length=p,n.rectArea.length=m,n.point.length=g,n.hemi.length=_,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=T,n.pointShadowMap.length=T,n.spotShadow.length=S,n.spotShadowMap.length=S,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=T,n.spotLightMatrix.length=S+v-w,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=E,A.directionalLength=h,A.pointLength=g,A.spotLength=p,A.rectAreaLength=m,A.hemiLength=_,A.numDirectionalShadows=x,A.numPointShadows=T,A.numSpotShadows=S,A.numSpotMaps=v,A.numLightProbes=E,n.version=Lx++)}function l(c,u){let f=0,d=0,h=0,g=0,p=0;const m=u.matrixWorldInverse;for(let _=0,x=c.length;_<x;_++){const T=c[_];if(T.isDirectionalLight){const S=n.directional[f];S.direction.setFromMatrixPosition(T.matrixWorld),i.setFromMatrixPosition(T.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),f++}else if(T.isSpotLight){const S=n.spot[h];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(T.matrixWorld),i.setFromMatrixPosition(T.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),h++}else if(T.isRectAreaLight){const S=n.rectArea[g];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(m),s.identity(),r.copy(T.matrixWorld),r.premultiply(m),s.extractRotation(r),S.halfWidth.set(T.width*.5,0,0),S.halfHeight.set(0,T.height*.5,0),S.halfWidth.applyMatrix4(s),S.halfHeight.applyMatrix4(s),g++}else if(T.isPointLight){const S=n.point[d];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(m),d++}else if(T.isHemisphereLight){const S=n.hemi[p];S.direction.setFromMatrixPosition(T.matrixWorld),S.direction.transformDirection(m),p++}}}return{setup:a,setupView:l,state:n}}function mh(o){const e=new Ux(o),t=[],n=[];function i(u){c.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function s(u){n.push(u)}function a(){e.setup(t)}function l(u){e.setupView(t,u)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:s}}function Nx(o){let e=new WeakMap;function t(i,r=0){const s=e.get(i);let a;return s===void 0?(a=new mh(o),e.set(i,[a])):r>=s.length?(a=new mh(o),s.push(a)):a=s[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const Fx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ox=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Bx(o,e,t){let n=new Tc;const i=new Fe,r=new Fe,s=new Qe,a=new Om({depthPacking:Rp}),l=new Bm,c={},u=t.maxTextureSize,f={[ci]:Xt,[Xt]:ci,[Cn]:Cn},d=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:Fx,fragmentShader:Ox}),h=d.clone();h.defines.HORIZONTAL_PASS=1;const g=new Ct;g.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const p=new _t(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Yh;let _=this.type;this.render=function(w,E,A){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const M=o.getRenderTarget(),y=o.getActiveCubeFace(),b=o.getActiveMipmapLevel(),C=o.state;C.setBlending(bi),C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);const I=_!==ei&&this.type===ei,D=_===ei&&this.type!==ei;for(let U=0,N=w.length;U<N;U++){const O=w[U],B=O.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;i.copy(B.mapSize);const Z=B.getFrameExtents();if(i.multiply(Z),r.copy(B.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/Z.x),i.x=r.x*Z.x,B.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/Z.y),i.y=r.y*Z.y,B.mapSize.y=r.y)),B.map===null||I===!0||D===!0){const oe=this.type!==ei?{minFilter:Yt,magFilter:Yt}:{};B.map!==null&&B.map.dispose(),B.map=new ar(i.x,i.y,oe),B.map.texture.name=O.name+".shadowMap",B.camera.updateProjectionMatrix()}o.setRenderTarget(B.map),o.clear();const ie=B.getViewportCount();for(let oe=0;oe<ie;oe++){const ue=B.getViewport(oe);s.set(r.x*ue.x,r.y*ue.y,r.x*ue.z,r.y*ue.w),C.viewport(s),B.updateMatrices(O,oe),n=B.getFrustum(),S(E,A,B.camera,O,this.type)}B.isPointLightShadow!==!0&&this.type===ei&&x(B,A),B.needsUpdate=!1}_=this.type,m.needsUpdate=!1,o.setRenderTarget(M,y,b)};function x(w,E){const A=e.update(p);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,h.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,h.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ar(i.x,i.y)),d.uniforms.shadow_pass.value=w.map.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,o.setRenderTarget(w.mapPass),o.clear(),o.renderBufferDirect(E,null,A,d,p,null),h.uniforms.shadow_pass.value=w.mapPass.texture,h.uniforms.resolution.value=w.mapSize,h.uniforms.radius.value=w.radius,o.setRenderTarget(w.map),o.clear(),o.renderBufferDirect(E,null,A,h,p,null)}function T(w,E,A,M){let y=null;const b=A.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(b!==void 0)y=b;else if(y=A.isPointLight===!0?l:a,o.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){const C=y.uuid,I=E.uuid;let D=c[C];D===void 0&&(D={},c[C]=D);let U=D[I];U===void 0&&(U=y.clone(),D[I]=U,E.addEventListener("dispose",v)),y=U}if(y.visible=E.visible,y.wireframe=E.wireframe,M===ei?y.side=E.shadowSide!==null?E.shadowSide:E.side:y.side=E.shadowSide!==null?E.shadowSide:f[E.side],y.alphaMap=E.alphaMap,y.alphaTest=E.alphaTest,y.map=E.map,y.clipShadows=E.clipShadows,y.clippingPlanes=E.clippingPlanes,y.clipIntersection=E.clipIntersection,y.displacementMap=E.displacementMap,y.displacementScale=E.displacementScale,y.displacementBias=E.displacementBias,y.wireframeLinewidth=E.wireframeLinewidth,y.linewidth=E.linewidth,A.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const C=o.properties.get(y);C.light=A}return y}function S(w,E,A,M,y){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&y===ei)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,w.matrixWorld);const I=e.update(w),D=w.material;if(Array.isArray(D)){const U=I.groups;for(let N=0,O=U.length;N<O;N++){const B=U[N],Z=D[B.materialIndex];if(Z&&Z.visible){const ie=T(w,Z,M,y);w.onBeforeShadow(o,w,E,A,I,ie,B),o.renderBufferDirect(A,null,I,ie,w,B),w.onAfterShadow(o,w,E,A,I,ie,B)}}}else if(D.visible){const U=T(w,D,M,y);w.onBeforeShadow(o,w,E,A,I,U,null),o.renderBufferDirect(A,null,I,U,w,null),w.onAfterShadow(o,w,E,A,I,U,null)}}const C=w.children;for(let I=0,D=C.length;I<D;I++)S(C[I],E,A,M,y)}function v(w){w.target.removeEventListener("dispose",v);for(const A in c){const M=c[A],y=w.target.uuid;y in M&&(M[y].dispose(),delete M[y])}}}const kx={[ll]:cl,[ul]:dl,[hl]:pl,[Hr]:fl,[cl]:ll,[dl]:ul,[pl]:hl,[fl]:Hr};function zx(o,e){function t(){let k=!1;const de=new Qe;let q=null;const Q=new Qe(0,0,0,0);return{setMask:function(_e){q!==_e&&!k&&(o.colorMask(_e,_e,_e,_e),q=_e)},setLocked:function(_e){k=_e},setClear:function(_e,me,Ue,mt,Nt){Nt===!0&&(_e*=mt,me*=mt,Ue*=mt),de.set(_e,me,Ue,mt),Q.equals(de)===!1&&(o.clearColor(_e,me,Ue,mt),Q.copy(de))},reset:function(){k=!1,q=null,Q.set(-1,0,0,0)}}}function n(){let k=!1,de=!1,q=null,Q=null,_e=null;return{setReversed:function(me){if(de!==me){const Ue=e.get("EXT_clip_control");de?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT);const mt=_e;_e=null,this.setClear(mt)}de=me},getReversed:function(){return de},setTest:function(me){me?te(o.DEPTH_TEST):re(o.DEPTH_TEST)},setMask:function(me){q!==me&&!k&&(o.depthMask(me),q=me)},setFunc:function(me){if(de&&(me=kx[me]),Q!==me){switch(me){case ll:o.depthFunc(o.NEVER);break;case cl:o.depthFunc(o.ALWAYS);break;case ul:o.depthFunc(o.LESS);break;case Hr:o.depthFunc(o.LEQUAL);break;case hl:o.depthFunc(o.EQUAL);break;case fl:o.depthFunc(o.GEQUAL);break;case dl:o.depthFunc(o.GREATER);break;case pl:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Q=me}},setLocked:function(me){k=me},setClear:function(me){_e!==me&&(de&&(me=1-me),o.clearDepth(me),_e=me)},reset:function(){k=!1,q=null,Q=null,_e=null,de=!1}}}function i(){let k=!1,de=null,q=null,Q=null,_e=null,me=null,Ue=null,mt=null,Nt=null;return{setTest:function(it){k||(it?te(o.STENCIL_TEST):re(o.STENCIL_TEST))},setMask:function(it){de!==it&&!k&&(o.stencilMask(it),de=it)},setFunc:function(it,En,qn){(q!==it||Q!==En||_e!==qn)&&(o.stencilFunc(it,En,qn),q=it,Q=En,_e=qn)},setOp:function(it,En,qn){(me!==it||Ue!==En||mt!==qn)&&(o.stencilOp(it,En,qn),me=it,Ue=En,mt=qn)},setLocked:function(it){k=it},setClear:function(it){Nt!==it&&(o.clearStencil(it),Nt=it)},reset:function(){k=!1,de=null,q=null,Q=null,_e=null,me=null,Ue=null,mt=null,Nt=null}}}const r=new t,s=new n,a=new i,l=new WeakMap,c=new WeakMap;let u={},f={},d=new WeakMap,h=[],g=null,p=!1,m=null,_=null,x=null,T=null,S=null,v=null,w=null,E=new Ce(0,0,0),A=0,M=!1,y=null,b=null,C=null,I=null,D=null;const U=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let N=!1,O=0;const B=o.getParameter(o.VERSION);B.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(B)[1]),N=O>=1):B.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),N=O>=2);let Z=null,ie={};const oe=o.getParameter(o.SCISSOR_BOX),ue=o.getParameter(o.VIEWPORT),ee=new Qe().fromArray(oe),G=new Qe().fromArray(ue);function K(k,de,q,Q){const _e=new Uint8Array(4),me=o.createTexture();o.bindTexture(k,me),o.texParameteri(k,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(k,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Ue=0;Ue<q;Ue++)k===o.TEXTURE_3D||k===o.TEXTURE_2D_ARRAY?o.texImage3D(de,0,o.RGBA,1,1,Q,0,o.RGBA,o.UNSIGNED_BYTE,_e):o.texImage2D(de+Ue,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,_e);return me}const $={};$[o.TEXTURE_2D]=K(o.TEXTURE_2D,o.TEXTURE_2D,1),$[o.TEXTURE_CUBE_MAP]=K(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[o.TEXTURE_2D_ARRAY]=K(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),$[o.TEXTURE_3D]=K(o.TEXTURE_3D,o.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),a.setClear(0),te(o.DEPTH_TEST),s.setFunc(Hr),ze(!1),Ve(tu),te(o.CULL_FACE),F(bi);function te(k){u[k]!==!0&&(o.enable(k),u[k]=!0)}function re(k){u[k]!==!1&&(o.disable(k),u[k]=!1)}function ce(k,de){return f[k]!==de?(o.bindFramebuffer(k,de),f[k]=de,k===o.DRAW_FRAMEBUFFER&&(f[o.FRAMEBUFFER]=de),k===o.FRAMEBUFFER&&(f[o.DRAW_FRAMEBUFFER]=de),!0):!1}function he(k,de){let q=h,Q=!1;if(k){q=d.get(de),q===void 0&&(q=[],d.set(de,q));const _e=k.textures;if(q.length!==_e.length||q[0]!==o.COLOR_ATTACHMENT0){for(let me=0,Ue=_e.length;me<Ue;me++)q[me]=o.COLOR_ATTACHMENT0+me;q.length=_e.length,Q=!0}}else q[0]!==o.BACK&&(q[0]=o.BACK,Q=!0);Q&&o.drawBuffers(q)}function De(k){return g!==k?(o.useProgram(k),g=k,!0):!1}const we={[Zi]:o.FUNC_ADD,[jd]:o.FUNC_SUBTRACT,[$d]:o.FUNC_REVERSE_SUBTRACT};we[Zd]=o.MIN,we[Jd]=o.MAX;const qe={[Qd]:o.ZERO,[ep]:o.ONE,[tp]:o.SRC_COLOR,[al]:o.SRC_ALPHA,[op]:o.SRC_ALPHA_SATURATE,[sp]:o.DST_COLOR,[ip]:o.DST_ALPHA,[np]:o.ONE_MINUS_SRC_COLOR,[ol]:o.ONE_MINUS_SRC_ALPHA,[ap]:o.ONE_MINUS_DST_COLOR,[rp]:o.ONE_MINUS_DST_ALPHA,[lp]:o.CONSTANT_COLOR,[cp]:o.ONE_MINUS_CONSTANT_COLOR,[up]:o.CONSTANT_ALPHA,[hp]:o.ONE_MINUS_CONSTANT_ALPHA};function F(k,de,q,Q,_e,me,Ue,mt,Nt,it){if(k===bi){p===!0&&(re(o.BLEND),p=!1);return}if(p===!1&&(te(o.BLEND),p=!0),k!==Kd){if(k!==m||it!==M){if((_!==Zi||S!==Zi)&&(o.blendEquation(o.FUNC_ADD),_=Zi,S=Zi),it)switch(k){case Ur:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Ri:o.blendFunc(o.ONE,o.ONE);break;case nu:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case iu:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case Ur:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Ri:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case nu:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case iu:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}x=null,T=null,v=null,w=null,E.set(0,0,0),A=0,m=k,M=it}return}_e=_e||de,me=me||q,Ue=Ue||Q,(de!==_||_e!==S)&&(o.blendEquationSeparate(we[de],we[_e]),_=de,S=_e),(q!==x||Q!==T||me!==v||Ue!==w)&&(o.blendFuncSeparate(qe[q],qe[Q],qe[me],qe[Ue]),x=q,T=Q,v=me,w=Ue),(mt.equals(E)===!1||Nt!==A)&&(o.blendColor(mt.r,mt.g,mt.b,Nt),E.copy(mt),A=Nt),m=k,M=!1}function It(k,de){k.side===Cn?re(o.CULL_FACE):te(o.CULL_FACE);let q=k.side===Xt;de&&(q=!q),ze(q),k.blending===Ur&&k.transparent===!1?F(bi):F(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),s.setFunc(k.depthFunc),s.setTest(k.depthTest),s.setMask(k.depthWrite),r.setMask(k.colorWrite);const Q=k.stencilWrite;a.setTest(Q),Q&&(a.setMask(k.stencilWriteMask),a.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),a.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),Ge(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?te(o.SAMPLE_ALPHA_TO_COVERAGE):re(o.SAMPLE_ALPHA_TO_COVERAGE)}function ze(k){y!==k&&(k?o.frontFace(o.CW):o.frontFace(o.CCW),y=k)}function Ve(k){k!==Yd?(te(o.CULL_FACE),k!==b&&(k===tu?o.cullFace(o.BACK):k===qd?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):re(o.CULL_FACE),b=k}function Te(k){k!==C&&(N&&o.lineWidth(k),C=k)}function Ge(k,de,q){k?(te(o.POLYGON_OFFSET_FILL),(I!==de||D!==q)&&(o.polygonOffset(de,q),I=de,D=q)):re(o.POLYGON_OFFSET_FILL)}function Me(k){k?te(o.SCISSOR_TEST):re(o.SCISSOR_TEST)}function L(k){k===void 0&&(k=o.TEXTURE0+U-1),Z!==k&&(o.activeTexture(k),Z=k)}function R(k,de,q){q===void 0&&(Z===null?q=o.TEXTURE0+U-1:q=Z);let Q=ie[q];Q===void 0&&(Q={type:void 0,texture:void 0},ie[q]=Q),(Q.type!==k||Q.texture!==de)&&(Z!==q&&(o.activeTexture(q),Z=q),o.bindTexture(k,de||$[k]),Q.type=k,Q.texture=de)}function W(){const k=ie[Z];k!==void 0&&k.type!==void 0&&(o.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function J(){try{o.compressedTexImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ne(){try{o.compressedTexImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function j(){try{o.texSubImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ee(){try{o.texSubImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function fe(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ge(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function He(){try{o.texStorage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ae(){try{o.texStorage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function xe(){try{o.texImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Re(){try{o.texImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Pe(k){ee.equals(k)===!1&&(o.scissor(k.x,k.y,k.z,k.w),ee.copy(k))}function ye(k){G.equals(k)===!1&&(o.viewport(k.x,k.y,k.z,k.w),G.copy(k))}function je(k,de){let q=c.get(de);q===void 0&&(q=new WeakMap,c.set(de,q));let Q=q.get(k);Q===void 0&&(Q=o.getUniformBlockIndex(de,k.name),q.set(k,Q))}function Be(k,de){const Q=c.get(de).get(k);l.get(de)!==Q&&(o.uniformBlockBinding(de,Q,k.__bindingPointIndex),l.set(de,Q))}function lt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),s.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),u={},Z=null,ie={},f={},d=new WeakMap,h=[],g=null,p=!1,m=null,_=null,x=null,T=null,S=null,v=null,w=null,E=new Ce(0,0,0),A=0,M=!1,y=null,b=null,C=null,I=null,D=null,ee.set(0,0,o.canvas.width,o.canvas.height),G.set(0,0,o.canvas.width,o.canvas.height),r.reset(),s.reset(),a.reset()}return{buffers:{color:r,depth:s,stencil:a},enable:te,disable:re,bindFramebuffer:ce,drawBuffers:he,useProgram:De,setBlending:F,setMaterial:It,setFlipSided:ze,setCullFace:Ve,setLineWidth:Te,setPolygonOffset:Ge,setScissorTest:Me,activeTexture:L,bindTexture:R,unbindTexture:W,compressedTexImage2D:J,compressedTexImage3D:ne,texImage2D:xe,texImage3D:Re,updateUBOMapping:je,uniformBlockBinding:Be,texStorage2D:He,texStorage3D:ae,texSubImage2D:j,texSubImage3D:Ee,compressedTexSubImage2D:fe,compressedTexSubImage3D:ge,scissor:Pe,viewport:ye,reset:lt}}function Vx(o,e,t,n,i,r,s){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Fe,u=new WeakMap;let f;const d=new WeakMap;let h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,R){return h?new OffscreenCanvas(L,R):Us("canvas")}function p(L,R,W){let J=1;const ne=Me(L);if((ne.width>W||ne.height>W)&&(J=W/Math.max(ne.width,ne.height)),J<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const j=Math.floor(J*ne.width),Ee=Math.floor(J*ne.height);f===void 0&&(f=g(j,Ee));const fe=R?g(j,Ee):f;return fe.width=j,fe.height=Ee,fe.getContext("2d").drawImage(L,0,0,j,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+j+"x"+Ee+")."),fe}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),L;return L}function m(L){return L.generateMipmaps}function _(L){o.generateMipmap(L)}function x(L){return L.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?o.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function T(L,R,W,J,ne=!1){if(L!==null){if(o[L]!==void 0)return o[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let j=R;if(R===o.RED&&(W===o.FLOAT&&(j=o.R32F),W===o.HALF_FLOAT&&(j=o.R16F),W===o.UNSIGNED_BYTE&&(j=o.R8)),R===o.RED_INTEGER&&(W===o.UNSIGNED_BYTE&&(j=o.R8UI),W===o.UNSIGNED_SHORT&&(j=o.R16UI),W===o.UNSIGNED_INT&&(j=o.R32UI),W===o.BYTE&&(j=o.R8I),W===o.SHORT&&(j=o.R16I),W===o.INT&&(j=o.R32I)),R===o.RG&&(W===o.FLOAT&&(j=o.RG32F),W===o.HALF_FLOAT&&(j=o.RG16F),W===o.UNSIGNED_BYTE&&(j=o.RG8)),R===o.RG_INTEGER&&(W===o.UNSIGNED_BYTE&&(j=o.RG8UI),W===o.UNSIGNED_SHORT&&(j=o.RG16UI),W===o.UNSIGNED_INT&&(j=o.RG32UI),W===o.BYTE&&(j=o.RG8I),W===o.SHORT&&(j=o.RG16I),W===o.INT&&(j=o.RG32I)),R===o.RGB_INTEGER&&(W===o.UNSIGNED_BYTE&&(j=o.RGB8UI),W===o.UNSIGNED_SHORT&&(j=o.RGB16UI),W===o.UNSIGNED_INT&&(j=o.RGB32UI),W===o.BYTE&&(j=o.RGB8I),W===o.SHORT&&(j=o.RGB16I),W===o.INT&&(j=o.RGB32I)),R===o.RGBA_INTEGER&&(W===o.UNSIGNED_BYTE&&(j=o.RGBA8UI),W===o.UNSIGNED_SHORT&&(j=o.RGBA16UI),W===o.UNSIGNED_INT&&(j=o.RGBA32UI),W===o.BYTE&&(j=o.RGBA8I),W===o.SHORT&&(j=o.RGBA16I),W===o.INT&&(j=o.RGBA32I)),R===o.RGB&&W===o.UNSIGNED_INT_5_9_9_9_REV&&(j=o.RGB9_E5),R===o.RGBA){const Ee=ne?ka:$e.getTransfer(J);W===o.FLOAT&&(j=o.RGBA32F),W===o.HALF_FLOAT&&(j=o.RGBA16F),W===o.UNSIGNED_BYTE&&(j=Ee===st?o.SRGB8_ALPHA8:o.RGBA8),W===o.UNSIGNED_SHORT_4_4_4_4&&(j=o.RGBA4),W===o.UNSIGNED_SHORT_5_5_5_1&&(j=o.RGB5_A1)}return(j===o.R16F||j===o.R32F||j===o.RG16F||j===o.RG32F||j===o.RGBA16F||j===o.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function S(L,R){let W;return L?R===null||R===sr||R===Yr?W=o.DEPTH24_STENCIL8:R===Ln?W=o.DEPTH32F_STENCIL8:R===Is&&(W=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):R===null||R===sr||R===Yr?W=o.DEPTH_COMPONENT24:R===Ln?W=o.DEPTH_COMPONENT32F:R===Is&&(W=o.DEPTH_COMPONENT16),W}function v(L,R){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==Yt&&L.minFilter!==cn?Math.log2(Math.max(R.width,R.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?R.mipmaps.length:1}function w(L){const R=L.target;R.removeEventListener("dispose",w),A(R),R.isVideoTexture&&u.delete(R)}function E(L){const R=L.target;R.removeEventListener("dispose",E),y(R)}function A(L){const R=n.get(L);if(R.__webglInit===void 0)return;const W=L.source,J=d.get(W);if(J){const ne=J[R.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&M(L),Object.keys(J).length===0&&d.delete(W)}n.remove(L)}function M(L){const R=n.get(L);o.deleteTexture(R.__webglTexture);const W=L.source,J=d.get(W);delete J[R.__cacheKey],s.memory.textures--}function y(L){const R=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(R.__webglFramebuffer[J]))for(let ne=0;ne<R.__webglFramebuffer[J].length;ne++)o.deleteFramebuffer(R.__webglFramebuffer[J][ne]);else o.deleteFramebuffer(R.__webglFramebuffer[J]);R.__webglDepthbuffer&&o.deleteRenderbuffer(R.__webglDepthbuffer[J])}else{if(Array.isArray(R.__webglFramebuffer))for(let J=0;J<R.__webglFramebuffer.length;J++)o.deleteFramebuffer(R.__webglFramebuffer[J]);else o.deleteFramebuffer(R.__webglFramebuffer);if(R.__webglDepthbuffer&&o.deleteRenderbuffer(R.__webglDepthbuffer),R.__webglMultisampledFramebuffer&&o.deleteFramebuffer(R.__webglMultisampledFramebuffer),R.__webglColorRenderbuffer)for(let J=0;J<R.__webglColorRenderbuffer.length;J++)R.__webglColorRenderbuffer[J]&&o.deleteRenderbuffer(R.__webglColorRenderbuffer[J]);R.__webglDepthRenderbuffer&&o.deleteRenderbuffer(R.__webglDepthRenderbuffer)}const W=L.textures;for(let J=0,ne=W.length;J<ne;J++){const j=n.get(W[J]);j.__webglTexture&&(o.deleteTexture(j.__webglTexture),s.memory.textures--),n.remove(W[J])}n.remove(L)}let b=0;function C(){b=0}function I(){const L=b;return L>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+i.maxTextures),b+=1,L}function D(L){const R=[];return R.push(L.wrapS),R.push(L.wrapT),R.push(L.wrapR||0),R.push(L.magFilter),R.push(L.minFilter),R.push(L.anisotropy),R.push(L.internalFormat),R.push(L.format),R.push(L.type),R.push(L.generateMipmaps),R.push(L.premultiplyAlpha),R.push(L.flipY),R.push(L.unpackAlignment),R.push(L.colorSpace),R.join()}function U(L,R){const W=n.get(L);if(L.isVideoTexture&&Te(L),L.isRenderTargetTexture===!1&&L.version>0&&W.__version!==L.version){const J=L.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{G(W,L,R);return}}t.bindTexture(o.TEXTURE_2D,W.__webglTexture,o.TEXTURE0+R)}function N(L,R){const W=n.get(L);if(L.version>0&&W.__version!==L.version){G(W,L,R);return}t.bindTexture(o.TEXTURE_2D_ARRAY,W.__webglTexture,o.TEXTURE0+R)}function O(L,R){const W=n.get(L);if(L.version>0&&W.__version!==L.version){G(W,L,R);return}t.bindTexture(o.TEXTURE_3D,W.__webglTexture,o.TEXTURE0+R)}function B(L,R){const W=n.get(L);if(L.version>0&&W.__version!==L.version){K(W,L,R);return}t.bindTexture(o.TEXTURE_CUBE_MAP,W.__webglTexture,o.TEXTURE0+R)}const Z={[Xr]:o.REPEAT,[Mi]:o.CLAMP_TO_EDGE,[Oa]:o.MIRRORED_REPEAT},ie={[Yt]:o.NEAREST,[$h]:o.NEAREST_MIPMAP_NEAREST,[Ss]:o.NEAREST_MIPMAP_LINEAR,[cn]:o.LINEAR,[Aa]:o.LINEAR_MIPMAP_NEAREST,[si]:o.LINEAR_MIPMAP_LINEAR},oe={[Pp]:o.NEVER,[Fp]:o.ALWAYS,[Ip]:o.LESS,[cf]:o.LEQUAL,[Lp]:o.EQUAL,[Np]:o.GEQUAL,[Dp]:o.GREATER,[Up]:o.NOTEQUAL};function ue(L,R){if(R.type===Ln&&e.has("OES_texture_float_linear")===!1&&(R.magFilter===cn||R.magFilter===Aa||R.magFilter===Ss||R.magFilter===si||R.minFilter===cn||R.minFilter===Aa||R.minFilter===Ss||R.minFilter===si)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(L,o.TEXTURE_WRAP_S,Z[R.wrapS]),o.texParameteri(L,o.TEXTURE_WRAP_T,Z[R.wrapT]),(L===o.TEXTURE_3D||L===o.TEXTURE_2D_ARRAY)&&o.texParameteri(L,o.TEXTURE_WRAP_R,Z[R.wrapR]),o.texParameteri(L,o.TEXTURE_MAG_FILTER,ie[R.magFilter]),o.texParameteri(L,o.TEXTURE_MIN_FILTER,ie[R.minFilter]),R.compareFunction&&(o.texParameteri(L,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(L,o.TEXTURE_COMPARE_FUNC,oe[R.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(R.magFilter===Yt||R.minFilter!==Ss&&R.minFilter!==si||R.type===Ln&&e.has("OES_texture_float_linear")===!1)return;if(R.anisotropy>1||n.get(R).__currentAnisotropy){const W=e.get("EXT_texture_filter_anisotropic");o.texParameterf(L,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,i.getMaxAnisotropy())),n.get(R).__currentAnisotropy=R.anisotropy}}}function ee(L,R){let W=!1;L.__webglInit===void 0&&(L.__webglInit=!0,R.addEventListener("dispose",w));const J=R.source;let ne=d.get(J);ne===void 0&&(ne={},d.set(J,ne));const j=D(R);if(j!==L.__cacheKey){ne[j]===void 0&&(ne[j]={texture:o.createTexture(),usedTimes:0},s.memory.textures++,W=!0),ne[j].usedTimes++;const Ee=ne[L.__cacheKey];Ee!==void 0&&(ne[L.__cacheKey].usedTimes--,Ee.usedTimes===0&&M(R)),L.__cacheKey=j,L.__webglTexture=ne[j].texture}return W}function G(L,R,W){let J=o.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(J=o.TEXTURE_2D_ARRAY),R.isData3DTexture&&(J=o.TEXTURE_3D);const ne=ee(L,R),j=R.source;t.bindTexture(J,L.__webglTexture,o.TEXTURE0+W);const Ee=n.get(j);if(j.version!==Ee.__version||ne===!0){t.activeTexture(o.TEXTURE0+W);const fe=$e.getPrimaries($e.workingColorSpace),ge=R.colorSpace===yi?null:$e.getPrimaries(R.colorSpace),He=R.colorSpace===yi||fe===ge?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,R.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,R.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,He);let ae=p(R.image,!1,i.maxTextureSize);ae=Ge(R,ae);const xe=r.convert(R.format,R.colorSpace),Re=r.convert(R.type);let Pe=T(R.internalFormat,xe,Re,R.colorSpace,R.isVideoTexture);ue(J,R);let ye;const je=R.mipmaps,Be=R.isVideoTexture!==!0,lt=Ee.__version===void 0||ne===!0,k=j.dataReady,de=v(R,ae);if(R.isDepthTexture)Pe=S(R.format===qr,R.type),lt&&(Be?t.texStorage2D(o.TEXTURE_2D,1,Pe,ae.width,ae.height):t.texImage2D(o.TEXTURE_2D,0,Pe,ae.width,ae.height,0,xe,Re,null));else if(R.isDataTexture)if(je.length>0){Be&&lt&&t.texStorage2D(o.TEXTURE_2D,de,Pe,je[0].width,je[0].height);for(let q=0,Q=je.length;q<Q;q++)ye=je[q],Be?k&&t.texSubImage2D(o.TEXTURE_2D,q,0,0,ye.width,ye.height,xe,Re,ye.data):t.texImage2D(o.TEXTURE_2D,q,Pe,ye.width,ye.height,0,xe,Re,ye.data);R.generateMipmaps=!1}else Be?(lt&&t.texStorage2D(o.TEXTURE_2D,de,Pe,ae.width,ae.height),k&&t.texSubImage2D(o.TEXTURE_2D,0,0,0,ae.width,ae.height,xe,Re,ae.data)):t.texImage2D(o.TEXTURE_2D,0,Pe,ae.width,ae.height,0,xe,Re,ae.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){Be&&lt&&t.texStorage3D(o.TEXTURE_2D_ARRAY,de,Pe,je[0].width,je[0].height,ae.depth);for(let q=0,Q=je.length;q<Q;q++)if(ye=je[q],R.format!==Sn)if(xe!==null)if(Be){if(k)if(R.layerUpdates.size>0){const _e=Xu(ye.width,ye.height,R.format,R.type);for(const me of R.layerUpdates){const Ue=ye.data.subarray(me*_e/ye.data.BYTES_PER_ELEMENT,(me+1)*_e/ye.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,q,0,0,me,ye.width,ye.height,1,xe,Ue)}R.clearLayerUpdates()}else t.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,q,0,0,0,ye.width,ye.height,ae.depth,xe,ye.data)}else t.compressedTexImage3D(o.TEXTURE_2D_ARRAY,q,Pe,ye.width,ye.height,ae.depth,0,ye.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Be?k&&t.texSubImage3D(o.TEXTURE_2D_ARRAY,q,0,0,0,ye.width,ye.height,ae.depth,xe,Re,ye.data):t.texImage3D(o.TEXTURE_2D_ARRAY,q,Pe,ye.width,ye.height,ae.depth,0,xe,Re,ye.data)}else{Be&&lt&&t.texStorage2D(o.TEXTURE_2D,de,Pe,je[0].width,je[0].height);for(let q=0,Q=je.length;q<Q;q++)ye=je[q],R.format!==Sn?xe!==null?Be?k&&t.compressedTexSubImage2D(o.TEXTURE_2D,q,0,0,ye.width,ye.height,xe,ye.data):t.compressedTexImage2D(o.TEXTURE_2D,q,Pe,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Be?k&&t.texSubImage2D(o.TEXTURE_2D,q,0,0,ye.width,ye.height,xe,Re,ye.data):t.texImage2D(o.TEXTURE_2D,q,Pe,ye.width,ye.height,0,xe,Re,ye.data)}else if(R.isDataArrayTexture)if(Be){if(lt&&t.texStorage3D(o.TEXTURE_2D_ARRAY,de,Pe,ae.width,ae.height,ae.depth),k)if(R.layerUpdates.size>0){const q=Xu(ae.width,ae.height,R.format,R.type);for(const Q of R.layerUpdates){const _e=ae.data.subarray(Q*q/ae.data.BYTES_PER_ELEMENT,(Q+1)*q/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,Q,ae.width,ae.height,1,xe,Re,_e)}R.clearLayerUpdates()}else t.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,xe,Re,ae.data)}else t.texImage3D(o.TEXTURE_2D_ARRAY,0,Pe,ae.width,ae.height,ae.depth,0,xe,Re,ae.data);else if(R.isData3DTexture)Be?(lt&&t.texStorage3D(o.TEXTURE_3D,de,Pe,ae.width,ae.height,ae.depth),k&&t.texSubImage3D(o.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,xe,Re,ae.data)):t.texImage3D(o.TEXTURE_3D,0,Pe,ae.width,ae.height,ae.depth,0,xe,Re,ae.data);else if(R.isFramebufferTexture){if(lt)if(Be)t.texStorage2D(o.TEXTURE_2D,de,Pe,ae.width,ae.height);else{let q=ae.width,Q=ae.height;for(let _e=0;_e<de;_e++)t.texImage2D(o.TEXTURE_2D,_e,Pe,q,Q,0,xe,Re,null),q>>=1,Q>>=1}}else if(je.length>0){if(Be&&lt){const q=Me(je[0]);t.texStorage2D(o.TEXTURE_2D,de,Pe,q.width,q.height)}for(let q=0,Q=je.length;q<Q;q++)ye=je[q],Be?k&&t.texSubImage2D(o.TEXTURE_2D,q,0,0,xe,Re,ye):t.texImage2D(o.TEXTURE_2D,q,Pe,xe,Re,ye);R.generateMipmaps=!1}else if(Be){if(lt){const q=Me(ae);t.texStorage2D(o.TEXTURE_2D,de,Pe,q.width,q.height)}k&&t.texSubImage2D(o.TEXTURE_2D,0,0,0,xe,Re,ae)}else t.texImage2D(o.TEXTURE_2D,0,Pe,xe,Re,ae);m(R)&&_(J),Ee.__version=j.version,R.onUpdate&&R.onUpdate(R)}L.__version=R.version}function K(L,R,W){if(R.image.length!==6)return;const J=ee(L,R),ne=R.source;t.bindTexture(o.TEXTURE_CUBE_MAP,L.__webglTexture,o.TEXTURE0+W);const j=n.get(ne);if(ne.version!==j.__version||J===!0){t.activeTexture(o.TEXTURE0+W);const Ee=$e.getPrimaries($e.workingColorSpace),fe=R.colorSpace===yi?null:$e.getPrimaries(R.colorSpace),ge=R.colorSpace===yi||Ee===fe?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,R.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,R.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);const He=R.isCompressedTexture||R.image[0].isCompressedTexture,ae=R.image[0]&&R.image[0].isDataTexture,xe=[];for(let Q=0;Q<6;Q++)!He&&!ae?xe[Q]=p(R.image[Q],!0,i.maxCubemapSize):xe[Q]=ae?R.image[Q].image:R.image[Q],xe[Q]=Ge(R,xe[Q]);const Re=xe[0],Pe=r.convert(R.format,R.colorSpace),ye=r.convert(R.type),je=T(R.internalFormat,Pe,ye,R.colorSpace),Be=R.isVideoTexture!==!0,lt=j.__version===void 0||J===!0,k=ne.dataReady;let de=v(R,Re);ue(o.TEXTURE_CUBE_MAP,R);let q;if(He){Be&&lt&&t.texStorage2D(o.TEXTURE_CUBE_MAP,de,je,Re.width,Re.height);for(let Q=0;Q<6;Q++){q=xe[Q].mipmaps;for(let _e=0;_e<q.length;_e++){const me=q[_e];R.format!==Sn?Pe!==null?Be?k&&t.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e,0,0,me.width,me.height,Pe,me.data):t.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e,je,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?k&&t.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e,0,0,me.width,me.height,Pe,ye,me.data):t.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e,je,me.width,me.height,0,Pe,ye,me.data)}}}else{if(q=R.mipmaps,Be&&lt){q.length>0&&de++;const Q=Me(xe[0]);t.texStorage2D(o.TEXTURE_CUBE_MAP,de,je,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(ae){Be?k&&t.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,xe[Q].width,xe[Q].height,Pe,ye,xe[Q].data):t.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,je,xe[Q].width,xe[Q].height,0,Pe,ye,xe[Q].data);for(let _e=0;_e<q.length;_e++){const Ue=q[_e].image[Q].image;Be?k&&t.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e+1,0,0,Ue.width,Ue.height,Pe,ye,Ue.data):t.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e+1,je,Ue.width,Ue.height,0,Pe,ye,Ue.data)}}else{Be?k&&t.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Pe,ye,xe[Q]):t.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,je,Pe,ye,xe[Q]);for(let _e=0;_e<q.length;_e++){const me=q[_e];Be?k&&t.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e+1,0,0,Pe,ye,me.image[Q]):t.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+Q,_e+1,je,Pe,ye,me.image[Q])}}}m(R)&&_(o.TEXTURE_CUBE_MAP),j.__version=ne.version,R.onUpdate&&R.onUpdate(R)}L.__version=R.version}function $(L,R,W,J,ne,j){const Ee=r.convert(W.format,W.colorSpace),fe=r.convert(W.type),ge=T(W.internalFormat,Ee,fe,W.colorSpace),He=n.get(R),ae=n.get(W);if(ae.__renderTarget=R,!He.__hasExternalTextures){const xe=Math.max(1,R.width>>j),Re=Math.max(1,R.height>>j);ne===o.TEXTURE_3D||ne===o.TEXTURE_2D_ARRAY?t.texImage3D(ne,j,ge,xe,Re,R.depth,0,Ee,fe,null):t.texImage2D(ne,j,ge,xe,Re,0,Ee,fe,null)}t.bindFramebuffer(o.FRAMEBUFFER,L),Ve(R)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,J,ne,ae.__webglTexture,0,ze(R)):(ne===o.TEXTURE_2D||ne>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,J,ne,ae.__webglTexture,j),t.bindFramebuffer(o.FRAMEBUFFER,null)}function te(L,R,W){if(o.bindRenderbuffer(o.RENDERBUFFER,L),R.depthBuffer){const J=R.depthTexture,ne=J&&J.isDepthTexture?J.type:null,j=S(R.stencilBuffer,ne),Ee=R.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,fe=ze(R);Ve(R)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,fe,j,R.width,R.height):W?o.renderbufferStorageMultisample(o.RENDERBUFFER,fe,j,R.width,R.height):o.renderbufferStorage(o.RENDERBUFFER,j,R.width,R.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Ee,o.RENDERBUFFER,L)}else{const J=R.textures;for(let ne=0;ne<J.length;ne++){const j=J[ne],Ee=r.convert(j.format,j.colorSpace),fe=r.convert(j.type),ge=T(j.internalFormat,Ee,fe,j.colorSpace),He=ze(R);W&&Ve(R)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,He,ge,R.width,R.height):Ve(R)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,He,ge,R.width,R.height):o.renderbufferStorage(o.RENDERBUFFER,ge,R.width,R.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function re(L,R){if(R&&R.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(o.FRAMEBUFFER,L),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=n.get(R.depthTexture);J.__renderTarget=R,(!J.__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),U(R.depthTexture,0);const ne=J.__webglTexture,j=ze(R);if(R.depthTexture.format===Nr)Ve(R)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,ne,0,j):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,ne,0);else if(R.depthTexture.format===qr)Ve(R)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,ne,0,j):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function ce(L){const R=n.get(L),W=L.isWebGLCubeRenderTarget===!0;if(R.__boundDepthTexture!==L.depthTexture){const J=L.depthTexture;if(R.__depthDisposeCallback&&R.__depthDisposeCallback(),J){const ne=()=>{delete R.__boundDepthTexture,delete R.__depthDisposeCallback,J.removeEventListener("dispose",ne)};J.addEventListener("dispose",ne),R.__depthDisposeCallback=ne}R.__boundDepthTexture=J}if(L.depthTexture&&!R.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");re(R.__webglFramebuffer,L)}else if(W){R.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(t.bindFramebuffer(o.FRAMEBUFFER,R.__webglFramebuffer[J]),R.__webglDepthbuffer[J]===void 0)R.__webglDepthbuffer[J]=o.createRenderbuffer(),te(R.__webglDepthbuffer[J],L,!1);else{const ne=L.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,j=R.__webglDepthbuffer[J];o.bindRenderbuffer(o.RENDERBUFFER,j),o.framebufferRenderbuffer(o.FRAMEBUFFER,ne,o.RENDERBUFFER,j)}}else if(t.bindFramebuffer(o.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer===void 0)R.__webglDepthbuffer=o.createRenderbuffer(),te(R.__webglDepthbuffer,L,!1);else{const J=L.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,ne=R.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,ne),o.framebufferRenderbuffer(o.FRAMEBUFFER,J,o.RENDERBUFFER,ne)}t.bindFramebuffer(o.FRAMEBUFFER,null)}function he(L,R,W){const J=n.get(L);R!==void 0&&$(J.__webglFramebuffer,L,L.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),W!==void 0&&ce(L)}function De(L){const R=L.texture,W=n.get(L),J=n.get(R);L.addEventListener("dispose",E);const ne=L.textures,j=L.isWebGLCubeRenderTarget===!0,Ee=ne.length>1;if(Ee||(J.__webglTexture===void 0&&(J.__webglTexture=o.createTexture()),J.__version=R.version,s.memory.textures++),j){W.__webglFramebuffer=[];for(let fe=0;fe<6;fe++)if(R.mipmaps&&R.mipmaps.length>0){W.__webglFramebuffer[fe]=[];for(let ge=0;ge<R.mipmaps.length;ge++)W.__webglFramebuffer[fe][ge]=o.createFramebuffer()}else W.__webglFramebuffer[fe]=o.createFramebuffer()}else{if(R.mipmaps&&R.mipmaps.length>0){W.__webglFramebuffer=[];for(let fe=0;fe<R.mipmaps.length;fe++)W.__webglFramebuffer[fe]=o.createFramebuffer()}else W.__webglFramebuffer=o.createFramebuffer();if(Ee)for(let fe=0,ge=ne.length;fe<ge;fe++){const He=n.get(ne[fe]);He.__webglTexture===void 0&&(He.__webglTexture=o.createTexture(),s.memory.textures++)}if(L.samples>0&&Ve(L)===!1){W.__webglMultisampledFramebuffer=o.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(o.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let fe=0;fe<ne.length;fe++){const ge=ne[fe];W.__webglColorRenderbuffer[fe]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,W.__webglColorRenderbuffer[fe]);const He=r.convert(ge.format,ge.colorSpace),ae=r.convert(ge.type),xe=T(ge.internalFormat,He,ae,ge.colorSpace,L.isXRRenderTarget===!0),Re=ze(L);o.renderbufferStorageMultisample(o.RENDERBUFFER,Re,xe,L.width,L.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+fe,o.RENDERBUFFER,W.__webglColorRenderbuffer[fe])}o.bindRenderbuffer(o.RENDERBUFFER,null),L.depthBuffer&&(W.__webglDepthRenderbuffer=o.createRenderbuffer(),te(W.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(o.FRAMEBUFFER,null)}}if(j){t.bindTexture(o.TEXTURE_CUBE_MAP,J.__webglTexture),ue(o.TEXTURE_CUBE_MAP,R);for(let fe=0;fe<6;fe++)if(R.mipmaps&&R.mipmaps.length>0)for(let ge=0;ge<R.mipmaps.length;ge++)$(W.__webglFramebuffer[fe][ge],L,R,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+fe,ge);else $(W.__webglFramebuffer[fe],L,R,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0);m(R)&&_(o.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let fe=0,ge=ne.length;fe<ge;fe++){const He=ne[fe],ae=n.get(He);t.bindTexture(o.TEXTURE_2D,ae.__webglTexture),ue(o.TEXTURE_2D,He),$(W.__webglFramebuffer,L,He,o.COLOR_ATTACHMENT0+fe,o.TEXTURE_2D,0),m(He)&&_(o.TEXTURE_2D)}t.unbindTexture()}else{let fe=o.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(fe=L.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),t.bindTexture(fe,J.__webglTexture),ue(fe,R),R.mipmaps&&R.mipmaps.length>0)for(let ge=0;ge<R.mipmaps.length;ge++)$(W.__webglFramebuffer[ge],L,R,o.COLOR_ATTACHMENT0,fe,ge);else $(W.__webglFramebuffer,L,R,o.COLOR_ATTACHMENT0,fe,0);m(R)&&_(fe),t.unbindTexture()}L.depthBuffer&&ce(L)}function we(L){const R=L.textures;for(let W=0,J=R.length;W<J;W++){const ne=R[W];if(m(ne)){const j=x(L),Ee=n.get(ne).__webglTexture;t.bindTexture(j,Ee),_(j),t.unbindTexture()}}}const qe=[],F=[];function It(L){if(L.samples>0){if(Ve(L)===!1){const R=L.textures,W=L.width,J=L.height;let ne=o.COLOR_BUFFER_BIT;const j=L.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Ee=n.get(L),fe=R.length>1;if(fe)for(let ge=0;ge<R.length;ge++)t.bindFramebuffer(o.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+ge,o.RENDERBUFFER,null),t.bindFramebuffer(o.FRAMEBUFFER,Ee.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+ge,o.TEXTURE_2D,null,0);t.bindFramebuffer(o.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let ge=0;ge<R.length;ge++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(ne|=o.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(ne|=o.STENCIL_BUFFER_BIT)),fe){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const He=n.get(R[ge]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,He,0)}o.blitFramebuffer(0,0,W,J,0,0,W,J,ne,o.NEAREST),l===!0&&(qe.length=0,F.length=0,qe.push(o.COLOR_ATTACHMENT0+ge),L.depthBuffer&&L.resolveDepthBuffer===!1&&(qe.push(j),F.push(j),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,F)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,qe))}if(t.bindFramebuffer(o.READ_FRAMEBUFFER,null),t.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),fe)for(let ge=0;ge<R.length;ge++){t.bindFramebuffer(o.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+ge,o.RENDERBUFFER,Ee.__webglColorRenderbuffer[ge]);const He=n.get(R[ge]).__webglTexture;t.bindFramebuffer(o.FRAMEBUFFER,Ee.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+ge,o.TEXTURE_2D,He,0)}t.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){const R=L.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[R])}}}function ze(L){return Math.min(i.maxSamples,L.samples)}function Ve(L){const R=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function Te(L){const R=s.render.frame;u.get(L)!==R&&(u.set(L,R),L.update())}function Ge(L,R){const W=L.colorSpace,J=L.format,ne=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||W!==Kt&&W!==yi&&($e.getTransfer(W)===st?(J!==Sn||ne!==ui)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),R}function Me(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=C,this.setTexture2D=U,this.setTexture2DArray=N,this.setTexture3D=O,this.setTextureCube=B,this.rebindTextures=he,this.setupRenderTarget=De,this.updateRenderTargetMipmap=we,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=$,this.useMultisampledRTT=Ve}function Hx(o,e){function t(n,i=yi){let r;const s=$e.getTransfer(i);if(n===ui)return o.UNSIGNED_BYTE;if(n===dc)return o.UNSIGNED_SHORT_4_4_4_4;if(n===pc)return o.UNSIGNED_SHORT_5_5_5_1;if(n===Qh)return o.UNSIGNED_INT_5_9_9_9_REV;if(n===Zh)return o.BYTE;if(n===Jh)return o.SHORT;if(n===Is)return o.UNSIGNED_SHORT;if(n===fc)return o.INT;if(n===sr)return o.UNSIGNED_INT;if(n===Ln)return o.FLOAT;if(n===Xs)return o.HALF_FLOAT;if(n===ef)return o.ALPHA;if(n===tf)return o.RGB;if(n===Sn)return o.RGBA;if(n===nf)return o.LUMINANCE;if(n===rf)return o.LUMINANCE_ALPHA;if(n===Nr)return o.DEPTH_COMPONENT;if(n===qr)return o.DEPTH_STENCIL;if(n===mc)return o.RED;if(n===gc)return o.RED_INTEGER;if(n===sf)return o.RG;if(n===_c)return o.RG_INTEGER;if(n===vc)return o.RGBA_INTEGER;if(n===ba||n===Ra||n===Ca||n===Pa)if(s===st)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ba)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ba)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ra)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ca)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_l||n===vl||n===xl||n===yl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_l)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===vl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Sl||n===Ml||n===Tl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Sl||n===Ml)return s===st?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Tl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===El||n===wl||n===Al||n===bl||n===Rl||n===Cl||n===Pl||n===Il||n===Ll||n===Dl||n===Ul||n===Nl||n===Fl||n===Ol)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===El)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===wl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Al)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===bl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Rl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Cl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Pl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Il)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ll)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Dl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ul)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Nl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Fl)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ol)return s===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ia||n===Bl||n===kl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ia)return s===st?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Bl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===af||n===zl||n===Vl||n===Hl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ia)return r.COMPRESSED_RED_RGTC1_EXT;if(n===zl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Vl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Hl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Yr?o.UNSIGNED_INT_24_8:o[n]!==void 0?o[n]:null}return{convert:t}}const Gx={type:"move"};class Xo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,s=null;const a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){s=!0;for(const p of e.hand.values()){const m=t.getJointPose(p,n),_=this._getHandJoint(c,p);m!==null&&(_.matrix.fromArray(m.transform.matrix),_.matrix.decompose(_.position,_.rotation,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=m.radius),_.visible=m!==null}const u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],d=u.position.distanceTo(f.position),h=.02,g=.005;c.inputState.pinching&&d>h+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=h-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Gx)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=s!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Dn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Wx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Xx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Yx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new Et,r=e.properties.get(i);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Zt({vertexShader:Wx,fragmentShader:Xx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _t(new lr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class qx extends or{constructor(e,t){super();const n=this;let i=null,r=1,s=null,a="local-floor",l=1,c=null,u=null,f=null,d=null,h=null,g=null;const p=new Yx,m=t.getContextAttributes();let _=null,x=null;const T=[],S=[],v=new Fe;let w=null;const E=new Rt;E.viewport=new Qe;const A=new Rt;A.viewport=new Qe;const M=[E,A],y=new tg;let b=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let K=T[G];return K===void 0&&(K=new Xo,T[G]=K),K.getTargetRaySpace()},this.getControllerGrip=function(G){let K=T[G];return K===void 0&&(K=new Xo,T[G]=K),K.getGripSpace()},this.getHand=function(G){let K=T[G];return K===void 0&&(K=new Xo,T[G]=K),K.getHandSpace()};function I(G){const K=S.indexOf(G.inputSource);if(K===-1)return;const $=T[K];$!==void 0&&($.update(G.inputSource,G.frame,c||s),$.dispatchEvent({type:G.type,data:G.inputSource}))}function D(){i.removeEventListener("select",I),i.removeEventListener("selectstart",I),i.removeEventListener("selectend",I),i.removeEventListener("squeeze",I),i.removeEventListener("squeezestart",I),i.removeEventListener("squeezeend",I),i.removeEventListener("end",D),i.removeEventListener("inputsourceschange",U);for(let G=0;G<T.length;G++){const K=S[G];K!==null&&(S[G]=null,T[G].disconnect(K))}b=null,C=null,p.reset(),e.setRenderTarget(_),h=null,d=null,f=null,i=null,x=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(v.width,v.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||s},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return d!==null?d:h},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(G){if(i=G,i!==null){if(_=e.getRenderTarget(),i.addEventListener("select",I),i.addEventListener("selectstart",I),i.addEventListener("selectend",I),i.addEventListener("squeeze",I),i.addEventListener("squeezestart",I),i.addEventListener("squeezeend",I),i.addEventListener("end",D),i.addEventListener("inputsourceschange",U),m.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(v),i.enabledFeatures!==void 0&&i.enabledFeatures.includes("layers")){let $=null,te=null,re=null;m.depth&&(re=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,$=m.stencil?qr:Nr,te=m.stencil?Yr:sr);const ce={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:r};f=new XRWebGLBinding(i,t),d=f.createProjectionLayer(ce),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new ar(d.textureWidth,d.textureHeight,{format:Sn,type:ui,depthTexture:new Tf(d.textureWidth,d.textureHeight,te,void 0,void 0,void 0,void 0,void 0,void 0,$),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}else{const $={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};h=new XRWebGLLayer(i,t,$),i.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),x=new ar(h.framebufferWidth,h.framebufferHeight,{format:Sn,type:ui,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,s=await i.requestReferenceSpace(a),ee.setContext(i),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function U(G){for(let K=0;K<G.removed.length;K++){const $=G.removed[K],te=S.indexOf($);te>=0&&(S[te]=null,T[te].disconnect($))}for(let K=0;K<G.added.length;K++){const $=G.added[K];let te=S.indexOf($);if(te===-1){for(let ce=0;ce<T.length;ce++)if(ce>=S.length){S.push($),te=ce;break}else if(S[ce]===null){S[ce]=$,te=ce;break}if(te===-1)break}const re=T[te];re&&re.connect($)}}const N=new V,O=new V;function B(G,K,$){N.setFromMatrixPosition(K.matrixWorld),O.setFromMatrixPosition($.matrixWorld);const te=N.distanceTo(O),re=K.projectionMatrix.elements,ce=$.projectionMatrix.elements,he=re[14]/(re[10]-1),De=re[14]/(re[10]+1),we=(re[9]+1)/re[5],qe=(re[9]-1)/re[5],F=(re[8]-1)/re[0],It=(ce[8]+1)/ce[0],ze=he*F,Ve=he*It,Te=te/(-F+It),Ge=Te*-F;if(K.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(Ge),G.translateZ(Te),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),re[10]===-1)G.projectionMatrix.copy(K.projectionMatrix),G.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Me=he+Te,L=De+Te,R=ze-Ge,W=Ve+(te-Ge),J=we*De/L*Me,ne=qe*De/L*Me;G.projectionMatrix.makePerspective(R,W,J,ne,Me,L),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function Z(G,K){K===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(K.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(i===null)return;let K=G.near,$=G.far;p.texture!==null&&(p.depthNear>0&&(K=p.depthNear),p.depthFar>0&&($=p.depthFar)),y.near=A.near=E.near=K,y.far=A.far=E.far=$,(b!==y.near||C!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),b=y.near,C=y.far),E.layers.mask=G.layers.mask|2,A.layers.mask=G.layers.mask|4,y.layers.mask=E.layers.mask|A.layers.mask;const te=G.parent,re=y.cameras;Z(y,te);for(let ce=0;ce<re.length;ce++)Z(re[ce],te);re.length===2?B(y,E,A):y.projectionMatrix.copy(E.projectionMatrix),ie(G,y,te)};function ie(G,K,$){$===null?G.matrix.copy(K.matrixWorld):(G.matrix.copy($.matrixWorld),G.matrix.invert(),G.matrix.multiply(K.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(K.projectionMatrix),G.projectionMatrixInverse.copy(K.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=Kr*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&h===null))return l},this.setFoveation=function(G){l=G,d!==null&&(d.fixedFoveation=G),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=G)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(y)};let oe=null;function ue(G,K){if(u=K.getViewerPose(c||s),g=K,u!==null){const $=u.views;h!==null&&(e.setRenderTargetFramebuffer(x,h.framebuffer),e.setRenderTarget(x));let te=!1;$.length!==y.cameras.length&&(y.cameras.length=0,te=!0);for(let ce=0;ce<$.length;ce++){const he=$[ce];let De=null;if(h!==null)De=h.getViewport(he);else{const qe=f.getViewSubImage(d,he);De=qe.viewport,ce===0&&(e.setRenderTargetTextures(x,qe.colorTexture,d.ignoreDepthValues?void 0:qe.depthStencilTexture),e.setRenderTarget(x))}let we=M[ce];we===void 0&&(we=new Rt,we.layers.enable(ce),we.viewport=new Qe,M[ce]=we),we.matrix.fromArray(he.transform.matrix),we.matrix.decompose(we.position,we.quaternion,we.scale),we.projectionMatrix.fromArray(he.projectionMatrix),we.projectionMatrixInverse.copy(we.projectionMatrix).invert(),we.viewport.set(De.x,De.y,De.width,De.height),ce===0&&(y.matrix.copy(we.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),te===!0&&y.cameras.push(we)}const re=i.enabledFeatures;if(re&&re.includes("depth-sensing")){const ce=f.getDepthInformation($[0]);ce&&ce.isValid&&ce.texture&&p.init(e,ce,i.renderState)}}for(let $=0;$<T.length;$++){const te=S[$],re=T[$];te!==null&&re!==void 0&&re.update(te,K,c||s)}oe&&oe(G,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}const ee=new Pf;ee.setAnimationLoop(ue),this.setAnimationLoop=function(G){oe=G},this.dispose=function(){}}}const Gi=new Hn,Kx=new Oe;function jx(o,e){function t(m,_){m.matrixAutoUpdate===!0&&m.updateMatrix(),_.value.copy(m.matrix)}function n(m,_){_.color.getRGB(m.fogColor.value,_f(o)),_.isFog?(m.fogNear.value=_.near,m.fogFar.value=_.far):_.isFogExp2&&(m.fogDensity.value=_.density)}function i(m,_,x,T,S){_.isMeshBasicMaterial||_.isMeshLambertMaterial?r(m,_):_.isMeshToonMaterial?(r(m,_),f(m,_)):_.isMeshPhongMaterial?(r(m,_),u(m,_)):_.isMeshStandardMaterial?(r(m,_),d(m,_),_.isMeshPhysicalMaterial&&h(m,_,S)):_.isMeshMatcapMaterial?(r(m,_),g(m,_)):_.isMeshDepthMaterial?r(m,_):_.isMeshDistanceMaterial?(r(m,_),p(m,_)):_.isMeshNormalMaterial?r(m,_):_.isLineBasicMaterial?(s(m,_),_.isLineDashedMaterial&&a(m,_)):_.isPointsMaterial?l(m,_,x,T):_.isSpriteMaterial?c(m,_):_.isShadowMaterial?(m.color.value.copy(_.color),m.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function r(m,_){m.opacity.value=_.opacity,_.color&&m.diffuse.value.copy(_.color),_.emissive&&m.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(m.map.value=_.map,t(_.map,m.mapTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,t(_.alphaMap,m.alphaMapTransform)),_.bumpMap&&(m.bumpMap.value=_.bumpMap,t(_.bumpMap,m.bumpMapTransform),m.bumpScale.value=_.bumpScale,_.side===Xt&&(m.bumpScale.value*=-1)),_.normalMap&&(m.normalMap.value=_.normalMap,t(_.normalMap,m.normalMapTransform),m.normalScale.value.copy(_.normalScale),_.side===Xt&&m.normalScale.value.negate()),_.displacementMap&&(m.displacementMap.value=_.displacementMap,t(_.displacementMap,m.displacementMapTransform),m.displacementScale.value=_.displacementScale,m.displacementBias.value=_.displacementBias),_.emissiveMap&&(m.emissiveMap.value=_.emissiveMap,t(_.emissiveMap,m.emissiveMapTransform)),_.specularMap&&(m.specularMap.value=_.specularMap,t(_.specularMap,m.specularMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest);const x=e.get(_),T=x.envMap,S=x.envMapRotation;T&&(m.envMap.value=T,Gi.copy(S),Gi.x*=-1,Gi.y*=-1,Gi.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Gi.y*=-1,Gi.z*=-1),m.envMapRotation.value.setFromMatrix4(Kx.makeRotationFromEuler(Gi)),m.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=_.reflectivity,m.ior.value=_.ior,m.refractionRatio.value=_.refractionRatio),_.lightMap&&(m.lightMap.value=_.lightMap,m.lightMapIntensity.value=_.lightMapIntensity,t(_.lightMap,m.lightMapTransform)),_.aoMap&&(m.aoMap.value=_.aoMap,m.aoMapIntensity.value=_.aoMapIntensity,t(_.aoMap,m.aoMapTransform))}function s(m,_){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,_.map&&(m.map.value=_.map,t(_.map,m.mapTransform))}function a(m,_){m.dashSize.value=_.dashSize,m.totalSize.value=_.dashSize+_.gapSize,m.scale.value=_.scale}function l(m,_,x,T){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,m.size.value=_.size*x,m.scale.value=T*.5,_.map&&(m.map.value=_.map,t(_.map,m.uvTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,t(_.alphaMap,m.alphaMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest)}function c(m,_){m.diffuse.value.copy(_.color),m.opacity.value=_.opacity,m.rotation.value=_.rotation,_.map&&(m.map.value=_.map,t(_.map,m.mapTransform)),_.alphaMap&&(m.alphaMap.value=_.alphaMap,t(_.alphaMap,m.alphaMapTransform)),_.alphaTest>0&&(m.alphaTest.value=_.alphaTest)}function u(m,_){m.specular.value.copy(_.specular),m.shininess.value=Math.max(_.shininess,1e-4)}function f(m,_){_.gradientMap&&(m.gradientMap.value=_.gradientMap)}function d(m,_){m.metalness.value=_.metalness,_.metalnessMap&&(m.metalnessMap.value=_.metalnessMap,t(_.metalnessMap,m.metalnessMapTransform)),m.roughness.value=_.roughness,_.roughnessMap&&(m.roughnessMap.value=_.roughnessMap,t(_.roughnessMap,m.roughnessMapTransform)),_.envMap&&(m.envMapIntensity.value=_.envMapIntensity)}function h(m,_,x){m.ior.value=_.ior,_.sheen>0&&(m.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),m.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(m.sheenColorMap.value=_.sheenColorMap,t(_.sheenColorMap,m.sheenColorMapTransform)),_.sheenRoughnessMap&&(m.sheenRoughnessMap.value=_.sheenRoughnessMap,t(_.sheenRoughnessMap,m.sheenRoughnessMapTransform))),_.clearcoat>0&&(m.clearcoat.value=_.clearcoat,m.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(m.clearcoatMap.value=_.clearcoatMap,t(_.clearcoatMap,m.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,t(_.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(m.clearcoatNormalMap.value=_.clearcoatNormalMap,t(_.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===Xt&&m.clearcoatNormalScale.value.negate())),_.dispersion>0&&(m.dispersion.value=_.dispersion),_.iridescence>0&&(m.iridescence.value=_.iridescence,m.iridescenceIOR.value=_.iridescenceIOR,m.iridescenceThicknessMinimum.value=_.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=_.iridescenceThicknessRange[1],_.iridescenceMap&&(m.iridescenceMap.value=_.iridescenceMap,t(_.iridescenceMap,m.iridescenceMapTransform)),_.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=_.iridescenceThicknessMap,t(_.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),_.transmission>0&&(m.transmission.value=_.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),_.transmissionMap&&(m.transmissionMap.value=_.transmissionMap,t(_.transmissionMap,m.transmissionMapTransform)),m.thickness.value=_.thickness,_.thicknessMap&&(m.thicknessMap.value=_.thicknessMap,t(_.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=_.attenuationDistance,m.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(m.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(m.anisotropyMap.value=_.anisotropyMap,t(_.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=_.specularIntensity,m.specularColor.value.copy(_.specularColor),_.specularColorMap&&(m.specularColorMap.value=_.specularColorMap,t(_.specularColorMap,m.specularColorMapTransform)),_.specularIntensityMap&&(m.specularIntensityMap.value=_.specularIntensityMap,t(_.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,_){_.matcap&&(m.matcap.value=_.matcap)}function p(m,_){const x=e.get(_).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function $x(o,e,t,n){let i={},r={},s=[];const a=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,T){const S=T.program;n.uniformBlockBinding(x,S)}function c(x,T){let S=i[x.id];S===void 0&&(g(x),S=u(x),i[x.id]=S,x.addEventListener("dispose",m));const v=T.program;n.updateUBOMapping(x,v);const w=e.render.frame;r[x.id]!==w&&(d(x),r[x.id]=w)}function u(x){const T=f();x.__bindingPointIndex=T;const S=o.createBuffer(),v=x.__size,w=x.usage;return o.bindBuffer(o.UNIFORM_BUFFER,S),o.bufferData(o.UNIFORM_BUFFER,v,w),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,T,S),S}function f(){for(let x=0;x<a;x++)if(s.indexOf(x)===-1)return s.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){const T=i[x.id],S=x.uniforms,v=x.__cache;o.bindBuffer(o.UNIFORM_BUFFER,T);for(let w=0,E=S.length;w<E;w++){const A=Array.isArray(S[w])?S[w]:[S[w]];for(let M=0,y=A.length;M<y;M++){const b=A[M];if(h(b,w,M,v)===!0){const C=b.__offset,I=Array.isArray(b.value)?b.value:[b.value];let D=0;for(let U=0;U<I.length;U++){const N=I[U],O=p(N);typeof N=="number"||typeof N=="boolean"?(b.__data[0]=N,o.bufferSubData(o.UNIFORM_BUFFER,C+D,b.__data)):N.isMatrix3?(b.__data[0]=N.elements[0],b.__data[1]=N.elements[1],b.__data[2]=N.elements[2],b.__data[3]=0,b.__data[4]=N.elements[3],b.__data[5]=N.elements[4],b.__data[6]=N.elements[5],b.__data[7]=0,b.__data[8]=N.elements[6],b.__data[9]=N.elements[7],b.__data[10]=N.elements[8],b.__data[11]=0):(N.toArray(b.__data,D),D+=O.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,C,b.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function h(x,T,S,v){const w=x.value,E=T+"_"+S;if(v[E]===void 0)return typeof w=="number"||typeof w=="boolean"?v[E]=w:v[E]=w.clone(),!0;{const A=v[E];if(typeof w=="number"||typeof w=="boolean"){if(A!==w)return v[E]=w,!0}else if(A.equals(w)===!1)return A.copy(w),!0}return!1}function g(x){const T=x.uniforms;let S=0;const v=16;for(let E=0,A=T.length;E<A;E++){const M=Array.isArray(T[E])?T[E]:[T[E]];for(let y=0,b=M.length;y<b;y++){const C=M[y],I=Array.isArray(C.value)?C.value:[C.value];for(let D=0,U=I.length;D<U;D++){const N=I[D],O=p(N),B=S%v,Z=B%O.boundary,ie=B+Z;S+=Z,ie!==0&&v-ie<O.storage&&(S+=v-ie),C.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),C.__offset=S,S+=O.storage}}}const w=S%v;return w>0&&(S+=v-w),x.__size=S,x.__cache={},this}function p(x){const T={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(T.boundary=4,T.storage=4):x.isVector2?(T.boundary=8,T.storage=8):x.isVector3||x.isColor?(T.boundary=16,T.storage=12):x.isVector4?(T.boundary=16,T.storage=16):x.isMatrix3?(T.boundary=48,T.storage=48):x.isMatrix4?(T.boundary=64,T.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),T}function m(x){const T=x.target;T.removeEventListener("dispose",m);const S=s.indexOf(T.__bindingPointIndex);s.splice(S,1),o.deleteBuffer(i[T.id]),delete i[T.id],delete r[T.id]}function _(){for(const x in i)o.deleteBuffer(i[x]);s=[],i={},r={}}return{bind:l,update:c,dispose:_}}class Ks{constructor(e={}){const{canvas:t=em(),context:n=null,depth:i=!0,stencil:r=!1,alpha:s=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=s;const g=new Uint32Array(4),p=new Int32Array(4);let m=null,_=null;const x=[],T=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=yt,this.toneMapping=Ci,this.toneMappingExposure=1;const S=this;let v=!1,w=0,E=0,A=null,M=-1,y=null;const b=new Qe,C=new Qe;let I=null;const D=new Ce(0);let U=0,N=t.width,O=t.height,B=1,Z=null,ie=null;const oe=new Qe(0,0,N,O),ue=new Qe(0,0,N,O);let ee=!1;const G=new Tc;let K=!1,$=!1;this.transmissionResolutionScale=1;const te=new Oe,re=new Oe,ce=new V,he=new Qe,De={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let we=!1;function qe(){return A===null?B:1}let F=n;function It(P,z){return t.getContext(P,z)}try{const P={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${hc}`),t.addEventListener("webglcontextlost",Q,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",me,!1),F===null){const z="webgl2";if(F=It(z,P),F===null)throw It(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let ze,Ve,Te,Ge,Me,L,R,W,J,ne,j,Ee,fe,ge,He,ae,xe,Re,Pe,ye,je,Be,lt,k;function de(){ze=new av(F),ze.init(),Be=new Hx(F,ze),Ve=new ev(F,ze,e,Be),Te=new zx(F,ze),Ve.reverseDepthBuffer&&d&&Te.buffers.depth.setReversed(!0),Ge=new cv(F),Me=new bx,L=new Vx(F,ze,Te,Me,Ve,Be,Ge),R=new nv(S),W=new sv(S),J=new gg(F),lt=new J0(F,J),ne=new ov(F,J,Ge,lt),j=new hv(F,ne,J,Ge),Pe=new uv(F,Ve,L),ae=new tv(Me),Ee=new Ax(S,R,W,ze,Ve,lt,ae),fe=new jx(S,Me),ge=new Cx,He=new Nx(ze),Re=new Z0(S,R,W,Te,j,h,l),xe=new Bx(S,j,Ve),k=new $x(F,Ge,Ve,Te),ye=new Q0(F,ze,Ge),je=new lv(F,ze,Ge),Ge.programs=Ee.programs,S.capabilities=Ve,S.extensions=ze,S.properties=Me,S.renderLists=ge,S.shadowMap=xe,S.state=Te,S.info=Ge}de();const q=new qx(S,F);this.xr=q,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const P=ze.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=ze.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(P){P!==void 0&&(B=P,this.setSize(N,O,!1))},this.getSize=function(P){return P.set(N,O)},this.setSize=function(P,z,X=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,O=z,t.width=Math.floor(P*B),t.height=Math.floor(z*B),X===!0&&(t.style.width=P+"px",t.style.height=z+"px"),this.setViewport(0,0,P,z)},this.getDrawingBufferSize=function(P){return P.set(N*B,O*B).floor()},this.setDrawingBufferSize=function(P,z,X){N=P,O=z,B=X,t.width=Math.floor(P*X),t.height=Math.floor(z*X),this.setViewport(0,0,P,z)},this.getCurrentViewport=function(P){return P.copy(b)},this.getViewport=function(P){return P.copy(oe)},this.setViewport=function(P,z,X,Y){P.isVector4?oe.set(P.x,P.y,P.z,P.w):oe.set(P,z,X,Y),Te.viewport(b.copy(oe).multiplyScalar(B).round())},this.getScissor=function(P){return P.copy(ue)},this.setScissor=function(P,z,X,Y){P.isVector4?ue.set(P.x,P.y,P.z,P.w):ue.set(P,z,X,Y),Te.scissor(C.copy(ue).multiplyScalar(B).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(P){Te.setScissorTest(ee=P)},this.setOpaqueSort=function(P){Z=P},this.setTransparentSort=function(P){ie=P},this.getClearColor=function(P){return P.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor.apply(Re,arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha.apply(Re,arguments)},this.clear=function(P=!0,z=!0,X=!0){let Y=0;if(P){let H=!1;if(A!==null){const se=A.texture.format;H=se===vc||se===_c||se===gc}if(H){const se=A.texture.type,pe=se===ui||se===sr||se===Is||se===Yr||se===dc||se===pc,ve=Re.getClearColor(),Se=Re.getClearAlpha(),Ie=ve.r,Le=ve.g,Ae=ve.b;pe?(g[0]=Ie,g[1]=Le,g[2]=Ae,g[3]=Se,F.clearBufferuiv(F.COLOR,0,g)):(p[0]=Ie,p[1]=Le,p[2]=Ae,p[3]=Se,F.clearBufferiv(F.COLOR,0,p))}else Y|=F.COLOR_BUFFER_BIT}z&&(Y|=F.DEPTH_BUFFER_BIT),X&&(Y|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Q,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",me,!1),Re.dispose(),ge.dispose(),He.dispose(),Me.dispose(),R.dispose(),W.dispose(),j.dispose(),lt.dispose(),k.dispose(),Ee.dispose(),q.dispose(),q.removeEventListener("sessionstart",qc),q.removeEventListener("sessionend",Kc),Fi.stop()};function Q(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),v=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),v=!1;const P=Ge.autoReset,z=xe.enabled,X=xe.autoUpdate,Y=xe.needsUpdate,H=xe.type;de(),Ge.autoReset=P,xe.enabled=z,xe.autoUpdate=X,xe.needsUpdate=Y,xe.type=H}function me(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Ue(P){const z=P.target;z.removeEventListener("dispose",Ue),mt(z)}function mt(P){Nt(P),Me.remove(P)}function Nt(P){const z=Me.get(P).programs;z!==void 0&&(z.forEach(function(X){Ee.releaseProgram(X)}),P.isShaderMaterial&&Ee.releaseShaderCache(P))}this.renderBufferDirect=function(P,z,X,Y,H,se){z===null&&(z=De);const pe=H.isMesh&&H.matrixWorld.determinant()<0,ve=Ud(P,z,X,Y,H);Te.setMaterial(Y,pe);let Se=X.index,Ie=1;if(Y.wireframe===!0){if(Se=ne.getWireframeAttribute(X),Se===void 0)return;Ie=2}const Le=X.drawRange,Ae=X.attributes.position;let Ze=Le.start*Ie,et=(Le.start+Le.count)*Ie;se!==null&&(Ze=Math.max(Ze,se.start*Ie),et=Math.min(et,(se.start+se.count)*Ie)),Se!==null?(Ze=Math.max(Ze,0),et=Math.min(et,Se.count)):Ae!=null&&(Ze=Math.max(Ze,0),et=Math.min(et,Ae.count));const St=et-Ze;if(St<0||St===1/0)return;lt.setup(H,Y,ve,X,Se);let gt,Je=ye;if(Se!==null&&(gt=J.get(Se),Je=je,Je.setIndex(gt)),H.isMesh)Y.wireframe===!0?(Te.setLineWidth(Y.wireframeLinewidth*qe()),Je.setMode(F.LINES)):Je.setMode(F.TRIANGLES);else if(H.isLine){let be=Y.linewidth;be===void 0&&(be=1),Te.setLineWidth(be*qe()),H.isLineSegments?Je.setMode(F.LINES):H.isLineLoop?Je.setMode(F.LINE_LOOP):Je.setMode(F.LINE_STRIP)}else H.isPoints?Je.setMode(F.POINTS):H.isSprite&&Je.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)Je.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(ze.get("WEBGL_multi_draw"))Je.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const be=H._multiDrawStarts,Lt=H._multiDrawCounts,tt=H._multiDrawCount,wn=Se?J.get(Se).bytesPerElement:1,ur=Me.get(Y).currentProgram.getUniforms();for(let rn=0;rn<tt;rn++)ur.setValue(F,"_gl_DrawID",rn),Je.render(be[rn]/wn,Lt[rn])}else if(H.isInstancedMesh)Je.renderInstances(Ze,St,H.count);else if(X.isInstancedBufferGeometry){const be=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Lt=Math.min(X.instanceCount,be);Je.renderInstances(Ze,St,Lt)}else Je.render(Ze,St)};function it(P,z,X){P.transparent===!0&&P.side===Cn&&P.forceSinglePass===!1?(P.side=Xt,P.needsUpdate=!0,Zs(P,z,X),P.side=ci,P.needsUpdate=!0,Zs(P,z,X),P.side=Cn):Zs(P,z,X)}this.compile=function(P,z,X=null){X===null&&(X=P),_=He.get(X),_.init(z),T.push(_),X.traverseVisible(function(H){H.isLight&&H.layers.test(z.layers)&&(_.pushLight(H),H.castShadow&&_.pushShadow(H))}),P!==X&&P.traverseVisible(function(H){H.isLight&&H.layers.test(z.layers)&&(_.pushLight(H),H.castShadow&&_.pushShadow(H))}),_.setupLights();const Y=new Set;return P.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const se=H.material;if(se)if(Array.isArray(se))for(let pe=0;pe<se.length;pe++){const ve=se[pe];it(ve,X,H),Y.add(ve)}else it(se,X,H),Y.add(se)}),T.pop(),_=null,Y},this.compileAsync=function(P,z,X=null){const Y=this.compile(P,z,X);return new Promise(H=>{function se(){if(Y.forEach(function(pe){Me.get(pe).currentProgram.isReady()&&Y.delete(pe)}),Y.size===0){H(P);return}setTimeout(se,10)}ze.get("KHR_parallel_shader_compile")!==null?se():setTimeout(se,10)})};let En=null;function qn(P){En&&En(P)}function qc(){Fi.stop()}function Kc(){Fi.start()}const Fi=new Pf;Fi.setAnimationLoop(qn),typeof self<"u"&&Fi.setContext(self),this.setAnimationLoop=function(P){En=P,q.setAnimationLoop(P),P===null?Fi.stop():Fi.start()},q.addEventListener("sessionstart",qc),q.addEventListener("sessionend",Kc),this.render=function(P,z){if(z!==void 0&&z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(v===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(z),z=q.getCamera()),P.isScene===!0&&P.onBeforeRender(S,P,z,A),_=He.get(P,T.length),_.init(z),T.push(_),re.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),G.setFromProjectionMatrix(re),$=this.localClippingEnabled,K=ae.init(this.clippingPlanes,$),m=ge.get(P,x.length),m.init(),x.push(m),q.enabled===!0&&q.isPresenting===!0){const se=S.xr.getDepthSensingMesh();se!==null&&lo(se,z,-1/0,S.sortObjects)}lo(P,z,0,S.sortObjects),m.finish(),S.sortObjects===!0&&m.sort(Z,ie),we=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,we&&Re.addToRenderList(m,P),this.info.render.frame++,K===!0&&ae.beginShadows();const X=_.state.shadowsArray;xe.render(X,P,z),K===!0&&ae.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,H=m.transmissive;if(_.setupLights(),z.isArrayCamera){const se=z.cameras;if(H.length>0)for(let pe=0,ve=se.length;pe<ve;pe++){const Se=se[pe];$c(Y,H,P,Se)}we&&Re.render(P);for(let pe=0,ve=se.length;pe<ve;pe++){const Se=se[pe];jc(m,P,Se,Se.viewport)}}else H.length>0&&$c(Y,H,P,z),we&&Re.render(P),jc(m,P,z);A!==null&&E===0&&(L.updateMultisampleRenderTarget(A),L.updateRenderTargetMipmap(A)),P.isScene===!0&&P.onAfterRender(S,P,z),lt.resetDefaultState(),M=-1,y=null,T.pop(),T.length>0?(_=T[T.length-1],K===!0&&ae.setGlobalState(S.clippingPlanes,_.state.camera)):_=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function lo(P,z,X,Y){if(P.visible===!1)return;if(P.layers.test(z.layers)){if(P.isGroup)X=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(z);else if(P.isLight)_.pushLight(P),P.castShadow&&_.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||G.intersectsSprite(P)){Y&&he.setFromMatrixPosition(P.matrixWorld).applyMatrix4(re);const pe=j.update(P),ve=P.material;ve.visible&&m.push(P,pe,ve,X,he.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||G.intersectsObject(P))){const pe=j.update(P),ve=P.material;if(Y&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),he.copy(P.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),he.copy(pe.boundingSphere.center)),he.applyMatrix4(P.matrixWorld).applyMatrix4(re)),Array.isArray(ve)){const Se=pe.groups;for(let Ie=0,Le=Se.length;Ie<Le;Ie++){const Ae=Se[Ie],Ze=ve[Ae.materialIndex];Ze&&Ze.visible&&m.push(P,pe,Ze,X,he.z,Ae)}}else ve.visible&&m.push(P,pe,ve,X,he.z,null)}}const se=P.children;for(let pe=0,ve=se.length;pe<ve;pe++)lo(se[pe],z,X,Y)}function jc(P,z,X,Y){const H=P.opaque,se=P.transmissive,pe=P.transparent;_.setupLightsView(X),K===!0&&ae.setGlobalState(S.clippingPlanes,X),Y&&Te.viewport(b.copy(Y)),H.length>0&&$s(H,z,X),se.length>0&&$s(se,z,X),pe.length>0&&$s(pe,z,X),Te.buffers.depth.setTest(!0),Te.buffers.depth.setMask(!0),Te.buffers.color.setMask(!0),Te.setPolygonOffset(!1)}function $c(P,z,X,Y){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[Y.id]===void 0&&(_.state.transmissionRenderTarget[Y.id]=new ar(1,1,{generateMipmaps:!0,type:ze.has("EXT_color_buffer_half_float")||ze.has("EXT_color_buffer_float")?Xs:ui,minFilter:si,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$e.workingColorSpace}));const se=_.state.transmissionRenderTarget[Y.id],pe=Y.viewport||b;se.setSize(pe.z*S.transmissionResolutionScale,pe.w*S.transmissionResolutionScale);const ve=S.getRenderTarget();S.setRenderTarget(se),S.getClearColor(D),U=S.getClearAlpha(),U<1&&S.setClearColor(16777215,.5),S.clear(),we&&Re.render(X);const Se=S.toneMapping;S.toneMapping=Ci;const Ie=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),_.setupLightsView(Y),K===!0&&ae.setGlobalState(S.clippingPlanes,Y),$s(P,X,Y),L.updateMultisampleRenderTarget(se),L.updateRenderTargetMipmap(se),ze.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let Ae=0,Ze=z.length;Ae<Ze;Ae++){const et=z[Ae],St=et.object,gt=et.geometry,Je=et.material,be=et.group;if(Je.side===Cn&&St.layers.test(Y.layers)){const Lt=Je.side;Je.side=Xt,Je.needsUpdate=!0,Zc(St,X,Y,gt,Je,be),Je.side=Lt,Je.needsUpdate=!0,Le=!0}}Le===!0&&(L.updateMultisampleRenderTarget(se),L.updateRenderTargetMipmap(se))}S.setRenderTarget(ve),S.setClearColor(D,U),Ie!==void 0&&(Y.viewport=Ie),S.toneMapping=Se}function $s(P,z,X){const Y=z.isScene===!0?z.overrideMaterial:null;for(let H=0,se=P.length;H<se;H++){const pe=P[H],ve=pe.object,Se=pe.geometry,Ie=Y===null?pe.material:Y,Le=pe.group;ve.layers.test(X.layers)&&Zc(ve,z,X,Se,Ie,Le)}}function Zc(P,z,X,Y,H,se){P.onBeforeRender(S,z,X,Y,H,se),P.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),H.onBeforeRender(S,z,X,Y,P,se),H.transparent===!0&&H.side===Cn&&H.forceSinglePass===!1?(H.side=Xt,H.needsUpdate=!0,S.renderBufferDirect(X,z,Y,H,P,se),H.side=ci,H.needsUpdate=!0,S.renderBufferDirect(X,z,Y,H,P,se),H.side=Cn):S.renderBufferDirect(X,z,Y,H,P,se),P.onAfterRender(S,z,X,Y,H,se)}function Zs(P,z,X){z.isScene!==!0&&(z=De);const Y=Me.get(P),H=_.state.lights,se=_.state.shadowsArray,pe=H.state.version,ve=Ee.getParameters(P,H.state,se,z,X),Se=Ee.getProgramCacheKey(ve);let Ie=Y.programs;Y.environment=P.isMeshStandardMaterial?z.environment:null,Y.fog=z.fog,Y.envMap=(P.isMeshStandardMaterial?W:R).get(P.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&P.envMap===null?z.environmentRotation:P.envMapRotation,Ie===void 0&&(P.addEventListener("dispose",Ue),Ie=new Map,Y.programs=Ie);let Le=Ie.get(Se);if(Le!==void 0){if(Y.currentProgram===Le&&Y.lightsStateVersion===pe)return Qc(P,ve),Le}else ve.uniforms=Ee.getUniforms(P),P.onBeforeCompile(ve,S),Le=Ee.acquireProgram(ve,Se),Ie.set(Se,Le),Y.uniforms=ve.uniforms;const Ae=Y.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Ae.clippingPlanes=ae.uniform),Qc(P,ve),Y.needsLights=Fd(P),Y.lightsStateVersion=pe,Y.needsLights&&(Ae.ambientLightColor.value=H.state.ambient,Ae.lightProbe.value=H.state.probe,Ae.directionalLights.value=H.state.directional,Ae.directionalLightShadows.value=H.state.directionalShadow,Ae.spotLights.value=H.state.spot,Ae.spotLightShadows.value=H.state.spotShadow,Ae.rectAreaLights.value=H.state.rectArea,Ae.ltc_1.value=H.state.rectAreaLTC1,Ae.ltc_2.value=H.state.rectAreaLTC2,Ae.pointLights.value=H.state.point,Ae.pointLightShadows.value=H.state.pointShadow,Ae.hemisphereLights.value=H.state.hemi,Ae.directionalShadowMap.value=H.state.directionalShadowMap,Ae.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ae.spotShadowMap.value=H.state.spotShadowMap,Ae.spotLightMatrix.value=H.state.spotLightMatrix,Ae.spotLightMap.value=H.state.spotLightMap,Ae.pointShadowMap.value=H.state.pointShadowMap,Ae.pointShadowMatrix.value=H.state.pointShadowMatrix),Y.currentProgram=Le,Y.uniformsList=null,Le}function Jc(P){if(P.uniformsList===null){const z=P.currentProgram.getUniforms();P.uniformsList=La.seqWithValue(z.seq,P.uniforms)}return P.uniformsList}function Qc(P,z){const X=Me.get(P);X.outputColorSpace=z.outputColorSpace,X.batching=z.batching,X.batchingColor=z.batchingColor,X.instancing=z.instancing,X.instancingColor=z.instancingColor,X.instancingMorph=z.instancingMorph,X.skinning=z.skinning,X.morphTargets=z.morphTargets,X.morphNormals=z.morphNormals,X.morphColors=z.morphColors,X.morphTargetsCount=z.morphTargetsCount,X.numClippingPlanes=z.numClippingPlanes,X.numIntersection=z.numClipIntersection,X.vertexAlphas=z.vertexAlphas,X.vertexTangents=z.vertexTangents,X.toneMapping=z.toneMapping}function Ud(P,z,X,Y,H){z.isScene!==!0&&(z=De),L.resetTextureUnits();const se=z.fog,pe=Y.isMeshStandardMaterial?z.environment:null,ve=A===null?S.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Kt,Se=(Y.isMeshStandardMaterial?W:R).get(Y.envMap||pe),Ie=Y.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Le=!!X.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ae=!!X.morphAttributes.position,Ze=!!X.morphAttributes.normal,et=!!X.morphAttributes.color;let St=Ci;Y.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(St=S.toneMapping);const gt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Je=gt!==void 0?gt.length:0,be=Me.get(Y),Lt=_.state.lights;if(K===!0&&($===!0||P!==y)){const zt=P===y&&Y.id===M;ae.setState(Y,P,zt)}let tt=!1;Y.version===be.__version?(be.needsLights&&be.lightsStateVersion!==Lt.state.version||be.outputColorSpace!==ve||H.isBatchedMesh&&be.batching===!1||!H.isBatchedMesh&&be.batching===!0||H.isBatchedMesh&&be.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&be.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&be.instancing===!1||!H.isInstancedMesh&&be.instancing===!0||H.isSkinnedMesh&&be.skinning===!1||!H.isSkinnedMesh&&be.skinning===!0||H.isInstancedMesh&&be.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&be.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&be.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&be.instancingMorph===!1&&H.morphTexture!==null||be.envMap!==Se||Y.fog===!0&&be.fog!==se||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==ae.numPlanes||be.numIntersection!==ae.numIntersection)||be.vertexAlphas!==Ie||be.vertexTangents!==Le||be.morphTargets!==Ae||be.morphNormals!==Ze||be.morphColors!==et||be.toneMapping!==St||be.morphTargetsCount!==Je)&&(tt=!0):(tt=!0,be.__version=Y.version);let wn=be.currentProgram;tt===!0&&(wn=Zs(Y,z,H));let ur=!1,rn=!1,cs=!1;const ct=wn.getUniforms(),mn=be.uniforms;if(Te.useProgram(wn.program)&&(ur=!0,rn=!0,cs=!0),Y.id!==M&&(M=Y.id,rn=!0),ur||y!==P){Te.buffers.depth.getReversed()?(te.copy(P.projectionMatrix),nm(te),im(te),ct.setValue(F,"projectionMatrix",te)):ct.setValue(F,"projectionMatrix",P.projectionMatrix),ct.setValue(F,"viewMatrix",P.matrixWorldInverse);const jt=ct.map.cameraPosition;jt!==void 0&&jt.setValue(F,ce.setFromMatrixPosition(P.matrixWorld)),Ve.logarithmicDepthBuffer&&ct.setValue(F,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&ct.setValue(F,"isOrthographic",P.isOrthographicCamera===!0),y!==P&&(y=P,rn=!0,cs=!0)}if(H.isSkinnedMesh){ct.setOptional(F,H,"bindMatrix"),ct.setOptional(F,H,"bindMatrixInverse");const zt=H.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),ct.setValue(F,"boneTexture",zt.boneTexture,L))}H.isBatchedMesh&&(ct.setOptional(F,H,"batchingTexture"),ct.setValue(F,"batchingTexture",H._matricesTexture,L),ct.setOptional(F,H,"batchingIdTexture"),ct.setValue(F,"batchingIdTexture",H._indirectTexture,L),ct.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&ct.setValue(F,"batchingColorTexture",H._colorsTexture,L));const gn=X.morphAttributes;if((gn.position!==void 0||gn.normal!==void 0||gn.color!==void 0)&&Pe.update(H,X,wn),(rn||be.receiveShadow!==H.receiveShadow)&&(be.receiveShadow=H.receiveShadow,ct.setValue(F,"receiveShadow",H.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(mn.envMap.value=Se,mn.flipEnvMap.value=Se.isCubeTexture&&Se.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&z.environment!==null&&(mn.envMapIntensity.value=z.environmentIntensity),rn&&(ct.setValue(F,"toneMappingExposure",S.toneMappingExposure),be.needsLights&&Nd(mn,cs),se&&Y.fog===!0&&fe.refreshFogUniforms(mn,se),fe.refreshMaterialUniforms(mn,Y,B,O,_.state.transmissionRenderTarget[P.id]),La.upload(F,Jc(be),mn,L)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(La.upload(F,Jc(be),mn,L),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&ct.setValue(F,"center",H.center),ct.setValue(F,"modelViewMatrix",H.modelViewMatrix),ct.setValue(F,"normalMatrix",H.normalMatrix),ct.setValue(F,"modelMatrix",H.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const zt=Y.uniformsGroups;for(let jt=0,co=zt.length;jt<co;jt++){const Oi=zt[jt];k.update(Oi,wn),k.bind(Oi,wn)}}return wn}function Nd(P,z){P.ambientLightColor.needsUpdate=z,P.lightProbe.needsUpdate=z,P.directionalLights.needsUpdate=z,P.directionalLightShadows.needsUpdate=z,P.pointLights.needsUpdate=z,P.pointLightShadows.needsUpdate=z,P.spotLights.needsUpdate=z,P.spotLightShadows.needsUpdate=z,P.rectAreaLights.needsUpdate=z,P.hemisphereLights.needsUpdate=z}function Fd(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(P,z,X){Me.get(P.texture).__webglTexture=z,Me.get(P.depthTexture).__webglTexture=X;const Y=Me.get(P);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=X===void 0,Y.__autoAllocateDepthBuffer||ze.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,z){const X=Me.get(P);X.__webglFramebuffer=z,X.__useDefaultFramebuffer=z===void 0};const Od=F.createFramebuffer();this.setRenderTarget=function(P,z=0,X=0){A=P,w=z,E=X;let Y=!0,H=null,se=!1,pe=!1;if(P){const Se=Me.get(P);if(Se.__useDefaultFramebuffer!==void 0)Te.bindFramebuffer(F.FRAMEBUFFER,null),Y=!1;else if(Se.__webglFramebuffer===void 0)L.setupRenderTarget(P);else if(Se.__hasExternalTextures)L.rebindTextures(P,Me.get(P.texture).__webglTexture,Me.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const Ae=P.depthTexture;if(Se.__boundDepthTexture!==Ae){if(Ae!==null&&Me.has(Ae)&&(P.width!==Ae.image.width||P.height!==Ae.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(P)}}const Ie=P.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(pe=!0);const Le=Me.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Le[z])?H=Le[z][X]:H=Le[z],se=!0):P.samples>0&&L.useMultisampledRTT(P)===!1?H=Me.get(P).__webglMultisampledFramebuffer:Array.isArray(Le)?H=Le[X]:H=Le,b.copy(P.viewport),C.copy(P.scissor),I=P.scissorTest}else b.copy(oe).multiplyScalar(B).floor(),C.copy(ue).multiplyScalar(B).floor(),I=ee;if(X!==0&&(H=Od),Te.bindFramebuffer(F.FRAMEBUFFER,H)&&Y&&Te.drawBuffers(P,H),Te.viewport(b),Te.scissor(C),Te.setScissorTest(I),se){const Se=Me.get(P.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+z,Se.__webglTexture,X)}else if(pe){const Se=Me.get(P.texture),Ie=z;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Se.__webglTexture,X,Ie)}else if(P!==null&&X!==0){const Se=Me.get(P.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Se.__webglTexture,X)}M=-1},this.readRenderTargetPixels=function(P,z,X,Y,H,se,pe){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Me.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&pe!==void 0&&(ve=ve[pe]),ve){Te.bindFramebuffer(F.FRAMEBUFFER,ve);try{const Se=P.texture,Ie=Se.format,Le=Se.type;if(!Ve.textureFormatReadable(Ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ve.textureTypeReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=P.width-Y&&X>=0&&X<=P.height-H&&F.readPixels(z,X,Y,H,Be.convert(Ie),Be.convert(Le),se)}finally{const Se=A!==null?Me.get(A).__webglFramebuffer:null;Te.bindFramebuffer(F.FRAMEBUFFER,Se)}}},this.readRenderTargetPixelsAsync=async function(P,z,X,Y,H,se,pe){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Me.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&pe!==void 0&&(ve=ve[pe]),ve){const Se=P.texture,Ie=Se.format,Le=Se.type;if(!Ve.textureFormatReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ve.textureTypeReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(z>=0&&z<=P.width-Y&&X>=0&&X<=P.height-H){Te.bindFramebuffer(F.FRAMEBUFFER,ve);const Ae=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ae),F.bufferData(F.PIXEL_PACK_BUFFER,se.byteLength,F.STREAM_READ),F.readPixels(z,X,Y,H,Be.convert(Ie),Be.convert(Le),0);const Ze=A!==null?Me.get(A).__webglFramebuffer:null;Te.bindFramebuffer(F.FRAMEBUFFER,Ze);const et=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await tm(F,et,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ae),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,se),F.deleteBuffer(Ae),F.deleteSync(et),se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,z=null,X=0){P.isTexture!==!0&&(br("WebGLRenderer: copyFramebufferToTexture function signature has changed."),z=arguments[0]||null,P=arguments[1]);const Y=Math.pow(2,-X),H=Math.floor(P.image.width*Y),se=Math.floor(P.image.height*Y),pe=z!==null?z.x:0,ve=z!==null?z.y:0;L.setTexture2D(P,0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,pe,ve,H,se),Te.unbindTexture()};const Bd=F.createFramebuffer(),kd=F.createFramebuffer();this.copyTextureToTexture=function(P,z,X=null,Y=null,H=0,se=null){P.isTexture!==!0&&(br("WebGLRenderer: copyTextureToTexture function signature has changed."),Y=arguments[0]||null,P=arguments[1],z=arguments[2],se=arguments[3]||0,X=null),se===null&&(H!==0?(br("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),se=H,H=0):se=0);let pe,ve,Se,Ie,Le,Ae,Ze,et,St;const gt=P.isCompressedTexture?P.mipmaps[se]:P.image;if(X!==null)pe=X.max.x-X.min.x,ve=X.max.y-X.min.y,Se=X.isBox3?X.max.z-X.min.z:1,Ie=X.min.x,Le=X.min.y,Ae=X.isBox3?X.min.z:0;else{const gn=Math.pow(2,-H);pe=Math.floor(gt.width*gn),ve=Math.floor(gt.height*gn),P.isDataArrayTexture?Se=gt.depth:P.isData3DTexture?Se=Math.floor(gt.depth*gn):Se=1,Ie=0,Le=0,Ae=0}Y!==null?(Ze=Y.x,et=Y.y,St=Y.z):(Ze=0,et=0,St=0);const Je=Be.convert(z.format),be=Be.convert(z.type);let Lt;z.isData3DTexture?(L.setTexture3D(z,0),Lt=F.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(L.setTexture2DArray(z,0),Lt=F.TEXTURE_2D_ARRAY):(L.setTexture2D(z,0),Lt=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,z.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,z.unpackAlignment);const tt=F.getParameter(F.UNPACK_ROW_LENGTH),wn=F.getParameter(F.UNPACK_IMAGE_HEIGHT),ur=F.getParameter(F.UNPACK_SKIP_PIXELS),rn=F.getParameter(F.UNPACK_SKIP_ROWS),cs=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,gt.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,gt.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Ie),F.pixelStorei(F.UNPACK_SKIP_ROWS,Le),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ae);const ct=P.isDataArrayTexture||P.isData3DTexture,mn=z.isDataArrayTexture||z.isData3DTexture;if(P.isDepthTexture){const gn=Me.get(P),zt=Me.get(z),jt=Me.get(gn.__renderTarget),co=Me.get(zt.__renderTarget);Te.bindFramebuffer(F.READ_FRAMEBUFFER,jt.__webglFramebuffer),Te.bindFramebuffer(F.DRAW_FRAMEBUFFER,co.__webglFramebuffer);for(let Oi=0;Oi<Se;Oi++)ct&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Me.get(P).__webglTexture,H,Ae+Oi),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Me.get(z).__webglTexture,se,St+Oi)),F.blitFramebuffer(Ie,Le,pe,ve,Ze,et,pe,ve,F.DEPTH_BUFFER_BIT,F.NEAREST);Te.bindFramebuffer(F.READ_FRAMEBUFFER,null),Te.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||P.isRenderTargetTexture||Me.has(P)){const gn=Me.get(P),zt=Me.get(z);Te.bindFramebuffer(F.READ_FRAMEBUFFER,Bd),Te.bindFramebuffer(F.DRAW_FRAMEBUFFER,kd);for(let jt=0;jt<Se;jt++)ct?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,gn.__webglTexture,H,Ae+jt):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,gn.__webglTexture,H),mn?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,zt.__webglTexture,se,St+jt):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,zt.__webglTexture,se),H!==0?F.blitFramebuffer(Ie,Le,pe,ve,Ze,et,pe,ve,F.COLOR_BUFFER_BIT,F.NEAREST):mn?F.copyTexSubImage3D(Lt,se,Ze,et,St+jt,Ie,Le,pe,ve):F.copyTexSubImage2D(Lt,se,Ze,et,Ie,Le,pe,ve);Te.bindFramebuffer(F.READ_FRAMEBUFFER,null),Te.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else mn?P.isDataTexture||P.isData3DTexture?F.texSubImage3D(Lt,se,Ze,et,St,pe,ve,Se,Je,be,gt.data):z.isCompressedArrayTexture?F.compressedTexSubImage3D(Lt,se,Ze,et,St,pe,ve,Se,Je,gt.data):F.texSubImage3D(Lt,se,Ze,et,St,pe,ve,Se,Je,be,gt):P.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,se,Ze,et,pe,ve,Je,be,gt.data):P.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,se,Ze,et,gt.width,gt.height,Je,gt.data):F.texSubImage2D(F.TEXTURE_2D,se,Ze,et,pe,ve,Je,be,gt);F.pixelStorei(F.UNPACK_ROW_LENGTH,tt),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,wn),F.pixelStorei(F.UNPACK_SKIP_PIXELS,ur),F.pixelStorei(F.UNPACK_SKIP_ROWS,rn),F.pixelStorei(F.UNPACK_SKIP_IMAGES,cs),se===0&&z.generateMipmaps&&F.generateMipmap(Lt),Te.unbindTexture()},this.copyTextureToTexture3D=function(P,z,X=null,Y=null,H=0){return P.isTexture!==!0&&(br("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Y=arguments[1]||null,P=arguments[2],z=arguments[3],H=arguments[4]||0),br('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,z,X,Y,H)},this.initRenderTarget=function(P){Me.get(P).__webglFramebuffer===void 0&&L.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?L.setTextureCube(P,0):P.isData3DTexture?L.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?L.setTexture2DArray(P,0):L.setTexture2D(P,0),Te.unbindTexture()},this.resetState=function(){w=0,E=0,A=null,Te.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=$e._getDrawingBufferColorSpace(e),t.unpackColorSpace=$e._getUnpackColorSpace()}}const Zx=`
  attribute vec3 aFlatPosition;
  attribute vec3 aNormal;
  attribute vec3 aPhotoColor;
  attribute vec3 aRingPosition;
  attribute float aBrightness;
  attribute vec3 aRandom;

  uniform float uTime;
  uniform float uFormation;      // 0.0 = ring, 1.0 = 3D sculpture
  uniform float uRevealProgress; // 0.0 = 3D dots, 1.0 = flat photo
  uniform vec2 uCursorWorld;     // Cursor position in world XY
  uniform float uScatterStrength;// 0.0 = resting, 1.0 = active scattering
  uniform float uPixelRatio;
  uniform float uScanY;
  uniform float uScanIntensity;

  varying vec3 vPhotoColor;
  varying float vBrightness;
  varying float vHighlight;
  varying float vRevealLocal;
  varying float vRandom;

  void main() {
    vPhotoColor = aPhotoColor;
    vRandom = aRandom.x;

    // Top-to-bottom reveal wave (y goes from +1.2 to -1.2)
    float normY = clamp((1.2 - position.y) / 2.4, 0.0, 1.0);
    float localReveal = smoothstep(normY - 0.14, normY + 0.04, uRevealProgress * 1.18);
    vRevealLocal = localReveal;

    // Stationary 3D resting position + GPU cursor-controlled particle scattering
    vec3 sculpted = position;
    if (uScatterStrength > 0.001 && localReveal < 0.99) {
      vec2 diff = sculpted.xy - uCursorWorld;
      float dist = length(diff);
      float radius = 0.44; // ~14% of sculpture width

      if (dist < radius) {
        float falloff = pow(1.0 - smoothstep(0.0, radius, dist), 2.1);
        vec2 dir = dist > 0.0001 ? diff / dist : vec2(cos(aRandom.y * 6.2831), sin(aRandom.y * 6.2831));
        vec2 tangent = vec2(-dir.y, dir.x);

        // Organic curl/swirl turbulence so particles flow like fine sand in ribbons
        float swirlSign = (aRandom.y > 0.5 ? 1.0 : -1.0);
        float curl = sin(sculpted.x * 9.0 + uTime * 2.2) * cos(sculpted.y * 9.0 - uTime * 1.8);
        vec2 scatterOffset = (dir * 0.34 + tangent * (0.16 * swirlSign + curl * 0.09)) * falloff * uScatterStrength * (1.0 - localReveal);
        float zPush = (0.12 * aRandom.z - 0.04) * falloff * uScatterStrength * (1.0 - localReveal);

        sculpted.xy += scatterOffset * (0.75 + 0.5 * aRandom.x);
        sculpted.z += zPush;
      }
    }

    // Ring -> 3D sculpture formation
    float form = smoothstep(0.0, 1.0, clamp(uFormation - aRandom.z * 0.18, 0.0, 1.0) / 0.82);
    vec3 formedPos = mix(aRingPosition, sculpted, form);

    // Flatten onto real photograph positions during reveal
    vec3 finalPos = mix(formedPos, aFlatPosition, localReveal);

    // Fixed directional key light + rim light + scanning light pass
    vec3 keyDir = normalize(vec3(0.32, 0.45, 0.85));
    float keyLight = max(0.0, dot(aNormal, keyDir));
    float rimLight = pow(1.0 - max(0.0, aNormal.z), 2.2) * 0.65;
    float scanBand = exp(-pow((finalPos.y - uScanY) * 7.5, 2.0)) * uScanIntensity;

    vBrightness = aBrightness * (0.44 + keyLight * 0.60 + rimLight + scanBand * 0.9);
    vHighlight = clamp(keyLight * 0.62 + rimLight * 0.8 + scanBand, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(1.1, 2.1, aRandom.x);
    float revealShrink = mix(1.0, 0.55, localReveal);
    gl_PointSize = baseSize * revealShrink * uPixelRatio * (2.6 / max(0.5, -mvPosition.z));
  }
`,Jx=`
  uniform float uRevealProgress;

  varying vec3 vPhotoColor;
  varying float vBrightness;
  varying float vHighlight;
  varying float vRevealLocal;
  varying float vRandom;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft glowing micro-particle
    float alpha = smoothstep(0.5, 0.1, dist);

    // Deep crimson with selective reddish-orange highlights
    vec3 crimsonDeep = vec3(0.64, 0.035, 0.055);
    vec3 orangeHighlight = vec3(1.0, 0.30, 0.12);
    vec3 dotColor = mix(crimsonDeep, orangeHighlight, vHighlight * 0.65 + vRandom * 0.2) * vBrightness;

    // Transition particle color into natural photo color, then fade into photo
    vec3 finalColor = mix(dotColor, vPhotoColor, vRevealLocal);
    float fadeOut = 1.0 - smoothstep(0.72, 1.0, vRevealLocal);

    gl_FragColor = vec4(finalColor, alpha * 0.9 * fadeOut);
  }
`,Qx=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ey=`
  uniform sampler2D uPhotoTexture;
  uniform float uRevealProgress;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec4 tex = texture2D(uPhotoTexture, vUv);
    if (tex.a < 0.02) discard;

    // Top-to-bottom reveal wave (vUv.y = 1.0 at top, 0.0 at bottom)
    float normY = 1.0 - vUv.y;
    float wave = smoothstep(normY - 0.12, normY + 0.06, uRevealProgress * 1.18);

    // Expanding micro-circular masks
    vec2 grid = vUv * 68.0;
    vec2 cell = floor(grid);
    vec2 local = fract(grid) - 0.5;
    float jitter = hash(cell) * 0.22;
    float radius = clamp((wave - jitter) * 1.35, 0.0, 0.78);
    float mask = smoothstep(radius, radius - 0.08, length(local));

    float alpha = tex.a * mask * smoothstep(0.0, 0.15, uRevealProgress);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(tex.rgb, alpha);
  }
`;function ty(o,e){const{photoImg:t,photoData:n,clayFrontData:i,claySideData:r,size:s}=o,a=t.width/t.height,l=i.data,c=r.data,u=n.data,f=2.4,d=f*a,h=[];for(let ee=0;ee<s;ee++){let G=s,K=-1,$=s,te=-1;for(let re=0;re<s;re++){const ce=(ee*s+re)*4,he=l[ce+3],De=(l[ce]+l[ce+1]+l[ce+2])/3;he>24&&De>14&&(re<G&&(G=re),re>K&&(K=re));const we=c[ce+3],qe=(c[ce]+c[ce+1]+c[ce+2])/3;we>24&&qe>14&&(re<$&&($=re),re>te&&(te=re))}if(K>G){const re=(K-G)*.5/s*d,ce=((G+K)*.5/s-.5)*d,he=te>$?(te-$)*.5/s*f*.92:re*.85,De=(.5-ee/s)*f;h.push({y:ee,normY:ee/s,wy:De,cx:ce,rx:re,rz:he})}}const g=h.map((ee,G)=>{const K=h[Math.max(0,G-1)],$=h[Math.min(h.length-1,G+1)];return{...ee,cx:(K.cx+ee.cx+$.cx)/3,rx:(K.rx+ee.rx+$.rx)/3,rz:(K.rz+ee.rz+$.rz)/3}});function p(ee,G){const K=Math.cos(G),$=Math.sin(G),te=$>0,re=ee.normY>.38&&ee.normY<.56&&te?.92:1,ce=ee.cx+ee.rx*re*K,he=ee.rz*$,De=ee.wy,we=K/Math.max(.05,ee.rx),qe=$/Math.max(.05,ee.rz),F=Math.hypot(we,qe)||1;return{x:ce,y:De,z:he,nx:we/F,ny:(.42-ee.normY)*.25,nz:qe/F}}const m=Math.max(1,Math.floor(g.length/96)),_=72,x=[];for(let ee=0;ee<g.length;ee+=m)x.push(ee);x[x.length-1]!==g.length-1&&x.push(g.length-1);const T=[],S=[],v=[],w=[];for(let ee=0;ee<x.length;ee++){const G=g[x[ee]],K=G.normY<.58?1:Math.max(.2,1-(G.normY-.58)*2.1);for(let $=0;$<=_;$++){const te=$/_*Math.PI*2,re=p(G,te);T.push(re.x,re.y,re.z),S.push(re.nx,re.ny,re.nz),v.push(K)}}const E=_+1;for(let ee=0;ee<x.length-1;ee++)for(let G=0;G<_;G++){const K=ee*E+G,$=K+1,te=(ee+1)*E+G,re=te+1;w.push(K,te,$),w.push($,te,re)}const A=new Ct;A.setAttribute("position",new qt(T,3)),A.setAttribute("normal",new qt(S,3)),A.setAttribute("aHeadWeight",new qt(v,1)),A.setIndex(w);const M=g.map(ee=>Math.PI*(3*(ee.rx+ee.rz)-Math.sqrt((3*ee.rx+ee.rz)*(ee.rx+3*ee.rz)))),y=M.reduce((ee,G)=>ee+G,0),b=new Float64Array(g.length);let C=0;for(let ee=0;ee<g.length;ee++)C+=M[ee]/y,b[ee]=C;const I=e,D=new Float32Array(I*3),U=new Float32Array(I*3),N=new Float32Array(I*3),O=new Float32Array(I*3),B=new Float32Array(I*3),Z=new Float32Array(I),ie=new Float32Array(I),oe=new Float32Array(I*3);for(let ee=0;ee<I;ee++){const G=(ee+Math.random())/I;let K=0,$=g.length-1;for(;K<$;){const Me=K+$>>1;b[Me]<G?K=Me+1:$=Me}const te=g[K],re=(ee*2.399963229728653+(Math.random()-.5)*.15)%(Math.PI*2),ce=p(te,re),he=ee*3;D[he]=ce.x,D[he+1]=ce.y,D[he+2]=ce.z,N[he]=ce.nx,N[he+1]=ce.ny,N[he+2]=ce.nz,U[he]=ce.x,U[he+1]=ce.y,U[he+2]=0;const De=Math.max(0,Math.min(s-1,(ce.x/d+.5)*s|0)),qe=(Math.max(0,Math.min(s-1,(.5-ce.y/f)*s|0))*s+De)*4;O[he]=u[qe]/255,O[he+1]=u[qe+1]/255,O[he+2]=u[qe+2]/255;const F=ee/I*Math.PI*2+Math.random()*.2,It=.22+(Math.random()-.5)*.028;B[he]=Math.cos(F)*It,B[he+1]=Math.sin(F)*It,B[he+2]=(Math.random()-.5)*.03,Z[ee]=te.normY<.58?1:Math.max(.2,1-(te.normY-.58)*2.1);const ze=te.normY>.24&&te.normY<.56&&Math.sin(re)>.25&&Math.abs(Math.cos(re))<.65,Ve=(l[qe]+l[qe+1]+l[qe+2])/765,Te=ze?.65:.5+Ve*.6,Ge=te.normY>.84?Math.max(0,1-(te.normY-.84)/.16):1;ie[ee]=Te*Ge,oe[he]=Math.random(),oe[he+1]=Math.random(),oe[he+2]=Math.random()}const ue=new Ct;return ue.setAttribute("position",new Ye(D,3)),ue.setAttribute("aFlatPosition",new Ye(U,3)),ue.setAttribute("aNormal",new Ye(N,3)),ue.setAttribute("aPhotoColor",new Ye(O,3)),ue.setAttribute("aRingPosition",new Ye(B,3)),ue.setAttribute("aHeadWeight",new Ye(Z,1)),ue.setAttribute("aBrightness",new Ye(ie,1)),ue.setAttribute("aRandom",new Ye(oe,3)),{geometry:ue,occlusionGeometry:A,worldW:d,worldH:f}}function ny(){try{const o=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(o.getContext("webgl")||o.getContext("experimental-webgl")))}catch{return!1}}class iy{constructor(e,t){this.canvas=e,this.config=t,this.renderer=new Ks({canvas:e,antialias:!1,alpha:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(t.dpr),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.setClearColor(0,0),this.scene=new $r,this.camera=new Rt(42,window.innerWidth/window.innerHeight,.1,50),this.camera.position.set(0,0,t.isMobile?4.4:3.5),this.clock=new Cf,this.sculpturePoints=null,this.photoMesh=null,this.dustPoints=null,this.preloaderRing=null,this._createPreloaderRing(),this._createAtmosphericDust(),this._onResize=this.handleResize.bind(this),window.addEventListener("resize",this._onResize)}_createPreloaderRing(){const t=new Float32Array(1260);for(let r=0;r<420;r++){const s=r/420*Math.PI*2,a=.24+(Math.random()-.5)*.025;t[r*3]=Math.cos(s)*a,t[r*3+1]=Math.sin(s)*a,t[r*3+2]=0}const n=new Ct;n.setAttribute("position",new Ye(t,3));const i=new Wa({color:16726815,size:.018,transparent:!0,opacity:.9,blending:Ri,depthWrite:!1});this.preloaderRing=new Or(n,i),this.scene.add(this.preloaderRing)}_createAtmosphericDust(){const e=this.config.dustParticles,t=new Float32Array(e*3);for(let r=0;r<e;r++)t[r*3]=(Math.random()-.5)*6.5,t[r*3+1]=(Math.random()-.5)*4.5,t[r*3+2]=(Math.random()-.5)*3;const n=new Ct;n.setAttribute("position",new Ye(t,3));const i=new Wa({color:16734774,size:.014,transparent:!0,opacity:.28,blending:Ri,depthWrite:!1});this.dustPoints=new Or(n,i),this.scene.add(this.dustPoints)}initPortrait(e){const{geometry:t,occlusionGeometry:n,worldW:i,worldH:r}=ty(e,this.config.targetParticles);this.particleUniforms={uTime:{value:0},uFormation:{value:0},uRevealProgress:{value:0},uCursorWorld:{value:new Fe(0,0)},uScatterStrength:{value:0},uPixelRatio:{value:this.config.dpr},uScanY:{value:1.5},uScanIntensity:{value:0}};const s=new Zt({vertexShader:Zx,fragmentShader:Jx,uniforms:this.particleUniforms,transparent:!0,depthTest:!0,depthWrite:!1,blending:Ri}),a=new Zt({uniforms:this.particleUniforms,vertexShader:`
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position * 0.985, 1.0);
        }
      `,fragmentShader:`
        uniform float uFormation;
        uniform float uRevealProgress;
        void main() {
          float alpha = smoothstep(0.45, 0.95, uFormation) * (1.0 - smoothstep(0.0, 0.25, uRevealProgress));
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(0.024, 0.024, 0.032, alpha);
        }
      `,transparent:!0,depthTest:!0,depthWrite:!0});this.occlusionMesh=new _t(n,a),this.occlusionMesh.renderOrder=1,this.scene.add(this.occlusionMesh),this.sculpturePoints=new Or(t,s),this.sculpturePoints.renderOrder=2,this.scene.add(this.sculpturePoints);const l=new Et(e.photoImg);l.needsUpdate=!0,l.colorSpace=yt,this.photoUniforms={uPhotoTexture:{value:l},uRevealProgress:{value:0}};const c=new lr(i,r),u=new Zt({vertexShader:Qx,fragmentShader:ey,uniforms:this.photoUniforms,transparent:!0,depthWrite:!1});this.photoMesh=new _t(c,u),this.photoMesh.position.z=-.01,this.scene.add(this.photoMesh)}hidePreloaderRing(){this.preloaderRing&&(this.preloaderRing.visible=!1)}update(e,t){const n=this.clock.getElapsedTime();if(this.preloaderRing&&this.preloaderRing.visible&&(this.preloaderRing.rotation.z=n*.65),this.dustPoints&&(this.dustPoints.rotation.y=n*.015),this.particleUniforms){this.particleUniforms.uTime.value=n;const i=Math.tan(42*Math.PI/360)*this.camera.position.z,r=i*this.camera.aspect;this.particleUniforms.uCursorWorld.value.set(t.currentX*r,t.currentY*i),this.particleUniforms.uScatterStrength.value=t.scatterStrength}this.renderer.render(this.scene,this.camera)}handleResize(){const e=window.innerWidth,t=window.innerHeight;this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}dispose(){window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}class ry{constructor(e,t){this.canvas=e,this.isMobile=t,this.renderer=null,this.scene=null,this.camera=null,this.fragments=[],this.texture=null}captureInterface01(e){const t=window.innerWidth,n=window.innerHeight,i=document.createElement("canvas");i.width=t,i.height=n;const r=i.getContext("2d");r.fillStyle="#060608",r.fillRect(0,0,t,n),r.save(),r.font=`900 ${Math.min(Math.max(88,t*.205),384)}px Anton, Impact, sans-serif`,r.textAlign="center",r.textBaseline="middle";const s=r.createLinearGradient(0,n*.25,0,n*.78);s.addColorStop(0,"rgba(235, 36, 48, 0.92)"),s.addColorStop(.55,"rgba(175, 20, 28, 0.56)"),s.addColorStop(1,"rgba(8, 6, 8, 0)"),r.fillStyle=s,r.fillText("DEVELOPER",t*.5,n*.5),r.restore(),r.drawImage(e,0,0,t,n);const a=new Fm(i);return a.colorSpace=yt,a}async play(e,t){const n=window.innerWidth,i=window.innerHeight,r=n/i;this.canvas.classList.remove("is-hidden"),this.renderer=new Ks({canvas:this.canvas,antialias:!0,alpha:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(n,i),this.renderer.setClearColor(0,0),this.scene=new $r,this.camera=new Rt(45,r,.1,50),this.camera.position.z=2.5,this.texture=this.captureInterface01(e);const s=this.isMobile?11:16,a=this.isMobile?11:15,l=2*Math.tan(45*Math.PI/360)*2.5,c=l*r,u=[];for(let p=0;p<=a;p++){u[p]=[];for(let m=0;m<=s;m++){const _=m===0||m===s,x=p===0||p===a,T=_?0:(Math.random()-.5)*(.65/s),S=x?0:(Math.random()-.5)*(.65/a);u[p][m]={u:m/s+T,v:1-(p/a+S)}}}const f=new oi({map:this.texture,side:Cn,transparent:!0});for(let p=0;p<a;p++)for(let m=0;m<s;m++){const _=u[p][m],x=u[p][m+1],T=u[p+1][m],S=u[p+1][m+1],v=[[_,T,S],[_,S,x]];for(const w of v){const E=(w[0].u+w[1].u+w[2].u)/3-.5,A=(w[0].v+w[1].v+w[2].v)/3-.5,M=new Ct,y=new Float32Array(9),b=new Float32Array(6);for(let N=0;N<3;N++)y[N*3]=(w[N].u-.5-E)*c,y[N*3+1]=(w[N].v-.5-A)*l,y[N*3+2]=0,b[N*2]=w[N].u,b[N*2+1]=w[N].v;M.setAttribute("position",new Ye(y,3)),M.setAttribute("uv",new Ye(b,2));const C=new _t(M,f);C.position.set(E*c,A*l,0);const I=Math.hypot(E,A),D=I>.001?E/I:Math.random()-.5,U=I>.001?A/I:Math.random()-.5;this.fragments.push({mesh:C,delay:I*.28,vx:D*(.9+Math.random()*1.4),vy:U*(.8+Math.random()*1.2)+.35,vz:1.2+Math.random()*2.2,rx:(Math.random()-.5)*7.5,ry:(Math.random()-.5)*7.5,rz:(Math.random()-.5)*5}),this.scene.add(C)}}let d=!1;const h=performance.now(),g=2e3;return new Promise(p=>{const m=_=>{const x=(_-h)/1e3,T=Math.min(1,(_-h)/g);!d&&T>=.25&&(d=!0,t==null||t());for(const S of this.fragments){const v=Math.max(0,x-.15-S.delay);v>0&&(S.mesh.position.x+=S.vx*.016,S.mesh.position.y+=(S.vy-3.6*v)*.016,S.mesh.position.z+=S.vz*.016,S.mesh.rotation.x+=S.rx*.016,S.mesh.rotation.y+=S.ry*.016,S.mesh.rotation.z+=S.rz*.016)}T>.65&&(f.opacity=Math.max(0,1-(T-.65)/.35)),this.renderer.render(this.scene,this.camera),T<1?requestAnimationFrame(m):(this.dispose(),p())};requestAnimationFrame(m)})}dispose(){var e,t;for(const n of this.fragments)n.mesh.geometry.dispose();this.fragments=[],(e=this.texture)==null||e.dispose(),(t=this.renderer)==null||t.dispose(),this.canvas.classList.add("is-hidden")}}const sy=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`,ay=`
  uniform float uTime;
  uniform float uActive;
  uniform vec2 uOrigin;
  varying vec2 vUv;

  void main() {
    if (uActive < 0.01) discard;

    // Only render to the right of the wrist-mounted web-shooter origin
    float dx = vUv.x - uOrigin.x;
    if (dx < 0.0) discard;

    float fadeIn = smoothstep(0.0, 0.04, dx);
    float fadeOut = 1.0 - smoothstep(0.62, 0.98, vUv.x);

    float totalGlow = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float freq = 8.0 + fi * 3.5;
      float speed = 3.2 + fi * 0.9;
      float amp = (0.0045 + fi * 0.0025) * smoothstep(0.0, 0.22, dx);
      float waveY = uOrigin.y + sin(dx * freq - uTime * speed + fi * 1.4) * amp;
      float dist = abs(vUv.y - waveY);

      float strand = exp(-dist * (380.0 - fi * 45.0));
      float pulse = 0.65 + 0.35 * sin(dx * 16.0 - uTime * (6.0 + fi));
      totalGlow += strand * pulse;
    }

    vec3 ivory = vec3(0.96, 0.90, 0.81);
    vec3 crimsonReflect = vec3(0.65, 0.11, 0.18);
    vec3 col = mix(crimsonReflect, ivory, clamp(totalGlow, 0.0, 1.0));

    float alpha = clamp(totalGlow * 0.85, 0.0, 1.0) * fadeIn * fadeOut * uActive;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;class oy{constructor(e){this.canvas=e,this.renderer=new Ks({canvas:e,alpha:!0,antialias:!1}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.scene=new $r,this.camera=new io(-1,1,1,-1,0,1),this.uniforms={uTime:{value:0},uActive:{value:0},uOrigin:{value:new Fe(.36,.44)}};const t=new Zt({vertexShader:sy,fragmentShader:ay,uniforms:this.uniforms,transparent:!0,blending:Ri,depthWrite:!1});this.mesh=new _t(new lr(2,2),t),this.scene.add(this.mesh),this._raf=null,this._running=!1,this._onResize=()=>{this.renderer.setSize(window.innerWidth,window.innerHeight)},window.addEventListener("resize",this._onResize)}setOrigin(e,t){this.uniforms.uOrigin.value.set(e,t)}start(){if(this._running)return;this._running=!0,this.canvas.style.opacity="1";const e=performance.now(),t=n=>{if(!this._running)return;const i=(n-e)/1e3;this.uniforms.uTime.value=i,this.uniforms.uActive.value=Math.min(1,i/.8),this.renderer.render(this.scene,this.camera),this._raf=requestAnimationFrame(t)};this._raf=requestAnimationFrame(t)}dispose(){this._running=!1,cancelAnimationFrame(this._raf),window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}var gh=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function ly(o){return o&&o.__esModule&&Object.prototype.hasOwnProperty.call(o,"default")?o.default:o}var Da={exports:{}};/*!
 * matter-js 0.20.0 by @liabru
 * http://brm.io/matter-js/
 * License MIT
 * 
 * The MIT License (MIT)
 * 
 * Copyright (c) Liam Brummitt and contributors.
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */var cy=Da.exports,_h;function uy(){return _h||(_h=1,(function(o,e){(function(n,i){o.exports=i()})(cy,function(){return(function(t){var n={};function i(r){if(n[r])return n[r].exports;var s=n[r]={i:r,l:!1,exports:{}};return t[r].call(s.exports,s,s.exports,i),s.l=!0,s.exports}return i.m=t,i.c=n,i.d=function(r,s,a){i.o(r,s)||Object.defineProperty(r,s,{enumerable:!0,get:a})},i.r=function(r){typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(r,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(r,"__esModule",{value:!0})},i.t=function(r,s){if(s&1&&(r=i(r)),s&8||s&4&&typeof r=="object"&&r&&r.__esModule)return r;var a=Object.create(null);if(i.r(a),Object.defineProperty(a,"default",{enumerable:!0,value:r}),s&2&&typeof r!="string")for(var l in r)i.d(a,l,(function(c){return r[c]}).bind(null,l));return a},i.n=function(r){var s=r&&r.__esModule?function(){return r.default}:function(){return r};return i.d(s,"a",s),s},i.o=function(r,s){return Object.prototype.hasOwnProperty.call(r,s)},i.p="",i(i.s=20)})([(function(t,n){var i={};t.exports=i,(function(){i._baseDelta=1e3/60,i._nextId=0,i._seed=0,i._nowStartTime=+new Date,i._warnedOnce={},i._decomp=null,i.extend=function(s,a){var l,c;typeof a=="boolean"?(l=2,c=a):(l=1,c=!0);for(var u=l;u<arguments.length;u++){var f=arguments[u];if(f)for(var d in f)c&&f[d]&&f[d].constructor===Object&&(!s[d]||s[d].constructor===Object)?(s[d]=s[d]||{},i.extend(s[d],c,f[d])):s[d]=f[d]}return s},i.clone=function(s,a){return i.extend({},a,s)},i.keys=function(s){if(Object.keys)return Object.keys(s);var a=[];for(var l in s)a.push(l);return a},i.values=function(s){var a=[];if(Object.keys){for(var l=Object.keys(s),c=0;c<l.length;c++)a.push(s[l[c]]);return a}for(var u in s)a.push(s[u]);return a},i.get=function(s,a,l,c){a=a.split(".").slice(l,c);for(var u=0;u<a.length;u+=1)s=s[a[u]];return s},i.set=function(s,a,l,c,u){var f=a.split(".").slice(c,u);return i.get(s,a,0,-1)[f[f.length-1]]=l,l},i.shuffle=function(s){for(var a=s.length-1;a>0;a--){var l=Math.floor(i.random()*(a+1)),c=s[a];s[a]=s[l],s[l]=c}return s},i.choose=function(s){return s[Math.floor(i.random()*s.length)]},i.isElement=function(s){return typeof HTMLElement<"u"?s instanceof HTMLElement:!!(s&&s.nodeType&&s.nodeName)},i.isArray=function(s){return Object.prototype.toString.call(s)==="[object Array]"},i.isFunction=function(s){return typeof s=="function"},i.isPlainObject=function(s){return typeof s=="object"&&s.constructor===Object},i.isString=function(s){return toString.call(s)==="[object String]"},i.clamp=function(s,a,l){return s<a?a:s>l?l:s},i.sign=function(s){return s<0?-1:1},i.now=function(){if(typeof window<"u"&&window.performance){if(window.performance.now)return window.performance.now();if(window.performance.webkitNow)return window.performance.webkitNow()}return Date.now?Date.now():new Date-i._nowStartTime},i.random=function(s,a){return s=typeof s<"u"?s:0,a=typeof a<"u"?a:1,s+r()*(a-s)};var r=function(){return i._seed=(i._seed*9301+49297)%233280,i._seed/233280};i.colorToNumber=function(s){return s=s.replace("#",""),s.length==3&&(s=s.charAt(0)+s.charAt(0)+s.charAt(1)+s.charAt(1)+s.charAt(2)+s.charAt(2)),parseInt(s,16)},i.logLevel=1,i.log=function(){console&&i.logLevel>0&&i.logLevel<=3&&console.log.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},i.info=function(){console&&i.logLevel>0&&i.logLevel<=2&&console.info.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},i.warn=function(){console&&i.logLevel>0&&i.logLevel<=3&&console.warn.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},i.warnOnce=function(){var s=Array.prototype.slice.call(arguments).join(" ");i._warnedOnce[s]||(i.warn(s),i._warnedOnce[s]=!0)},i.deprecated=function(s,a,l){s[a]=i.chain(function(){i.warnOnce("🔅 deprecated 🔅",l)},s[a])},i.nextId=function(){return i._nextId++},i.indexOf=function(s,a){if(s.indexOf)return s.indexOf(a);for(var l=0;l<s.length;l++)if(s[l]===a)return l;return-1},i.map=function(s,a){if(s.map)return s.map(a);for(var l=[],c=0;c<s.length;c+=1)l.push(a(s[c]));return l},i.topologicalSort=function(s){var a=[],l=[],c=[];for(var u in s)!l[u]&&!c[u]&&i._topologicalSort(u,l,c,s,a);return a},i._topologicalSort=function(s,a,l,c,u){var f=c[s]||[];l[s]=!0;for(var d=0;d<f.length;d+=1){var h=f[d];l[h]||a[h]||i._topologicalSort(h,a,l,c,u)}l[s]=!1,a[s]=!0,u.push(s)},i.chain=function(){for(var s=[],a=0;a<arguments.length;a+=1){var l=arguments[a];l._chained?s.push.apply(s,l._chained):s.push(l)}var c=function(){for(var u,f=new Array(arguments.length),d=0,h=arguments.length;d<h;d++)f[d]=arguments[d];for(d=0;d<s.length;d+=1){var g=s[d].apply(u,f);typeof g<"u"&&(u=g)}return u};return c._chained=s,c},i.chainPathBefore=function(s,a,l){return i.set(s,a,i.chain(l,i.get(s,a)))},i.chainPathAfter=function(s,a,l){return i.set(s,a,i.chain(i.get(s,a),l))},i.setDecomp=function(s){i._decomp=s},i.getDecomp=function(){var s=i._decomp;try{!s&&typeof window<"u"&&(s=window.decomp),!s&&typeof gh<"u"&&(s=gh.decomp)}catch{s=null}return s}})()}),(function(t,n){var i={};t.exports=i,(function(){i.create=function(r){var s={min:{x:0,y:0},max:{x:0,y:0}};return r&&i.update(s,r),s},i.update=function(r,s,a){r.min.x=1/0,r.max.x=-1/0,r.min.y=1/0,r.max.y=-1/0;for(var l=0;l<s.length;l++){var c=s[l];c.x>r.max.x&&(r.max.x=c.x),c.x<r.min.x&&(r.min.x=c.x),c.y>r.max.y&&(r.max.y=c.y),c.y<r.min.y&&(r.min.y=c.y)}a&&(a.x>0?r.max.x+=a.x:r.min.x+=a.x,a.y>0?r.max.y+=a.y:r.min.y+=a.y)},i.contains=function(r,s){return s.x>=r.min.x&&s.x<=r.max.x&&s.y>=r.min.y&&s.y<=r.max.y},i.overlaps=function(r,s){return r.min.x<=s.max.x&&r.max.x>=s.min.x&&r.max.y>=s.min.y&&r.min.y<=s.max.y},i.translate=function(r,s){r.min.x+=s.x,r.max.x+=s.x,r.min.y+=s.y,r.max.y+=s.y},i.shift=function(r,s){var a=r.max.x-r.min.x,l=r.max.y-r.min.y;r.min.x=s.x,r.max.x=s.x+a,r.min.y=s.y,r.max.y=s.y+l}})()}),(function(t,n){var i={};t.exports=i,(function(){i.create=function(r,s){return{x:r||0,y:s||0}},i.clone=function(r){return{x:r.x,y:r.y}},i.magnitude=function(r){return Math.sqrt(r.x*r.x+r.y*r.y)},i.magnitudeSquared=function(r){return r.x*r.x+r.y*r.y},i.rotate=function(r,s,a){var l=Math.cos(s),c=Math.sin(s);a||(a={});var u=r.x*l-r.y*c;return a.y=r.x*c+r.y*l,a.x=u,a},i.rotateAbout=function(r,s,a,l){var c=Math.cos(s),u=Math.sin(s);l||(l={});var f=a.x+((r.x-a.x)*c-(r.y-a.y)*u);return l.y=a.y+((r.x-a.x)*u+(r.y-a.y)*c),l.x=f,l},i.normalise=function(r){var s=i.magnitude(r);return s===0?{x:0,y:0}:{x:r.x/s,y:r.y/s}},i.dot=function(r,s){return r.x*s.x+r.y*s.y},i.cross=function(r,s){return r.x*s.y-r.y*s.x},i.cross3=function(r,s,a){return(s.x-r.x)*(a.y-r.y)-(s.y-r.y)*(a.x-r.x)},i.add=function(r,s,a){return a||(a={}),a.x=r.x+s.x,a.y=r.y+s.y,a},i.sub=function(r,s,a){return a||(a={}),a.x=r.x-s.x,a.y=r.y-s.y,a},i.mult=function(r,s){return{x:r.x*s,y:r.y*s}},i.div=function(r,s){return{x:r.x/s,y:r.y/s}},i.perp=function(r,s){return s=s===!0?-1:1,{x:s*-r.y,y:s*r.x}},i.neg=function(r){return{x:-r.x,y:-r.y}},i.angle=function(r,s){return Math.atan2(s.y-r.y,s.x-r.x)},i._temp=[i.create(),i.create(),i.create(),i.create(),i.create(),i.create()]})()}),(function(t,n,i){var r={};t.exports=r;var s=i(2),a=i(0);(function(){r.create=function(l,c){for(var u=[],f=0;f<l.length;f++){var d=l[f],h={x:d.x,y:d.y,index:f,body:c,isInternal:!1};u.push(h)}return u},r.fromPath=function(l,c){var u=/L?\s*([-\d.e]+)[\s,]*([-\d.e]+)*/ig,f=[];return l.replace(u,function(d,h,g){f.push({x:parseFloat(h),y:parseFloat(g)})}),r.create(f,c)},r.centre=function(l){for(var c=r.area(l,!0),u={x:0,y:0},f,d,h,g=0;g<l.length;g++)h=(g+1)%l.length,f=s.cross(l[g],l[h]),d=s.mult(s.add(l[g],l[h]),f),u=s.add(u,d);return s.div(u,6*c)},r.mean=function(l){for(var c={x:0,y:0},u=0;u<l.length;u++)c.x+=l[u].x,c.y+=l[u].y;return s.div(c,l.length)},r.area=function(l,c){for(var u=0,f=l.length-1,d=0;d<l.length;d++)u+=(l[f].x-l[d].x)*(l[f].y+l[d].y),f=d;return c?u/2:Math.abs(u)/2},r.inertia=function(l,c){for(var u=0,f=0,d=l,h,g,p=0;p<d.length;p++)g=(p+1)%d.length,h=Math.abs(s.cross(d[g],d[p])),u+=h*(s.dot(d[g],d[g])+s.dot(d[g],d[p])+s.dot(d[p],d[p])),f+=h;return c/6*(u/f)},r.translate=function(l,c,u){u=typeof u<"u"?u:1;var f=l.length,d=c.x*u,h=c.y*u,g;for(g=0;g<f;g++)l[g].x+=d,l[g].y+=h;return l},r.rotate=function(l,c,u){if(c!==0){var f=Math.cos(c),d=Math.sin(c),h=u.x,g=u.y,p=l.length,m,_,x,T;for(T=0;T<p;T++)m=l[T],_=m.x-h,x=m.y-g,m.x=h+(_*f-x*d),m.y=g+(_*d+x*f);return l}},r.contains=function(l,c){for(var u=c.x,f=c.y,d=l.length,h=l[d-1],g,p=0;p<d;p++){if(g=l[p],(u-h.x)*(g.y-h.y)+(f-h.y)*(h.x-g.x)>0)return!1;h=g}return!0},r.scale=function(l,c,u,f){if(c===1&&u===1)return l;f=f||r.centre(l);for(var d,h,g=0;g<l.length;g++)d=l[g],h=s.sub(d,f),l[g].x=f.x+h.x*c,l[g].y=f.y+h.y*u;return l},r.chamfer=function(l,c,u,f,d){typeof c=="number"?c=[c]:c=c||[8],u=typeof u<"u"?u:-1,f=f||2,d=d||14;for(var h=[],g=0;g<l.length;g++){var p=l[g-1>=0?g-1:l.length-1],m=l[g],_=l[(g+1)%l.length],x=c[g<c.length?g:c.length-1];if(x===0){h.push(m);continue}var T=s.normalise({x:m.y-p.y,y:p.x-m.x}),S=s.normalise({x:_.y-m.y,y:m.x-_.x}),v=Math.sqrt(2*Math.pow(x,2)),w=s.mult(a.clone(T),x),E=s.normalise(s.mult(s.add(T,S),.5)),A=s.sub(m,s.mult(E,v)),M=u;u===-1&&(M=Math.pow(x,.32)*1.75),M=a.clamp(M,f,d),M%2===1&&(M+=1);for(var y=Math.acos(s.dot(T,S)),b=y/M,C=0;C<M;C++)h.push(s.add(s.rotate(w,b*C),A))}return h},r.clockwiseSort=function(l){var c=r.mean(l);return l.sort(function(u,f){return s.angle(c,u)-s.angle(c,f)}),l},r.isConvex=function(l){var c=0,u=l.length,f,d,h,g;if(u<3)return null;for(f=0;f<u;f++)if(d=(f+1)%u,h=(f+2)%u,g=(l[d].x-l[f].x)*(l[h].y-l[d].y),g-=(l[d].y-l[f].y)*(l[h].x-l[d].x),g<0?c|=1:g>0&&(c|=2),c===3)return!1;return c!==0?!0:null},r.hull=function(l){var c=[],u=[],f,d;for(l=l.slice(0),l.sort(function(h,g){var p=h.x-g.x;return p!==0?p:h.y-g.y}),d=0;d<l.length;d+=1){for(f=l[d];u.length>=2&&s.cross3(u[u.length-2],u[u.length-1],f)<=0;)u.pop();u.push(f)}for(d=l.length-1;d>=0;d-=1){for(f=l[d];c.length>=2&&s.cross3(c[c.length-2],c[c.length-1],f)<=0;)c.pop();c.push(f)}return c.pop(),u.pop(),c.concat(u)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(2),l=i(7),c=i(0),u=i(1),f=i(11);(function(){r._timeCorrection=!0,r._inertiaScale=4,r._nextCollidingGroupId=1,r._nextNonCollidingGroupId=-1,r._nextCategory=1,r._baseDelta=1e3/60,r.create=function(h){var g={id:c.nextId(),type:"body",label:"Body",parts:[],plugin:{},angle:0,vertices:s.fromPath("L 0 0 L 40 0 L 40 40 L 0 40"),position:{x:0,y:0},force:{x:0,y:0},torque:0,positionImpulse:{x:0,y:0},constraintImpulse:{x:0,y:0,angle:0},totalContacts:0,speed:0,angularSpeed:0,velocity:{x:0,y:0},angularVelocity:0,isSensor:!1,isStatic:!1,isSleeping:!1,motion:0,sleepThreshold:60,density:.001,restitution:0,friction:.1,frictionStatic:.5,frictionAir:.01,collisionFilter:{category:1,mask:4294967295,group:0},slop:.05,timeScale:1,render:{visible:!0,opacity:1,strokeStyle:null,fillStyle:null,lineWidth:null,sprite:{xScale:1,yScale:1,xOffset:0,yOffset:0}},events:null,bounds:null,chamfer:null,circleRadius:0,positionPrev:null,anglePrev:0,parent:null,axes:null,area:0,mass:0,inertia:0,deltaTime:16.666666666666668,_original:null},p=c.extend(g,h);return d(p,h),p},r.nextGroup=function(h){return h?r._nextNonCollidingGroupId--:r._nextCollidingGroupId++},r.nextCategory=function(){return r._nextCategory=r._nextCategory<<1,r._nextCategory};var d=function(h,g){g=g||{},r.set(h,{bounds:h.bounds||u.create(h.vertices),positionPrev:h.positionPrev||a.clone(h.position),anglePrev:h.anglePrev||h.angle,vertices:h.vertices,parts:h.parts||[h],isStatic:h.isStatic,isSleeping:h.isSleeping,parent:h.parent||h}),s.rotate(h.vertices,h.angle,h.position),f.rotate(h.axes,h.angle),u.update(h.bounds,h.vertices,h.velocity),r.set(h,{axes:g.axes||h.axes,area:g.area||h.area,mass:g.mass||h.mass,inertia:g.inertia||h.inertia});var p=h.isStatic?"#14151f":c.choose(["#f19648","#f5d259","#f55a3c","#063e7b","#ececd1"]),m=h.isStatic?"#555":"#ccc",_=h.isStatic&&h.render.fillStyle===null?1:0;h.render.fillStyle=h.render.fillStyle||p,h.render.strokeStyle=h.render.strokeStyle||m,h.render.lineWidth=h.render.lineWidth||_,h.render.sprite.xOffset+=-(h.bounds.min.x-h.position.x)/(h.bounds.max.x-h.bounds.min.x),h.render.sprite.yOffset+=-(h.bounds.min.y-h.position.y)/(h.bounds.max.y-h.bounds.min.y)};r.set=function(h,g,p){var m;typeof g=="string"&&(m=g,g={},g[m]=p);for(m in g)if(Object.prototype.hasOwnProperty.call(g,m))switch(p=g[m],m){case"isStatic":r.setStatic(h,p);break;case"isSleeping":l.set(h,p);break;case"mass":r.setMass(h,p);break;case"density":r.setDensity(h,p);break;case"inertia":r.setInertia(h,p);break;case"vertices":r.setVertices(h,p);break;case"position":r.setPosition(h,p);break;case"angle":r.setAngle(h,p);break;case"velocity":r.setVelocity(h,p);break;case"angularVelocity":r.setAngularVelocity(h,p);break;case"speed":r.setSpeed(h,p);break;case"angularSpeed":r.setAngularSpeed(h,p);break;case"parts":r.setParts(h,p);break;case"centre":r.setCentre(h,p);break;default:h[m]=p}},r.setStatic=function(h,g){for(var p=0;p<h.parts.length;p++){var m=h.parts[p];g?(m.isStatic||(m._original={restitution:m.restitution,friction:m.friction,mass:m.mass,inertia:m.inertia,density:m.density,inverseMass:m.inverseMass,inverseInertia:m.inverseInertia}),m.restitution=0,m.friction=1,m.mass=m.inertia=m.density=1/0,m.inverseMass=m.inverseInertia=0,m.positionPrev.x=m.position.x,m.positionPrev.y=m.position.y,m.anglePrev=m.angle,m.angularVelocity=0,m.speed=0,m.angularSpeed=0,m.motion=0):m._original&&(m.restitution=m._original.restitution,m.friction=m._original.friction,m.mass=m._original.mass,m.inertia=m._original.inertia,m.density=m._original.density,m.inverseMass=m._original.inverseMass,m.inverseInertia=m._original.inverseInertia,m._original=null),m.isStatic=g}},r.setMass=function(h,g){var p=h.inertia/(h.mass/6);h.inertia=p*(g/6),h.inverseInertia=1/h.inertia,h.mass=g,h.inverseMass=1/h.mass,h.density=h.mass/h.area},r.setDensity=function(h,g){r.setMass(h,g*h.area),h.density=g},r.setInertia=function(h,g){h.inertia=g,h.inverseInertia=1/h.inertia},r.setVertices=function(h,g){g[0].body===h?h.vertices=g:h.vertices=s.create(g,h),h.axes=f.fromVertices(h.vertices),h.area=s.area(h.vertices),r.setMass(h,h.density*h.area);var p=s.centre(h.vertices);s.translate(h.vertices,p,-1),r.setInertia(h,r._inertiaScale*s.inertia(h.vertices,h.mass)),s.translate(h.vertices,h.position),u.update(h.bounds,h.vertices,h.velocity)},r.setParts=function(h,g,p){var m;for(g=g.slice(0),h.parts.length=0,h.parts.push(h),h.parent=h,m=0;m<g.length;m++){var _=g[m];_!==h&&(_.parent=h,h.parts.push(_))}if(h.parts.length!==1){if(p=typeof p<"u"?p:!0,p){var x=[];for(m=0;m<g.length;m++)x=x.concat(g[m].vertices);s.clockwiseSort(x);var T=s.hull(x),S=s.centre(T);r.setVertices(h,T),s.translate(h.vertices,S)}var v=r._totalProperties(h);h.area=v.area,h.parent=h,h.position.x=v.centre.x,h.position.y=v.centre.y,h.positionPrev.x=v.centre.x,h.positionPrev.y=v.centre.y,r.setMass(h,v.mass),r.setInertia(h,v.inertia),r.setPosition(h,v.centre)}},r.setCentre=function(h,g,p){p?(h.positionPrev.x+=g.x,h.positionPrev.y+=g.y,h.position.x+=g.x,h.position.y+=g.y):(h.positionPrev.x=g.x-(h.position.x-h.positionPrev.x),h.positionPrev.y=g.y-(h.position.y-h.positionPrev.y),h.position.x=g.x,h.position.y=g.y)},r.setPosition=function(h,g,p){var m=a.sub(g,h.position);p?(h.positionPrev.x=h.position.x,h.positionPrev.y=h.position.y,h.velocity.x=m.x,h.velocity.y=m.y,h.speed=a.magnitude(m)):(h.positionPrev.x+=m.x,h.positionPrev.y+=m.y);for(var _=0;_<h.parts.length;_++){var x=h.parts[_];x.position.x+=m.x,x.position.y+=m.y,s.translate(x.vertices,m),u.update(x.bounds,x.vertices,h.velocity)}},r.setAngle=function(h,g,p){var m=g-h.angle;p?(h.anglePrev=h.angle,h.angularVelocity=m,h.angularSpeed=Math.abs(m)):h.anglePrev+=m;for(var _=0;_<h.parts.length;_++){var x=h.parts[_];x.angle+=m,s.rotate(x.vertices,m,h.position),f.rotate(x.axes,m),u.update(x.bounds,x.vertices,h.velocity),_>0&&a.rotateAbout(x.position,m,h.position,x.position)}},r.setVelocity=function(h,g){var p=h.deltaTime/r._baseDelta;h.positionPrev.x=h.position.x-g.x*p,h.positionPrev.y=h.position.y-g.y*p,h.velocity.x=(h.position.x-h.positionPrev.x)/p,h.velocity.y=(h.position.y-h.positionPrev.y)/p,h.speed=a.magnitude(h.velocity)},r.getVelocity=function(h){var g=r._baseDelta/h.deltaTime;return{x:(h.position.x-h.positionPrev.x)*g,y:(h.position.y-h.positionPrev.y)*g}},r.getSpeed=function(h){return a.magnitude(r.getVelocity(h))},r.setSpeed=function(h,g){r.setVelocity(h,a.mult(a.normalise(r.getVelocity(h)),g))},r.setAngularVelocity=function(h,g){var p=h.deltaTime/r._baseDelta;h.anglePrev=h.angle-g*p,h.angularVelocity=(h.angle-h.anglePrev)/p,h.angularSpeed=Math.abs(h.angularVelocity)},r.getAngularVelocity=function(h){return(h.angle-h.anglePrev)*r._baseDelta/h.deltaTime},r.getAngularSpeed=function(h){return Math.abs(r.getAngularVelocity(h))},r.setAngularSpeed=function(h,g){r.setAngularVelocity(h,c.sign(r.getAngularVelocity(h))*g)},r.translate=function(h,g,p){r.setPosition(h,a.add(h.position,g),p)},r.rotate=function(h,g,p,m){if(!p)r.setAngle(h,h.angle+g,m);else{var _=Math.cos(g),x=Math.sin(g),T=h.position.x-p.x,S=h.position.y-p.y;r.setPosition(h,{x:p.x+(T*_-S*x),y:p.y+(T*x+S*_)},m),r.setAngle(h,h.angle+g,m)}},r.scale=function(h,g,p,m){var _=0,x=0;m=m||h.position;for(var T=0;T<h.parts.length;T++){var S=h.parts[T];s.scale(S.vertices,g,p,m),S.axes=f.fromVertices(S.vertices),S.area=s.area(S.vertices),r.setMass(S,h.density*S.area),s.translate(S.vertices,{x:-S.position.x,y:-S.position.y}),r.setInertia(S,r._inertiaScale*s.inertia(S.vertices,S.mass)),s.translate(S.vertices,{x:S.position.x,y:S.position.y}),T>0&&(_+=S.area,x+=S.inertia),S.position.x=m.x+(S.position.x-m.x)*g,S.position.y=m.y+(S.position.y-m.y)*p,u.update(S.bounds,S.vertices,h.velocity)}h.parts.length>1&&(h.area=_,h.isStatic||(r.setMass(h,h.density*_),r.setInertia(h,x))),h.circleRadius&&(g===p?h.circleRadius*=g:h.circleRadius=null)},r.update=function(h,g){g=(typeof g<"u"?g:1e3/60)*h.timeScale;var p=g*g,m=r._timeCorrection?g/(h.deltaTime||g):1,_=1-h.frictionAir*(g/c._baseDelta),x=(h.position.x-h.positionPrev.x)*m,T=(h.position.y-h.positionPrev.y)*m;h.velocity.x=x*_+h.force.x/h.mass*p,h.velocity.y=T*_+h.force.y/h.mass*p,h.positionPrev.x=h.position.x,h.positionPrev.y=h.position.y,h.position.x+=h.velocity.x,h.position.y+=h.velocity.y,h.deltaTime=g,h.angularVelocity=(h.angle-h.anglePrev)*_*m+h.torque/h.inertia*p,h.anglePrev=h.angle,h.angle+=h.angularVelocity;for(var S=0;S<h.parts.length;S++){var v=h.parts[S];s.translate(v.vertices,h.velocity),S>0&&(v.position.x+=h.velocity.x,v.position.y+=h.velocity.y),h.angularVelocity!==0&&(s.rotate(v.vertices,h.angularVelocity,h.position),f.rotate(v.axes,h.angularVelocity),S>0&&a.rotateAbout(v.position,h.angularVelocity,h.position,v.position)),u.update(v.bounds,v.vertices,h.velocity)}},r.updateVelocities=function(h){var g=r._baseDelta/h.deltaTime,p=h.velocity;p.x=(h.position.x-h.positionPrev.x)*g,p.y=(h.position.y-h.positionPrev.y)*g,h.speed=Math.sqrt(p.x*p.x+p.y*p.y),h.angularVelocity=(h.angle-h.anglePrev)*g,h.angularSpeed=Math.abs(h.angularVelocity)},r.applyForce=function(h,g,p){var m={x:g.x-h.position.x,y:g.y-h.position.y};h.force.x+=p.x,h.force.y+=p.y,h.torque+=m.x*p.y-m.y*p.x},r._totalProperties=function(h){for(var g={mass:0,area:0,inertia:0,centre:{x:0,y:0}},p=h.parts.length===1?0:1;p<h.parts.length;p++){var m=h.parts[p],_=m.mass!==1/0?m.mass:1;g.mass+=_,g.area+=m.area,g.inertia+=m.inertia,g.centre=a.add(g.centre,a.mult(m.position,_))}return g.centre=a.div(g.centre,g.mass),g}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(0);(function(){r.on=function(a,l,c){for(var u=l.split(" "),f,d=0;d<u.length;d++)f=u[d],a.events=a.events||{},a.events[f]=a.events[f]||[],a.events[f].push(c);return c},r.off=function(a,l,c){if(!l){a.events={};return}typeof l=="function"&&(c=l,l=s.keys(a.events).join(" "));for(var u=l.split(" "),f=0;f<u.length;f++){var d=a.events[u[f]],h=[];if(c&&d)for(var g=0;g<d.length;g++)d[g]!==c&&h.push(d[g]);a.events[u[f]]=h}},r.trigger=function(a,l,c){var u,f,d,h,g=a.events;if(g&&s.keys(g).length>0){c||(c={}),u=l.split(" ");for(var p=0;p<u.length;p++)if(f=u[p],d=g[f],d){h=s.clone(c,!1),h.name=f,h.source=a;for(var m=0;m<d.length;m++)d[m].apply(a,[h])}}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(5),a=i(0),l=i(1),c=i(4);(function(){r.create=function(u){return a.extend({id:a.nextId(),type:"composite",parent:null,isModified:!1,bodies:[],constraints:[],composites:[],label:"Composite",plugin:{},cache:{allBodies:null,allConstraints:null,allComposites:null}},u)},r.setModified=function(u,f,d,h){if(u.isModified=f,f&&u.cache&&(u.cache.allBodies=null,u.cache.allConstraints=null,u.cache.allComposites=null),d&&u.parent&&r.setModified(u.parent,f,d,h),h)for(var g=0;g<u.composites.length;g++){var p=u.composites[g];r.setModified(p,f,d,h)}},r.add=function(u,f){var d=[].concat(f);s.trigger(u,"beforeAdd",{object:f});for(var h=0;h<d.length;h++){var g=d[h];switch(g.type){case"body":if(g.parent!==g){a.warn("Composite.add: skipped adding a compound body part (you must add its parent instead)");break}r.addBody(u,g);break;case"constraint":r.addConstraint(u,g);break;case"composite":r.addComposite(u,g);break;case"mouseConstraint":r.addConstraint(u,g.constraint);break}}return s.trigger(u,"afterAdd",{object:f}),u},r.remove=function(u,f,d){var h=[].concat(f);s.trigger(u,"beforeRemove",{object:f});for(var g=0;g<h.length;g++){var p=h[g];switch(p.type){case"body":r.removeBody(u,p,d);break;case"constraint":r.removeConstraint(u,p,d);break;case"composite":r.removeComposite(u,p,d);break;case"mouseConstraint":r.removeConstraint(u,p.constraint);break}}return s.trigger(u,"afterRemove",{object:f}),u},r.addComposite=function(u,f){return u.composites.push(f),f.parent=u,r.setModified(u,!0,!0,!1),u},r.removeComposite=function(u,f,d){var h=a.indexOf(u.composites,f);if(h!==-1){var g=r.allBodies(f);r.removeCompositeAt(u,h);for(var p=0;p<g.length;p++)g[p].sleepCounter=0}if(d)for(var p=0;p<u.composites.length;p++)r.removeComposite(u.composites[p],f,!0);return u},r.removeCompositeAt=function(u,f){return u.composites.splice(f,1),r.setModified(u,!0,!0,!1),u},r.addBody=function(u,f){return u.bodies.push(f),r.setModified(u,!0,!0,!1),u},r.removeBody=function(u,f,d){var h=a.indexOf(u.bodies,f);if(h!==-1&&(r.removeBodyAt(u,h),f.sleepCounter=0),d)for(var g=0;g<u.composites.length;g++)r.removeBody(u.composites[g],f,!0);return u},r.removeBodyAt=function(u,f){return u.bodies.splice(f,1),r.setModified(u,!0,!0,!1),u},r.addConstraint=function(u,f){return u.constraints.push(f),r.setModified(u,!0,!0,!1),u},r.removeConstraint=function(u,f,d){var h=a.indexOf(u.constraints,f);if(h!==-1&&r.removeConstraintAt(u,h),d)for(var g=0;g<u.composites.length;g++)r.removeConstraint(u.composites[g],f,!0);return u},r.removeConstraintAt=function(u,f){return u.constraints.splice(f,1),r.setModified(u,!0,!0,!1),u},r.clear=function(u,f,d){if(d)for(var h=0;h<u.composites.length;h++)r.clear(u.composites[h],f,!0);return f?u.bodies=u.bodies.filter(function(g){return g.isStatic}):u.bodies.length=0,u.constraints.length=0,u.composites.length=0,r.setModified(u,!0,!0,!1),u},r.allBodies=function(u){if(u.cache&&u.cache.allBodies)return u.cache.allBodies;for(var f=[].concat(u.bodies),d=0;d<u.composites.length;d++)f=f.concat(r.allBodies(u.composites[d]));return u.cache&&(u.cache.allBodies=f),f},r.allConstraints=function(u){if(u.cache&&u.cache.allConstraints)return u.cache.allConstraints;for(var f=[].concat(u.constraints),d=0;d<u.composites.length;d++)f=f.concat(r.allConstraints(u.composites[d]));return u.cache&&(u.cache.allConstraints=f),f},r.allComposites=function(u){if(u.cache&&u.cache.allComposites)return u.cache.allComposites;for(var f=[].concat(u.composites),d=0;d<u.composites.length;d++)f=f.concat(r.allComposites(u.composites[d]));return u.cache&&(u.cache.allComposites=f),f},r.get=function(u,f,d){var h,g;switch(d){case"body":h=r.allBodies(u);break;case"constraint":h=r.allConstraints(u);break;case"composite":h=r.allComposites(u).concat(u);break}return h?(g=h.filter(function(p){return p.id.toString()===f.toString()}),g.length===0?null:g[0]):null},r.move=function(u,f,d){return r.remove(u,f),r.add(d,f),u},r.rebase=function(u){for(var f=r.allBodies(u).concat(r.allConstraints(u)).concat(r.allComposites(u)),d=0;d<f.length;d++)f[d].id=a.nextId();return u},r.translate=function(u,f,d){for(var h=d?r.allBodies(u):u.bodies,g=0;g<h.length;g++)c.translate(h[g],f);return u},r.rotate=function(u,f,d,h){for(var g=Math.cos(f),p=Math.sin(f),m=h?r.allBodies(u):u.bodies,_=0;_<m.length;_++){var x=m[_],T=x.position.x-d.x,S=x.position.y-d.y;c.setPosition(x,{x:d.x+(T*g-S*p),y:d.y+(T*p+S*g)}),c.rotate(x,f)}return u},r.scale=function(u,f,d,h,g){for(var p=g?r.allBodies(u):u.bodies,m=0;m<p.length;m++){var _=p[m],x=_.position.x-h.x,T=_.position.y-h.y;c.setPosition(_,{x:h.x+x*f,y:h.y+T*d}),c.scale(_,f,d)}return u},r.bounds=function(u){for(var f=r.allBodies(u),d=[],h=0;h<f.length;h+=1){var g=f[h];d.push(g.bounds.min,g.bounds.max)}return l.create(d)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(4),a=i(5),l=i(0);(function(){r._motionWakeThreshold=.18,r._motionSleepThreshold=.08,r._minBias=.9,r.update=function(c,u){for(var f=u/l._baseDelta,d=r._motionSleepThreshold,h=0;h<c.length;h++){var g=c[h],p=s.getSpeed(g),m=s.getAngularSpeed(g),_=p*p+m*m;if(g.force.x!==0||g.force.y!==0){r.set(g,!1);continue}var x=Math.min(g.motion,_),T=Math.max(g.motion,_);g.motion=r._minBias*x+(1-r._minBias)*T,g.sleepThreshold>0&&g.motion<d?(g.sleepCounter+=1,g.sleepCounter>=g.sleepThreshold/f&&r.set(g,!0)):g.sleepCounter>0&&(g.sleepCounter-=1)}},r.afterCollisions=function(c){for(var u=r._motionSleepThreshold,f=0;f<c.length;f++){var d=c[f];if(d.isActive){var h=d.collision,g=h.bodyA.parent,p=h.bodyB.parent;if(!(g.isSleeping&&p.isSleeping||g.isStatic||p.isStatic)&&(g.isSleeping||p.isSleeping)){var m=g.isSleeping&&!g.isStatic?g:p,_=m===g?p:g;!m.isStatic&&_.motion>u&&r.set(m,!1)}}}},r.set=function(c,u){var f=c.isSleeping;u?(c.isSleeping=!0,c.sleepCounter=c.sleepThreshold,c.positionImpulse.x=0,c.positionImpulse.y=0,c.positionPrev.x=c.position.x,c.positionPrev.y=c.position.y,c.anglePrev=c.angle,c.speed=0,c.angularSpeed=0,c.motion=0,f||a.trigger(c,"sleepStart")):(c.isSleeping=!1,c.sleepCounter=0,f&&a.trigger(c,"sleepEnd"))}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(9);(function(){var l=[],c={overlap:0,axis:null},u={overlap:0,axis:null};r.create=function(f,d){return{pair:null,collided:!1,bodyA:f,bodyB:d,parentA:f.parent,parentB:d.parent,depth:0,normal:{x:0,y:0},tangent:{x:0,y:0},penetration:{x:0,y:0},supports:[null,null],supportCount:0}},r.collides=function(f,d,h){if(r._overlapAxes(c,f.vertices,d.vertices,f.axes),c.overlap<=0||(r._overlapAxes(u,d.vertices,f.vertices,d.axes),u.overlap<=0))return null;var g=h&&h.table[a.id(f,d)],p;g?p=g.collision:(p=r.create(f,d),p.collided=!0,p.bodyA=f.id<d.id?f:d,p.bodyB=f.id<d.id?d:f,p.parentA=p.bodyA.parent,p.parentB=p.bodyB.parent),f=p.bodyA,d=p.bodyB;var m;c.overlap<u.overlap?m=c:m=u;var _=p.normal,x=p.tangent,T=p.penetration,S=p.supports,v=m.overlap,w=m.axis,E=w.x,A=w.y,M=d.position.x-f.position.x,y=d.position.y-f.position.y;E*M+A*y>=0&&(E=-E,A=-A),_.x=E,_.y=A,x.x=-A,x.y=E,T.x=E*v,T.y=A*v,p.depth=v;var b=r._findSupports(f,d,_,1),C=0;if(s.contains(f.vertices,b[0])&&(S[C++]=b[0]),s.contains(f.vertices,b[1])&&(S[C++]=b[1]),C<2){var I=r._findSupports(d,f,_,-1);s.contains(d.vertices,I[0])&&(S[C++]=I[0]),C<2&&s.contains(d.vertices,I[1])&&(S[C++]=I[1])}return C===0&&(S[C++]=b[0]),p.supportCount=C,p},r._overlapAxes=function(f,d,h,g){var p=d.length,m=h.length,_=d[0].x,x=d[0].y,T=h[0].x,S=h[0].y,v=g.length,w=Number.MAX_VALUE,E=0,A,M,y,b,C,I;for(C=0;C<v;C++){var D=g[C],U=D.x,N=D.y,O=_*U+x*N,B=T*U+S*N,Z=O,ie=B;for(I=1;I<p;I+=1)b=d[I].x*U+d[I].y*N,b>Z?Z=b:b<O&&(O=b);for(I=1;I<m;I+=1)b=h[I].x*U+h[I].y*N,b>ie?ie=b:b<B&&(B=b);if(M=Z-B,y=ie-O,A=M<y?M:y,A<w&&(w=A,E=C,A<=0))break}f.axis=g[E],f.overlap=w},r._findSupports=function(f,d,h,g){var p=d.vertices,m=p.length,_=f.position.x,x=f.position.y,T=h.x*g,S=h.y*g,v=p[0],w=v,E=T*(_-w.x)+S*(x-w.y),A,M,y;for(y=1;y<m;y+=1)w=p[y],M=T*(_-w.x)+S*(x-w.y),M<E&&(E=M,v=w);return A=p[(m+v.index-1)%m],E=T*(_-A.x)+S*(x-A.y),w=p[(v.index+1)%m],T*(_-w.x)+S*(x-w.y)<E?(l[0]=v,l[1]=w,l):(l[0]=v,l[1]=A,l)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(16);(function(){r.create=function(a,l){var c=a.bodyA,u=a.bodyB,f={id:r.id(c,u),bodyA:c,bodyB:u,collision:a,contacts:[s.create(),s.create()],contactCount:0,separation:0,isActive:!0,isSensor:c.isSensor||u.isSensor,timeCreated:l,timeUpdated:l,inverseMass:0,friction:0,frictionStatic:0,restitution:0,slop:0};return r.update(f,a,l),f},r.update=function(a,l,c){var u=l.supports,f=l.supportCount,d=a.contacts,h=l.parentA,g=l.parentB;a.isActive=!0,a.timeUpdated=c,a.collision=l,a.separation=l.depth,a.inverseMass=h.inverseMass+g.inverseMass,a.friction=h.friction<g.friction?h.friction:g.friction,a.frictionStatic=h.frictionStatic>g.frictionStatic?h.frictionStatic:g.frictionStatic,a.restitution=h.restitution>g.restitution?h.restitution:g.restitution,a.slop=h.slop>g.slop?h.slop:g.slop,a.contactCount=f,l.pair=a;var p=u[0],m=d[0],_=u[1],x=d[1];(x.vertex===p||m.vertex===_)&&(d[1]=m,d[0]=m=x,x=d[1]),m.vertex=p,x.vertex=_},r.setActive=function(a,l,c){l?(a.isActive=!0,a.timeUpdated=c):(a.isActive=!1,a.contactCount=0)},r.id=function(a,l){return a.id<l.id?a.id.toString(36)+":"+l.id.toString(36):l.id.toString(36)+":"+a.id.toString(36)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(2),l=i(7),c=i(1),u=i(11),f=i(0);(function(){r._warming=.4,r._torqueDampen=1,r._minLength=1e-6,r.create=function(d){var h=d;h.bodyA&&!h.pointA&&(h.pointA={x:0,y:0}),h.bodyB&&!h.pointB&&(h.pointB={x:0,y:0});var g=h.bodyA?a.add(h.bodyA.position,h.pointA):h.pointA,p=h.bodyB?a.add(h.bodyB.position,h.pointB):h.pointB,m=a.magnitude(a.sub(g,p));h.length=typeof h.length<"u"?h.length:m,h.id=h.id||f.nextId(),h.label=h.label||"Constraint",h.type="constraint",h.stiffness=h.stiffness||(h.length>0?1:.7),h.damping=h.damping||0,h.angularStiffness=h.angularStiffness||0,h.angleA=h.bodyA?h.bodyA.angle:h.angleA,h.angleB=h.bodyB?h.bodyB.angle:h.angleB,h.plugin={};var _={visible:!0,lineWidth:2,strokeStyle:"#ffffff",type:"line",anchors:!0};return h.length===0&&h.stiffness>.1?(_.type="pin",_.anchors=!1):h.stiffness<.9&&(_.type="spring"),h.render=f.extend(_,h.render),h},r.preSolveAll=function(d){for(var h=0;h<d.length;h+=1){var g=d[h],p=g.constraintImpulse;g.isStatic||p.x===0&&p.y===0&&p.angle===0||(g.position.x+=p.x,g.position.y+=p.y,g.angle+=p.angle)}},r.solveAll=function(d,h){for(var g=f.clamp(h/f._baseDelta,0,1),p=0;p<d.length;p+=1){var m=d[p],_=!m.bodyA||m.bodyA&&m.bodyA.isStatic,x=!m.bodyB||m.bodyB&&m.bodyB.isStatic;(_||x)&&r.solve(d[p],g)}for(p=0;p<d.length;p+=1)m=d[p],_=!m.bodyA||m.bodyA&&m.bodyA.isStatic,x=!m.bodyB||m.bodyB&&m.bodyB.isStatic,!_&&!x&&r.solve(d[p],g)},r.solve=function(d,h){var g=d.bodyA,p=d.bodyB,m=d.pointA,_=d.pointB;if(!(!g&&!p)){g&&!g.isStatic&&(a.rotate(m,g.angle-d.angleA,m),d.angleA=g.angle),p&&!p.isStatic&&(a.rotate(_,p.angle-d.angleB,_),d.angleB=p.angle);var x=m,T=_;if(g&&(x=a.add(g.position,m)),p&&(T=a.add(p.position,_)),!(!x||!T)){var S=a.sub(x,T),v=a.magnitude(S);v<r._minLength&&(v=r._minLength);var w=(v-d.length)/v,E=d.stiffness>=1||d.length===0,A=E?d.stiffness*h:d.stiffness*h*h,M=d.damping*h,y=a.mult(S,w*A),b=(g?g.inverseMass:0)+(p?p.inverseMass:0),C=(g?g.inverseInertia:0)+(p?p.inverseInertia:0),I=b+C,D,U,N,O,B;if(M>0){var Z=a.create();N=a.div(S,v),B=a.sub(p&&a.sub(p.position,p.positionPrev)||Z,g&&a.sub(g.position,g.positionPrev)||Z),O=a.dot(N,B)}g&&!g.isStatic&&(U=g.inverseMass/b,g.constraintImpulse.x-=y.x*U,g.constraintImpulse.y-=y.y*U,g.position.x-=y.x*U,g.position.y-=y.y*U,M>0&&(g.positionPrev.x-=M*N.x*O*U,g.positionPrev.y-=M*N.y*O*U),D=a.cross(m,y)/I*r._torqueDampen*g.inverseInertia*(1-d.angularStiffness),g.constraintImpulse.angle-=D,g.angle-=D),p&&!p.isStatic&&(U=p.inverseMass/b,p.constraintImpulse.x+=y.x*U,p.constraintImpulse.y+=y.y*U,p.position.x+=y.x*U,p.position.y+=y.y*U,M>0&&(p.positionPrev.x+=M*N.x*O*U,p.positionPrev.y+=M*N.y*O*U),D=a.cross(_,y)/I*r._torqueDampen*p.inverseInertia*(1-d.angularStiffness),p.constraintImpulse.angle+=D,p.angle+=D)}}},r.postSolveAll=function(d){for(var h=0;h<d.length;h++){var g=d[h],p=g.constraintImpulse;if(!(g.isStatic||p.x===0&&p.y===0&&p.angle===0)){l.set(g,!1);for(var m=0;m<g.parts.length;m++){var _=g.parts[m];s.translate(_.vertices,p),m>0&&(_.position.x+=p.x,_.position.y+=p.y),p.angle!==0&&(s.rotate(_.vertices,p.angle,g.position),u.rotate(_.axes,p.angle),m>0&&a.rotateAbout(_.position,p.angle,g.position,_.position)),c.update(_.bounds,_.vertices,g.velocity)}p.angle*=r._warming,p.x*=r._warming,p.y*=r._warming}}},r.pointAWorld=function(d){return{x:(d.bodyA?d.bodyA.position.x:0)+(d.pointA?d.pointA.x:0),y:(d.bodyA?d.bodyA.position.y:0)+(d.pointA?d.pointA.y:0)}},r.pointBWorld=function(d){return{x:(d.bodyB?d.bodyB.position.x:0)+(d.pointB?d.pointB.x:0),y:(d.bodyB?d.bodyB.position.y:0)+(d.pointB?d.pointB.y:0)}},r.currentLength=function(d){var h=(d.bodyA?d.bodyA.position.x:0)+(d.pointA?d.pointA.x:0),g=(d.bodyA?d.bodyA.position.y:0)+(d.pointA?d.pointA.y:0),p=(d.bodyB?d.bodyB.position.x:0)+(d.pointB?d.pointB.x:0),m=(d.bodyB?d.bodyB.position.y:0)+(d.pointB?d.pointB.y:0),_=h-p,x=g-m;return Math.sqrt(_*_+x*x)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(2),a=i(0);(function(){r.fromVertices=function(l){for(var c={},u=0;u<l.length;u++){var f=(u+1)%l.length,d=s.normalise({x:l[f].y-l[u].y,y:l[u].x-l[f].x}),h=d.y===0?1/0:d.x/d.y;h=h.toFixed(3).toString(),c[h]=d}return a.values(c)},r.rotate=function(l,c){if(c!==0)for(var u=Math.cos(c),f=Math.sin(c),d=0;d<l.length;d++){var h=l[d],g;g=h.x*u-h.y*f,h.y=h.x*f+h.y*u,h.x=g}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(0),l=i(4),c=i(1),u=i(2);(function(){r.rectangle=function(f,d,h,g,p){p=p||{};var m={label:"Rectangle Body",position:{x:f,y:d},vertices:s.fromPath("L 0 0 L "+h+" 0 L "+h+" "+g+" L 0 "+g)};if(p.chamfer){var _=p.chamfer;m.vertices=s.chamfer(m.vertices,_.radius,_.quality,_.qualityMin,_.qualityMax),delete p.chamfer}return l.create(a.extend({},m,p))},r.trapezoid=function(f,d,h,g,p,m){m=m||{},p>=1&&a.warn("Bodies.trapezoid: slope parameter must be < 1."),p*=.5;var _=(1-p*2)*h,x=h*p,T=x+_,S=T+x,v;p<.5?v="L 0 0 L "+x+" "+-g+" L "+T+" "+-g+" L "+S+" 0":v="L 0 0 L "+T+" "+-g+" L "+S+" 0";var w={label:"Trapezoid Body",position:{x:f,y:d},vertices:s.fromPath(v)};if(m.chamfer){var E=m.chamfer;w.vertices=s.chamfer(w.vertices,E.radius,E.quality,E.qualityMin,E.qualityMax),delete m.chamfer}return l.create(a.extend({},w,m))},r.circle=function(f,d,h,g,p){g=g||{};var m={label:"Circle Body",circleRadius:h};p=p||25;var _=Math.ceil(Math.max(10,Math.min(p,h)));return _%2===1&&(_+=1),r.polygon(f,d,_,h,a.extend({},m,g))},r.polygon=function(f,d,h,g,p){if(p=p||{},h<3)return r.circle(f,d,g,p);for(var m=2*Math.PI/h,_="",x=m*.5,T=0;T<h;T+=1){var S=x+T*m,v=Math.cos(S)*g,w=Math.sin(S)*g;_+="L "+v.toFixed(3)+" "+w.toFixed(3)+" "}var E={label:"Polygon Body",position:{x:f,y:d},vertices:s.fromPath(_)};if(p.chamfer){var A=p.chamfer;E.vertices=s.chamfer(E.vertices,A.radius,A.quality,A.qualityMin,A.qualityMax),delete p.chamfer}return l.create(a.extend({},E,p))},r.fromVertices=function(f,d,h,g,p,m,_,x){var T=a.getDecomp(),S,v,w,E,A,M,y,b,C,I,D;for(S=!!(T&&T.quickDecomp),g=g||{},w=[],p=typeof p<"u"?p:!1,m=typeof m<"u"?m:.01,_=typeof _<"u"?_:10,x=typeof x<"u"?x:.01,a.isArray(h[0])||(h=[h]),I=0;I<h.length;I+=1)if(M=h[I],E=s.isConvex(M),A=!E,A&&!S&&a.warnOnce("Bodies.fromVertices: Install the 'poly-decomp' library and use Common.setDecomp or provide 'decomp' as a global to decompose concave vertices."),E||!S)E?M=s.clockwiseSort(M):M=s.hull(M),w.push({position:{x:f,y:d},vertices:M});else{var U=M.map(function($){return[$.x,$.y]});T.makeCCW(U),m!==!1&&T.removeCollinearPoints(U,m),x!==!1&&T.removeDuplicatePoints&&T.removeDuplicatePoints(U,x);var N=T.quickDecomp(U);for(y=0;y<N.length;y++){var O=N[y],B=O.map(function($){return{x:$[0],y:$[1]}});_>0&&s.area(B)<_||w.push({position:s.centre(B),vertices:B})}}for(y=0;y<w.length;y++)w[y]=l.create(a.extend(w[y],g));if(p){var Z=5;for(y=0;y<w.length;y++){var ie=w[y];for(b=y+1;b<w.length;b++){var oe=w[b];if(c.overlaps(ie.bounds,oe.bounds)){var ue=ie.vertices,ee=oe.vertices;for(C=0;C<ie.vertices.length;C++)for(D=0;D<oe.vertices.length;D++){var G=u.magnitudeSquared(u.sub(ue[(C+1)%ue.length],ee[D])),K=u.magnitudeSquared(u.sub(ue[C],ee[(D+1)%ee.length]));G<Z&&K<Z&&(ue[C].isInternal=!0,ee[D].isInternal=!0)}}}}}return w.length>1?(v=l.create(a.extend({parts:w.slice(0)},g)),l.setPosition(v,{x:f,y:d}),v):w[0]}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(0),a=i(8);(function(){r.create=function(l){var c={bodies:[],collisions:[],pairs:null};return s.extend(c,l)},r.setBodies=function(l,c){l.bodies=c.slice(0)},r.clear=function(l){l.bodies=[],l.collisions=[]},r.collisions=function(l){var c=l.pairs,u=l.bodies,f=u.length,d=r.canCollide,h=a.collides,g=l.collisions,p=0,m,_;for(u.sort(r._compareBoundsX),m=0;m<f;m++){var x=u[m],T=x.bounds,S=x.bounds.max.x,v=x.bounds.max.y,w=x.bounds.min.y,E=x.isStatic||x.isSleeping,A=x.parts.length,M=A===1;for(_=m+1;_<f;_++){var y=u[_],b=y.bounds;if(b.min.x>S)break;if(!(v<b.min.y||w>b.max.y)&&!(E&&(y.isStatic||y.isSleeping))&&d(x.collisionFilter,y.collisionFilter)){var C=y.parts.length;if(M&&C===1){var I=h(x,y,c);I&&(g[p++]=I)}else for(var D=A>1?1:0,U=C>1?1:0,N=D;N<A;N++)for(var O=x.parts[N],T=O.bounds,B=U;B<C;B++){var Z=y.parts[B],b=Z.bounds;if(!(T.min.x>b.max.x||T.max.x<b.min.x||T.max.y<b.min.y||T.min.y>b.max.y)){var I=h(O,Z,c);I&&(g[p++]=I)}}}}}return g.length!==p&&(g.length=p),g},r.canCollide=function(l,c){return l.group===c.group&&l.group!==0?l.group>0:(l.mask&c.category)!==0&&(c.mask&l.category)!==0},r._compareBoundsX=function(l,c){return l.bounds.min.x-c.bounds.min.x}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(0);(function(){r.create=function(a){var l={};return a||s.log("Mouse.create: element was undefined, defaulting to document.body","warn"),l.element=a||document.body,l.absolute={x:0,y:0},l.position={x:0,y:0},l.mousedownPosition={x:0,y:0},l.mouseupPosition={x:0,y:0},l.offset={x:0,y:0},l.scale={x:1,y:1},l.wheelDelta=0,l.button=-1,l.pixelRatio=parseInt(l.element.getAttribute("data-pixel-ratio"),10)||1,l.sourceEvents={mousemove:null,mousedown:null,mouseup:null,mousewheel:null},l.mousemove=function(c){var u=r._getRelativeMousePosition(c,l.element,l.pixelRatio),f=c.changedTouches;f&&(l.button=0,c.preventDefault()),l.absolute.x=u.x,l.absolute.y=u.y,l.position.x=l.absolute.x*l.scale.x+l.offset.x,l.position.y=l.absolute.y*l.scale.y+l.offset.y,l.sourceEvents.mousemove=c},l.mousedown=function(c){var u=r._getRelativeMousePosition(c,l.element,l.pixelRatio),f=c.changedTouches;f?(l.button=0,c.preventDefault()):l.button=c.button,l.absolute.x=u.x,l.absolute.y=u.y,l.position.x=l.absolute.x*l.scale.x+l.offset.x,l.position.y=l.absolute.y*l.scale.y+l.offset.y,l.mousedownPosition.x=l.position.x,l.mousedownPosition.y=l.position.y,l.sourceEvents.mousedown=c},l.mouseup=function(c){var u=r._getRelativeMousePosition(c,l.element,l.pixelRatio),f=c.changedTouches;f&&c.preventDefault(),l.button=-1,l.absolute.x=u.x,l.absolute.y=u.y,l.position.x=l.absolute.x*l.scale.x+l.offset.x,l.position.y=l.absolute.y*l.scale.y+l.offset.y,l.mouseupPosition.x=l.position.x,l.mouseupPosition.y=l.position.y,l.sourceEvents.mouseup=c},l.mousewheel=function(c){l.wheelDelta=Math.max(-1,Math.min(1,c.wheelDelta||-c.detail)),c.preventDefault(),l.sourceEvents.mousewheel=c},r.setElement(l,l.element),l},r.setElement=function(a,l){a.element=l,l.addEventListener("mousemove",a.mousemove,{passive:!0}),l.addEventListener("mousedown",a.mousedown,{passive:!0}),l.addEventListener("mouseup",a.mouseup,{passive:!0}),l.addEventListener("wheel",a.mousewheel,{passive:!1}),l.addEventListener("touchmove",a.mousemove,{passive:!1}),l.addEventListener("touchstart",a.mousedown,{passive:!1}),l.addEventListener("touchend",a.mouseup,{passive:!1})},r.clearSourceEvents=function(a){a.sourceEvents.mousemove=null,a.sourceEvents.mousedown=null,a.sourceEvents.mouseup=null,a.sourceEvents.mousewheel=null,a.wheelDelta=0},r.setOffset=function(a,l){a.offset.x=l.x,a.offset.y=l.y,a.position.x=a.absolute.x*a.scale.x+a.offset.x,a.position.y=a.absolute.y*a.scale.y+a.offset.y},r.setScale=function(a,l){a.scale.x=l.x,a.scale.y=l.y,a.position.x=a.absolute.x*a.scale.x+a.offset.x,a.position.y=a.absolute.y*a.scale.y+a.offset.y},r._getRelativeMousePosition=function(a,l,c){var u=l.getBoundingClientRect(),f=document.documentElement||document.body.parentNode||document.body,d=window.pageXOffset!==void 0?window.pageXOffset:f.scrollLeft,h=window.pageYOffset!==void 0?window.pageYOffset:f.scrollTop,g=a.changedTouches,p,m;return g?(p=g[0].pageX-u.left-d,m=g[0].pageY-u.top-h):(p=a.pageX-u.left-d,m=a.pageY-u.top-h),{x:p/(l.clientWidth/(l.width||l.clientWidth)*c),y:m/(l.clientHeight/(l.height||l.clientHeight)*c)}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(0);(function(){r._registry={},r.register=function(a){if(r.isPlugin(a)||s.warn("Plugin.register:",r.toString(a),"does not implement all required fields."),a.name in r._registry){var l=r._registry[a.name],c=r.versionParse(a.version).number,u=r.versionParse(l.version).number;c>u?(s.warn("Plugin.register:",r.toString(l),"was upgraded to",r.toString(a)),r._registry[a.name]=a):c<u?s.warn("Plugin.register:",r.toString(l),"can not be downgraded to",r.toString(a)):a!==l&&s.warn("Plugin.register:",r.toString(a),"is already registered to different plugin object")}else r._registry[a.name]=a;return a},r.resolve=function(a){return r._registry[r.dependencyParse(a).name]},r.toString=function(a){return typeof a=="string"?a:(a.name||"anonymous")+"@"+(a.version||a.range||"0.0.0")},r.isPlugin=function(a){return a&&a.name&&a.version&&a.install},r.isUsed=function(a,l){return a.used.indexOf(l)>-1},r.isFor=function(a,l){var c=a.for&&r.dependencyParse(a.for);return!a.for||l.name===c.name&&r.versionSatisfies(l.version,c.range)},r.use=function(a,l){if(a.uses=(a.uses||[]).concat(l||[]),a.uses.length===0){s.warn("Plugin.use:",r.toString(a),"does not specify any dependencies to install.");return}for(var c=r.dependencies(a),u=s.topologicalSort(c),f=[],d=0;d<u.length;d+=1)if(u[d]!==a.name){var h=r.resolve(u[d]);if(!h){f.push("❌ "+u[d]);continue}r.isUsed(a,h.name)||(r.isFor(h,a)||(s.warn("Plugin.use:",r.toString(h),"is for",h.for,"but installed on",r.toString(a)+"."),h._warned=!0),h.install?h.install(a):(s.warn("Plugin.use:",r.toString(h),"does not specify an install function."),h._warned=!0),h._warned?(f.push("🔶 "+r.toString(h)),delete h._warned):f.push("✅ "+r.toString(h)),a.used.push(h.name))}f.length>0&&s.info(f.join("  "))},r.dependencies=function(a,l){var c=r.dependencyParse(a),u=c.name;if(l=l||{},!(u in l)){a=r.resolve(a)||a,l[u]=s.map(a.uses||[],function(d){r.isPlugin(d)&&r.register(d);var h=r.dependencyParse(d),g=r.resolve(d);return g&&!r.versionSatisfies(g.version,h.range)?(s.warn("Plugin.dependencies:",r.toString(g),"does not satisfy",r.toString(h),"used by",r.toString(c)+"."),g._warned=!0,a._warned=!0):g||(s.warn("Plugin.dependencies:",r.toString(d),"used by",r.toString(c),"could not be resolved."),a._warned=!0),h.name});for(var f=0;f<l[u].length;f+=1)r.dependencies(l[u][f],l);return l}},r.dependencyParse=function(a){if(s.isString(a)){var l=/^[\w-]+(@(\*|[\^~]?\d+\.\d+\.\d+(-[0-9A-Za-z-+]+)?))?$/;return l.test(a)||s.warn("Plugin.dependencyParse:",a,"is not a valid dependency string."),{name:a.split("@")[0],range:a.split("@")[1]||"*"}}return{name:a.name,range:a.range||a.version}},r.versionParse=function(a){var l=/^(\*)|(\^|~|>=|>)?\s*((\d+)\.(\d+)\.(\d+))(-[0-9A-Za-z-+]+)?$/;l.test(a)||s.warn("Plugin.versionParse:",a,"is not a valid version or range.");var c=l.exec(a),u=Number(c[4]),f=Number(c[5]),d=Number(c[6]);return{isRange:!!(c[1]||c[2]),version:c[3],range:a,operator:c[1]||c[2]||"",major:u,minor:f,patch:d,parts:[u,f,d],prerelease:c[7],number:u*1e8+f*1e4+d}},r.versionSatisfies=function(a,l){l=l||"*";var c=r.versionParse(l),u=r.versionParse(a);if(c.isRange){if(c.operator==="*"||a==="*")return!0;if(c.operator===">")return u.number>c.number;if(c.operator===">=")return u.number>=c.number;if(c.operator==="~")return u.major===c.major&&u.minor===c.minor&&u.patch>=c.patch;if(c.operator==="^")return c.major>0?u.major===c.major&&u.number>=c.number:c.minor>0?u.minor===c.minor&&u.patch>=c.patch:u.patch===c.patch}return a===l||a==="*"}})()}),(function(t,n){var i={};t.exports=i,(function(){i.create=function(r){return{vertex:r,normalImpulse:0,tangentImpulse:0}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(7),a=i(18),l=i(13),c=i(19),u=i(5),f=i(6),d=i(10),h=i(0),g=i(4);(function(){r._deltaMax=1e3/60,r.create=function(p){p=p||{};var m={positionIterations:6,velocityIterations:4,constraintIterations:2,enableSleeping:!1,events:[],plugin:{},gravity:{x:0,y:1,scale:.001},timing:{timestamp:0,timeScale:1,lastDelta:0,lastElapsed:0,lastUpdatesPerFrame:0}},_=h.extend(m,p);return _.world=p.world||f.create({label:"World"}),_.pairs=p.pairs||c.create(),_.detector=p.detector||l.create(),_.detector.pairs=_.pairs,_.grid={buckets:[]},_.world.gravity=_.gravity,_.broadphase=_.grid,_.metrics={},_},r.update=function(p,m){var _=h.now(),x=p.world,T=p.detector,S=p.pairs,v=p.timing,w=v.timestamp,E;m>r._deltaMax&&h.warnOnce("Matter.Engine.update: delta argument is recommended to be less than or equal to",r._deltaMax.toFixed(3),"ms."),m=typeof m<"u"?m:h._baseDelta,m*=v.timeScale,v.timestamp+=m,v.lastDelta=m;var A={timestamp:v.timestamp,delta:m};u.trigger(p,"beforeUpdate",A);var M=f.allBodies(x),y=f.allConstraints(x);for(x.isModified&&(l.setBodies(T,M),f.setModified(x,!1,!1,!0)),p.enableSleeping&&s.update(M,m),r._bodiesApplyGravity(M,p.gravity),m>0&&r._bodiesUpdate(M,m),u.trigger(p,"beforeSolve",A),d.preSolveAll(M),E=0;E<p.constraintIterations;E++)d.solveAll(y,m);d.postSolveAll(M);var b=l.collisions(T);c.update(S,b,w),p.enableSleeping&&s.afterCollisions(S.list),S.collisionStart.length>0&&u.trigger(p,"collisionStart",{pairs:S.collisionStart,timestamp:v.timestamp,delta:m});var C=h.clamp(20/p.positionIterations,0,1);for(a.preSolvePosition(S.list),E=0;E<p.positionIterations;E++)a.solvePosition(S.list,m,C);for(a.postSolvePosition(M),d.preSolveAll(M),E=0;E<p.constraintIterations;E++)d.solveAll(y,m);for(d.postSolveAll(M),a.preSolveVelocity(S.list),E=0;E<p.velocityIterations;E++)a.solveVelocity(S.list,m);return r._bodiesUpdateVelocities(M),S.collisionActive.length>0&&u.trigger(p,"collisionActive",{pairs:S.collisionActive,timestamp:v.timestamp,delta:m}),S.collisionEnd.length>0&&u.trigger(p,"collisionEnd",{pairs:S.collisionEnd,timestamp:v.timestamp,delta:m}),r._bodiesClearForces(M),u.trigger(p,"afterUpdate",A),p.timing.lastElapsed=h.now()-_,p},r.merge=function(p,m){if(h.extend(p,m),m.world){p.world=m.world,r.clear(p);for(var _=f.allBodies(p.world),x=0;x<_.length;x++){var T=_[x];s.set(T,!1),T.id=h.nextId()}}},r.clear=function(p){c.clear(p.pairs),l.clear(p.detector)},r._bodiesClearForces=function(p){for(var m=p.length,_=0;_<m;_++){var x=p[_];x.force.x=0,x.force.y=0,x.torque=0}},r._bodiesApplyGravity=function(p,m){var _=typeof m.scale<"u"?m.scale:.001,x=p.length;if(!(m.x===0&&m.y===0||_===0))for(var T=0;T<x;T++){var S=p[T];S.isStatic||S.isSleeping||(S.force.y+=S.mass*m.y*_,S.force.x+=S.mass*m.x*_)}},r._bodiesUpdate=function(p,m){for(var _=p.length,x=0;x<_;x++){var T=p[x];T.isStatic||T.isSleeping||g.update(T,m)}},r._bodiesUpdateVelocities=function(p){for(var m=p.length,_=0;_<m;_++)g.updateVelocities(p[_])}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(0),l=i(1);(function(){r._restingThresh=2,r._restingThreshTangent=Math.sqrt(6),r._positionDampen=.9,r._positionWarming=.8,r._frictionNormalMultiplier=5,r._frictionMaxStatic=Number.MAX_VALUE,r.preSolvePosition=function(c){var u,f,d,h=c.length;for(u=0;u<h;u++)f=c[u],f.isActive&&(d=f.contactCount,f.collision.parentA.totalContacts+=d,f.collision.parentB.totalContacts+=d)},r.solvePosition=function(c,u,f){var d,h,g,p,m,_,x,T,S=r._positionDampen*(f||1),v=a.clamp(u/a._baseDelta,0,1),w=c.length;for(d=0;d<w;d++)h=c[d],!(!h.isActive||h.isSensor)&&(g=h.collision,p=g.parentA,m=g.parentB,_=g.normal,h.separation=g.depth+_.x*(m.positionImpulse.x-p.positionImpulse.x)+_.y*(m.positionImpulse.y-p.positionImpulse.y));for(d=0;d<w;d++)h=c[d],!(!h.isActive||h.isSensor)&&(g=h.collision,p=g.parentA,m=g.parentB,_=g.normal,T=h.separation-h.slop*v,(p.isStatic||m.isStatic)&&(T*=2),p.isStatic||p.isSleeping||(x=S/p.totalContacts,p.positionImpulse.x+=_.x*T*x,p.positionImpulse.y+=_.y*T*x),m.isStatic||m.isSleeping||(x=S/m.totalContacts,m.positionImpulse.x-=_.x*T*x,m.positionImpulse.y-=_.y*T*x))},r.postSolvePosition=function(c){for(var u=r._positionWarming,f=c.length,d=s.translate,h=l.update,g=0;g<f;g++){var p=c[g],m=p.positionImpulse,_=m.x,x=m.y,T=p.velocity;if(p.totalContacts=0,_!==0||x!==0){for(var S=0;S<p.parts.length;S++){var v=p.parts[S];d(v.vertices,m),h(v.bounds,v.vertices,T),v.position.x+=_,v.position.y+=x}p.positionPrev.x+=_,p.positionPrev.y+=x,_*T.x+x*T.y<0?(m.x=0,m.y=0):(m.x*=u,m.y*=u)}}},r.preSolveVelocity=function(c){var u=c.length,f,d;for(f=0;f<u;f++){var h=c[f];if(!(!h.isActive||h.isSensor)){var g=h.contacts,p=h.contactCount,m=h.collision,_=m.parentA,x=m.parentB,T=m.normal,S=m.tangent;for(d=0;d<p;d++){var v=g[d],w=v.vertex,E=v.normalImpulse,A=v.tangentImpulse;if(E!==0||A!==0){var M=T.x*E+S.x*A,y=T.y*E+S.y*A;_.isStatic||_.isSleeping||(_.positionPrev.x+=M*_.inverseMass,_.positionPrev.y+=y*_.inverseMass,_.anglePrev+=_.inverseInertia*((w.x-_.position.x)*y-(w.y-_.position.y)*M)),x.isStatic||x.isSleeping||(x.positionPrev.x-=M*x.inverseMass,x.positionPrev.y-=y*x.inverseMass,x.anglePrev-=x.inverseInertia*((w.x-x.position.x)*y-(w.y-x.position.y)*M))}}}}},r.solveVelocity=function(c,u){var f=u/a._baseDelta,d=f*f,h=d*f,g=-r._restingThresh*f,p=r._restingThreshTangent,m=r._frictionNormalMultiplier*f,_=r._frictionMaxStatic,x=c.length,T,S,v,w;for(v=0;v<x;v++){var E=c[v];if(!(!E.isActive||E.isSensor)){var A=E.collision,M=A.parentA,y=A.parentB,b=A.normal.x,C=A.normal.y,I=A.tangent.x,D=A.tangent.y,U=E.inverseMass,N=E.friction*E.frictionStatic*m,O=E.contacts,B=E.contactCount,Z=1/B,ie=M.position.x-M.positionPrev.x,oe=M.position.y-M.positionPrev.y,ue=M.angle-M.anglePrev,ee=y.position.x-y.positionPrev.x,G=y.position.y-y.positionPrev.y,K=y.angle-y.anglePrev;for(w=0;w<B;w++){var $=O[w],te=$.vertex,re=te.x-M.position.x,ce=te.y-M.position.y,he=te.x-y.position.x,De=te.y-y.position.y,we=ie-ce*ue,qe=oe+re*ue,F=ee-De*K,It=G+he*K,ze=we-F,Ve=qe-It,Te=b*ze+C*Ve,Ge=I*ze+D*Ve,Me=E.separation+Te,L=Math.min(Me,1);L=Me<0?0:L;var R=L*N;Ge<-R||Ge>R?(S=Ge>0?Ge:-Ge,T=E.friction*(Ge>0?1:-1)*h,T<-S?T=-S:T>S&&(T=S)):(T=Ge,S=_);var W=re*C-ce*b,J=he*C-De*b,ne=Z/(U+M.inverseInertia*W*W+y.inverseInertia*J*J),j=(1+E.restitution)*Te*ne;if(T*=ne,Te<g)$.normalImpulse=0;else{var Ee=$.normalImpulse;$.normalImpulse+=j,$.normalImpulse>0&&($.normalImpulse=0),j=$.normalImpulse-Ee}if(Ge<-p||Ge>p)$.tangentImpulse=0;else{var fe=$.tangentImpulse;$.tangentImpulse+=T,$.tangentImpulse<-S&&($.tangentImpulse=-S),$.tangentImpulse>S&&($.tangentImpulse=S),T=$.tangentImpulse-fe}var ge=b*j+I*T,He=C*j+D*T;M.isStatic||M.isSleeping||(M.positionPrev.x+=ge*M.inverseMass,M.positionPrev.y+=He*M.inverseMass,M.anglePrev+=(re*He-ce*ge)*M.inverseInertia),y.isStatic||y.isSleeping||(y.positionPrev.x-=ge*y.inverseMass,y.positionPrev.y-=He*y.inverseMass,y.anglePrev-=(he*He-De*ge)*y.inverseInertia)}}}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(9),a=i(0);(function(){r.create=function(l){return a.extend({table:{},list:[],collisionStart:[],collisionActive:[],collisionEnd:[]},l)},r.update=function(l,c,u){var f=s.update,d=s.create,h=s.setActive,g=l.table,p=l.list,m=p.length,_=m,x=l.collisionStart,T=l.collisionEnd,S=l.collisionActive,v=c.length,w=0,E=0,A=0,M,y,b;for(b=0;b<v;b++)M=c[b],y=M.pair,y?(y.isActive&&(S[A++]=y),f(y,M,u)):(y=d(M,u),g[y.id]=y,x[w++]=y,p[_++]=y);for(_=0,m=p.length,b=0;b<m;b++)y=p[b],y.timeUpdated>=u?p[_++]=y:(h(y,!1,u),y.collision.bodyA.sleepCounter>0&&y.collision.bodyB.sleepCounter>0?p[_++]=y:(T[E++]=y,delete g[y.id]));p.length!==_&&(p.length=_),x.length!==w&&(x.length=w),T.length!==E&&(T.length=E),S.length!==A&&(S.length=A)},r.clear=function(l){return l.table={},l.list.length=0,l.collisionStart.length=0,l.collisionActive.length=0,l.collisionEnd.length=0,l}})()}),(function(t,n,i){var r=t.exports=i(21);r.Axes=i(11),r.Bodies=i(12),r.Body=i(4),r.Bounds=i(1),r.Collision=i(8),r.Common=i(0),r.Composite=i(6),r.Composites=i(22),r.Constraint=i(10),r.Contact=i(16),r.Detector=i(13),r.Engine=i(17),r.Events=i(5),r.Grid=i(23),r.Mouse=i(14),r.MouseConstraint=i(24),r.Pair=i(9),r.Pairs=i(19),r.Plugin=i(15),r.Query=i(25),r.Render=i(26),r.Resolver=i(18),r.Runner=i(27),r.SAT=i(28),r.Sleeping=i(7),r.Svg=i(29),r.Vector=i(2),r.Vertices=i(3),r.World=i(30),r.Engine.run=r.Runner.run,r.Common.deprecated(r.Engine,"run","Engine.run ➤ use Matter.Runner.run(engine) instead")}),(function(t,n,i){var r={};t.exports=r;var s=i(15),a=i(0);(function(){r.name="matter-js",r.version="0.20.0",r.uses=[],r.used=[],r.use=function(){s.use(r,Array.prototype.slice.call(arguments))},r.before=function(l,c){return l=l.replace(/^Matter./,""),a.chainPathBefore(r,l,c)},r.after=function(l,c){return l=l.replace(/^Matter./,""),a.chainPathAfter(r,l,c)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(6),a=i(10),l=i(0),c=i(4),u=i(12),f=l.deprecated;(function(){r.stack=function(d,h,g,p,m,_,x){for(var T=s.create({label:"Stack"}),S=d,v=h,w,E=0,A=0;A<p;A++){for(var M=0,y=0;y<g;y++){var b=x(S,v,y,A,w,E);if(b){var C=b.bounds.max.y-b.bounds.min.y,I=b.bounds.max.x-b.bounds.min.x;C>M&&(M=C),c.translate(b,{x:I*.5,y:C*.5}),S=b.bounds.max.x+m,s.addBody(T,b),w=b,E+=1}else S+=m}v+=M+_,S=d}return T},r.chain=function(d,h,g,p,m,_){for(var x=d.bodies,T=1;T<x.length;T++){var S=x[T-1],v=x[T],w=S.bounds.max.y-S.bounds.min.y,E=S.bounds.max.x-S.bounds.min.x,A=v.bounds.max.y-v.bounds.min.y,M=v.bounds.max.x-v.bounds.min.x,y={bodyA:S,pointA:{x:E*h,y:w*g},bodyB:v,pointB:{x:M*p,y:A*m}},b=l.extend(y,_);s.addConstraint(d,a.create(b))}return d.label+=" Chain",d},r.mesh=function(d,h,g,p,m){var _=d.bodies,x,T,S,v,w;for(x=0;x<g;x++){for(T=1;T<h;T++)S=_[T-1+x*h],v=_[T+x*h],s.addConstraint(d,a.create(l.extend({bodyA:S,bodyB:v},m)));if(x>0)for(T=0;T<h;T++)S=_[T+(x-1)*h],v=_[T+x*h],s.addConstraint(d,a.create(l.extend({bodyA:S,bodyB:v},m))),p&&T>0&&(w=_[T-1+(x-1)*h],s.addConstraint(d,a.create(l.extend({bodyA:w,bodyB:v},m)))),p&&T<h-1&&(w=_[T+1+(x-1)*h],s.addConstraint(d,a.create(l.extend({bodyA:w,bodyB:v},m))))}return d.label+=" Mesh",d},r.pyramid=function(d,h,g,p,m,_,x){return r.stack(d,h,g,p,m,_,function(T,S,v,w,E,A){var M=Math.min(p,Math.ceil(g/2)),y=E?E.bounds.max.x-E.bounds.min.x:0;if(!(w>M)){w=M-w;var b=w,C=g-1-w;if(!(v<b||v>C)){A===1&&c.translate(E,{x:(v+(g%2===1?1:-1))*y,y:0});var I=E?v*y:0;return x(d+I+v*m,S,v,w,E,A)}}})},r.newtonsCradle=function(d,h,g,p,m){for(var _=s.create({label:"Newtons Cradle"}),x=0;x<g;x++){var T=1.9,S=u.circle(d+x*(p*T),h+m,p,{inertia:1/0,restitution:1,friction:0,frictionAir:1e-4,slop:1}),v=a.create({pointA:{x:d+x*(p*T),y:h},bodyB:S});s.addBody(_,S),s.addConstraint(_,v)}return _},f(r,"newtonsCradle","Composites.newtonsCradle ➤ moved to newtonsCradle example"),r.car=function(d,h,g,p,m){var _=c.nextGroup(!0),x=20,T=-g*.5+x,S=g*.5-x,v=0,w=s.create({label:"Car"}),E=u.rectangle(d,h,g,p,{collisionFilter:{group:_},chamfer:{radius:p*.5},density:2e-4}),A=u.circle(d+T,h+v,m,{collisionFilter:{group:_},friction:.8}),M=u.circle(d+S,h+v,m,{collisionFilter:{group:_},friction:.8}),y=a.create({bodyB:E,pointB:{x:T,y:v},bodyA:A,stiffness:1,length:0}),b=a.create({bodyB:E,pointB:{x:S,y:v},bodyA:M,stiffness:1,length:0});return s.addBody(w,E),s.addBody(w,A),s.addBody(w,M),s.addConstraint(w,y),s.addConstraint(w,b),w},f(r,"car","Composites.car ➤ moved to car example"),r.softBody=function(d,h,g,p,m,_,x,T,S,v){S=l.extend({inertia:1/0},S),v=l.extend({stiffness:.2,render:{type:"line",anchors:!1}},v);var w=r.stack(d,h,g,p,m,_,function(E,A){return u.circle(E,A,T,S)});return r.mesh(w,g,p,x,v),w.label="Soft Body",w},f(r,"softBody","Composites.softBody ➤ moved to softBody and cloth examples")})()}),(function(t,n,i){var r={};t.exports=r;var s=i(9),a=i(0),l=a.deprecated;(function(){r.create=function(c){var u={buckets:{},pairs:{},pairsList:[],bucketWidth:48,bucketHeight:48};return a.extend(u,c)},r.update=function(c,u,f,d){var h,g,p,m=f.world,_=c.buckets,x,T,S=!1;for(h=0;h<u.length;h++){var v=u[h];if(!(v.isSleeping&&!d)&&!(m.bounds&&(v.bounds.max.x<m.bounds.min.x||v.bounds.min.x>m.bounds.max.x||v.bounds.max.y<m.bounds.min.y||v.bounds.min.y>m.bounds.max.y))){var w=r._getRegion(c,v);if(!v.region||w.id!==v.region.id||d){(!v.region||d)&&(v.region=w);var E=r._regionUnion(w,v.region);for(g=E.startCol;g<=E.endCol;g++)for(p=E.startRow;p<=E.endRow;p++){T=r._getBucketId(g,p),x=_[T];var A=g>=w.startCol&&g<=w.endCol&&p>=w.startRow&&p<=w.endRow,M=g>=v.region.startCol&&g<=v.region.endCol&&p>=v.region.startRow&&p<=v.region.endRow;!A&&M&&M&&x&&r._bucketRemoveBody(c,x,v),(v.region===w||A&&!M||d)&&(x||(x=r._createBucket(_,T)),r._bucketAddBody(c,x,v))}v.region=w,S=!0}}}S&&(c.pairsList=r._createActivePairsList(c))},l(r,"update","Grid.update ➤ replaced by Matter.Detector"),r.clear=function(c){c.buckets={},c.pairs={},c.pairsList=[]},l(r,"clear","Grid.clear ➤ replaced by Matter.Detector"),r._regionUnion=function(c,u){var f=Math.min(c.startCol,u.startCol),d=Math.max(c.endCol,u.endCol),h=Math.min(c.startRow,u.startRow),g=Math.max(c.endRow,u.endRow);return r._createRegion(f,d,h,g)},r._getRegion=function(c,u){var f=u.bounds,d=Math.floor(f.min.x/c.bucketWidth),h=Math.floor(f.max.x/c.bucketWidth),g=Math.floor(f.min.y/c.bucketHeight),p=Math.floor(f.max.y/c.bucketHeight);return r._createRegion(d,h,g,p)},r._createRegion=function(c,u,f,d){return{id:c+","+u+","+f+","+d,startCol:c,endCol:u,startRow:f,endRow:d}},r._getBucketId=function(c,u){return"C"+c+"R"+u},r._createBucket=function(c,u){var f=c[u]=[];return f},r._bucketAddBody=function(c,u,f){var d=c.pairs,h=s.id,g=u.length,p;for(p=0;p<g;p++){var m=u[p];if(!(f.id===m.id||f.isStatic&&m.isStatic)){var _=h(f,m),x=d[_];x?x[2]+=1:d[_]=[f,m,1]}}u.push(f)},r._bucketRemoveBody=function(c,u,f){var d=c.pairs,h=s.id,g;u.splice(a.indexOf(u,f),1);var p=u.length;for(g=0;g<p;g++){var m=d[h(f,u[g])];m&&(m[2]-=1)}},r._createActivePairsList=function(c){var u,f=c.pairs,d=a.keys(f),h=d.length,g=[],p;for(p=0;p<h;p++)u=f[d[p]],u[2]>0?g.push(u):delete f[d[p]];return g}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(3),a=i(7),l=i(14),c=i(5),u=i(13),f=i(10),d=i(6),h=i(0),g=i(1);(function(){r.create=function(p,m){var _=(p?p.mouse:null)||(m?m.mouse:null);_||(p&&p.render&&p.render.canvas?_=l.create(p.render.canvas):m&&m.element?_=l.create(m.element):(_=l.create(),h.warn("MouseConstraint.create: options.mouse was undefined, options.element was undefined, may not function as expected")));var x=f.create({label:"Mouse Constraint",pointA:_.position,pointB:{x:0,y:0},length:.01,stiffness:.1,angularStiffness:1,render:{strokeStyle:"#90EE90",lineWidth:3}}),T={type:"mouseConstraint",mouse:_,element:null,body:null,constraint:x,collisionFilter:{category:1,mask:4294967295,group:0}},S=h.extend(T,m);return c.on(p,"beforeUpdate",function(){var v=d.allBodies(p.world);r.update(S,v),r._triggerEvents(S)}),S},r.update=function(p,m){var _=p.mouse,x=p.constraint,T=p.body;if(_.button===0){if(x.bodyB)a.set(x.bodyB,!1),x.pointA=_.position;else for(var S=0;S<m.length;S++)if(T=m[S],g.contains(T.bounds,_.position)&&u.canCollide(T.collisionFilter,p.collisionFilter))for(var v=T.parts.length>1?1:0;v<T.parts.length;v++){var w=T.parts[v];if(s.contains(w.vertices,_.position)){x.pointA=_.position,x.bodyB=p.body=T,x.pointB={x:_.position.x-T.position.x,y:_.position.y-T.position.y},x.angleB=T.angle,a.set(T,!1),c.trigger(p,"startdrag",{mouse:_,body:T});break}}}else x.bodyB=p.body=null,x.pointB=null,T&&c.trigger(p,"enddrag",{mouse:_,body:T})},r._triggerEvents=function(p){var m=p.mouse,_=m.sourceEvents;_.mousemove&&c.trigger(p,"mousemove",{mouse:m}),_.mousedown&&c.trigger(p,"mousedown",{mouse:m}),_.mouseup&&c.trigger(p,"mouseup",{mouse:m}),l.clearSourceEvents(m)}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(2),a=i(8),l=i(1),c=i(12),u=i(3);(function(){r.collides=function(f,d){for(var h=[],g=d.length,p=f.bounds,m=a.collides,_=l.overlaps,x=0;x<g;x++){var T=d[x],S=T.parts.length,v=S===1?0:1;if(_(T.bounds,p))for(var w=v;w<S;w++){var E=T.parts[w];if(_(E.bounds,p)){var A=m(E,f);if(A){h.push(A);break}}}}return h},r.ray=function(f,d,h,g){g=g||1e-100;for(var p=s.angle(d,h),m=s.magnitude(s.sub(d,h)),_=(h.x+d.x)*.5,x=(h.y+d.y)*.5,T=c.rectangle(_,x,m,g,{angle:p}),S=r.collides(T,f),v=0;v<S.length;v+=1){var w=S[v];w.body=w.bodyB=w.bodyA}return S},r.region=function(f,d,h){for(var g=[],p=0;p<f.length;p++){var m=f[p],_=l.overlaps(m.bounds,d);(_&&!h||!_&&h)&&g.push(m)}return g},r.point=function(f,d){for(var h=[],g=0;g<f.length;g++){var p=f[g];if(l.contains(p.bounds,d))for(var m=p.parts.length===1?0:1;m<p.parts.length;m++){var _=p.parts[m];if(l.contains(_.bounds,d)&&u.contains(_.vertices,d)){h.push(p);break}}}return h}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(4),a=i(0),l=i(6),c=i(1),u=i(5),f=i(2),d=i(14);(function(){var h,g;typeof window<"u"&&(h=window.requestAnimationFrame||window.webkitRequestAnimationFrame||window.mozRequestAnimationFrame||window.msRequestAnimationFrame||function(v){window.setTimeout(function(){v(a.now())},1e3/60)},g=window.cancelAnimationFrame||window.mozCancelAnimationFrame||window.webkitCancelAnimationFrame||window.msCancelAnimationFrame),r._goodFps=30,r._goodDelta=1e3/60,r.create=function(v){var w={engine:null,element:null,canvas:null,mouse:null,frameRequestId:null,timing:{historySize:60,delta:0,deltaHistory:[],lastTime:0,lastTimestamp:0,lastElapsed:0,timestampElapsed:0,timestampElapsedHistory:[],engineDeltaHistory:[],engineElapsedHistory:[],engineUpdatesHistory:[],elapsedHistory:[]},options:{width:800,height:600,pixelRatio:1,background:"#14151f",wireframeBackground:"#14151f",wireframeStrokeStyle:"#bbb",hasBounds:!!v.bounds,enabled:!0,wireframes:!0,showSleeping:!0,showDebug:!1,showStats:!1,showPerformance:!1,showBounds:!1,showVelocity:!1,showCollisions:!1,showSeparations:!1,showAxes:!1,showPositions:!1,showAngleIndicator:!1,showIds:!1,showVertexNumbers:!1,showConvexHulls:!1,showInternalEdges:!1,showMousePosition:!1}},E=a.extend(w,v);return E.canvas&&(E.canvas.width=E.options.width||E.canvas.width,E.canvas.height=E.options.height||E.canvas.height),E.mouse=v.mouse,E.engine=v.engine,E.canvas=E.canvas||_(E.options.width,E.options.height),E.context=E.canvas.getContext("2d"),E.textures={},E.bounds=E.bounds||{min:{x:0,y:0},max:{x:E.canvas.width,y:E.canvas.height}},E.controller=r,E.options.showBroadphase=!1,E.options.pixelRatio!==1&&r.setPixelRatio(E,E.options.pixelRatio),a.isElement(E.element)&&E.element.appendChild(E.canvas),E},r.run=function(v){(function w(E){v.frameRequestId=h(w),p(v,E),r.world(v,E),v.context.setTransform(v.options.pixelRatio,0,0,v.options.pixelRatio,0,0),(v.options.showStats||v.options.showDebug)&&r.stats(v,v.context,E),(v.options.showPerformance||v.options.showDebug)&&r.performance(v,v.context,E),v.context.setTransform(1,0,0,1,0,0)})()},r.stop=function(v){g(v.frameRequestId)},r.setPixelRatio=function(v,w){var E=v.options,A=v.canvas;w==="auto"&&(w=x(A)),E.pixelRatio=w,A.setAttribute("data-pixel-ratio",w),A.width=E.width*w,A.height=E.height*w,A.style.width=E.width+"px",A.style.height=E.height+"px"},r.setSize=function(v,w,E){v.options.width=w,v.options.height=E,v.bounds.max.x=v.bounds.min.x+w,v.bounds.max.y=v.bounds.min.y+E,v.options.pixelRatio!==1?r.setPixelRatio(v,v.options.pixelRatio):(v.canvas.width=w,v.canvas.height=E)},r.lookAt=function(v,w,E,A){A=typeof A<"u"?A:!0,w=a.isArray(w)?w:[w],E=E||{x:0,y:0};for(var M={min:{x:1/0,y:1/0},max:{x:-1/0,y:-1/0}},y=0;y<w.length;y+=1){var b=w[y],C=b.bounds?b.bounds.min:b.min||b.position||b,I=b.bounds?b.bounds.max:b.max||b.position||b;C&&I&&(C.x<M.min.x&&(M.min.x=C.x),I.x>M.max.x&&(M.max.x=I.x),C.y<M.min.y&&(M.min.y=C.y),I.y>M.max.y&&(M.max.y=I.y))}var D=M.max.x-M.min.x+2*E.x,U=M.max.y-M.min.y+2*E.y,N=v.canvas.height,O=v.canvas.width,B=O/N,Z=D/U,ie=1,oe=1;Z>B?oe=Z/B:ie=B/Z,v.options.hasBounds=!0,v.bounds.min.x=M.min.x,v.bounds.max.x=M.min.x+D*ie,v.bounds.min.y=M.min.y,v.bounds.max.y=M.min.y+U*oe,A&&(v.bounds.min.x+=D*.5-D*ie*.5,v.bounds.max.x+=D*.5-D*ie*.5,v.bounds.min.y+=U*.5-U*oe*.5,v.bounds.max.y+=U*.5-U*oe*.5),v.bounds.min.x-=E.x,v.bounds.max.x-=E.x,v.bounds.min.y-=E.y,v.bounds.max.y-=E.y,v.mouse&&(d.setScale(v.mouse,{x:(v.bounds.max.x-v.bounds.min.x)/v.canvas.width,y:(v.bounds.max.y-v.bounds.min.y)/v.canvas.height}),d.setOffset(v.mouse,v.bounds.min))},r.startViewTransform=function(v){var w=v.bounds.max.x-v.bounds.min.x,E=v.bounds.max.y-v.bounds.min.y,A=w/v.options.width,M=E/v.options.height;v.context.setTransform(v.options.pixelRatio/A,0,0,v.options.pixelRatio/M,0,0),v.context.translate(-v.bounds.min.x,-v.bounds.min.y)},r.endViewTransform=function(v){v.context.setTransform(v.options.pixelRatio,0,0,v.options.pixelRatio,0,0)},r.world=function(v,w){var E=a.now(),A=v.engine,M=A.world,y=v.canvas,b=v.context,C=v.options,I=v.timing,D=l.allBodies(M),U=l.allConstraints(M),N=C.wireframes?C.wireframeBackground:C.background,O=[],B=[],Z,ie={timestamp:A.timing.timestamp};if(u.trigger(v,"beforeRender",ie),v.currentBackground!==N&&S(v,N),b.globalCompositeOperation="source-in",b.fillStyle="transparent",b.fillRect(0,0,y.width,y.height),b.globalCompositeOperation="source-over",C.hasBounds){for(Z=0;Z<D.length;Z++){var oe=D[Z];c.overlaps(oe.bounds,v.bounds)&&O.push(oe)}for(Z=0;Z<U.length;Z++){var ue=U[Z],ee=ue.bodyA,G=ue.bodyB,K=ue.pointA,$=ue.pointB;ee&&(K=f.add(ee.position,ue.pointA)),G&&($=f.add(G.position,ue.pointB)),!(!K||!$)&&(c.contains(v.bounds,K)||c.contains(v.bounds,$))&&B.push(ue)}r.startViewTransform(v),v.mouse&&(d.setScale(v.mouse,{x:(v.bounds.max.x-v.bounds.min.x)/v.options.width,y:(v.bounds.max.y-v.bounds.min.y)/v.options.height}),d.setOffset(v.mouse,v.bounds.min))}else B=U,O=D,v.options.pixelRatio!==1&&v.context.setTransform(v.options.pixelRatio,0,0,v.options.pixelRatio,0,0);!C.wireframes||A.enableSleeping&&C.showSleeping?r.bodies(v,O,b):(C.showConvexHulls&&r.bodyConvexHulls(v,O,b),r.bodyWireframes(v,O,b)),C.showBounds&&r.bodyBounds(v,O,b),(C.showAxes||C.showAngleIndicator)&&r.bodyAxes(v,O,b),C.showPositions&&r.bodyPositions(v,O,b),C.showVelocity&&r.bodyVelocity(v,O,b),C.showIds&&r.bodyIds(v,O,b),C.showSeparations&&r.separations(v,A.pairs.list,b),C.showCollisions&&r.collisions(v,A.pairs.list,b),C.showVertexNumbers&&r.vertexNumbers(v,O,b),C.showMousePosition&&r.mousePosition(v,v.mouse,b),r.constraints(B,b),C.hasBounds&&r.endViewTransform(v),u.trigger(v,"afterRender",ie),I.lastElapsed=a.now()-E},r.stats=function(v,w,E){for(var A=v.engine,M=A.world,y=l.allBodies(M),b=0,C=55,I=44,D=0,U=0,N=0;N<y.length;N+=1)b+=y[N].parts.length;var O={Part:b,Body:y.length,Cons:l.allConstraints(M).length,Comp:l.allComposites(M).length,Pair:A.pairs.list.length};w.fillStyle="#0e0f19",w.fillRect(D,U,C*5.5,I),w.font="12px Arial",w.textBaseline="top",w.textAlign="right";for(var B in O){var Z=O[B];w.fillStyle="#aaa",w.fillText(B,D+C,U+8),w.fillStyle="#eee",w.fillText(Z,D+C,U+26),D+=C}},r.performance=function(v,w){var E=v.engine,A=v.timing,M=A.deltaHistory,y=A.elapsedHistory,b=A.timestampElapsedHistory,C=A.engineDeltaHistory,I=A.engineUpdatesHistory,D=A.engineElapsedHistory,U=E.timing.lastUpdatesPerFrame,N=E.timing.lastDelta,O=m(M),B=m(y),Z=m(C),ie=m(I),oe=m(D),ue=m(b),ee=ue/O||0,G=Math.round(O/N),K=1e3/O||0,$=4,te=12,re=60,ce=34,he=10,De=69;w.fillStyle="#0e0f19",w.fillRect(0,50,te*5+re*6+22,ce),r.status(w,he,De,re,$,M.length,Math.round(K)+" fps",K/r._goodFps,function(we){return M[we]/O-1}),r.status(w,he+te+re,De,re,$,C.length,N.toFixed(2)+" dt",r._goodDelta/N,function(we){return C[we]/Z-1}),r.status(w,he+(te+re)*2,De,re,$,I.length,U+" upf",Math.pow(a.clamp(ie/G||1,0,1),4),function(we){return I[we]/ie-1}),r.status(w,he+(te+re)*3,De,re,$,D.length,oe.toFixed(2)+" ut",1-U*oe/r._goodFps,function(we){return D[we]/oe-1}),r.status(w,he+(te+re)*4,De,re,$,y.length,B.toFixed(2)+" rt",1-B/r._goodFps,function(we){return y[we]/B-1}),r.status(w,he+(te+re)*5,De,re,$,b.length,ee.toFixed(2)+" x",ee*ee*ee,function(we){return(b[we]/M[we]/ee||0)-1})},r.status=function(v,w,E,A,M,y,b,C,I){v.strokeStyle="#888",v.fillStyle="#444",v.lineWidth=1,v.fillRect(w,E+7,A,1),v.beginPath(),v.moveTo(w,E+7-M*a.clamp(.4*I(0),-2,2));for(var D=0;D<A;D+=1)v.lineTo(w+D,E+7-(D<y?M*a.clamp(.4*I(D),-2,2):0));v.stroke(),v.fillStyle="hsl("+a.clamp(25+95*C,0,120)+",100%,60%)",v.fillRect(w,E-7,4,4),v.font="12px Arial",v.textBaseline="middle",v.textAlign="right",v.fillStyle="#eee",v.fillText(b,w+A,E-5)},r.constraints=function(v,w){for(var E=w,A=0;A<v.length;A++){var M=v[A];if(!(!M.render.visible||!M.pointA||!M.pointB)){var y=M.bodyA,b=M.bodyB,C,I;if(y?C=f.add(y.position,M.pointA):C=M.pointA,M.render.type==="pin")E.beginPath(),E.arc(C.x,C.y,3,0,2*Math.PI),E.closePath();else{if(b?I=f.add(b.position,M.pointB):I=M.pointB,E.beginPath(),E.moveTo(C.x,C.y),M.render.type==="spring")for(var D=f.sub(I,C),U=f.perp(f.normalise(D)),N=Math.ceil(a.clamp(M.length/5,12,20)),O,B=1;B<N;B+=1)O=B%2===0?1:-1,E.lineTo(C.x+D.x*(B/N)+U.x*O*4,C.y+D.y*(B/N)+U.y*O*4);E.lineTo(I.x,I.y)}M.render.lineWidth&&(E.lineWidth=M.render.lineWidth,E.strokeStyle=M.render.strokeStyle,E.stroke()),M.render.anchors&&(E.fillStyle=M.render.strokeStyle,E.beginPath(),E.arc(C.x,C.y,3,0,2*Math.PI),E.arc(I.x,I.y,3,0,2*Math.PI),E.closePath(),E.fill())}}},r.bodies=function(v,w,E){var A=E;v.engine;var M=v.options,y=M.showInternalEdges||!M.wireframes,b,C,I,D;for(I=0;I<w.length;I++)if(b=w[I],!!b.render.visible){for(D=b.parts.length>1?1:0;D<b.parts.length;D++)if(C=b.parts[D],!!C.render.visible){if(M.showSleeping&&b.isSleeping?A.globalAlpha=.5*C.render.opacity:C.render.opacity!==1&&(A.globalAlpha=C.render.opacity),C.render.sprite&&C.render.sprite.texture&&!M.wireframes){var U=C.render.sprite,N=T(v,U.texture);A.translate(C.position.x,C.position.y),A.rotate(C.angle),A.drawImage(N,N.width*-U.xOffset*U.xScale,N.height*-U.yOffset*U.yScale,N.width*U.xScale,N.height*U.yScale),A.rotate(-C.angle),A.translate(-C.position.x,-C.position.y)}else{if(C.circleRadius)A.beginPath(),A.arc(C.position.x,C.position.y,C.circleRadius,0,2*Math.PI);else{A.beginPath(),A.moveTo(C.vertices[0].x,C.vertices[0].y);for(var O=1;O<C.vertices.length;O++)!C.vertices[O-1].isInternal||y?A.lineTo(C.vertices[O].x,C.vertices[O].y):A.moveTo(C.vertices[O].x,C.vertices[O].y),C.vertices[O].isInternal&&!y&&A.moveTo(C.vertices[(O+1)%C.vertices.length].x,C.vertices[(O+1)%C.vertices.length].y);A.lineTo(C.vertices[0].x,C.vertices[0].y),A.closePath()}M.wireframes?(A.lineWidth=1,A.strokeStyle=v.options.wireframeStrokeStyle,A.stroke()):(A.fillStyle=C.render.fillStyle,C.render.lineWidth&&(A.lineWidth=C.render.lineWidth,A.strokeStyle=C.render.strokeStyle,A.stroke()),A.fill())}A.globalAlpha=1}}},r.bodyWireframes=function(v,w,E){var A=E,M=v.options.showInternalEdges,y,b,C,I,D;for(A.beginPath(),C=0;C<w.length;C++)if(y=w[C],!!y.render.visible)for(D=y.parts.length>1?1:0;D<y.parts.length;D++){for(b=y.parts[D],A.moveTo(b.vertices[0].x,b.vertices[0].y),I=1;I<b.vertices.length;I++)!b.vertices[I-1].isInternal||M?A.lineTo(b.vertices[I].x,b.vertices[I].y):A.moveTo(b.vertices[I].x,b.vertices[I].y),b.vertices[I].isInternal&&!M&&A.moveTo(b.vertices[(I+1)%b.vertices.length].x,b.vertices[(I+1)%b.vertices.length].y);A.lineTo(b.vertices[0].x,b.vertices[0].y)}A.lineWidth=1,A.strokeStyle=v.options.wireframeStrokeStyle,A.stroke()},r.bodyConvexHulls=function(v,w,E){var A=E,M,y,b;for(A.beginPath(),y=0;y<w.length;y++)if(M=w[y],!(!M.render.visible||M.parts.length===1)){for(A.moveTo(M.vertices[0].x,M.vertices[0].y),b=1;b<M.vertices.length;b++)A.lineTo(M.vertices[b].x,M.vertices[b].y);A.lineTo(M.vertices[0].x,M.vertices[0].y)}A.lineWidth=1,A.strokeStyle="rgba(255,255,255,0.2)",A.stroke()},r.vertexNumbers=function(v,w,E){var A=E,M,y,b;for(M=0;M<w.length;M++){var C=w[M].parts;for(b=C.length>1?1:0;b<C.length;b++){var I=C[b];for(y=0;y<I.vertices.length;y++)A.fillStyle="rgba(255,255,255,0.2)",A.fillText(M+"_"+y,I.position.x+(I.vertices[y].x-I.position.x)*.8,I.position.y+(I.vertices[y].y-I.position.y)*.8)}}},r.mousePosition=function(v,w,E){var A=E;A.fillStyle="rgba(255,255,255,0.8)",A.fillText(w.position.x+"  "+w.position.y,w.position.x+5,w.position.y-5)},r.bodyBounds=function(v,w,E){var A=E;v.engine;var M=v.options;A.beginPath();for(var y=0;y<w.length;y++){var b=w[y];if(b.render.visible)for(var C=w[y].parts,I=C.length>1?1:0;I<C.length;I++){var D=C[I];A.rect(D.bounds.min.x,D.bounds.min.y,D.bounds.max.x-D.bounds.min.x,D.bounds.max.y-D.bounds.min.y)}}M.wireframes?A.strokeStyle="rgba(255,255,255,0.08)":A.strokeStyle="rgba(0,0,0,0.1)",A.lineWidth=1,A.stroke()},r.bodyAxes=function(v,w,E){var A=E;v.engine;var M=v.options,y,b,C,I;for(A.beginPath(),b=0;b<w.length;b++){var D=w[b],U=D.parts;if(D.render.visible)if(M.showAxes)for(C=U.length>1?1:0;C<U.length;C++)for(y=U[C],I=0;I<y.axes.length;I++){var N=y.axes[I];A.moveTo(y.position.x,y.position.y),A.lineTo(y.position.x+N.x*20,y.position.y+N.y*20)}else for(C=U.length>1?1:0;C<U.length;C++)for(y=U[C],I=0;I<y.axes.length;I++)A.moveTo(y.position.x,y.position.y),A.lineTo((y.vertices[0].x+y.vertices[y.vertices.length-1].x)/2,(y.vertices[0].y+y.vertices[y.vertices.length-1].y)/2)}M.wireframes?(A.strokeStyle="indianred",A.lineWidth=1):(A.strokeStyle="rgba(255, 255, 255, 0.4)",A.globalCompositeOperation="overlay",A.lineWidth=2),A.stroke(),A.globalCompositeOperation="source-over"},r.bodyPositions=function(v,w,E){var A=E;v.engine;var M=v.options,y,b,C,I;for(A.beginPath(),C=0;C<w.length;C++)if(y=w[C],!!y.render.visible)for(I=0;I<y.parts.length;I++)b=y.parts[I],A.arc(b.position.x,b.position.y,3,0,2*Math.PI,!1),A.closePath();for(M.wireframes?A.fillStyle="indianred":A.fillStyle="rgba(0,0,0,0.5)",A.fill(),A.beginPath(),C=0;C<w.length;C++)y=w[C],y.render.visible&&(A.arc(y.positionPrev.x,y.positionPrev.y,2,0,2*Math.PI,!1),A.closePath());A.fillStyle="rgba(255,165,0,0.8)",A.fill()},r.bodyVelocity=function(v,w,E){var A=E;A.beginPath();for(var M=0;M<w.length;M++){var y=w[M];if(y.render.visible){var b=s.getVelocity(y);A.moveTo(y.position.x,y.position.y),A.lineTo(y.position.x+b.x,y.position.y+b.y)}}A.lineWidth=3,A.strokeStyle="cornflowerblue",A.stroke()},r.bodyIds=function(v,w,E){var A=E,M,y;for(M=0;M<w.length;M++)if(w[M].render.visible){var b=w[M].parts;for(y=b.length>1?1:0;y<b.length;y++){var C=b[y];A.font="12px Arial",A.fillStyle="rgba(255,255,255,0.5)",A.fillText(C.id,C.position.x+10,C.position.y-10)}}},r.collisions=function(v,w,E){var A=E,M=v.options,y,b,C,I;for(A.beginPath(),C=0;C<w.length;C++)if(y=w[C],!!y.isActive)for(b=y.collision,I=0;I<y.contactCount;I++){var D=y.contacts[I],U=D.vertex;A.rect(U.x-1.5,U.y-1.5,3.5,3.5)}for(M.wireframes?A.fillStyle="rgba(255,255,255,0.7)":A.fillStyle="orange",A.fill(),A.beginPath(),C=0;C<w.length;C++)if(y=w[C],!!y.isActive&&(b=y.collision,y.contactCount>0)){var N=y.contacts[0].vertex.x,O=y.contacts[0].vertex.y;y.contactCount===2&&(N=(y.contacts[0].vertex.x+y.contacts[1].vertex.x)/2,O=(y.contacts[0].vertex.y+y.contacts[1].vertex.y)/2),b.bodyB===b.supports[0].body||b.bodyA.isStatic===!0?A.moveTo(N-b.normal.x*8,O-b.normal.y*8):A.moveTo(N+b.normal.x*8,O+b.normal.y*8),A.lineTo(N,O)}M.wireframes?A.strokeStyle="rgba(255,165,0,0.7)":A.strokeStyle="orange",A.lineWidth=1,A.stroke()},r.separations=function(v,w,E){var A=E,M=v.options,y,b,C,I,D;for(A.beginPath(),D=0;D<w.length;D++)if(y=w[D],!!y.isActive){b=y.collision,C=b.bodyA,I=b.bodyB;var U=1;!I.isStatic&&!C.isStatic&&(U=.5),I.isStatic&&(U=0),A.moveTo(I.position.x,I.position.y),A.lineTo(I.position.x-b.penetration.x*U,I.position.y-b.penetration.y*U),U=1,!I.isStatic&&!C.isStatic&&(U=.5),C.isStatic&&(U=0),A.moveTo(C.position.x,C.position.y),A.lineTo(C.position.x+b.penetration.x*U,C.position.y+b.penetration.y*U)}M.wireframes?A.strokeStyle="rgba(255,165,0,0.5)":A.strokeStyle="orange",A.stroke()},r.inspector=function(v,w){v.engine;var E=v.selected,A=v.render,M=A.options,y;if(M.hasBounds){var b=A.bounds.max.x-A.bounds.min.x,C=A.bounds.max.y-A.bounds.min.y,I=b/A.options.width,D=C/A.options.height;w.scale(1/I,1/D),w.translate(-A.bounds.min.x,-A.bounds.min.y)}for(var U=0;U<E.length;U++){var N=E[U].data;switch(w.translate(.5,.5),w.lineWidth=1,w.strokeStyle="rgba(255,165,0,0.9)",w.setLineDash([1,2]),N.type){case"body":y=N.bounds,w.beginPath(),w.rect(Math.floor(y.min.x-3),Math.floor(y.min.y-3),Math.floor(y.max.x-y.min.x+6),Math.floor(y.max.y-y.min.y+6)),w.closePath(),w.stroke();break;case"constraint":var O=N.pointA;N.bodyA&&(O=N.pointB),w.beginPath(),w.arc(O.x,O.y,10,0,2*Math.PI),w.closePath(),w.stroke();break}w.setLineDash([]),w.translate(-.5,-.5)}v.selectStart!==null&&(w.translate(.5,.5),w.lineWidth=1,w.strokeStyle="rgba(255,165,0,0.6)",w.fillStyle="rgba(255,165,0,0.1)",y=v.selectBounds,w.beginPath(),w.rect(Math.floor(y.min.x),Math.floor(y.min.y),Math.floor(y.max.x-y.min.x),Math.floor(y.max.y-y.min.y)),w.closePath(),w.stroke(),w.fill(),w.translate(-.5,-.5)),M.hasBounds&&w.setTransform(1,0,0,1,0,0)};var p=function(v,w){var E=v.engine,A=v.timing,M=A.historySize,y=E.timing.timestamp;A.delta=w-A.lastTime||r._goodDelta,A.lastTime=w,A.timestampElapsed=y-A.lastTimestamp||0,A.lastTimestamp=y,A.deltaHistory.unshift(A.delta),A.deltaHistory.length=Math.min(A.deltaHistory.length,M),A.engineDeltaHistory.unshift(E.timing.lastDelta),A.engineDeltaHistory.length=Math.min(A.engineDeltaHistory.length,M),A.timestampElapsedHistory.unshift(A.timestampElapsed),A.timestampElapsedHistory.length=Math.min(A.timestampElapsedHistory.length,M),A.engineUpdatesHistory.unshift(E.timing.lastUpdatesPerFrame),A.engineUpdatesHistory.length=Math.min(A.engineUpdatesHistory.length,M),A.engineElapsedHistory.unshift(E.timing.lastElapsed),A.engineElapsedHistory.length=Math.min(A.engineElapsedHistory.length,M),A.elapsedHistory.unshift(A.lastElapsed),A.elapsedHistory.length=Math.min(A.elapsedHistory.length,M)},m=function(v){for(var w=0,E=0;E<v.length;E+=1)w+=v[E];return w/v.length||0},_=function(v,w){var E=document.createElement("canvas");return E.width=v,E.height=w,E.oncontextmenu=function(){return!1},E.onselectstart=function(){return!1},E},x=function(v){var w=v.getContext("2d"),E=window.devicePixelRatio||1,A=w.webkitBackingStorePixelRatio||w.mozBackingStorePixelRatio||w.msBackingStorePixelRatio||w.oBackingStorePixelRatio||w.backingStorePixelRatio||1;return E/A},T=function(v,w){var E=v.textures[w];return E||(E=v.textures[w]=new Image,E.src=w,E)},S=function(v,w){var E=w;/(jpg|gif|png)$/.test(w)&&(E="url("+w+")"),v.canvas.style.background=E,v.canvas.style.backgroundSize="contain",v.currentBackground=w}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(5),a=i(17),l=i(0);(function(){r._maxFrameDelta=1e3/15,r._frameDeltaFallback=1e3/60,r._timeBufferMargin=1.5,r._elapsedNextEstimate=1,r._smoothingLowerBound=.1,r._smoothingUpperBound=.9,r.create=function(u){var f={delta:16.666666666666668,frameDelta:null,frameDeltaSmoothing:!0,frameDeltaSnapping:!0,frameDeltaHistory:[],frameDeltaHistorySize:100,frameRequestId:null,timeBuffer:0,timeLastTick:null,maxUpdates:null,maxFrameTime:33.333333333333336,lastUpdatesDeferred:0,enabled:!0},d=l.extend(f,u);return d.fps=0,d},r.run=function(u,f){return u.timeBuffer=r._frameDeltaFallback,(function d(h){u.frameRequestId=r._onNextFrame(u,d),h&&u.enabled&&r.tick(u,f,h)})(),u},r.tick=function(u,f,d){var h=l.now(),g=u.delta,p=0,m=d-u.timeLastTick;if((!m||!u.timeLastTick||m>Math.max(r._maxFrameDelta,u.maxFrameTime))&&(m=u.frameDelta||r._frameDeltaFallback),u.frameDeltaSmoothing){u.frameDeltaHistory.push(m),u.frameDeltaHistory=u.frameDeltaHistory.slice(-u.frameDeltaHistorySize);var _=u.frameDeltaHistory.slice(0).sort(),x=u.frameDeltaHistory.slice(_.length*r._smoothingLowerBound,_.length*r._smoothingUpperBound),T=c(x);m=T||m}u.frameDeltaSnapping&&(m=1e3/Math.round(1e3/m)),u.frameDelta=m,u.timeLastTick=d,u.timeBuffer+=u.frameDelta,u.timeBuffer=l.clamp(u.timeBuffer,0,u.frameDelta+g*r._timeBufferMargin),u.lastUpdatesDeferred=0;var S=u.maxUpdates||Math.ceil(u.maxFrameTime/g),v={timestamp:f.timing.timestamp};s.trigger(u,"beforeTick",v),s.trigger(u,"tick",v);for(var w=l.now();g>0&&u.timeBuffer>=g*r._timeBufferMargin;){s.trigger(u,"beforeUpdate",v),a.update(f,g),s.trigger(u,"afterUpdate",v),u.timeBuffer-=g,p+=1;var E=l.now()-h,A=l.now()-w,M=E+r._elapsedNextEstimate*A/p;if(p>=S||M>u.maxFrameTime){u.lastUpdatesDeferred=Math.round(Math.max(0,u.timeBuffer/g-r._timeBufferMargin));break}}f.timing.lastUpdatesPerFrame=p,s.trigger(u,"afterTick",v),u.frameDeltaHistory.length>=100&&(u.lastUpdatesDeferred&&Math.round(u.frameDelta/g)>S?l.warnOnce("Matter.Runner: runner reached runner.maxUpdates, see docs."):u.lastUpdatesDeferred&&l.warnOnce("Matter.Runner: runner reached runner.maxFrameTime, see docs."),typeof u.isFixed<"u"&&l.warnOnce("Matter.Runner: runner.isFixed is now redundant, see docs."),(u.deltaMin||u.deltaMax)&&l.warnOnce("Matter.Runner: runner.deltaMin and runner.deltaMax were removed, see docs."),u.fps!==0&&l.warnOnce("Matter.Runner: runner.fps was replaced by runner.delta, see docs."))},r.stop=function(u){r._cancelNextFrame(u)},r._onNextFrame=function(u,f){if(typeof window<"u"&&window.requestAnimationFrame)u.frameRequestId=window.requestAnimationFrame(f);else throw new Error("Matter.Runner: missing required global window.requestAnimationFrame.");return u.frameRequestId},r._cancelNextFrame=function(u){if(typeof window<"u"&&window.cancelAnimationFrame)window.cancelAnimationFrame(u.frameRequestId);else throw new Error("Matter.Runner: missing required global window.cancelAnimationFrame.")};var c=function(u){for(var f=0,d=u.length,h=0;h<d;h+=1)f+=u[h];return f/d||0}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(8),a=i(0),l=a.deprecated;(function(){r.collides=function(c,u){return s.collides(c,u)},l(r,"collides","SAT.collides ➤ replaced by Collision.collides")})()}),(function(t,n,i){var r={};t.exports=r,i(1);var s=i(0);(function(){r.pathToVertices=function(a,l){typeof window<"u"&&!("SVGPathSeg"in window)&&s.warn("Svg.pathToVertices: SVGPathSeg not defined, a polyfill is required.");var c,u,f,d,h,g,p,m,_,x,T=[],S,v,w=0,E=0,A=0;l=l||15;var M=function(b,C,I){var D=I%2===1&&I>1;if(!_||b!=_.x||C!=_.y){_&&D?(S=_.x,v=_.y):(S=0,v=0);var U={x:S+b,y:v+C};(D||!_)&&(_=U),T.push(U),E=S+b,A=v+C}},y=function(b){var C=b.pathSegTypeAsLetter.toUpperCase();if(C!=="Z"){switch(C){case"M":case"L":case"T":case"C":case"S":case"Q":E=b.x,A=b.y;break;case"H":E=b.x;break;case"V":A=b.y;break}M(E,A,b.pathSegType)}};for(r._svgPathToAbsolute(a),f=a.getTotalLength(),g=[],c=0;c<a.pathSegList.numberOfItems;c+=1)g.push(a.pathSegList.getItem(c));for(p=g.concat();w<f;){if(x=a.getPathSegAtLength(w),h=g[x],h!=m){for(;p.length&&p[0]!=h;)y(p.shift());m=h}switch(h.pathSegTypeAsLetter.toUpperCase()){case"C":case"T":case"S":case"Q":case"A":d=a.getPointAtLength(w),M(d.x,d.y,0);break}w+=l}for(c=0,u=p.length;c<u;++c)y(p[c]);return T},r._svgPathToAbsolute=function(a){for(var l,c,u,f,d,h,g=a.pathSegList,p=0,m=0,_=g.numberOfItems,x=0;x<_;++x){var T=g.getItem(x),S=T.pathSegTypeAsLetter;if(/[MLHVCSQTA]/.test(S))"x"in T&&(p=T.x),"y"in T&&(m=T.y);else switch("x1"in T&&(u=p+T.x1),"x2"in T&&(d=p+T.x2),"y1"in T&&(f=m+T.y1),"y2"in T&&(h=m+T.y2),"x"in T&&(p+=T.x),"y"in T&&(m+=T.y),S){case"m":g.replaceItem(a.createSVGPathSegMovetoAbs(p,m),x);break;case"l":g.replaceItem(a.createSVGPathSegLinetoAbs(p,m),x);break;case"h":g.replaceItem(a.createSVGPathSegLinetoHorizontalAbs(p),x);break;case"v":g.replaceItem(a.createSVGPathSegLinetoVerticalAbs(m),x);break;case"c":g.replaceItem(a.createSVGPathSegCurvetoCubicAbs(p,m,u,f,d,h),x);break;case"s":g.replaceItem(a.createSVGPathSegCurvetoCubicSmoothAbs(p,m,d,h),x);break;case"q":g.replaceItem(a.createSVGPathSegCurvetoQuadraticAbs(p,m,u,f),x);break;case"t":g.replaceItem(a.createSVGPathSegCurvetoQuadraticSmoothAbs(p,m),x);break;case"a":g.replaceItem(a.createSVGPathSegArcAbs(p,m,T.r1,T.r2,T.angle,T.largeArcFlag,T.sweepFlag),x);break;case"z":case"Z":p=l,m=c;break}(S=="M"||S=="m")&&(l=p,c=m)}}})()}),(function(t,n,i){var r={};t.exports=r;var s=i(6);i(0),(function(){r.create=s.create,r.add=s.add,r.remove=s.remove,r.clear=s.clear,r.addComposite=s.addComposite,r.addBody=s.addBody,r.addConstraint=s.addConstraint})()})])})})(Da)),Da.exports}var hy=uy();const Ht=ly(hy);class fy{constructor(e){this.container=e,this.engine=Ht.Engine.create({gravity:{x:0,y:1.25}}),this.runner=Ht.Runner.create(),this.items=[],this.rafId=null,this.active=!1}activate(){if(this.active)return;this.active=!0;const e=window.innerWidth,t=window.innerHeight;this.container.querySelectorAll(".i2-headline").forEach(m=>{m.style.overflow="visible"});const n=this.container.querySelector("#energy-beam-canvas");n&&(n.style.transition="opacity 0.45s ease",n.style.opacity="0");const i=this.container.querySelector("#i2-hand-wrap");i&&(i.style.transition="transform 0.9s cubic-bezier(0.55, 0, 1, 0.45), opacity 0.85s ease",i.style.transform=`translate(-10%, ${t+300}px) rotate(-14deg)`,i.style.opacity="0",setTimeout(()=>{i.style.display="none"},950)),this.container.querySelectorAll(".i2-headline-line").forEach(m=>{const _=m.textContent;m.textContent="";for(const x of _)if(x===" "){const T=document.createElement("span");T.innerHTML="&nbsp;",T.style.display="inline-block",m.appendChild(T)}else{const T=document.createElement("span");T.textContent=x,T.className="i2-physics-token",T.style.display="inline-block",m.appendChild(T)}}),this.container.querySelectorAll(".i2-eyebrow, .i2-subtitle, .i2-nav-center, .i2-feature-text, .i2-bottom-left, .i2-bottom-center, .i2-bottom-right").forEach(m=>{const _=m.textContent.trim().split(/\s+/);m.textContent="",_.forEach((x,T)=>{const S=document.createElement("span");S.textContent=x,S.className="i2-physics-token",S.style.display="inline-block",m.appendChild(S),T<_.length-1&&m.appendChild(document.createTextNode(" "))})});const s=this.container.querySelectorAll(".i2-logo, .i2-access-badge, .i2-status-dot, .i2-feature-icon, .i2-physics-token"),a=[];s.forEach(m=>{const _=m.getBoundingClientRect();_.width>=2&&_.height>=2&&a.push({el:m,rect:_})});const l=[];a.forEach(({el:m,rect:_})=>{const x=Ht.Bodies.rectangle(_.left+_.width/2,_.top+_.height/2,_.width,_.height,{restitution:.48,friction:.4,frictionAir:.014,density:.002});Ht.Body.setAngularVelocity(x,(Math.random()-.5)*.09),Ht.Body.setVelocity(x,{x:(Math.random()-.5)*2.2,y:(Math.random()-.5)*1.2}),m.style.position="fixed",m.style.left=`${_.left}px`,m.style.top=`${_.top}px`,m.style.width=`${_.width}px`,m.style.height=`${_.height}px`,m.style.margin="0",m.style.transition="none",m.style.pointerEvents="auto",m.style.cursor="grab",m.style.zIndex="25",l.push(x),this.items.push({el:m,body:x,origLeft:_.left,origTop:_.top,w:_.width,h:_.height})});const c=100,u=Ht.Bodies.rectangle(e/2,t+c/2,e*2,c,{isStatic:!0}),f=Ht.Bodies.rectangle(-c/2,t/2,c,t*3,{isStatic:!0}),d=Ht.Bodies.rectangle(e+c/2,t/2,c,t*3,{isStatic:!0});Ht.Composite.add(this.engine.world,[...l,u,f,d]);const h=Ht.Mouse.create(this.container),g=Ht.MouseConstraint.create(this.engine,{mouse:h,constraint:{stiffness:.2,render:{visible:!1}}});Ht.Composite.add(this.engine.world,g),Ht.Runner.run(this.runner,this.engine);const p=()=>{if(this.active){for(const m of this.items){const _=m.body.position.x-m.w/2-m.origLeft,x=m.body.position.y-m.h/2-m.origTop;m.el.style.transform=`translate3d(${_}px, ${x}px, 0) rotate(${m.body.angle}rad)`}this.rafId=requestAnimationFrame(p)}};this.rafId=requestAnimationFrame(p)}dispose(){this.active=!1,cancelAnimationFrame(this.rafId),Ht.Runner.stop(this.runner),Ht.Engine.clear(this.engine),this.items=[]}}function ni(o){if(o===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return o}function Nf(o,e){o.prototype=Object.create(e.prototype),o.prototype.constructor=o,o.__proto__=e}/*!
 * GSAP 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var fn={autoSleep:120,force3D:"auto",nullTargetWarn:1,units:{lineHeight:""}},Ns={duration:.5,overwrite:!1,delay:0},Cc,Ut,ut,Mn=1e8,at=1/Mn,Zl=Math.PI*2,dy=Zl/4,py=0,Ff=Math.sqrt,my=Math.cos,gy=Math.sin,Pt=function(e){return typeof e=="string"},vt=function(e){return typeof e=="function"},hi=function(e){return typeof e=="number"},Pc=function(e){return typeof e>"u"},Gn=function(e){return typeof e=="object"},Jt=function(e){return e!==!1},Ic=function(){return typeof window<"u"},wa=function(e){return vt(e)||Pt(e)},Of=typeof ArrayBuffer=="function"&&ArrayBuffer.isView||function(){},kt=Array.isArray,_y=/random\([^)]+\)/g,vy=/,\s*/g,vh=/(?:-?\.?\d|\.)+/gi,Bf=/[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,Lr=/[-+=.]*\d+[.e-]*\d*[a-z%]*/g,Yo=/[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,kf=/[+-]=-?[.\d]+/,xy=/[^,'"\[\]\s]+/gi,yy=/^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,ft,On,Jl,Lc,dn={},Xa={},zf,Vf=function(e){return(Xa=es(e,dn))&&nn},Dc=function(e,t){return console.warn("Invalid property",e,"set to",t,"Missing plugin? gsap.registerPlugin()")},Fs=function(e,t){return!t&&console.warn(e)},Hf=function(e,t){return e&&(dn[e]=t)&&Xa&&(Xa[e]=t)||dn},Os=function(){return 0},Sy={suppressEvents:!0,isStart:!0,kill:!1},Ua={suppressEvents:!0,kill:!1},My={suppressEvents:!0},Uc={},Pi=[],Ql={},Gf,on={},qo={},xh=30,Na=[],Nc="",Fc=function(e){var t=e[0],n,i;if(Gn(t)||vt(t)||(e=[e]),!(n=(t._gsap||{}).harness)){for(i=Na.length;i--&&!Na[i].targetTest(t););n=Na[i]}for(i=e.length;i--;)e[i]&&(e[i]._gsap||(e[i]._gsap=new hd(e[i],n)))||e.splice(i,1);return e},tr=function(e){return e._gsap||Fc(Tn(e))[0]._gsap},Wf=function(e,t,n){return(n=e[t])&&vt(n)?e[t]():Pc(n)&&e.getAttribute&&e.getAttribute(t)||n},Qt=function(e,t){return(e=e.split(",")).forEach(t)||e},xt=function(e){return Math.round(e*1e5)/1e5||0},ht=function(e){return Math.round(e*1e7)/1e7||0},Br=function(e,t){var n=t.charAt(0),i=parseFloat(t.substr(2));return e=parseFloat(e),n==="+"?e+i:n==="-"?e-i:n==="*"?e*i:e/i},Ty=function(e,t){for(var n=t.length,i=0;e.indexOf(t[i])<0&&++i<n;);return i<n},Ya=function(){var e=Pi.length,t=Pi.slice(0),n,i;for(Ql={},Pi.length=0,n=0;n<e;n++)i=t[n],i&&i._lazy&&(i.render(i._lazy[0],i._lazy[1],!0)._lazy=0)},Oc=function(e){return!!(e._initted||e._startAt||e.add)},Xf=function(e,t,n,i){Pi.length&&!Ut&&Ya(),e.render(t,n,!!(Ut&&t<0&&Oc(e))),Pi.length&&!Ut&&Ya()},Yf=function(e){var t=parseFloat(e);return(t||t===0)&&(e+"").match(xy).length<2?t:Pt(e)?e.trim():e},qf=function(e){return e},pn=function(e,t){for(var n in t)n in e||(e[n]=t[n]);return e},Ey=function(e){return function(t,n){for(var i in n)i in t||i==="duration"&&e||i==="ease"||(t[i]=n[i])}},es=function(e,t){for(var n in t)e[n]=t[n];return e},yh=function o(e,t){for(var n in t)n!=="__proto__"&&n!=="constructor"&&n!=="prototype"&&(e[n]=Gn(t[n])?o(e[n]||(e[n]={}),t[n]):t[n]);return e},qa=function(e,t){var n={},i;for(i in e)i in t||(n[i]=e[i]);return n},Rs=function(e){var t=e.parent||ft,n=e.keyframes?Ey(kt(e.keyframes)):pn;if(Jt(e.inherit))for(;t;)n(e,t.vars.defaults),t=t.parent||t._dp;return e},wy=function(e,t){for(var n=e.length,i=n===t.length;i&&n--&&e[n]===t[n];);return n<0},Kf=function(e,t,n,i,r){var s=e[i],a;if(r)for(a=t[r];s&&s[r]>a;)s=s._prev;return s?(t._next=s._next,s._next=t):(t._next=e[n],e[n]=t),t._next?t._next._prev=t:e[i]=t,t._prev=s,t.parent=t._dp=e,t},so=function(e,t,n,i){n===void 0&&(n="_first"),i===void 0&&(i="_last");var r=t._prev,s=t._next;r?r._next=s:e[n]===t&&(e[n]=s),s?s._prev=r:e[i]===t&&(e[i]=r),t._next=t._prev=t.parent=null},Li=function(e,t){e.parent&&(!t||e.parent.autoRemoveChildren)&&e.parent.remove&&e.parent.remove(e),e._act=0},nr=function(e,t){if(e&&(!t||t._end>e._dur||t._start<0))for(var n=e;n;)n._dirty=1,n=n.parent;return e},Ay=function(e){for(var t=e.parent;t&&t.parent;)t._dirty=1,t.totalDuration(),t=t.parent;return e},ec=function(e,t,n,i){return e._startAt&&(Ut?e._startAt.revert(Ua):e.vars.immediateRender&&!e.vars.autoRevert||e._startAt.render(t,!0,i))},by=function o(e){return!e||e._ts&&o(e.parent)},Sh=function(e){return e._repeat?ts(e._tTime,e=e.duration()+e._rDelay)*e:0},ts=function(e,t){var n=Math.floor(e=ht(e/t));return e&&n===e?n-1:n},Ka=function(e,t){return(e-t._start)*t._ts+(t._ts>=0?0:t._dirty?t.totalDuration():t._tDur)},ao=function(e){return e._end=ht(e._start+(e._tDur/Math.abs(e._ts||e._rts||at)||0))},oo=function(e,t){var n=e._dp;return n&&n.smoothChildTiming&&e._ts&&(e._start=ht(n._time-(e._ts>0?t/e._ts:((e._dirty?e.totalDuration():e._tDur)-t)/-e._ts)),ao(e),n._dirty||nr(n,e)),e},jf=function(e,t){var n;if((t._time||!t._dur&&t._initted||t._start<e._time&&(t._dur||!t.add))&&(n=Ka(e.rawTime(),t),(!t._dur||js(0,t.totalDuration(),n)-t._tTime>at)&&t.render(n,!0)),nr(e,t)._dp&&e._initted&&e._time>=e._dur&&e._ts){if(e._dur<e.duration())for(n=e;n._dp;)n.rawTime()>=0&&n.totalTime(n._tTime),n=n._dp;e._zTime=-at}},kn=function(e,t,n,i){return t.parent&&Li(t),t._start=ht((hi(n)?n:!n&&ja(t)&&(!e._last||e._last._start>=e._time)?e._last?e._last._start:e._time:n||e!==ft?vn(e,n,t):e._time)+t._delay),t._end=ht(t._start+(t.totalDuration()/Math.abs(t.timeScale())||0)),Kf(e,t,"_first","_last",e._sort?"_start":0),ja(t)||(e._recent=t),i||jf(e,t),e._ts<0&&oo(e,e._tTime),e},$f=function(e,t){return(dn.ScrollTrigger||Dc("scrollTrigger",t))&&dn.ScrollTrigger.create(t,e)},Zf=function(e,t,n,i,r){if(kc(e,t,r),!e._initted)return 1;if(!n&&e._pt&&!Ut&&(e._dur&&e.vars.lazy!==!1||!e._dur&&e.vars.lazy)&&Gf!==ln.frame)return Pi.push(e),e._lazy=[r,i],1},Ry=function o(e){var t=e.parent;return t&&t._ts&&t._initted&&!t._lock&&(t.rawTime()<0||o(t))},ja=function(e){var t=e.data;return t==="isFromStart"||t==="isStart"},Cy=function(e,t,n,i){var r=e.ratio,s=t<0||!t&&(!e._start&&Ry(e)&&!(!e._initted&&ja(e))||(e._ts<0||e._dp._ts<0)&&!ja(e))?0:1,a=e._rDelay,l=0,c,u,f;if(a&&e._repeat&&(l=js(0,e._tDur,t),u=ts(l,a),e._yoyo&&u&1&&(s=1-s),u!==ts(e._tTime,a)&&(r=1-s,e.vars.repeatRefresh&&e._initted&&e.invalidate())),s!==r||Ut||i||e._zTime===at||!t&&e._zTime){if(!e._initted&&Zf(e,t,i,n,l))return;for(f=e._zTime,e._zTime=t||(n?at:0),n||(n=t&&!f),e.ratio=s,e._from&&(s=1-s),e._time=0,e._tTime=l,c=e._pt;c;)c.r(s,c.d),c=c._next;t<0&&ec(e,t,n,!0),e._onUpdate&&!n&&un(e,"onUpdate"),l&&e._repeat&&!n&&e.parent&&un(e,"onRepeat"),(t>=e._tDur||t<0)&&e.ratio===s&&(s&&Li(e,1),!n&&!Ut&&(un(e,s?"onComplete":"onReverseComplete",!0),e._prom&&e._prom()))}else e._zTime||(e._zTime=t)},Py=function(e,t,n){var i;if(n>t)for(i=e._first;i&&i._start<=n;){if(i.data==="isPause"&&i._start>t)return i;i=i._next}else for(i=e._last;i&&i._start>=n;){if(i.data==="isPause"&&i._start<t)return i;i=i._prev}},ns=function(e,t,n,i){var r=e._repeat,s=ht(t)||0,a=e._tTime/e._tDur;return a&&!i&&(e._time*=s/e._dur),e._dur=s,e._tDur=r?r<0?1e10:ht(s*(r+1)+e._rDelay*r):s,a>0&&!i&&oo(e,e._tTime=e._tDur*a),e.parent&&ao(e),n||nr(e.parent,e),e},Mh=function(e){return e instanceof $t?nr(e):ns(e,e._dur)},Iy={_start:0,endTime:Os,totalDuration:Os},vn=function o(e,t,n){var i=e.labels,r=e._recent||Iy,s=e.duration()>=Mn?r.endTime(!1):e._dur,a,l,c;return Pt(t)&&(isNaN(t)||t in i)?(l=t.charAt(0),c=t.substr(-1)==="%",a=t.indexOf("="),l==="<"||l===">"?(a>=0&&(t=t.replace(/=/,"")),(l==="<"?r._start:r.endTime(r._repeat>=0))+(parseFloat(t.substr(1))||0)*(c?(a<0?r:n).totalDuration()/100:1)):a<0?(t in i||(i[t]=s),i[t]):(l=parseFloat(t.charAt(a-1)+t.substr(a+1)),c&&n&&(l=l/100*(kt(n)?n[0]:n).totalDuration()),a>1?o(e,t.substr(0,a-1),n)+l:s+l)):t==null?s:+t},Cs=function(e,t,n){var i=hi(t[1]),r=(i?2:1)+(e<2?0:1),s=t[r],a,l;if(i&&(s.duration=t[1]),s.parent=n,e){for(a=s,l=n;l&&!("immediateRender"in a);)a=l.vars.defaults||{},l=Jt(l.vars.inherit)&&l.parent;s.immediateRender=Jt(a.immediateRender),e<2?s.runBackwards=1:s.startAt=t[r-1]}return new Tt(t[0],s,t[r+1])},Ni=function(e,t){return e||e===0?t(e):t},js=function(e,t,n){return n<e?e:n>t?t:n},Bt=function(e,t){return!Pt(e)||!(t=yy.exec(e))?"":t[1]},Ly=function(e,t,n){return Ni(n,function(i){return js(e,t,i)})},tc=[].slice,Jf=function(e,t){return e&&Gn(e)&&"length"in e&&(!t&&!e.length||e.length-1 in e&&Gn(e[0]))&&!e.nodeType&&e!==On},Dy=function(e,t,n){return n===void 0&&(n=[]),e.forEach(function(i){var r;return Pt(i)&&!t||Jf(i,1)?(r=n).push.apply(r,Tn(i)):n.push(i)})||n},Tn=function(e,t,n){return ut&&!t&&ut.selector?ut.selector(e):Pt(e)&&!n&&(Jl||!is())?tc.call((t||Lc).querySelectorAll(e),0):kt(e)?Dy(e,n):Jf(e)?tc.call(e,0):e?[e]:[]},nc=function(e){return e=Tn(e)[0]||Fs("Invalid scope")||{},function(t){var n=e.current||e.nativeElement||e;return Tn(t,n.querySelectorAll?n:n===e?Fs("Invalid scope")||Lc.createElement("div"):e)}},Qf=function(e){return e.sort(function(){return .5-Math.random()})},ed=function(e){if(vt(e))return e;var t=Gn(e)?e:{each:e},n=ir(t.ease),i=t.from||0,r=parseFloat(t.base)||0,s={},a=i>0&&i<1,l=isNaN(i)||a,c=t.axis,u=i,f=i;return Pt(i)?u=f={center:.5,edges:.5,end:1}[i]||0:!a&&l&&(u=i[0],f=i[1]),function(d,h,g){var p=(g||t).length,m=s[p],_,x,T,S,v,w,E,A,M;if(!m){if(M=t.grid==="auto"?0:(t.grid||[1,Mn])[1],!M){for(E=-Mn;E<(E=g[M++].getBoundingClientRect().left)&&M<p;);M<p&&M--}for(m=s[p]=[],_=l?Math.min(M,p)*u-.5:i%M,x=M===Mn?0:l?p*f/M-.5:i/M|0,E=0,A=Mn,w=0;w<p;w++)T=w%M-_,S=x-(w/M|0),m[w]=v=c?Math.abs(c==="y"?S:T):Ff(T*T+S*S),v>E&&(E=v),v<A&&(A=v);i==="random"&&Qf(m),m.max=E-A,m.min=A,m.v=p=(parseFloat(t.amount)||parseFloat(t.each)*(M>p?p-1:c?c==="y"?p/M:M:Math.max(M,p/M))||0)*(i==="edges"?-1:1),m.b=p<0?r-p:r,m.u=Bt(t.amount||t.each)||0,n=n&&p<0?Yy(n):n}return p=(m[d]-m.min)/m.max||0,ht(m.b+(n?n(p):p)*m.v)+m.u}},ic=function(e){var t=Math.pow(10,((e+"").split(".")[1]||"").length);return function(n){var i=ht(Math.round(parseFloat(n)/e)*e*t);return(i-i%1)/t+(hi(n)?0:Bt(n))}},td=function(e,t){var n=kt(e),i,r;return!n&&Gn(e)&&(i=n=e.radius||Mn,e.values?(e=Tn(e.values),(r=!hi(e[0]))&&(i*=i)):e=ic(e.increment)),Ni(t,n?vt(e)?function(s){return r=e(s),Math.abs(r-s)<=i?r:s}:function(s){for(var a=parseFloat(r?s.x:s),l=parseFloat(r?s.y:0),c=Mn,u=0,f=e.length,d,h;f--;)r?(d=e[f].x-a,h=e[f].y-l,d=d*d+h*h):d=Math.abs(e[f]-a),d<c&&(c=d,u=f);return u=!i||c<=i?e[u]:s,r||u===s||hi(s)?u:u+Bt(s)}:ic(e))},nd=function(e,t,n,i){return Ni(kt(e)?!t:n===!0?!!(n=0):!i,function(){return kt(e)?e[~~(Math.random()*e.length)]:(n=n||1e-5)&&(i=n<1?Math.pow(10,(n+"").length-2):1)&&Math.floor(Math.round((e-n/2+Math.random()*(t-e+n*.99))/n)*n*i)/i})},Uy=function(){for(var e=arguments.length,t=new Array(e),n=0;n<e;n++)t[n]=arguments[n];return function(i){return t.reduce(function(r,s){return s(r)},i)}},Ny=function(e,t){return function(n){return e(parseFloat(n))+(t||Bt(n))}},Fy=function(e,t,n){return rd(e,t,0,1,n)},id=function(e,t,n){return Ni(n,function(i){return e[~~t(i)]})},Oy=function o(e,t,n){var i=t-e;return kt(e)?id(e,o(0,e.length),t):Ni(n,function(r){return(i+(r-e)%i)%i+e})},By=function o(e,t,n){var i=t-e,r=i*2;return kt(e)?id(e,o(0,e.length-1),t):Ni(n,function(s){return s=(r+(s-e)%r)%r||0,e+(s>i?r-s:s)})},Bs=function(e){return e.replace(_y,function(t){var n=t.indexOf("[")+1,i=t.substring(n||7,n?t.indexOf("]"):t.length-1).split(vy);return nd(n?i:+i[0],n?0:+i[1],+i[2]||1e-5)})},rd=function(e,t,n,i,r){var s=t-e,a=i-n;return Ni(r,function(l){return n+((l-e)/s*a||0)})},ky=function o(e,t,n,i){var r=isNaN(e+t)?0:function(h){return(1-h)*e+h*t};if(!r){var s=Pt(e),a={},l,c,u,f,d;if(n===!0&&(i=1)&&(n=null),s)e={p:e},t={p:t};else if(kt(e)&&!kt(t)){for(u=[],f=e.length,d=f-2,c=1;c<f;c++)u.push(o(e[c-1],e[c]));f--,r=function(g){g*=f;var p=Math.min(d,~~g);return u[p](g-p)},n=t}else i||(e=es(kt(e)?[]:{},e));if(!u){for(l in t)Bc.call(a,e,l,"get",t[l]);r=function(g){return Hc(g,a)||(s?e.p:e)}}}return Ni(n,r)},Th=function(e,t,n){var i=e.labels,r=Mn,s,a,l;for(s in i)a=i[s]-t,a<0==!!n&&a&&r>(a=Math.abs(a))&&(l=s,r=a);return l},un=function(e,t,n){var i=e.vars,r=i[t],s=ut,a=e._ctx,l,c,u;if(r)return l=i[t+"Params"],c=i.callbackScope||e,n&&Pi.length&&Ya(),a&&(ut=a),u=l?r.apply(c,l):r.call(c),ut=s,u},Ts=function(e){return Li(e),e.scrollTrigger&&e.scrollTrigger.kill(!!Ut),e.progress()<1&&un(e,"onInterrupt"),e},Dr,sd=[],ad=function(e){if(e)if(e=!e.name&&e.default||e,Ic()||e.headless){var t=e.name,n=vt(e),i=t&&!n&&e.init?function(){this._props=[]}:e,r={init:Os,render:Hc,add:Bc,kill:nS,modifier:tS,rawVars:0},s={targetTest:0,get:0,getSetter:Vc,aliases:{},register:0};if(is(),e!==i){if(on[t])return;pn(i,pn(qa(e,r),s)),es(i.prototype,es(r,qa(e,s))),on[i.prop=t]=i,e.targetTest&&(Na.push(i),Uc[t]=1),t=(t==="css"?"CSS":t.charAt(0).toUpperCase()+t.substr(1))+"Plugin"}Hf(t,i),e.register&&e.register(nn,i,en)}else sd.push(e)},ot=255,Es={aqua:[0,ot,ot],lime:[0,ot,0],silver:[192,192,192],black:[0,0,0],maroon:[128,0,0],teal:[0,128,128],blue:[0,0,ot],navy:[0,0,128],white:[ot,ot,ot],olive:[128,128,0],yellow:[ot,ot,0],orange:[ot,165,0],gray:[128,128,128],purple:[128,0,128],green:[0,128,0],red:[ot,0,0],pink:[ot,192,203],cyan:[0,ot,ot],transparent:[ot,ot,ot,0]},Ko=function(e,t,n){return e+=e<0?1:e>1?-1:0,(e*6<1?t+(n-t)*e*6:e<.5?n:e*3<2?t+(n-t)*(2/3-e)*6:t)*ot+.5|0},od=function(e,t,n){var i=e?hi(e)?[e>>16,e>>8&ot,e&ot]:0:Es.black,r,s,a,l,c,u,f,d,h,g;if(!i){if(e.substr(-1)===","&&(e=e.substr(0,e.length-1)),Es[e])i=Es[e];else if(e.charAt(0)==="#"){if(e.length<6&&(r=e.charAt(1),s=e.charAt(2),a=e.charAt(3),e="#"+r+r+s+s+a+a+(e.length===5?e.charAt(4)+e.charAt(4):"")),e.length===9)return i=parseInt(e.substr(1,6),16),[i>>16,i>>8&ot,i&ot,parseInt(e.substr(7),16)/255];e=parseInt(e.substr(1),16),i=[e>>16,e>>8&ot,e&ot]}else if(e.substr(0,3)==="hsl"){if(i=g=e.match(vh),!t)l=+i[0]%360/360,c=+i[1]/100,u=+i[2]/100,s=u<=.5?u*(c+1):u+c-u*c,r=u*2-s,i.length>3&&(i[3]*=1),i[0]=Ko(l+1/3,r,s),i[1]=Ko(l,r,s),i[2]=Ko(l-1/3,r,s);else if(~e.indexOf("="))return i=e.match(Bf),n&&i.length<4&&(i[3]=1),i}else i=e.match(vh)||Es.transparent;i=i.map(Number)}return t&&!g&&(r=i[0]/ot,s=i[1]/ot,a=i[2]/ot,f=Math.max(r,s,a),d=Math.min(r,s,a),u=(f+d)/2,f===d?l=c=0:(h=f-d,c=u>.5?h/(2-f-d):h/(f+d),l=f===r?(s-a)/h+(s<a?6:0):f===s?(a-r)/h+2:(r-s)/h+4,l*=60),i[0]=~~(l+.5),i[1]=~~(c*100+.5),i[2]=~~(u*100+.5)),n&&i.length<4&&(i[3]=1),i},ld=function(e){var t=[],n=[],i=-1;return e.split(Ii).forEach(function(r){var s=r.match(Lr)||[];t.push.apply(t,s),n.push(i+=s.length+1)}),t.c=n,t},Eh=function(e,t,n){var i="",r=(e+i).match(Ii),s=t?"hsla(":"rgba(",a=0,l,c,u,f;if(!r)return e;if(r=r.map(function(d){return(d=od(d,t,1))&&s+(t?d[0]+","+d[1]+"%,"+d[2]+"%,"+d[3]:d.join(","))+")"}),n&&(u=ld(e),l=n.c,l.join(i)!==u.c.join(i)))for(c=e.replace(Ii,"1").split(Lr),f=c.length-1;a<f;a++)i+=c[a]+(~l.indexOf(a)?r.shift()||s+"0,0,0,0)":(u.length?u:r.length?r:n).shift());if(!c)for(c=e.split(Ii),f=c.length-1;a<f;a++)i+=c[a]+r[a];return i+c[f]},Ii=(function(){var o="(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b",e;for(e in Es)o+="|"+e+"\\b";return new RegExp(o+")","gi")})(),zy=/hsl[a]?\(/,cd=function(e){var t=e.join(" "),n;if(Ii.lastIndex=0,Ii.test(t))return n=zy.test(t),e[1]=Eh(e[1],n),e[0]=Eh(e[0],n,ld(e[1])),!0},ks,ln=(function(){var o=Date.now,e=500,t=33,n=o(),i=n,r=1e3/240,s=r,a=[],l,c,u,f,d,h,g=function p(m){var _=o()-i,x=m===!0,T,S,v,w;if((_>e||_<0)&&(n+=_-t),i+=_,v=i-n,T=v-s,(T>0||x)&&(w=++f.frame,d=v-f.time*1e3,f.time=v=v/1e3,s+=T+(T>=r?0:r-T),S=1),x||(l=c(p)),S)for(h=0;h<a.length;h++)a[h](v,d,w,m)};return f={time:0,frame:0,tick:function(){g(!0)},deltaRatio:function(m){return d/(1e3/(m||60))},wake:function(){zf&&(!Jl&&Ic()&&(On=Jl=window,Lc=On.document||{},dn.gsap=nn,(On.gsapVersions||(On.gsapVersions=[])).push(nn.version),Vf(Xa||On.GreenSockGlobals||!On.gsap&&On||{}),sd.forEach(ad)),u=typeof requestAnimationFrame<"u"&&requestAnimationFrame,l&&f.sleep(),c=u||function(m){return setTimeout(m,s-f.time*1e3+1|0)},ks=1,g(2))},sleep:function(){(u?cancelAnimationFrame:clearTimeout)(l),ks=0,c=Os},lagSmoothing:function(m,_){e=m||1/0,t=Math.min(_||33,e)},fps:function(m){r=1e3/(m||240),s=f.time*1e3+r},add:function(m,_,x){var T=_?function(S,v,w,E){m(S,v,w,E),f.remove(T)}:m;return f.remove(m),a[x?"unshift":"push"](T),is(),T},remove:function(m,_){~(_=a.indexOf(m))&&a.splice(_,1)&&h>=_&&h--},_listeners:a},f})(),is=function(){return!ks&&ln.wake()},Ke={},Vy=/^[\d.\-M][\d.\-,\s]/,Hy=/["']/g,Gy=function(e){for(var t={},n=e.substr(1,e.length-3).split(":"),i=n[0],r=1,s=n.length,a,l,c;r<s;r++)l=n[r],a=r!==s-1?l.lastIndexOf(","):l.length,c=l.substr(0,a),t[i]=isNaN(c)?c.replace(Hy,"").trim():+c,i=l.substr(a+1).trim();return t},Wy=function(e){var t=e.indexOf("(")+1,n=e.indexOf(")"),i=e.indexOf("(",t);return e.substring(t,~i&&i<n?e.indexOf(")",n+1):n)},Xy=function(e){var t=(e+"").split("("),n=Ke[t[0]];return n&&t.length>1&&n.config?n.config.apply(null,~e.indexOf("{")?[Gy(t[1])]:Wy(e).split(",").map(Yf)):Ke._CE&&Vy.test(e)?Ke._CE("",e):n},Yy=function(e){return function(t){return 1-e(1-t)}},ir=function(e,t){return e&&(vt(e)?e:Ke[e]||Xy(e))||t},cr=function(e,t,n,i){n===void 0&&(n=function(l){return 1-t(1-l)}),i===void 0&&(i=function(l){return l<.5?t(l*2)/2:1-t((1-l)*2)/2});var r={easeIn:t,easeOut:n,easeInOut:i},s;return Qt(e,function(a){Ke[a]=dn[a]=r,Ke[s=a.toLowerCase()]=n;for(var l in r)Ke[s+(l==="easeIn"?".in":l==="easeOut"?".out":".inOut")]=Ke[a+"."+l]=r[l]}),r},ud=function(e){return function(t){return t<.5?(1-e(1-t*2))/2:.5+e((t-.5)*2)/2}},jo=function o(e,t,n){var i=t>=1?t:1,r=(n||(e?.3:.45))/(t<1?t:1),s=r/Zl*(Math.asin(1/i)||0),a=function(u){return u===1?1:i*Math.pow(2,-10*u)*gy((u-s)*r)+1},l=e==="out"?a:e==="in"?function(c){return 1-a(1-c)}:ud(a);return r=Zl/r,l.config=function(c,u){return o(e,c,u)},l},$o=function o(e,t){t===void 0&&(t=1.70158);var n=function(s){return s?--s*s*((t+1)*s+t)+1:0},i=e==="out"?n:e==="in"?function(r){return 1-n(1-r)}:ud(n);return i.config=function(r){return o(e,r)},i};Qt("Linear,Quad,Cubic,Quart,Quint,Strong",function(o,e){var t=e<5?e+1:e;cr(o+",Power"+(t-1),e?function(n){return Math.pow(n,t)}:function(n){return n},function(n){return 1-Math.pow(1-n,t)},function(n){return n<.5?Math.pow(n*2,t)/2:1-Math.pow((1-n)*2,t)/2})});Ke.Linear.easeNone=Ke.none=Ke.Linear.easeIn;cr("Elastic",jo("in"),jo("out"),jo());(function(o,e){var t=1/e,n=2*t,i=2.5*t,r=function(a){return a<t?o*a*a:a<n?o*Math.pow(a-1.5/e,2)+.75:a<i?o*(a-=2.25/e)*a+.9375:o*Math.pow(a-2.625/e,2)+.984375};cr("Bounce",function(s){return 1-r(1-s)},r)})(7.5625,2.75);cr("Expo",function(o){return Math.pow(2,10*(o-1))*o+o*o*o*o*o*o*(1-o)});cr("Circ",function(o){return-(Ff(1-o*o)-1)});cr("Sine",function(o){return o===1?1:-my(o*dy)+1});cr("Back",$o("in"),$o("out"),$o());Ke.SteppedEase=Ke.steps=dn.SteppedEase={config:function(e,t){e===void 0&&(e=1);var n=1/e,i=e+(t?0:1),r=t?1:0,s=1-at;return function(a){return((i*js(0,s,a)|0)+r)*n}}};Ns.ease=Ke["quad.out"];Qt("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt",function(o){return Nc+=o+","+o+"Params,"});var hd=function(e,t){this.id=py++,e._gsap=this,this.target=e,this.harness=t,this.get=t?t.get:Wf,this.set=t?t.getSetter:Vc},zs=(function(){function o(t){this.vars=t,this._delay=+t.delay||0,(this._repeat=t.repeat===1/0?-2:t.repeat||0)&&(this._rDelay=t.repeatDelay||0,this._yoyo=!!t.yoyo||!!t.yoyoEase),this._ts=1,ns(this,+t.duration,1,1),this.data=t.data,ut&&(this._ctx=ut,ut.data.push(this)),ks||ln.wake()}var e=o.prototype;return e.delay=function(n){return n||n===0?(this.parent&&this.parent.smoothChildTiming&&this.startTime(this._start+n-this._delay),this._delay=n,this):this._delay},e.duration=function(n){return arguments.length?this.totalDuration(this._repeat>0?n+(n+this._rDelay)*this._repeat:n):this.totalDuration()&&this._dur},e.totalDuration=function(n){return arguments.length?(this._dirty=0,ns(this,this._repeat<0?n:(n-this._repeat*this._rDelay)/(this._repeat+1))):this._tDur},e.totalTime=function(n,i){if(is(),!arguments.length)return this._tTime;var r=this._dp;if(r&&r.smoothChildTiming&&this._ts){for(oo(this,n),!r._dp||r.parent||jf(r,this);r&&r.parent;)r.parent._time!==r._start+(r._ts>=0?r._tTime/r._ts:(r.totalDuration()-r._tTime)/-r._ts)&&r.totalTime(r._tTime,!0),r=r.parent;!this.parent&&this._dp.autoRemoveChildren&&(this._ts>0&&n<this._tDur||this._ts<0&&n>0||!this._tDur&&!n)&&kn(this._dp,this,this._start-this._delay)}return(this._tTime!==n||!this._dur&&!i||this._initted&&Math.abs(this._zTime)===at||!this._initted&&this._dur&&n||!n&&!this._initted&&(this.add||this._ptLookup))&&(this._ts||(this._pTime=n),Xf(this,n,i)),this},e.time=function(n,i){return arguments.length?this.totalTime(Math.min(this.totalDuration(),n+Sh(this))%(this._dur+this._rDelay)||(n?this._dur:0),i):this._time},e.totalProgress=function(n,i){return arguments.length?this.totalTime(this.totalDuration()*n,i):this.totalDuration()?Math.min(1,this._tTime/this._tDur):this.rawTime()>=0&&this._initted?1:0},e.progress=function(n,i){return arguments.length?this.totalTime(this.duration()*(this._yoyo&&!(this.iteration()&1)?1-n:n)+Sh(this),i):this.duration()?Math.min(1,this._time/this._dur):this.rawTime()>0?1:0},e.iteration=function(n,i){var r=this.duration()+this._rDelay;return arguments.length?this.totalTime(this._time+(n-1)*r,i):this._repeat?ts(this._tTime,r)+1:1},e.timeScale=function(n,i){if(!arguments.length)return this._rts===-at?0:this._rts;if(this._rts===n)return this;var r=this.parent&&this._ts?Ka(this.parent._time,this):this._tTime,s=this._rts<0;this._rts=+n||0,this._ts=this._ps||n===-at?0:this._rts;var a=this.totalDuration();return(s!==this._rts<0||r>0&&r<a)&&this.totalTime(js(-Math.abs(this._delay),a,r),i!==!1),ao(this),Ay(this)},e.paused=function(n){if(!arguments.length)return this._ps;if(this._ps!==n)if(this._ps=n,n)this._pTime=this._tTime||Math.max(-this._delay,this.rawTime()),this._ts=this._act=0;else{is(),this._ts=this._rts;var i=this.parent&&!this.parent.smoothChildTiming?this.rawTime():this._tTime||this._pTime,r=this.progress()===1&&Math.abs(this._zTime)!==at,s;if(r)for(this._tTime-=at,s=this._first;s;){if(!s._dur&&s._zTime<0&&s._ts&&s._start<=i+at){r=!1;break}s=s._next}this.totalTime(i,r)}return this},e.startTime=function(n){if(arguments.length){this._start=ht(n);var i=this.parent||this._dp;return i&&(i._sort||!this.parent)&&kn(i,this,this._start-this._delay),this}return this._start},e.endTime=function(n){return this._start+(Jt(n)?this.totalDuration():this.duration())/Math.abs(this._ts||1)},e.rawTime=function(n){var i=this.parent||this._dp;return i?n&&(!this._ts||this._repeat&&this._time&&this.totalProgress()<1)?this._tTime%(this._dur+this._rDelay):this._ts?Ka(i.rawTime(n),this):this._tTime:this._tTime},e.revert=function(n){n===void 0&&(n=My);var i=Ut;return Ut=n,Oc(this)&&(this.timeline&&this.timeline.revert(n),this.totalTime(-.01,n.suppressEvents)),this.data!=="nested"&&n.kill!==!1&&this.kill(),Ut=i,this},e.globalTime=function(n){for(var i=this,r=arguments.length?n:i.rawTime();i;)r=i._start+r/(Math.abs(i._ts)||1),i=i._dp;return!this.parent&&this._sat?this._sat.globalTime(n):r},e.repeat=function(n){return arguments.length?(this._repeat=n===1/0?-2:n,Mh(this)):this._repeat===-2?1/0:this._repeat},e.repeatDelay=function(n){if(arguments.length){var i=this._time;return this._rDelay=n,Mh(this),i?this.time(i):this}return this._rDelay},e.yoyo=function(n){return arguments.length?(this._yoyo=n,this):this._yoyo},e.seek=function(n,i){return this.totalTime(vn(this,n),Jt(i))},e.restart=function(n,i){return this.play().totalTime(n?-this._delay:0,Jt(i)),this._dur||(this._zTime=-at),this},e.play=function(n,i){return n!=null&&this.seek(n,i),this.reversed(!1).paused(!1)},e.reverse=function(n,i){return n!=null&&this.seek(n||this.totalDuration(),i),this.reversed(!0).paused(!1)},e.pause=function(n,i){return n!=null&&this.seek(n,i),this.paused(!0)},e.resume=function(){return this.paused(!1)},e.reversed=function(n){return arguments.length?(!!n!==this.reversed()&&this.timeScale(-this._rts||(n?-at:0)),this):this._rts<0},e.invalidate=function(){return this._initted=this._act=0,this._zTime=-at,this},e.isActive=function(){var n=this.parent||this._dp,i=this._start,r;return!!(!n||this._ts&&this._initted&&n.isActive()&&(r=n.rawTime(!0))>=i&&r<this.endTime(!0)-at)},e.eventCallback=function(n,i,r){var s=this.vars;return arguments.length>1?(i?(s[n]=i,r&&(s[n+"Params"]=r),n==="onUpdate"&&(this._onUpdate=i)):delete s[n],this):s[n]},e.then=function(n){var i=this,r=i._prom;return new Promise(function(s){var a=vt(n)?n:qf,l=function(){var u=i.then;i.then=null,r&&r(),vt(a)&&(a=a(i))&&(a.then||a===i)&&(i.then=u),s(a),i.then=u};i._initted&&i.totalProgress()===1&&i._ts>=0||!i._tTime&&i._ts<0?l():i._prom=l})},e.kill=function(){Ts(this)},o})();pn(zs.prototype,{_time:0,_start:0,_end:0,_tTime:0,_tDur:0,_dirty:0,_repeat:0,_yoyo:!1,parent:null,_initted:!1,_rDelay:0,_ts:1,_dp:0,ratio:0,_zTime:-at,_prom:0,_ps:!1,_rts:1});var $t=(function(o){Nf(e,o);function e(n,i){var r;return n===void 0&&(n={}),r=o.call(this,n)||this,r.labels={},r.smoothChildTiming=!!n.smoothChildTiming,r.autoRemoveChildren=!!n.autoRemoveChildren,r._sort=Jt(n.sortChildren),ft&&kn(n.parent||ft,ni(r),i),n.reversed&&r.reverse(),n.paused&&r.paused(!0),n.scrollTrigger&&$f(ni(r),n.scrollTrigger),r}var t=e.prototype;return t.to=function(i,r,s){return Cs(0,arguments,this),this},t.from=function(i,r,s){return Cs(1,arguments,this),this},t.fromTo=function(i,r,s,a){return Cs(2,arguments,this),this},t.set=function(i,r,s){return r.duration=0,r.parent=this,Rs(r).repeatDelay||(r.repeat=0),r.immediateRender=!!r.immediateRender,new Tt(i,r,vn(this,s),1),this},t.call=function(i,r,s){return kn(this,Tt.delayedCall(0,i,r),s)},t.staggerTo=function(i,r,s,a,l,c,u){return s.duration=r,s.stagger=s.stagger||a,s.onComplete=c,s.onCompleteParams=u,s.parent=this,new Tt(i,s,vn(this,l)),this},t.staggerFrom=function(i,r,s,a,l,c,u){return s.runBackwards=1,Rs(s).immediateRender=Jt(s.immediateRender),this.staggerTo(i,r,s,a,l,c,u)},t.staggerFromTo=function(i,r,s,a,l,c,u,f){return a.startAt=s,Rs(a).immediateRender=Jt(a.immediateRender),this.staggerTo(i,r,a,l,c,u,f)},t.render=function(i,r,s){var a=this._time,l=this._dirty?this.totalDuration():this._tDur,c=this._dur,u=i<=0?0:ht(i),f=this._zTime<0!=i<0&&(this._initted||!c),d,h,g,p,m,_,x,T,S,v,w,E;if(this!==ft&&u>l&&i>=0&&(u=l),u!==this._tTime||s||f){if(a!==this._time&&c&&(u+=this._time-a,i+=this._time-a),d=u,S=this._start,T=this._ts,_=!T,f&&(c||(a=this._zTime),(i||!r)&&(this._zTime=i)),this._repeat){if(w=this._yoyo,m=c+this._rDelay,this._repeat<-1&&i<0)return this.totalTime(m*100+i,r,s);if(d=ht(u%m),u===l?(p=this._repeat,d=c):(v=ht(u/m),p=~~v,p&&p===v&&(d=c,p--),d>c&&(d=c)),v=ts(this._tTime,m),!a&&this._tTime&&v!==p&&this._tTime-v*m-this._dur<=0&&(v=p),w&&p&1&&(d=c-d,E=1),p!==v&&!this._lock){var A=w&&v&1,M=A===(w&&p&1);if(p<v&&(A=!A),a=A?0:u%c?c:u,this._lock=1,this.render(a||(E?0:ht(p*m)),r,!c)._lock=0,this._tTime=u,!r&&this.parent&&un(this,"onRepeat"),this.vars.repeatRefresh&&!E&&(this.invalidate()._lock=1,v=p),a&&a!==this._time||_!==!this._ts||this.vars.onRepeat&&!this.parent&&!this._act)return this;if(c=this._dur,l=this._tDur,M&&(this._lock=2,a=A?c:-1e-4,this.render(a,!0),this.vars.repeatRefresh&&!E&&this.invalidate()),this._lock=0,!this._ts&&!_)return this}}if(this._hasPause&&!this._forcing&&this._lock<2&&(x=Py(this,ht(a),ht(d)),x&&(u-=d-(d=x._start))),this._tTime=u,this._time=d,this._act=!!T,this._initted||(this._onUpdate=this.vars.onUpdate,this._initted=1,this._zTime=i,a=0),!a&&u&&c&&!r&&!v&&(un(this,"onStart"),this._tTime!==u))return this;if(d>=a&&i>=0)for(h=this._first;h;){if(g=h._next,(h._act||d>=h._start)&&h._ts&&x!==h){if(h.parent!==this)return this.render(i,r,s);if(h.render(h._ts>0?(d-h._start)*h._ts:(h._dirty?h.totalDuration():h._tDur)+(d-h._start)*h._ts,r,s),d!==this._time||!this._ts&&!_){x=0,g&&(u+=this._zTime=-at);break}}h=g}else{h=this._last;for(var y=i<0?i:d;h;){if(g=h._prev,(h._act||y<=h._end)&&h._ts&&x!==h){if(h.parent!==this)return this.render(i,r,s);if(h.render(h._ts>0?(y-h._start)*h._ts:(h._dirty?h.totalDuration():h._tDur)+(y-h._start)*h._ts,r,s||Ut&&Oc(h)),d!==this._time||!this._ts&&!_){x=0,g&&(u+=this._zTime=y?-at:at);break}}h=g}}if(x&&!r&&(this.pause(),x.render(d>=a?0:-at)._zTime=d>=a?1:-1,this._ts))return this._start=S,ao(this),this.render(i,r,s);this._onUpdate&&!r&&un(this,"onUpdate",!0),(u===l&&this._tTime>=this.totalDuration()||!u&&a)&&(S===this._start||Math.abs(T)!==Math.abs(this._ts))&&(this._lock||((i||!c)&&(u===l&&this._ts>0||!u&&this._ts<0)&&Li(this,1),!r&&!(i<0&&!a)&&(u||a||!l)&&(un(this,u===l&&i>=0?"onComplete":"onReverseComplete",!0),this._prom&&!(u<l&&this.timeScale()>0)&&this._prom())))}return this},t.add=function(i,r){var s=this;if(hi(r)||(r=vn(this,r,i)),!(i instanceof zs)){if(kt(i))return i.forEach(function(a){return s.add(a,r)}),this;if(Pt(i))return this.addLabel(i,r);if(vt(i))i=Tt.delayedCall(0,i);else return this}return this!==i?kn(this,i,r):this},t.getChildren=function(i,r,s,a){i===void 0&&(i=!0),r===void 0&&(r=!0),s===void 0&&(s=!0),a===void 0&&(a=-Mn);for(var l=[],c=this._first;c;)c._start>=a&&(c instanceof Tt?r&&l.push(c):(s&&l.push(c),i&&l.push.apply(l,c.getChildren(!0,r,s)))),c=c._next;return l},t.getById=function(i){for(var r=this.getChildren(1,1,1),s=r.length;s--;)if(r[s].vars.id===i)return r[s]},t.remove=function(i){return Pt(i)?this.removeLabel(i):vt(i)?this.killTweensOf(i):(i.parent===this&&so(this,i),i===this._recent&&(this._recent=this._last),nr(this))},t.totalTime=function(i,r){return arguments.length?(this._forcing=1,!this._dp&&this._ts&&(this._start=ht(ln.time-(this._ts>0?i/this._ts:(this.totalDuration()-i)/-this._ts))),o.prototype.totalTime.call(this,i,r),this._forcing=0,this):this._tTime},t.addLabel=function(i,r){return this.labels[i]=vn(this,r),this},t.removeLabel=function(i){return delete this.labels[i],this},t.addPause=function(i,r,s){var a=Tt.delayedCall(0,r||Os,s);return a.data="isPause",this._hasPause=1,kn(this,a,vn(this,i))},t.removePause=function(i){var r=this._first;for(i=vn(this,i);r;)r._start===i&&r.data==="isPause"&&Li(r),r=r._next},t.killTweensOf=function(i,r,s){for(var a=this.getTweensOf(i,s),l=a.length;l--;)Ei!==a[l]&&a[l].kill(i,r);return this},t.getTweensOf=function(i,r){for(var s=[],a=Tn(i),l=this._first,c=hi(r),u;l;)l instanceof Tt?Ty(l._targets,a)&&(c?(!Ei||l._initted&&l._ts)&&l.globalTime(0)<=r&&l.globalTime(l.totalDuration())>r:!r||l.isActive())&&s.push(l):(u=l.getTweensOf(a,r)).length&&s.push.apply(s,u),l=l._next;return s},t.tweenTo=function(i,r){r=r||{};var s=this,a=vn(s,i),l=r,c=l.startAt,u=l.onStart,f=l.onStartParams,d=l.immediateRender,h,g=Tt.to(s,pn({ease:r.ease||"none",lazy:!1,immediateRender:!1,time:a,overwrite:"auto",duration:r.duration||Math.abs((a-(c&&"time"in c?c.time:s._time))/s.timeScale())||at,onStart:function(){if(s.pause(),!h){var m=r.duration||Math.abs((a-(c&&"time"in c?c.time:s._time))/s.timeScale());g._dur!==m&&ns(g,m,0,1).render(g._time,!0,!0),h=1}u&&u.apply(g,f||[])}},r));return d?g.render(0):g},t.tweenFromTo=function(i,r,s){return this.tweenTo(r,pn({startAt:{time:vn(this,i)}},s))},t.recent=function(){return this._recent},t.nextLabel=function(i){return i===void 0&&(i=this._time),Th(this,vn(this,i))},t.previousLabel=function(i){return i===void 0&&(i=this._time),Th(this,vn(this,i),1)},t.currentLabel=function(i){return arguments.length?this.seek(i,!0):this.previousLabel(this._time+at)},t.shiftChildren=function(i,r,s){s===void 0&&(s=0);var a=this._first,l=this.labels,c;for(i=ht(i);a;)a._start>=s&&(a._start+=i,a._end+=i),a=a._next;if(r)for(c in l)l[c]>=s&&(l[c]+=i);return nr(this)},t.invalidate=function(i){var r=this._first;for(this._lock=0;r;)r.invalidate(i),r=r._next;return o.prototype.invalidate.call(this,i)},t.clear=function(i){i===void 0&&(i=!0);for(var r=this._first,s;r;)s=r._next,this.remove(r),r=s;return this._dp&&(this._time=this._tTime=this._pTime=0),i&&(this.labels={}),nr(this)},t.totalDuration=function(i){var r=0,s=this,a=s._last,l=Mn,c,u,f;if(arguments.length)return s.timeScale((s._repeat<0?s.duration():s.totalDuration())/(s.reversed()?-i:i));if(s._dirty){for(f=s.parent;a;)c=a._prev,a._dirty&&a.totalDuration(),u=a._start,u>l&&s._sort&&a._ts&&!s._lock?(s._lock=1,kn(s,a,u-a._delay,1)._lock=0):l=u,u<0&&a._ts&&(r-=u,(!f&&!s._dp||f&&f.smoothChildTiming)&&(s._start+=ht(u/s._ts),s._time-=u,s._tTime-=u),s.shiftChildren(-u,!1,-1/0),l=0),a._end>r&&a._ts&&(r=a._end),a=c;ns(s,s===ft&&s._time>r?s._time:r,1,1),s._dirty=0}return s._tDur},e.updateRoot=function(i){if(ft._ts&&(Xf(ft,Ka(i,ft)),Gf=ln.frame),ln.frame>=xh){xh+=fn.autoSleep||120;var r=ft._first;if((!r||!r._ts)&&fn.autoSleep&&ln._listeners.length<2){for(;r&&!r._ts;)r=r._next;r||ln.sleep()}}},e})(zs);pn($t.prototype,{_lock:0,_hasPause:0,_forcing:0});var qy=function(e,t,n,i,r,s,a){var l=new en(this._pt,e,t,0,1,gd,null,r),c=0,u=0,f,d,h,g,p,m,_,x;for(l.b=n,l.e=i,n+="",i+="",(_=~i.indexOf("random("))&&(i=Bs(i)),s&&(x=[n,i],s(x,e,t),n=x[0],i=x[1]),d=n.match(Yo)||[];f=Yo.exec(i);)g=f[0],p=i.substring(c,f.index),h?h=(h+1)%5:p.substr(-5)==="rgba("&&(h=1),g!==d[u++]&&(m=parseFloat(d[u-1])||0,l._pt={_next:l._pt,p:p||u===1?p:",",s:m,c:g.charAt(1)==="="?Br(m,g)-m:parseFloat(g)-m,m:h&&h<4?Math.round:0},c=Yo.lastIndex);return l.c=c<i.length?i.substring(c,i.length):"",l.fp=a,(kf.test(i)||_)&&(l.e=0),this._pt=l,l},Bc=function(e,t,n,i,r,s,a,l,c,u){vt(i)&&(i=i(r||0,e,s));var f=e[t],d=n!=="get"?n:vt(f)?c?e[t.indexOf("set")||!vt(e["get"+t.substr(3)])?t:"get"+t.substr(3)](c):e[t]():f,h=vt(f)?c?Jy:pd:zc,g;if(Pt(i)&&(~i.indexOf("random(")&&(i=Bs(i)),i.charAt(1)==="="&&(g=Br(d,i)+(Bt(d)||0),(g||g===0)&&(i=g))),!u||d!==i||rc)return!isNaN(d*i)&&i!==""?(g=new en(this._pt,e,t,+d||0,i-(d||0),typeof f=="boolean"?eS:md,0,h),c&&(g.fp=c),a&&g.modifier(a,this,e),this._pt=g):(!f&&!(t in e)&&Dc(t,i),qy.call(this,e,t,d,i,h,l||fn.stringFilter,c))},Ky=function(e,t,n,i,r){if(vt(e)&&(e=Ps(e,r,t,n,i)),!Gn(e)||e.style&&e.nodeType||kt(e)||Of(e))return Pt(e)?Ps(e,r,t,n,i):e;var s={},a;for(a in e)s[a]=Ps(e[a],r,t,n,i);return s},fd=function(e,t,n,i,r,s){var a,l,c,u;if(on[e]&&(a=new on[e]).init(r,a.rawVars?t[e]:Ky(t[e],i,r,s,n),n,i,s)!==!1&&(n._pt=l=new en(n._pt,r,e,0,1,a.render,a,0,a.priority),n!==Dr))for(c=n._ptLookup[n._targets.indexOf(r)],u=a._props.length;u--;)c[a._props[u]]=l;return a},Ei,rc,kc=function o(e,t,n){var i=e.vars,r=i.ease,s=i.startAt,a=i.immediateRender,l=i.lazy,c=i.onUpdate,u=i.runBackwards,f=i.yoyoEase,d=i.keyframes,h=i.autoRevert,g=e._dur,p=e._startAt,m=e._targets,_=e.parent,x=_&&_.data==="nested"?_.vars.targets:m,T=e._overwrite==="auto"&&!Cc,S=e.timeline,v=i.easeReverse||f,w,E,A,M,y,b,C,I,D,U,N,O,B;if(S&&(!d||!r)&&(r="none"),e._ease=ir(r,Ns.ease),e._rEase=v&&(ir(v)||e._ease),e._from=!S&&!!i.runBackwards,e._from&&(e.ratio=1),!S||d&&!i.stagger){if(I=m[0]?tr(m[0]).harness:0,O=I&&i[I.prop],w=qa(i,Uc),p&&(p._zTime<0&&p.progress(1),t<0&&u&&a&&!h?p.render(-1,!0):p.revert(u&&g?Ua:Sy),p._lazy=0),s){if(Li(e._startAt=Tt.set(m,pn({data:"isStart",overwrite:!1,parent:_,immediateRender:!0,lazy:!p&&Jt(l),startAt:null,delay:0,onUpdate:c&&function(){return un(e,"onUpdate")},stagger:0},s))),e._startAt._dp=0,e._startAt._sat=e,t<0&&(Ut||!a&&!h)&&e._startAt.revert(Ua),a&&g&&t<=0&&n<=0){t&&(e._zTime=t);return}}else if(u&&g&&!p){if(t&&(a=!1),A=pn({overwrite:!1,data:"isFromStart",lazy:a&&!p&&Jt(l),immediateRender:a,stagger:0,parent:_},w),O&&(A[I.prop]=O),Li(e._startAt=Tt.set(m,A)),e._startAt._dp=0,e._startAt._sat=e,t<0&&(Ut?e._startAt.revert(Ua):e._startAt.render(-1,!0)),e._zTime=t,!a)o(e._startAt,at,at);else if(!t)return}for(e._pt=e._ptCache=0,l=g&&Jt(l)||l&&!g,E=0;E<m.length;E++){if(y=m[E],C=y._gsap||Fc(m)[E]._gsap,e._ptLookup[E]=U={},Ql[C.id]&&Pi.length&&Ya(),N=x===m?E:x.indexOf(y),I&&(D=new I).init(y,O||w,e,N,x)!==!1&&(e._pt=M=new en(e._pt,y,D.name,0,1,D.render,D,0,D.priority),D._props.forEach(function(Z){U[Z]=M}),D.priority&&(b=1)),!I||O)for(A in w)on[A]&&(D=fd(A,w,e,N,y,x))?D.priority&&(b=1):U[A]=M=Bc.call(e,y,A,"get",w[A],N,x,0,i.stringFilter);e._op&&e._op[E]&&e.kill(y,e._op[E]),T&&e._pt&&(Ei=e,ft.killTweensOf(y,U,e.globalTime(t)),B=!e.parent,Ei=0),e._pt&&l&&(Ql[C.id]=1)}b&&_d(e),e._onInit&&e._onInit(e)}e._onUpdate=c,e._initted=(!e._op||e._pt)&&!B,d&&t<=0&&S.render(Mn,!0,!0)},jy=function(e,t,n,i,r,s,a,l){var c=(e._pt&&e._ptCache||(e._ptCache={}))[t],u,f,d,h;if(!c)for(c=e._ptCache[t]=[],d=e._ptLookup,h=e._targets.length;h--;){if(u=d[h][t],u&&u.d&&u.d._pt)for(u=u.d._pt;u&&u.p!==t&&u.fp!==t;)u=u._next;if(!u)return rc=1,e.vars[t]="+=0",kc(e,a),rc=0,l?Fs(t+" not eligible for reset. Try splitting into individual properties"):1;c.push(u)}for(h=c.length;h--;)f=c[h],u=f._pt||f,u.s=(i||i===0)&&!r?i:u.s+(i||0)+s*u.c,u.c=n-u.s,f.e&&(f.e=xt(n)+Bt(f.e)),f.b&&(f.b=u.s+Bt(f.b))},$y=function(e,t){var n=e[0]?tr(e[0]).harness:0,i=n&&n.aliases,r,s,a,l;if(!i)return t;r=es({},t);for(s in i)if(s in r)for(l=i[s].split(","),a=l.length;a--;)r[l[a]]=r[s];return r},Zy=function(e,t,n,i){var r=t.ease||i||"power1.inOut",s,a;if(kt(t))a=n[e]||(n[e]=[]),t.forEach(function(l,c){return a.push({t:c/(t.length-1)*100,v:l,e:r})});else for(s in t)a=n[s]||(n[s]=[]),s==="ease"||a.push({t:parseFloat(e),v:t[s],e:r})},Ps=function(e,t,n,i,r){return vt(e)?e.call(t,n,i,r):Pt(e)&&~e.indexOf("random(")?Bs(e):e},$a=Nc+"repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert",dd={};Qt($a+",id,stagger,delay,duration,paused,scrollTrigger",function(o){return dd[o]=1});$a=$a.split(",");var Tt=(function(o){Nf(e,o);function e(n,i,r,s){var a;typeof i=="number"&&(r.duration=i,i=r,r=null),a=o.call(this,s?i:Rs(i))||this;var l=a.vars,c=l.duration,u=l.delay,f=l.immediateRender,d=l.stagger,h=l.overwrite,g=l.keyframes,p=l.defaults,m=l.scrollTrigger,_=i.parent||ft,x=(kt(n)||Of(n)?hi(n[0]):"length"in i)?[n]:Tn(n),T,S,v,w,E,A,M,y;if(a._targets=x.length?Fc(x):Fs("GSAP target "+n+" not found. https://gsap.com",!fn.nullTargetWarn)||[],a._ptLookup=[],a._overwrite=h,g||d||wa(c)||wa(u)){i=a.vars;var b=i.easeReverse||i.yoyoEase;if(T=a.timeline=new $t({data:"nested",defaults:p||{},targets:_&&_.data==="nested"?_.vars.targets:x}),T.kill(),T.parent=T._dp=ni(a),T._start=0,d||wa(c)||wa(u)){if(w=x.length,M=d&&ed(d),Gn(d))for(E in d)~$a.indexOf(E)&&(y||(y={}),y[E]=d[E]);for(S=0;S<w;S++)v=qa(i,dd),v.stagger=0,b&&(v.easeReverse=b),y&&es(v,y),A=x[S],v.duration=+Ps(c,ni(a),S,A,x),v.delay=(+Ps(u,ni(a),S,A,x)||0)-a._delay,!d&&w===1&&v.delay&&(a._delay=u=v.delay,a._start+=u,v.delay=0),T.to(A,v,M?M(S,A,x):0),T._ease=Ke.none;T.duration()?c=u=0:a.timeline=0}else if(g){Rs(pn(T.vars.defaults,{ease:"none"})),T._ease=ir(g.ease||i.ease||"none");var C=0,I,D,U;if(kt(g))g.forEach(function(N){return T.to(x,N,">")}),T.duration();else{v={};for(E in g)E==="ease"||E==="easeEach"||Zy(E,g[E],v,g.easeEach);for(E in v)for(I=v[E].sort(function(N,O){return N.t-O.t}),C=0,S=0;S<I.length;S++)D=I[S],U={ease:D.e,duration:(D.t-(S?I[S-1].t:0))/100*c},U[E]=D.v,T.to(x,U,C),C+=U.duration;T.duration()<c&&T.to({},{duration:c-T.duration()})}}c||a.duration(c=T.duration())}else a.timeline=0;return h===!0&&!Cc&&(Ei=ni(a),ft.killTweensOf(x),Ei=0),kn(_,ni(a),r),i.reversed&&a.reverse(),i.paused&&a.paused(!0),(f||!c&&!g&&a._start===ht(_._time)&&Jt(f)&&by(ni(a))&&_.data!=="nested")&&(a._tTime=-at,a.render(Math.max(0,-u)||0)),m&&$f(ni(a),m),a}var t=e.prototype;return t.render=function(i,r,s){var a=this._time,l=this._tDur,c=this._dur,u=i<0,f=i>l-at&&!u?l:i<at?0:i,d,h,g,p,m,_,x,T;if(!c)Cy(this,i,r,s);else if(f!==this._tTime||!i||s||!this._initted&&this._tTime||this._startAt&&this._zTime<0!==u||this._lazy){if(d=f,T=this.timeline,this._repeat){if(p=c+this._rDelay,this._repeat<-1&&u)return this.totalTime(p*100+i,r,s);if(d=ht(f%p),f===l?(g=this._repeat,d=c):(m=ht(f/p),g=~~m,g&&g===m?(d=c,g--):d>c&&(d=c)),_=this._yoyo&&g&1,_&&(d=c-d),m=ts(this._tTime,p),d===a&&!s&&this._initted&&g===m)return this._tTime=f,this;g!==m&&this.vars.repeatRefresh&&!_&&!this._lock&&d!==p&&this._initted&&(this._lock=s=1,this.render(ht(p*g),!0).invalidate()._lock=0)}if(!this._initted){if(Zf(this,u?i:d,s,r,f))return this._tTime=0,this;if(a!==this._time&&!(s&&this.vars.repeatRefresh&&g!==m))return this;if(c!==this._dur)return this.render(i,r,s)}if(this._rEase){var S=d<a;if(S!==this._inv){var v=S?a:c-a;this._inv=S,this._from&&(this.ratio=1-this.ratio),this._invRatio=this.ratio,this._invTime=a,this._invRecip=v?(S?-1:1)/v:0,this._invScale=S?-this.ratio:1-this.ratio,this._invEase=S?this._rEase:this._ease}this.ratio=x=this._invRatio+this._invScale*this._invEase((d-this._invTime)*this._invRecip)}else this.ratio=x=this._ease(d/c);if(this._from&&(this.ratio=x=1-x),this._tTime=f,this._time=d,!this._act&&this._ts&&(this._act=1,this._lazy=0),!a&&f&&!r&&!m&&(un(this,"onStart"),this._tTime!==f))return this;for(h=this._pt;h;)h.r(x,h.d),h=h._next;T&&T.render(i<0?i:T._dur*T._ease(d/this._dur),r,s)||this._startAt&&(this._zTime=i),this._onUpdate&&!r&&(u&&ec(this,i,r,s),un(this,"onUpdate")),this._repeat&&g!==m&&this.vars.onRepeat&&!r&&this.parent&&un(this,"onRepeat"),(f===this._tDur||!f)&&this._tTime===f&&(u&&!this._onUpdate&&ec(this,i,!0,!0),(i||!c)&&(f===this._tDur&&this._ts>0||!f&&this._ts<0)&&Li(this,1),!r&&!(u&&!a)&&(f||a||_)&&(un(this,f===l?"onComplete":"onReverseComplete",!0),this._prom&&!(f<l&&this.timeScale()>0)&&this._prom()))}return this},t.targets=function(){return this._targets},t.invalidate=function(i){return(!i||!this.vars.runBackwards)&&(this._startAt=0),this._pt=this._op=this._onUpdate=this._lazy=this.ratio=0,this._ptLookup=[],this.timeline&&this.timeline.invalidate(i),o.prototype.invalidate.call(this,i)},t.resetTo=function(i,r,s,a,l){ks||ln.wake(),this._ts||this.play();var c=Math.min(this._dur,(this._dp._time-this._start)*this._ts),u;return this._initted||kc(this,c),u=this._ease(c/this._dur),jy(this,i,r,s,a,u,c,l)?this.resetTo(i,r,s,a,1):(oo(this,0),this.parent||Kf(this._dp,this,"_first","_last",this._dp._sort?"_start":0),this.render(0))},t.kill=function(i,r){if(r===void 0&&(r="all"),!i&&(!r||r==="all"))return this._lazy=this._pt=0,this.parent?Ts(this):this.scrollTrigger&&this.scrollTrigger.kill(!!Ut),this;if(this.timeline){var s=this.timeline.totalDuration();return this.timeline.killTweensOf(i,r,Ei&&Ei.vars.overwrite!==!0)._first||Ts(this),this.parent&&s!==this.timeline.totalDuration()&&ns(this,this._dur*this.timeline._tDur/s,0,1),this}var a=this._targets,l=i?Tn(i):a,c=this._ptLookup,u=this._pt,f,d,h,g,p,m,_;if((!r||r==="all")&&wy(a,l))return r==="all"&&(this._pt=0),Ts(this);for(f=this._op=this._op||[],r!=="all"&&(Pt(r)&&(p={},Qt(r,function(x){return p[x]=1}),r=p),r=$y(a,r)),_=a.length;_--;)if(~l.indexOf(a[_])){d=c[_],r==="all"?(f[_]=r,g=d,h={}):(h=f[_]=f[_]||{},g=r);for(p in g)m=d&&d[p],m&&((!("kill"in m.d)||m.d.kill(p)===!0)&&so(this,m,"_pt"),delete d[p]),h!=="all"&&(h[p]=1)}return this._initted&&!this._pt&&u&&Ts(this),this},e.to=function(i,r){return new e(i,r,arguments[2])},e.from=function(i,r){return Cs(1,arguments)},e.delayedCall=function(i,r,s,a){return new e(r,0,{immediateRender:!1,lazy:!1,overwrite:!1,delay:i,onComplete:r,onReverseComplete:r,onCompleteParams:s,onReverseCompleteParams:s,callbackScope:a})},e.fromTo=function(i,r,s){return Cs(2,arguments)},e.set=function(i,r){return r.duration=0,r.repeatDelay||(r.repeat=0),new e(i,r)},e.killTweensOf=function(i,r,s){return ft.killTweensOf(i,r,s)},e})(zs);pn(Tt.prototype,{_targets:[],_lazy:0,_startAt:0,_op:0,_onInit:0});Qt("staggerTo,staggerFrom,staggerFromTo",function(o){Tt[o]=function(){var e=new $t,t=tc.call(arguments,0);return t.splice(o==="staggerFromTo"?5:4,0,0),e[o].apply(e,t)}});var zc=function(e,t,n){return e[t]=n},pd=function(e,t,n){return e[t](n)},Jy=function(e,t,n,i){return e[t](i.fp,n)},Qy=function(e,t,n){return e.setAttribute(t,n)},Vc=function(e,t){return vt(e[t])?pd:Pc(e[t])&&e.setAttribute?Qy:zc},md=function(e,t){return t.set(t.t,t.p,Math.round((t.s+t.c*e)*1e6)/1e6,t)},eS=function(e,t){return t.set(t.t,t.p,!!(t.s+t.c*e),t)},gd=function(e,t){var n=t._pt,i="";if(!e&&t.b)i=t.b;else if(e===1&&t.e)i=t.e;else{for(;n;)i=n.p+(n.m?n.m(n.s+n.c*e):Math.round((n.s+n.c*e)*1e4)/1e4)+i,n=n._next;i+=t.c}t.set(t.t,t.p,i,t)},Hc=function(e,t){for(var n=t._pt;n;)n.r(e,n.d),n=n._next},tS=function(e,t,n,i){for(var r=this._pt,s;r;)s=r._next,r.p===i&&r.modifier(e,t,n),r=s},nS=function(e){for(var t=this._pt,n,i;t;)i=t._next,t.p===e&&!t.op||t.op===e?so(this,t,"_pt"):t.dep||(n=1),t=i;return!n},iS=function(e,t,n,i){i.mSet(e,t,i.m.call(i.tween,n,i.mt),i)},_d=function(e){for(var t=e._pt,n,i,r,s;t;){for(n=t._next,i=r;i&&i.pr>t.pr;)i=i._next;(t._prev=i?i._prev:s)?t._prev._next=t:r=t,(t._next=i)?i._prev=t:s=t,t=n}e._pt=r},en=(function(){function o(t,n,i,r,s,a,l,c,u){this.t=n,this.s=r,this.c=s,this.p=i,this.r=a||md,this.d=l||this,this.set=c||zc,this.pr=u||0,this._next=t,t&&(t._prev=this)}var e=o.prototype;return e.modifier=function(n,i,r){this.mSet=this.mSet||this.set,this.set=iS,this.m=n,this.mt=r,this.tween=i},o})();Qt(Nc+"parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse",function(o){return Uc[o]=1});dn.TweenMax=dn.TweenLite=Tt;dn.TimelineLite=dn.TimelineMax=$t;ft=new $t({sortChildren:!1,defaults:Ns,autoRemoveChildren:!0,id:"root",smoothChildTiming:!0});fn.stringFilter=cd;var rr=[],Fa={},rS=[],wh=0,sS=0,Zo=function(e){return(Fa[e]||rS).map(function(t){return t()})},Vs=function(){var e=Date.now(),t=[];e-wh>2&&(Zo("matchMediaInit"),rr.forEach(function(n){var i=n.queries,r=n.conditions,s,a,l,c;for(a in i)s=On.matchMedia(i[a]).matches,s&&(l=1),s!==r[a]&&(r[a]=s,c=1);c&&(n.revert(),l&&t.push(n))}),Zo("matchMediaRevert"),t.forEach(function(n){return n.onMatch(n,function(i){return n.add(null,i)})}),wh=e,Zo("matchMedia"))},vd=(function(){function o(t,n){this.selector=n&&nc(n),this.data=[],this._r=[],this.isReverted=!1,this.id=sS++,t&&this.add(t)}var e=o.prototype;return e.add=function(n,i,r){vt(n)&&(r=i,i=n,n=vt);var s=this,a=function(){var c=ut,u=s.selector,f;return c&&c!==s&&c.data.push(s),r&&(s.selector=nc(r)),ut=s,f=i.apply(s,arguments),vt(f)&&s._r.push(f),ut=c,s.selector=u,s.isReverted=!1,f};return s.last=a,n===vt?a(s,function(l){return s.add(null,l)}):n?s[n]=a:a},e.ignore=function(n){var i=ut;ut=null,n(this),ut=i},e.getTweens=function(){var n=[];return this.data.forEach(function(i){return i instanceof o?n.push.apply(n,i.getTweens()):i instanceof Tt&&!(i.parent&&i.parent.data==="nested")&&n.push(i)}),n},e.clear=function(){this._r.length=this.data.length=0},e.kill=function(n,i){var r=this;if(n?(function(){for(var a=r.getTweens(),l=r.data.length,c;l--;)c=r.data[l],c.data==="isFlip"&&(c.revert(),c.getChildren(!0,!0,!1).forEach(function(u){return a.splice(a.indexOf(u),1)}));for(a.map(function(u){return{g:u._dur||u._delay||u._sat&&!u._sat.vars.immediateRender?u.globalTime(0):-1/0,t:u}}).sort(function(u,f){return f.g-u.g||-1/0}).forEach(function(u){return u.t.revert(n)}),l=r.data.length;l--;)c=r.data[l],c instanceof $t?c.data!=="nested"&&(c.scrollTrigger&&c.scrollTrigger.revert(),c.kill()):!(c instanceof Tt)&&c.revert&&c.revert(n);r._r.forEach(function(u){return u(n,r)}),r.isReverted=!0})():this.data.forEach(function(a){return a.kill&&a.kill()}),this.clear(),i){for(var s=rr.length;s--;)rr[s].id===this.id&&rr.splice(s,1);this._mqs&&this._mqs.forEach(function(a){return a.removeListener?a.removeListener(Vs):a.removeEventListener("change",Vs)}),this._mqs=null}},e.revert=function(n){this.kill(n||{})},o})(),aS=(function(){function o(t){this.contexts=[],this.scope=t,ut&&ut.data.push(this)}var e=o.prototype;return e.add=function(n,i,r){Gn(n)||(n={matches:n});var s=new vd(0,r||this.scope),a=s.conditions={},l,c,u;ut&&!s.selector&&(s.selector=ut.selector),this.contexts.push(s),i=s.add("onMatch",i),s.queries=n;for(c in n)c==="all"?u=1:(l=On.matchMedia(n[c]),l&&(rr.indexOf(s)<0&&rr.push(s),(a[c]=l.matches)&&(u=1),l.addListener?l.addListener(Vs):l.addEventListener("change",Vs),(s._mqs||(s._mqs=[])).push(l)));return u&&i(s,function(f){return s.add(null,f)}),this},e.revert=function(n){this.kill(n||{})},e.kill=function(n){this.contexts.forEach(function(i){return i.kill(n,!0)})},o})(),Za={registerPlugin:function(){for(var e=arguments.length,t=new Array(e),n=0;n<e;n++)t[n]=arguments[n];t.forEach(function(i){return ad(i)})},timeline:function(e){return new $t(e)},getTweensOf:function(e,t){return ft.getTweensOf(e,t)},getProperty:function(e,t,n,i){Pt(e)&&(e=Tn(e)[0]);var r=tr(e||{}).get,s=n?qf:Yf;return n==="native"&&(n=""),e&&(t?s((on[t]&&on[t].get||r)(e,t,n,i)):function(a,l,c){return s((on[a]&&on[a].get||r)(e,a,l,c))})},quickSetter:function(e,t,n){if(e=Tn(e),e.length>1){var i=e.map(function(u){return nn.quickSetter(u,t,n)}),r=i.length;return function(u){for(var f=r;f--;)i[f](u)}}e=e[0]||{};var s=on[t],a=tr(e),l=a.harness&&(a.harness.aliases||{})[t]||t,c=s?function(u){var f=new s;Dr._pt=0,f.init(e,n?u+n:u,Dr,0,[e]),f.render(1,f),Dr._pt&&Hc(1,Dr)}:a.set(e,l);return s?c:function(u){return c(e,l,n?u+n:u,a,1)}},quickTo:function(e,t,n){var i,r=nn.to(e,pn((i={},i[t]="+=0.1",i.paused=!0,i.stagger=0,i),n||{})),s=function(l,c,u){return r.resetTo(t,l,c,u)};return s.tween=r,s},isTweening:function(e){return ft.getTweensOf(e,!0).length>0},defaults:function(e){return e&&e.ease&&(e.ease=ir(e.ease,Ns.ease)),yh(Ns,e||{})},config:function(e){return yh(fn,e||{})},registerEffect:function(e){var t=e.name,n=e.effect,i=e.plugins,r=e.defaults,s=e.extendTimeline;(i||"").split(",").forEach(function(a){return a&&!on[a]&&!dn[a]&&Fs(t+" effect requires "+a+" plugin.")}),qo[t]=function(a,l,c){return n(Tn(a),pn(l||{},r),c)},s&&($t.prototype[t]=function(a,l,c){return this.add(qo[t](a,Gn(l)?l:(c=l)&&{},this),c)})},registerEase:function(e,t){Ke[e]=ir(t)},parseEase:function(e,t){return arguments.length?ir(e,t):Ke},getById:function(e){return ft.getById(e)},exportRoot:function(e,t){e===void 0&&(e={});var n=new $t(e),i,r;for(n.smoothChildTiming=Jt(e.smoothChildTiming),ft.remove(n),n._dp=0,n._time=n._tTime=ft._time,i=ft._first;i;)r=i._next,(t||!(!i._dur&&i instanceof Tt&&i.vars.onComplete===i._targets[0]))&&kn(n,i,i._start-i._delay),i=r;return kn(ft,n,0),n},context:function(e,t){return e?new vd(e,t):ut},matchMedia:function(e){return new aS(e)},matchMediaRefresh:function(){return rr.forEach(function(e){var t=e.conditions,n,i;for(i in t)t[i]&&(t[i]=!1,n=1);n&&e.revert()})||Vs()},addEventListener:function(e,t){var n=Fa[e]||(Fa[e]=[]);~n.indexOf(t)||n.push(t)},removeEventListener:function(e,t){var n=Fa[e],i=n&&n.indexOf(t);i>=0&&n.splice(i,1)},utils:{wrap:Oy,wrapYoyo:By,distribute:ed,random:nd,snap:td,normalize:Fy,getUnit:Bt,clamp:Ly,splitColor:od,toArray:Tn,selector:nc,mapRange:rd,pipe:Uy,unitize:Ny,interpolate:ky,shuffle:Qf},install:Vf,effects:qo,ticker:ln,updateRoot:$t.updateRoot,plugins:on,globalTimeline:ft,core:{PropTween:en,globals:Hf,Tween:Tt,Timeline:$t,Animation:zs,getCache:tr,_removeLinkedListItem:so,reverting:function(){return Ut},context:function(e){return e&&ut&&(ut.data.push(e),e._ctx=ut),ut},suppressOverwrites:function(e){return Cc=e}}};Qt("to,from,fromTo,delayedCall,set,killTweensOf",function(o){return Za[o]=Tt[o]});ln.add($t.updateRoot);Dr=Za.to({},{duration:0});var oS=function(e,t){for(var n=e._pt;n&&n.p!==t&&n.op!==t&&n.fp!==t;)n=n._next;return n},lS=function(e,t){var n=e._targets,i,r,s;for(i in t)for(r=n.length;r--;)s=e._ptLookup[r][i],s&&(s=s.d)&&(s._pt&&(s=oS(s,i)),s&&s.modifier&&s.modifier(t[i],e,n[r],i))},Jo=function(e,t){return{name:e,headless:1,rawVars:1,init:function(i,r,s){s._onInit=function(a){var l,c;if(Pt(r)&&(l={},Qt(r,function(u){return l[u]=1}),r=l),t){l={};for(c in r)l[c]=t(r[c]);r=l}lS(a,r)}}}},nn=Za.registerPlugin({name:"attr",init:function(e,t,n,i,r){var s,a,l;this.tween=n;for(s in t)l=e.getAttribute(s)||"",a=this.add(e,"setAttribute",(l||0)+"",t[s],i,r,0,0,s),a.op=s,a.b=l,this._props.push(s)},render:function(e,t){for(var n=t._pt;n;)Ut?n.set(n.t,n.p,n.b,n):n.r(e,n.d),n=n._next}},{name:"endArray",headless:1,init:function(e,t){for(var n=t.length;n--;)this.add(e,n,e[n]||0,t[n],0,0,0,0,0,1)}},Jo("roundProps",ic),Jo("modifiers"),Jo("snap",td))||Za;Tt.version=$t.version=nn.version="3.15.1";zf=1;Ic()&&is();Ke.Power0;Ke.Power1;Ke.Power2;Ke.Power3;Ke.Power4;Ke.Linear;Ke.Quad;Ke.Cubic;Ke.Quart;Ke.Quint;Ke.Strong;Ke.Elastic;Ke.Back;Ke.SteppedEase;Ke.Bounce;Ke.Sine;Ke.Expo;Ke.Circ;/*!
 * CSSPlugin 3.15.1
 * https://gsap.com
 *
 * Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var Ah,wi,kr,Gc,er,bh,Wc,cS=function(){return typeof window<"u"},fi={},$i=180/Math.PI,zr=Math.PI/180,Ar=Math.atan2,Rh=1e8,Xc=/([A-Z])/g,uS=/(left|right|width|margin|padding|x)/i,hS=/[\s,\(]\S/,zn={autoAlpha:"opacity,visibility",scale:"scaleX,scaleY",alpha:"opacity"},sc=function(e,t){return t.set(t.t,t.p,Math.round((t.s+t.c*e)*1e4)/1e4+t.u,t)},fS=function(e,t){return t.set(t.t,t.p,e===1?t.e:Math.round((t.s+t.c*e)*1e4)/1e4+t.u,t)},dS=function(e,t){return t.set(t.t,t.p,e?Math.round((t.s+t.c*e)*1e4)/1e4+t.u:t.b,t)},pS=function(e,t){return t.set(t.t,t.p,e===1?t.e:e?Math.round((t.s+t.c*e)*1e4)/1e4+t.u:t.b,t)},mS=function(e,t){var n=t.s+t.c*e;t.set(t.t,t.p,~~(n+(n<0?-.5:.5))+t.u,t)},xd=function(e,t){return t.set(t.t,t.p,e?t.e:t.b,t)},yd=function(e,t){return t.set(t.t,t.p,e!==1?t.b:t.e,t)},gS=function(e,t,n){return e.style[t]=n},_S=function(e,t,n){return e.style.setProperty(t,n)},vS=function(e,t,n){return e._gsap[t]=n},xS=function(e,t,n){return e._gsap.scaleX=e._gsap.scaleY=n},yS=function(e,t,n,i,r){var s=e._gsap;s.scaleX=s.scaleY=n,s.renderTransform(r,s)},SS=function(e,t,n,i,r){var s=e._gsap;s[t]=n,s.renderTransform(r,s)},dt="transform",tn=dt+"Origin",MS=function o(e,t){var n=this,i=this.target,r=i.style,s=i._gsap;if(e in fi&&r){if(this.tfm=this.tfm||{},e!=="transform")e=zn[e]||e,~e.indexOf(",")?e.split(",").forEach(function(a){return n.tfm[a]=ri(i,a)}):this.tfm[e]=s.x?s[e]:ri(i,e),e===tn&&(this.tfm.zOrigin=s.zOrigin);else return zn.transform.split(",").forEach(function(a){return o.call(n,a,t)});if(this.props.indexOf(dt)>=0)return;s.svg&&(this.svgo=i.getAttribute("data-svg-origin"),this.props.push(tn,t,"")),e=dt}(r||t)&&this.props.push(e,t,r[e])},Sd=function(e){e.translate&&(e.removeProperty("translate"),e.removeProperty("scale"),e.removeProperty("rotate"))},TS=function(){var e=this.props,t=this.target,n=t.style,i=t._gsap,r,s;for(r=0;r<e.length;r+=3)e[r+1]?e[r+1]===2?t[e[r]](e[r+2]):t[e[r]]=e[r+2]:e[r+2]?n[e[r]]=e[r+2]:n.removeProperty(e[r].substr(0,2)==="--"?e[r]:e[r].replace(Xc,"-$1").toLowerCase());if(this.tfm){for(s in this.tfm)i[s]=this.tfm[s];i.svg&&(i.renderTransform(),t.setAttribute("data-svg-origin",this.svgo||"")),r=Wc(),(!r||!r.isStart)&&!n[dt]&&(Sd(n),i.zOrigin&&n[tn]&&(n[tn]+=" "+i.zOrigin+"px",i.zOrigin=0,i.renderTransform()),i.uncache=1)}},Md=function(e,t){var n={target:e,props:[],revert:TS,save:MS};return e._gsap||nn.core.getCache(e),t&&e.style&&e.nodeType&&t.split(",").forEach(function(i){return n.save(i)}),n},Td,ac=function(e,t){var n=wi.createElementNS?wi.createElementNS((t||"http://www.w3.org/1999/xhtml").replace(/^https/,"http"),e):wi.createElement(e);return n&&n.style?n:wi.createElement(e)},hn=function o(e,t,n){var i=getComputedStyle(e);return i[t]||i.getPropertyValue(t.replace(Xc,"-$1").toLowerCase())||i.getPropertyValue(t)||!n&&o(e,rs(t)||t,1)||""},Ch="O,Moz,ms,Ms,Webkit".split(","),rs=function(e,t,n){var i=t||er,r=i.style,s=5;if(e in r&&!n)return e;for(e=e.charAt(0).toUpperCase()+e.substr(1);s--&&!(Ch[s]+e in r););return s<0?null:(s===3?"ms":s>=0?Ch[s]:"")+e},oc=function(){cS()&&window.document&&(Ah=window,wi=Ah.document,kr=wi.documentElement,er=ac("div")||{style:{}},ac("div"),dt=rs(dt),tn=dt+"Origin",er.style.cssText="border-width:0;line-height:0;position:absolute;padding:0",Td=!!rs("perspective"),Wc=nn.core.reverting,Gc=1)},Ph=function(e){var t=e.ownerSVGElement,n=ac("svg",t&&t.getAttribute("xmlns")||"http://www.w3.org/2000/svg"),i=e.cloneNode(!0),r;i.style.display="block",n.appendChild(i),kr.appendChild(n);try{r=i.getBBox()}catch{}return n.removeChild(i),kr.removeChild(n),r},Ih=function(e,t){for(var n=t.length;n--;)if(e.hasAttribute(t[n]))return e.getAttribute(t[n])},Ed=function(e){var t,n;try{t=e.getBBox()}catch{t=Ph(e),n=1}return t&&(t.width||t.height)||n||(t=Ph(e)),t&&!t.width&&!t.x&&!t.y?{x:+Ih(e,["x","cx","x1"])||0,y:+Ih(e,["y","cy","y1"])||0,width:0,height:0}:t},wd=function(e){return!!(e.getCTM&&(!e.parentNode||e.ownerSVGElement)&&Ed(e))},Di=function(e,t){if(t){var n=e.style,i;t in fi&&t!==tn&&(t=dt),n.removeProperty?(i=t.substr(0,2),(i==="ms"||t.substr(0,6)==="webkit")&&(t="-"+t),n.removeProperty(i==="--"?t:t.replace(Xc,"-$1").toLowerCase())):n.removeAttribute(t)}},Ai=function(e,t,n,i,r,s){var a=new en(e._pt,t,n,0,1,s?yd:xd);return e._pt=a,a.b=i,a.e=r,e._props.push(n),a},Lh={deg:1,rad:1,turn:1},ES={grid:1,flex:1},Ui=function o(e,t,n,i){var r=parseFloat(n)||0,s=(n+"").trim().substr((r+"").length)||"px",a=er.style,l=uS.test(t),c=e.tagName.toLowerCase()==="svg",u=(c?"client":"offset")+(l?"Width":"Height"),f=100,d=i==="px",h=i==="%",g,p,m,_;if(i===s||!r||Lh[i]||Lh[s])return r;if(s!=="px"&&!d&&(r=o(e,t,n,"px")),_=e.getCTM&&wd(e),(h||s==="%")&&(fi[t]||~t.indexOf("adius")))return g=_?e.getBBox()[l?"width":"height"]:e[u],xt(h?r/g*f:r/100*g);if(a[l?"width":"height"]=f+(d?s:i),p=i!=="rem"&&~t.indexOf("adius")||i==="em"&&e.appendChild&&!c?e:e.parentNode,_&&(p=(e.ownerSVGElement||{}).parentNode),(!p||p===wi||!p.appendChild)&&(p=wi.body),m=p._gsap,m&&h&&m.width&&l&&m.time===ln.time&&!m.uncache)return xt(r/m.width*f);if(h&&(t==="height"||t==="width")){var x=e.style[t];e.style[t]=f+i,g=e[u],x?e.style[t]=x:Di(e,t)}else(h||s==="%")&&!ES[hn(p,"display")]&&(a.position=hn(e,"position")),p===e&&(a.position="static"),p.appendChild(er),g=er[u],p.removeChild(er),a.position="absolute";return l&&h&&(m=tr(p),m.time=ln.time,m.width=p[u]),xt(d?g*r/f:g&&r?f/g*r:0)},ri=function(e,t,n,i){var r;return Gc||oc(),t in zn&&t!=="transform"&&(t=zn[t],~t.indexOf(",")&&(t=t.split(",")[0])),fi[t]&&t!=="transform"?(r=Gs(e,i),r=t!=="transformOrigin"?r[t]:r.svg?r.origin:Qa(hn(e,tn))+" "+r.zOrigin+"px"):(r=e.style[t],(!r||r==="auto"||i||~(r+"").indexOf("calc("))&&(r=Ja[t]&&Ja[t](e,t,n)||hn(e,t)||Wf(e,t)||(t==="opacity"?1:0))),n&&!~(r+"").trim().indexOf(" ")?Ui(e,t,r,n)+n:r},wS=function(e,t,n,i){if(!n||n==="none"){var r=rs(t,e,1),s=r&&hn(e,r,1);s&&s!==n?(t=r,n=s):t==="borderColor"&&(n=hn(e,"borderTopColor"))}var a=new en(this._pt,e.style,t,0,1,gd),l=0,c=0,u,f,d,h,g,p,m,_,x,T,S,v;if(a.b=n,a.e=i,n+="",i+="",i.substring(0,6)==="var(--"&&(i=hn(e,i.substring(4,i.indexOf(")")))),i==="auto"&&(p=e.style[t],e.style[t]=i,i=hn(e,t)||i,p?e.style[t]=p:Di(e,t)),u=[n,i],cd(u),n=u[0],i=u[1],d=n.match(Lr)||[],v=i.match(Lr)||[],v.length){for(;f=Lr.exec(i);)m=f[0],x=i.substring(l,f.index),g?g=(g+1)%5:(x.substr(-5)==="rgba("||x.substr(-5)==="hsla(")&&(g=1),m!==(p=d[c++]||"")&&(h=parseFloat(p)||0,S=p.substr((h+"").length),m.charAt(1)==="="&&(m=Br(h,m)+S),_=parseFloat(m),T=m.substr((_+"").length),l=Lr.lastIndex-T.length,T||(T=T||fn.units[t]||S,l===i.length&&(i+=T,a.e+=T)),S!==T&&(h=Ui(e,t,p,T)||0),a._pt={_next:a._pt,p:x||c===1?x:",",s:h,c:_-h,m:g&&g<4||t==="zIndex"?Math.round:0});a.c=l<i.length?i.substring(l,i.length):""}else a.r=t==="display"&&i==="none"?yd:xd;return kf.test(i)&&(a.e=0),this._pt=a,a},Dh={top:"0%",bottom:"100%",left:"0%",right:"100%",center:"50%"},AS=function(e){var t=e.split(" "),n=t[0],i=t[1]||"50%";return(n==="top"||n==="bottom"||i==="left"||i==="right")&&(e=n,n=i,i=e),t[0]=Dh[n]||n,t[1]=Dh[i]||i,t.join(" ")},bS=function(e,t){if(t.tween&&t.tween._time===t.tween._dur){var n=t.t,i=n.style,r=t.u,s=n._gsap,a,l,c;if(r==="all"||r===!0)i.cssText="",l=1;else for(r=r.split(","),c=r.length;--c>-1;)a=r[c],fi[a]&&(l=1,a=a==="transformOrigin"?tn:dt),Di(n,a);l&&(Di(n,dt),s&&(s.svg&&n.removeAttribute("transform"),i.scale=i.rotate=i.translate="none",Gs(n,1),s.uncache=1,Sd(i)))}},Ja={clearProps:function(e,t,n,i,r){if(r.data!=="isFromStart"){var s=e._pt=new en(e._pt,t,n,0,0,bS);return s.u=i,s.pr=-10,s.tween=r,e._props.push(n),1}}},Hs=[1,0,0,1,0,0],Ad={},bd=function(e){return e==="matrix(1, 0, 0, 1, 0, 0)"||e==="none"||!e},Uh=function(e){var t=hn(e,dt);return bd(t)?Hs:t.substr(7).match(Bf).map(xt)},Yc=function(e,t){var n=e._gsap||tr(e),i=e.style,r=Uh(e),s,a,l,c;return n.svg&&e.getAttribute("transform")?(l=e.transform.baseVal.consolidate().matrix,r=[l.a,l.b,l.c,l.d,l.e,l.f],r.join(",")==="1,0,0,1,0,0"?Hs:r):(r===Hs&&!e.offsetParent&&e!==kr&&!n.svg&&(l=i.display,i.display="block",s=e.parentNode,(!s||!e.offsetParent&&!e.getBoundingClientRect().width)&&(c=1,a=e.nextElementSibling,kr.appendChild(e)),r=Uh(e),l?i.display=l:Di(e,"display"),c&&(a?s.insertBefore(e,a):s?s.appendChild(e):kr.removeChild(e))),t&&r.length>6?[r[0],r[1],r[4],r[5],r[12],r[13]]:r)},lc=function(e,t,n,i,r,s){var a=e._gsap,l=r||Yc(e,!0),c=a.xOrigin||0,u=a.yOrigin||0,f=a.xOffset||0,d=a.yOffset||0,h=l[0],g=l[1],p=l[2],m=l[3],_=l[4],x=l[5],T=t.split(" "),S=parseFloat(T[0])||0,v=parseFloat(T[1])||0,w,E,A,M;n?l!==Hs&&(E=h*m-g*p)&&(A=S*(m/E)+v*(-p/E)+(p*x-m*_)/E,M=S*(-g/E)+v*(h/E)-(h*x-g*_)/E,S=A,v=M):(w=Ed(e),S=w.x+(~T[0].indexOf("%")?S/100*w.width:S),v=w.y+(~(T[1]||T[0]).indexOf("%")?v/100*w.height:v)),i||i!==!1&&a.smooth?(_=S-c,x=v-u,a.xOffset=f+(_*h+x*p)-_,a.yOffset=d+(_*g+x*m)-x):a.xOffset=a.yOffset=0,a.xOrigin=S,a.yOrigin=v,a.smooth=!!i,a.origin=t,a.originIsAbsolute=!!n,e.style[tn]="0px 0px",s&&(Ai(s,a,"xOrigin",c,S),Ai(s,a,"yOrigin",u,v),Ai(s,a,"xOffset",f,a.xOffset),Ai(s,a,"yOffset",d,a.yOffset)),e.setAttribute("data-svg-origin",S+" "+v)},Gs=function(e,t){var n=e._gsap||new hd(e);if("x"in n&&!t&&!n.uncache)return n;var i=e.style,r=n.scaleX<0,s="px",a="deg",l=getComputedStyle(e),c=hn(e,tn)||"0",u,f,d,h,g,p,m,_,x,T,S,v,w,E,A,M,y,b,C,I,D,U,N,O,B,Z,ie,oe,ue,ee,G,K;return u=f=d=p=m=_=x=T=S=0,h=g=1,n.svg=!!(e.getCTM&&wd(e)),l.translate&&((l.translate!=="none"||l.scale!=="none"||l.rotate!=="none")&&(i[dt]=(l.translate!=="none"?"translate3d("+(l.translate+" 0 0").split(" ").slice(0,3).join(", ")+") ":"")+(l.rotate!=="none"?"rotate("+l.rotate+") ":"")+(l.scale!=="none"?"scale("+l.scale.split(" ").join(",")+") ":"")+(l[dt]!=="none"?l[dt]:"")),i.scale=i.rotate=i.translate="none"),E=Yc(e,n.svg),n.svg&&(n.uncache?(B=e.getBBox(),c=n.xOrigin-B.x+"px "+(n.yOrigin-B.y)+"px",O=""):O=!t&&e.getAttribute("data-svg-origin"),lc(e,O||c,!!O||n.originIsAbsolute,n.smooth!==!1,E)),v=n.xOrigin||0,w=n.yOrigin||0,E!==Hs&&(b=E[0],C=E[1],I=E[2],D=E[3],u=U=E[4],f=N=E[5],E.length===6?(h=Math.sqrt(b*b+C*C),g=Math.sqrt(D*D+I*I),p=b||C?Ar(C,b)*$i:0,x=I||D?Ar(I,D)*$i+p:0,x&&(g*=Math.abs(Math.cos(x*zr))),n.svg&&(u-=v-(v*b+w*I),f-=w-(v*C+w*D))):(K=E[6],ee=E[7],ie=E[8],oe=E[9],ue=E[10],G=E[11],u=E[12],f=E[13],d=E[14],A=Ar(K,ue),m=A*$i,A&&(M=Math.cos(-A),y=Math.sin(-A),O=U*M+ie*y,B=N*M+oe*y,Z=K*M+ue*y,ie=U*-y+ie*M,oe=N*-y+oe*M,ue=K*-y+ue*M,G=ee*-y+G*M,U=O,N=B,K=Z),A=Ar(-I,ue),_=A*$i,A&&(M=Math.cos(-A),y=Math.sin(-A),O=b*M-ie*y,B=C*M-oe*y,Z=I*M-ue*y,G=D*y+G*M,b=O,C=B,I=Z),A=Ar(C,b),p=A*$i,A&&(M=Math.cos(A),y=Math.sin(A),O=b*M+C*y,B=U*M+N*y,C=C*M-b*y,N=N*M-U*y,b=O,U=B),m&&Math.abs(m)+Math.abs(p)>359.9&&(m=p=0,_=180-_),h=xt(Math.sqrt(b*b+C*C+I*I)),g=xt(Math.sqrt(N*N+K*K)),A=Ar(U,N),x=Math.abs(A)>2e-4?A*$i:0,S=G?1/(G<0?-G:G):0),n.svg&&(O=e.getAttribute("transform"),n.forceCSS=e.setAttribute("transform","")||!bd(hn(e,dt)),O&&e.setAttribute("transform",O))),Math.abs(x)>90&&Math.abs(x)<270&&(r?(h*=-1,x+=p<=0?180:-180,p+=p<=0?180:-180):(g*=-1,x+=x<=0?180:-180)),t=t||n.uncache,n.x=u-((n.xPercent=u&&(!t&&n.xPercent||(Math.round(e.offsetWidth/2)===Math.round(-u)?-50:0)))?e.offsetWidth*n.xPercent/100:0)+s,n.y=f-((n.yPercent=f&&(!t&&n.yPercent||(Math.round(e.offsetHeight/2)===Math.round(-f)?-50:0)))?e.offsetHeight*n.yPercent/100:0)+s,n.z=d+s,n.scaleX=xt(h),n.scaleY=xt(g),n.rotation=xt(p)+a,n.rotationX=xt(m)+a,n.rotationY=xt(_)+a,n.skewX=x+a,n.skewY=T+a,n.transformPerspective=S+s,(n.zOrigin=parseFloat(c.split(" ")[2])||!t&&n.zOrigin||0)&&(i[tn]=Qa(c)),n.xOffset=n.yOffset=0,n.force3D=fn.force3D,n.renderTransform=n.svg?CS:Td?Rd:RS,n.uncache=0,n},Qa=function(e){return(e=e.split(" "))[0]+" "+e[1]},Qo=function(e,t,n){var i=Bt(t);return xt(parseFloat(t)+parseFloat(Ui(e,"x",n+"px",i)))+i},RS=function(e,t){t.z="0px",t.rotationY=t.rotationX="0deg",t.force3D=0,Rd(e,t)},Wi="0deg",vs="0px",Xi=") ",Rd=function(e,t){var n=t||this,i=n.xPercent,r=n.yPercent,s=n.x,a=n.y,l=n.z,c=n.rotation,u=n.rotationY,f=n.rotationX,d=n.skewX,h=n.skewY,g=n.scaleX,p=n.scaleY,m=n.transformPerspective,_=n.force3D,x=n.target,T=n.zOrigin,S="",v=_==="auto"&&e&&e!==1||_===!0;if(T&&(f!==Wi||u!==Wi)){var w=parseFloat(u)*zr,E=Math.sin(w),A=Math.cos(w),M;w=parseFloat(f)*zr,M=Math.cos(w),s=Qo(x,s,E*M*-T),a=Qo(x,a,-Math.sin(w)*-T),l=Qo(x,l,A*M*-T+T)}m!==vs&&(S+="perspective("+m+Xi),(i||r)&&(S+="translate("+i+"%, "+r+"%) "),(v||s!==vs||a!==vs||l!==vs)&&(S+=l!==vs||v?"translate3d("+s+", "+a+", "+l+") ":"translate("+s+", "+a+Xi),c!==Wi&&(S+="rotate("+c+Xi),u!==Wi&&(S+="rotateY("+u+Xi),f!==Wi&&(S+="rotateX("+f+Xi),(d!==Wi||h!==Wi)&&(S+="skew("+d+", "+h+Xi),(g!==1||p!==1)&&(S+="scale("+g+", "+p+Xi),x.style[dt]=S||"translate(0, 0)"},CS=function(e,t){var n=t||this,i=n.xPercent,r=n.yPercent,s=n.x,a=n.y,l=n.rotation,c=n.skewX,u=n.skewY,f=n.scaleX,d=n.scaleY,h=n.target,g=n.xOrigin,p=n.yOrigin,m=n.xOffset,_=n.yOffset,x=n.forceCSS,T=parseFloat(s),S=parseFloat(a),v,w,E,A,M;l=parseFloat(l),c=parseFloat(c),u=parseFloat(u),u&&(u=parseFloat(u),c+=u,l+=u),l||c?(l*=zr,c*=zr,v=Math.cos(l)*f,w=Math.sin(l)*f,E=Math.sin(l-c)*-d,A=Math.cos(l-c)*d,c&&(u*=zr,M=Math.tan(c-u),M=Math.sqrt(1+M*M),E*=M,A*=M,u&&(M=Math.tan(u),M=Math.sqrt(1+M*M),v*=M,w*=M)),v=xt(v),w=xt(w),E=xt(E),A=xt(A)):(v=f,A=d,w=E=0),(T&&!~(s+"").indexOf("px")||S&&!~(a+"").indexOf("px"))&&(T=Ui(h,"x",s,"px"),S=Ui(h,"y",a,"px")),(g||p||m||_)&&(T=xt(T+g-(g*v+p*E)+m),S=xt(S+p-(g*w+p*A)+_)),(i||r)&&(M=h.getBBox(),T=xt(T+i/100*M.width),S=xt(S+r/100*M.height)),M="matrix("+v+","+w+","+E+","+A+","+T+","+S+")",h.setAttribute("transform",M),x&&(h.style[dt]=M)},PS=function(e,t,n,i,r){var s=360,a=Pt(r),l=parseFloat(r)*(a&&~r.indexOf("rad")?$i:1),c=l-i,u=i+c+"deg",f,d;return a&&(f=r.split("_")[1],f==="short"&&(c%=s,c!==c%(s/2)&&(c+=c<0?s:-s)),f==="cw"&&c<0?c=(c+s*Rh)%s-~~(c/s)*s:f==="ccw"&&c>0&&(c=(c-s*Rh)%s-~~(c/s)*s)),e._pt=d=new en(e._pt,t,n,i,c,fS),d.e=u,d.u="deg",e._props.push(n),d},Nh=function(e,t){for(var n in t)e[n]=t[n];return e},IS=function(e,t,n){var i=Nh({},n._gsap),r="perspective,force3D,transformOrigin,svgOrigin",s=n.style,a,l,c,u,f,d,h,g;i.svg?(c=n.getAttribute("transform"),n.setAttribute("transform",""),s[dt]=t,a=Gs(n,1),Di(n,dt),n.setAttribute("transform",c)):(c=getComputedStyle(n)[dt],s[dt]=t,a=Gs(n,1),s[dt]=c);for(l in fi)c=i[l],u=a[l],c!==u&&r.indexOf(l)<0&&(h=Bt(c),g=Bt(u),f=h!==g?Ui(n,l,c,g):parseFloat(c),d=parseFloat(u),e._pt=new en(e._pt,a,l,f,d-f,sc),e._pt.u=g||0,e._props.push(l));Nh(a,i)};Qt("padding,margin,Width,Radius",function(o,e){var t="Top",n="Right",i="Bottom",r="Left",s=(e<3?[t,n,i,r]:[t+r,t+n,i+n,i+r]).map(function(a){return e<2?o+a:"border"+a+o});Ja[e>1?"border"+o:o]=function(a,l,c,u,f){var d,h;if(arguments.length<4)return d=s.map(function(g){return ri(a,g,c)}),h=d.join(" "),h.split(d[0]).length===5?d[0]:h;d=(u+"").split(" "),h={},s.forEach(function(g,p){return h[g]=d[p]=d[p]||d[(p-1)/2|0]}),a.init(l,h,f)}});var Cd={name:"css",register:oc,targetTest:function(e){return e.style&&e.nodeType},init:function(e,t,n,i,r){var s=this._props,a=e.style,l=n.vars.startAt,c,u,f,d,h,g,p,m,_,x,T,S,v,w,E,A,M;Gc||oc(),this.styles=this.styles||Md(e),A=this.styles.props,this.tween=n;for(p in t)if(p!=="autoRound"&&(u=t[p],!(on[p]&&fd(p,t,n,i,e,r)))){if(h=typeof u,g=Ja[p],h==="function"&&(u=u.call(n,i,e,r),h=typeof u),h==="string"&&~u.indexOf("random(")&&(u=Bs(u)),g)g(this,e,p,u,n)&&(E=1);else if(p.substr(0,2)==="--")c=(getComputedStyle(e).getPropertyValue(p)+"").trim(),u+="",Ii.lastIndex=0,Ii.test(c)||(m=Bt(c),_=Bt(u),_?m!==_&&(c=Ui(e,p,c,_)+_):m&&(u+=m)),this.add(a,"setProperty",c,u,i,r,0,0,p),s.push(p),A.push(p,0,a[p]);else if(h!=="undefined"){if(l&&p in l?(c=typeof l[p]=="function"?l[p].call(n,i,e,r):l[p],Pt(c)&&~c.indexOf("random(")&&(c=Bs(c)),Bt(c+"")||c==="auto"||(c+=fn.units[p]||Bt(ri(e,p))||""),(c+"").charAt(1)==="="&&(c=ri(e,p))):c=ri(e,p),d=parseFloat(c),x=h==="string"&&u.charAt(1)==="="&&u.substr(0,2),x&&(u=u.substr(2)),f=parseFloat(u),p in zn&&(p==="autoAlpha"&&(d===1&&ri(e,"visibility")==="hidden"&&f&&(d=0),A.push("visibility",0,a.visibility),Ai(this,a,"visibility",d?"inherit":"hidden",f?"inherit":"hidden",!f)),p!=="scale"&&p!=="transform"&&(p=zn[p],~p.indexOf(",")&&(p=p.split(",")[0]))),T=p in fi,T){if(this.styles.save(p),M=u,h==="string"&&u.substring(0,6)==="var(--"){if(u=hn(e,u.substring(4,u.indexOf(")"))),u.substring(0,5)==="calc("){var y=e.style.perspective;e.style.perspective=u,u=hn(e,"perspective"),y?e.style.perspective=y:Di(e,"perspective")}f=parseFloat(u)}if(S||(v=e._gsap,v.renderTransform&&!t.parseTransform||Gs(e,t.parseTransform),w=t.smoothOrigin!==!1&&v.smooth,S=this._pt=new en(this._pt,a,dt,0,1,v.renderTransform,v,0,-1),S.dep=1),p==="scale")this._pt=new en(this._pt,v,"scaleY",v.scaleY,(x?Br(v.scaleY,x+f):f)-v.scaleY||0,sc),this._pt.u=0,s.push("scaleY",p),p+="X";else if(p==="transformOrigin"){A.push(tn,0,a[tn]),u=AS(u),v.svg?lc(e,u,0,w,0,this):(_=parseFloat(u.split(" ")[2])||0,_!==v.zOrigin&&Ai(this,v,"zOrigin",v.zOrigin,_),Ai(this,a,p,Qa(c),Qa(u)));continue}else if(p==="svgOrigin"){lc(e,u,1,w,0,this);continue}else if(p in Ad){PS(this,v,p,d,x?Br(d,x+u):u);continue}else if(p==="smoothOrigin"){Ai(this,v,"smooth",v.smooth,u);continue}else if(p==="force3D"){v[p]=u;continue}else if(p==="transform"){IS(this,u,e);continue}}else p in a||(p=rs(p)||p);if(T||(f||f===0)&&(d||d===0)&&!hS.test(u)&&p in a)m=(c+"").substr((d+"").length),f||(f=0),_=Bt(u)||(p in fn.units?fn.units[p]:m),m!==_&&(d=Ui(e,p,c,_)),this._pt=new en(this._pt,T?v:a,p,d,(x?Br(d,x+f):f)-d,!T&&(_==="px"||p==="zIndex")&&t.autoRound!==!1?mS:sc),this._pt.u=_||0,T&&M!==u?(this._pt.b=c,this._pt.e=M,this._pt.r=pS):m!==_&&_!=="%"&&(this._pt.b=c,this._pt.r=dS);else if(p in a)wS.call(this,e,p,c,x?x+u:u);else if(p in e)this.add(e,p,c||e[p],x?x+u:u,i,r);else if(p!=="parseTransform"){Dc(p,u);continue}T||(p in a?A.push(p,0,a[p]):typeof e[p]=="function"?A.push(p,2,e[p]()):A.push(p,1,c||e[p])),s.push(p)}}E&&_d(this)},render:function(e,t){if(t.tween._time||!Wc())for(var n=t._pt;n;)n.r(e,n.d),n=n._next;else t.styles.revert()},get:ri,aliases:zn,getSetter:function(e,t,n){var i=zn[t];return i&&i.indexOf(",")<0&&(t=i),t in fi&&t!==tn&&(e._gsap.x||ri(e,"x"))?n&&bh===n?t==="scale"?xS:vS:(bh=n||{})&&(t==="scale"?yS:SS):e.style&&!Pc(e.style[t])?gS:~t.indexOf("-")?_S:Vc(e,t)},core:{_removeProperty:Di,_getMatrix:Yc}};nn.utils.checkPrefix=rs;nn.core.getStyleSaver=Md;(function(o,e,t,n){var i=Qt(o+","+e+","+t,function(r){fi[r]=1});Qt(e,function(r){fn.units[r]="deg",Ad[r]=1}),zn[i[13]]=o+","+e,Qt(n,function(r){var s=r.split(":");zn[s[1]]=i[s[0]]})})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent","rotation,rotationX,rotationY,skewX,skewY","transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective","0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");Qt("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective",function(o){fn.units[o]="px"});nn.registerPlugin(Cd);var Dt=nn.registerPlugin(Cd)||nn;Dt.core.Tween;const Fh="ABCDEFGHIJKLMNOPQRSTUVWXYZ",LS=`
  attribute vec3 aBurstDir;
  attribute vec3 aTargetPos;
  attribute float aShade;
  attribute float aRandom;
  attribute float aIsAmbient;

  uniform float uTime;
  uniform float uBurst;    // 0 -> 1 outward explosion
  uniform float uConverge; // 0 -> 1 curved swirling convergence into portrait
  uniform vec2 uCursorWorld;
  uniform vec2 uCursorVel;
  uniform float uVortexStrength;
  uniform vec2 uShockOrigin;
  uniform float uShockProgress; // 0 = idle, 0..1 = expanding shockwave
  uniform float uPixelRatio;

  varying float vShade;
  varying float vAlpha;

  mat2 rot2d(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vShade = aShade;

    // 1. Explosive burst position
    vec3 burstPos = aBurstDir * (uBurst * (4.5 + aRandom * 10.5));

    // 2. Curved, swirling path into the stationary portrait
    float swirlAngle = (1.0 - uConverge) * (3.2 + aRandom * 2.5) * (aRandom > 0.5 ? 1.0 : -1.0);
    vec3 swirledTarget = aTargetPos;
    swirledTarget.xz = rot2d(swirlAngle * (1.0 - uConverge)) * swirledTarget.xz;
    swirledTarget.xy = rot2d(swirlAngle * 0.35 * (1.0 - uConverge)) * swirledTarget.xy;

    vec3 pos = mix(burstPos, swirledTarget, smoothstep(0.0, 1.0, uConverge));

    // Subtle ambient float once assembled (stationary sculpture, no rotation)
    if (aIsAmbient > 0.5) {
      pos.x += sin(uTime * 0.45 + aRandom * 6.2831) * 0.18;
      pos.y += cos(uTime * 0.38 + aRandom * 6.2831) * 0.18;
      vAlpha = 0.45;
    } else {
      pos.z += sin(uTime * 1.1 + aRandom * 6.2831) * 0.012 * uConverge;
      vAlpha = 0.92;
    }

    // 3. Gravitational Vortex around cursor + velocity trails
    if (uVortexStrength > 0.001 && uConverge > 0.85) {
      vec2 diff = pos.xy - uCursorWorld;
      float dist = length(diff);
      float vortexRadius = 0.85;
      if (dist < vortexRadius) {
        float falloff = pow(1.0 - smoothstep(0.0, vortexRadius, dist), 1.8);
        float orbitAngle = (1.6 + aRandom * 1.4) * falloff * uVortexStrength;
        vec2 orbited = rot2d(orbitAngle) * diff;
        // Slight inward gravitational pull + velocity trail
        pos.xy = uCursorWorld + orbited * (1.0 - 0.18 * falloff) + uCursorVel * (0.28 * falloff * (0.5 + aRandom));
        pos.z += sin(orbitAngle * 2.0) * 0.18 * falloff;
      }
    }

    // 4. Click Shockwave: temporarily disintegrates portrait before reconstructing
    if (uShockProgress > 0.001 && uShockProgress < 0.999 && uConverge > 0.85) {
      vec2 sDiff = pos.xy - uShockOrigin;
      float sDist = length(sDiff);
      float waveRadius = uShockProgress * 4.5;
      float ring = exp(-pow((sDist - waveRadius) * 2.4, 2.0)) * sin(uShockProgress * 3.14159);
      vec2 sDir = sDist > 0.001 ? sDiff / sDist : vec2(cos(aRandom * 6.2831), sin(aRandom * 6.2831));
      pos.xy += sDir * ring * (0.85 + aRandom * 0.65);
      pos.z += ring * (0.6 * (aRandom - 0.3));
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = mix(1.2, 2.3, aRandom);
    gl_PointSize = size * uPixelRatio * (6.0 / max(1.0, -mvPosition.z));
  }
`,DS=`
  uniform float uOpacity;
  varying float vShade;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.08, dist);
    // White, silver, and steel-grey monochrome palette
    vec3 col = mix(vec3(0.32, 0.34, 0.38), vec3(0.98, 0.99, 1.0), vShade);
    gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
  }
`;class US{constructor(e,t,n,i,r=!1){this.container=e,this.canvas=t,this.whiteDotEl=n,this.wordEl=i,this.reducedMotion=r,this.renderer=new Ks({canvas:t,alpha:!0,antialias:!1}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.scene=new $r,this.camera=new Rt(50,window.innerWidth/window.innerHeight,.1,120),this.camera.position.z=6.2,this.particles=null,this.uniforms={uTime:{value:0},uBurst:{value:0},uConverge:{value:0},uCursorWorld:{value:new Fe(0,0)},uCursorVel:{value:new Fe(0,0)},uVortexStrength:{value:0},uShockOrigin:{value:new Fe(0,0)},uShockProgress:{value:0},uOpacity:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},this.rafId=null,this._initVortexAndShockwave(),this._onResize=()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight)},window.addEventListener("resize",this._onResize)}_initVortexAndShockwave(){this._targetCursor=new Fe(0,0),this._prevCursor=new Fe(0,0),this._pointerInside=!1;const e=(t,n)=>{const i=t/window.innerWidth*2-1,r=-(n/window.innerHeight*2-1),s=Math.tan(50*Math.PI/360)*this.camera.position.z,a=s*this.camera.aspect;return{x:i*a,y:r*s}};this._onPointerMove=t=>{this._pointerInside=!0;const n=e(t.clientX,t.clientY);this._targetCursor.set(n.x,n.y)},this._onPointerLeave=()=>{this._pointerInside=!1},this._onClick=t=>{if(this.uniforms.uConverge.value<.85)return;const n=e(t.clientX,t.clientY);this.uniforms.uShockOrigin.value.set(n.x,n.y),Dt.killTweensOf(this.uniforms.uShockProgress),this.uniforms.uShockProgress.value=0,Dt.to(this.uniforms.uShockProgress,{value:1,duration:1.5,ease:"power2.out",onComplete:()=>{this.uniforms.uShockProgress.value=0}})},this.container.addEventListener("pointermove",this._onPointerMove,{passive:!0}),this.container.addEventListener("pointerleave",this._onPointerLeave,{passive:!0}),this.container.addEventListener("click",this._onClick)}async _loadPortraitImage(){const e=t=>new Promise((n,i)=>{const r=new Image;r.crossOrigin="anonymous",r.onload=()=>n(r),r.onerror=i,r.src=t});try{return await e("/assets/akashphoto.jpeg")}catch{return await e("/assets/photo.png")}}async _buildPortraitParticles(){const e=await this._loadPortraitImage(),t=512,n=e.width/e.height,i=document.createElement("canvas");i.width=t,i.height=t;const r=i.getContext("2d",{willReadFrequently:!0}),s=Math.min(t/e.width,t/e.height),a=e.width*s,l=e.height*s;r.drawImage(e,(t-a)*.5,(t-l)*.5,a,l);const c=r.getImageData(0,0,t,t).data,u=96e3,d=u-2400,h=new Float32Array(u*3),g=new Float32Array(u*3),p=new Float32Array(u*3),m=new Float32Array(u),_=new Float32Array(u),x=new Float32Array(u),T=3.6,S=T*n;let v=0,w=0;for(;v<d&&w<d*16;){w++;const M=Math.random()*(t-1),y=Math.random()*(t-1),b=M|0,I=((y|0)*t+b)*4,D=c[I+3],U=(.299*c[I]+.587*c[I+1]+.114*c[I+2])/255;if(D<24||U<.05)continue;const N=v*3,O=Math.random()*Math.PI*2,B=Math.acos(2*Math.random()-1);g[N]=Math.sin(B)*Math.cos(O),g[N+1]=Math.sin(B)*Math.sin(O),g[N+2]=Math.cos(B);const Z=M/t-.5,ie=.5-y/t;p[N]=Z*S,p[N+1]=ie*T+.18,p[N+2]=U*.42,m[v]=Math.min(1,U*1.15),_[v]=Math.random(),x[v]=0,v++}for(let M=v;M<u;M++){const y=M*3,b=Math.random()*Math.PI*2,C=Math.acos(2*Math.random()-1);g[y]=Math.sin(C)*Math.cos(b),g[y+1]=Math.sin(C)*Math.sin(b),g[y+2]=Math.cos(C),p[y]=(Math.random()-.5)*7.5,p[y+1]=(Math.random()-.5)*5,p[y+2]=(Math.random()-.5)*3,m[M]=.5+Math.random()*.5,_[M]=Math.random(),x[M]=1}const E=new Ct;E.setAttribute("position",new Ye(h,3)),E.setAttribute("aBurstDir",new Ye(g,3)),E.setAttribute("aTargetPos",new Ye(p,3)),E.setAttribute("aShade",new Ye(m,1)),E.setAttribute("aRandom",new Ye(_,1)),E.setAttribute("aIsAmbient",new Ye(x,1));const A=new Zt({vertexShader:LS,fragmentShader:DS,uniforms:this.uniforms,transparent:!0,depthWrite:!1,blending:Ri});this.particles=new Or(E,A),this.scene.add(this.particles)}async start(){var t;this._startRenderLoop();const e=this._buildPortraitParticles();if(this.reducedMotion){await e,this._renderWord("PORTFOLIO",!1),Dt.set(this.wordEl,{y:"24vh"}),this.uniforms.uOpacity.value=1,this.uniforms.uBurst.value=1,this.uniforms.uConverge.value=1,(t=document.getElementById("i3-chrome"))==null||t.classList.add("is-visible");return}await new Promise(n=>{Dt.set(this.whiteDotEl,{opacity:1,x:"0vw",y:"-55vh",scale:1}),Dt.to(this.whiteDotEl,{y:"0vh",duration:.95,ease:"bounce.out",onComplete:n})}),await this._ballShootAkashYadav(),await new Promise(n=>{Dt.to(this.whiteDotEl,{y:"65vh",opacity:0,duration:.65,ease:"power2.in",onComplete:()=>{this.whiteDotEl.style.display="none",n()}})}),await this._cubeTwistToPortfolio(),await e,Dt.to(this.wordEl,{y:"24vh",duration:1.4,ease:"power3.inOut"}),this.uniforms.uOpacity.value=1,Dt.to(this.uniforms.uBurst,{value:1,duration:1.1,ease:"power2.out",onComplete:()=>{Dt.to(this.uniforms.uConverge,{value:1,duration:2.6,ease:"power3.inOut",onComplete:()=>{var n;(n=document.getElementById("i3-chrome"))==null||n.classList.add("is-visible")}})}})}_renderWord(e,t=!0){this.wordEl.innerHTML="";const n=[];for(const i of e){const r=document.createElement("span");r.className="i3-letter",r.textContent=i,t&&Dt.set(r,{scale:0,x:0,y:0,rotation:(Math.random()-.5)*90,opacity:0}),this.wordEl.appendChild(r),n.push(r)}return n}async _ballShootAkashYadav(){const e="AKASH YADAV";this.wordEl.innerHTML="";const t=[];for(const a of e)if(a===" "){const l=document.createElement("span");l.className="i3-letter-space",this.wordEl.appendChild(l)}else{const l=document.createElement("span");l.className="i3-letter",l.textContent=a,Dt.set(l,{opacity:0,scale:.1}),this.wordEl.appendChild(l),t.push(l)}const n=window.innerWidth,i=window.innerHeight,r=n*.5,s=i*.5;for(let a=0;a<t.length;a++){const l=t[a],c=l.getBoundingClientRect(),u=c.left+c.width*.5,f=c.top+c.height*.5,d=u-r,h=(a<5?-40:-35)+(Math.random()-.5)*20;await new Promise(g=>{Dt.to(this.whiteDotEl,{x:d,y:h,duration:.14,ease:"power2.out",onComplete:()=>{const p=r+d-u,m=s+h-f;Dt.fromTo(l,{x:p,y:m,scale:.15,opacity:1,rotation:(Math.random()-.5)*35},{x:0,y:0,scale:1,rotation:0,duration:.36,ease:"back.out(1.6)"}),setTimeout(g,110)}})})}await new Promise(a=>setTimeout(a,450))}_cubeTwistToPortfolio(){const e="PORTFOLIO",t=this._renderWord(e,!1);return new Promise(n=>{let i=0;const r=14,s=setInterval(()=>{i++,t.forEach((a,l)=>{i>=r-2&&l<i-(r-2)+7?a.textContent=e[l]:a.textContent=Fh[Math.random()*Fh.length|0],Dt.to(a,{rotationX:i<r?i%2===0?180:-180:0,rotationY:i<r?(Math.random()-.5)*90:0,duration:.08,ease:"power1.inOut"})}),i>=r&&(clearInterval(s),t.forEach((a,l)=>{a.textContent=e[l]}),Dt.to(t,{rotationX:0,rotationY:0,duration:.4,ease:"back.out(1.5)",onComplete:()=>setTimeout(n,250)}))},75)})}_startRenderLoop(){const e=performance.now(),t=n=>{this.uniforms.uTime.value=(n-e)/1e3,this._prevCursor.copy(this.uniforms.uCursorWorld.value),this.uniforms.uCursorWorld.value.lerp(this._targetCursor,.16),this.uniforms.uCursorVel.value.subVectors(this.uniforms.uCursorWorld.value,this._prevCursor).multiplyScalar(12);const i=this._pointerInside?1:0;this.uniforms.uVortexStrength.value+=(i-this.uniforms.uVortexStrength.value)*.08,this.renderer.render(this.scene,this.camera),this.rafId=requestAnimationFrame(t)};this.rafId=requestAnimationFrame(t)}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}function Oh(o,e){if(e===Ap)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),o;if(e===Gl||e===of){let t=o.getIndex();if(t===null){const s=[],a=o.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)s.push(l);o.setIndex(s),t=o.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),o}const n=t.count-2,i=[];if(e===Gl)for(let s=1;s<=n;s++)i.push(t.getX(0)),i.push(t.getX(s)),i.push(t.getX(s+1));else for(let s=0;s<n;s++)s%2===0?(i.push(t.getX(s)),i.push(t.getX(s+1)),i.push(t.getX(s+2))):(i.push(t.getX(s+2)),i.push(t.getX(s+1)),i.push(t.getX(s)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=o.clone();return r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),o}class Bh extends os{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new kS(t)}),this.register(function(t){return new zS(t)}),this.register(function(t){return new jS(t)}),this.register(function(t){return new $S(t)}),this.register(function(t){return new ZS(t)}),this.register(function(t){return new HS(t)}),this.register(function(t){return new GS(t)}),this.register(function(t){return new WS(t)}),this.register(function(t){return new XS(t)}),this.register(function(t){return new BS(t)}),this.register(function(t){return new YS(t)}),this.register(function(t){return new VS(t)}),this.register(function(t){return new KS(t)}),this.register(function(t){return new qS(t)}),this.register(function(t){return new FS(t)}),this.register(function(t){return new JS(t)}),this.register(function(t){return new QS(t)})}load(e,t,n,i){const r=this;let s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){const c=bs.extractUrlBase(e);s=bs.resolveURL(c,this.path)}else s=bs.extractUrlBase(e);this.manager.itemStart(e);const a=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new bf(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,s,function(u){t(u),r.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r;const s={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Pd){try{s[Xe.KHR_BINARY_GLTF]=new eM(e)}catch(f){i&&i(f);return}r=JSON.parse(s[Xe.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new dM(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const f=this.pluginCallbacks[u](c);f.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[f.name]=f,s[f.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){const f=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(f){case Xe.KHR_MATERIALS_UNLIT:s[f]=new OS;break;case Xe.KHR_DRACO_MESH_COMPRESSION:s[f]=new tM(r,this.dracoLoader);break;case Xe.KHR_TEXTURE_TRANSFORM:s[f]=new nM;break;case Xe.KHR_MESH_QUANTIZATION:s[f]=new iM;break;default:d.indexOf(f)>=0&&a[f]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+f+'".')}}c.setExtensions(s),c.setPlugins(a),c.parse(n,i)}parseAsync(e,t){const n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}}function NS(){let o={};return{get:function(e){return o[e]},add:function(e,t){o[e]=t},remove:function(e){delete o[e]},removeAll:function(){o={}}}}const Xe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class FS{constructor(e){this.parser=e,this.name=Xe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let i=t.cache.get(n);if(i)return i;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const u=new Ce(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Kt);const f=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new jl(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Jm(u),c.distance=f;break;case"spot":c=new Rf(u),c.distance=f,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,ii(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}}class OS{constructor(){this.name=Xe.KHR_MATERIALS_UNLIT}getMaterialType(){return oi}extendParams(e,t,n){const i=[];e.color=new Ce(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const s=r.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Kt),e.opacity=s[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,yt))}return Promise.all(i)}}class BS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class kS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];if(s.clearcoatFactor!==void 0&&(t.clearcoat=s.clearcoatFactor),s.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",s.clearcoatTexture)),s.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=s.clearcoatRoughnessFactor),s.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",s.clearcoatRoughnessTexture)),s.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",s.clearcoatNormalTexture)),s.clearcoatNormalTexture.scale!==void 0)){const a=s.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Fe(a,a)}return Promise.all(r)}}class zS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class VS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];return s.iridescenceFactor!==void 0&&(t.iridescence=s.iridescenceFactor),s.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",s.iridescenceTexture)),s.iridescenceIor!==void 0&&(t.iridescenceIOR=s.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),s.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=s.iridescenceThicknessMinimum),s.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=s.iridescenceThicknessMaximum),s.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",s.iridescenceThicknessTexture)),Promise.all(r)}}class HS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new Ce(0,0,0),t.sheenRoughness=0,t.sheen=1;const s=i.extensions[this.name];if(s.sheenColorFactor!==void 0){const a=s.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],Kt)}return s.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=s.sheenRoughnessFactor),s.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",s.sheenColorTexture,yt)),s.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",s.sheenRoughnessTexture)),Promise.all(r)}}class GS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];return s.transmissionFactor!==void 0&&(t.transmission=s.transmissionFactor),s.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",s.transmissionTexture)),Promise.all(r)}}class WS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];t.thickness=s.thicknessFactor!==void 0?s.thicknessFactor:0,s.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",s.thicknessTexture)),t.attenuationDistance=s.attenuationDistance||1/0;const a=s.attenuationColor||[1,1,1];return t.attenuationColor=new Ce().setRGB(a[0],a[1],a[2],Kt),Promise.all(r)}}class XS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=i.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class YS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];t.specularIntensity=s.specularFactor!==void 0?s.specularFactor:1,s.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",s.specularTexture));const a=s.specularColorFactor||[1,1,1];return t.specularColor=new Ce().setRGB(a[0],a[1],a[2],Kt),s.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",s.specularColorTexture,yt)),Promise.all(r)}}class qS{constructor(e){this.parser=e,this.name=Xe.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];return t.bumpScale=s.bumpFactor!==void 0?s.bumpFactor:1,s.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",s.bumpTexture)),Promise.all(r)}}class KS{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Xn}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const r=[],s=i.extensions[this.name];return s.anisotropyStrength!==void 0&&(t.anisotropy=s.anisotropyStrength),s.anisotropyRotation!==void 0&&(t.anisotropyRotation=s.anisotropyRotation),s.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",s.anisotropyTexture)),Promise.all(r)}}class jS{constructor(e){this.parser=e,this.name=Xe.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;const r=i.extensions[this.name],s=t.options.ktx2Loader;if(!s){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,s)}}class $S{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;const s=r.extensions[t],a=i.images[s.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,s.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class ZS{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;const s=r.extensions[t],a=i.images[s.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,s.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class JS{constructor(e){this.name=Xe.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){const l=i.byteOffset||0,c=i.byteLength||0,u=i.count,f=i.byteStride,d=new Uint8Array(a,l,c);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(u,f,d,i.mode,i.filter).then(function(h){return h.buffer}):s.ready.then(function(){const h=new ArrayBuffer(u*f);return s.decodeGltfBuffer(new Uint8Array(h),u,f,d,i.mode,i.filter),h})})}else return null}}class QS{constructor(e){this.name=Xe.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const i=t.meshes[n.mesh];for(const c of i.primitives)if(c.mode!==xn.TRIANGLES&&c.mode!==xn.TRIANGLE_STRIP&&c.mode!==xn.TRIANGLE_FAN&&c.mode!==void 0)return null;const s=n.extensions[this.name].attributes,a=[],l={};for(const c in s)a.push(this.parser.getDependency("accessor",s[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{const u=c.pop(),f=u.isGroup?u.children:[u],d=c[0].count,h=[];for(const g of f){const p=new Oe,m=new V,_=new Nn,x=new V(1,1,1),T=new Im(g.geometry,g.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&_.fromBufferAttribute(l.ROTATION,S),l.SCALE&&x.fromBufferAttribute(l.SCALE,S),T.setMatrixAt(S,p.compose(m,_,x));for(const S in l)if(S==="_COLOR_0"){const v=l[S];T.instanceColor=new Xl(v.array,v.itemSize,v.normalized)}else S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"&&g.geometry.setAttribute(S,l[S]);pt.prototype.copy.call(T,g),this.parser.assignFinalMaterial(T),h.push(T)}return u.isGroup?(u.clear(),u.add(...h),u):h[0]}))}}const Pd="glTF",xs=12,kh={JSON:1313821514,BIN:5130562};class eM{constructor(e){this.name=Xe.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,xs),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Pd)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const i=this.header.length-xs,r=new DataView(e,xs);let s=0;for(;s<i;){const a=r.getUint32(s,!0);s+=4;const l=r.getUint32(s,!0);if(s+=4,l===kh.JSON){const c=new Uint8Array(e,xs+s,a);this.content=n.decode(c)}else if(l===kh.BIN){const c=xs+s;this.body=e.slice(c,c+a)}s+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class tM{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Xe.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,a={},l={},c={};for(const u in s){const f=cc[u]||u.toLowerCase();a[f]=s[u]}for(const u in e.attributes){const f=cc[u]||u.toLowerCase();if(s[u]!==void 0){const d=n.accessors[e.attributes[u]],h=Vr[d.componentType];c[f]=h.name,l[f]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(f,d){i.decodeDracoFile(u,function(h){for(const g in h.attributes){const p=h.attributes[g],m=l[g];m!==void 0&&(p.normalized=m)}f(h)},a,c,Kt,d)})})}}class nM{constructor(){this.name=Xe.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class iM{constructor(){this.name=Xe.KHR_MESH_QUANTIZATION}}class Id extends qs{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let s=0;s!==i;s++)t[s]=n[r+s];return t}interpolate_(e,t,n,i){const r=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=i-t,f=(n-t)/u,d=f*f,h=d*f,g=e*c,p=g-c,m=-2*h+3*d,_=h-d,x=1-m,T=_-d+f;for(let S=0;S!==a;S++){const v=s[p+S+a],w=s[p+S+l]*u,E=s[g+S+a],A=s[g+S]*u;r[S]=x*v+T*w+m*E+_*A}return r}}const rM=new Nn;class sM extends Id{interpolate_(e,t,n,i){const r=super.interpolate_(e,t,n,i);return rM.fromArray(r).normalize().toArray(r),r}}const xn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Vr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},zh={9728:Yt,9729:cn,9984:$h,9985:Aa,9986:Ss,9987:si},Vh={33071:Mi,33648:Oa,10497:Xr},el={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},cc={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},xi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},aM={CUBICSPLINE:void 0,LINEAR:Ds,STEP:Ls},tl={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function oM(o){return o.DefaultMaterial===void 0&&(o.DefaultMaterial=new Qi({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ci})),o.DefaultMaterial}function Yi(o,e,t){for(const n in t.extensions)o[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ii(o,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(o.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function lM(o,e,t){let n=!1,i=!1,r=!1;for(let c=0,u=e.length;c<u;c++){const f=e[c];if(f.POSITION!==void 0&&(n=!0),f.NORMAL!==void 0&&(i=!0),f.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(o);const s=[],a=[],l=[];for(let c=0,u=e.length;c<u;c++){const f=e[c];if(n){const d=f.POSITION!==void 0?t.getDependency("accessor",f.POSITION):o.attributes.position;s.push(d)}if(i){const d=f.NORMAL!==void 0?t.getDependency("accessor",f.NORMAL):o.attributes.normal;a.push(d)}if(r){const d=f.COLOR_0!==void 0?t.getDependency("accessor",f.COLOR_0):o.attributes.color;l.push(d)}}return Promise.all([Promise.all(s),Promise.all(a),Promise.all(l)]).then(function(c){const u=c[0],f=c[1],d=c[2];return n&&(o.morphAttributes.position=u),i&&(o.morphAttributes.normal=f),r&&(o.morphAttributes.color=d),o.morphTargetsRelative=!0,o})}function cM(o,e){if(o.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)o.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(o.morphTargetInfluences.length===t.length){o.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)o.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function uM(o){let e;const t=o.extensions&&o.extensions[Xe.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+nl(t.attributes):e=o.indices+":"+nl(o.attributes)+":"+o.mode,o.targets!==void 0)for(let n=0,i=o.targets.length;n<i;n++)e+=":"+nl(o.targets[n]);return e}function nl(o){let e="";const t=Object.keys(o).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+o[t[n]]+";";return e}function uc(o){switch(o){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function hM(o){return o.search(/\.jpe?g($|\?)/i)>0||o.search(/^data\:image\/jpeg/)===0?"image/jpeg":o.search(/\.webp($|\?)/i)>0||o.search(/^data\:image\/webp/)===0?"image/webp":o.search(/\.ktx2($|\?)/i)>0||o.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const fM=new Oe;class dM{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new NS,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,s=-1;if(typeof navigator<"u"){const a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;const l=a.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,s=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&s<98?this.textureLoader=new Kl(this.options.manager):this.textureLoader=new eg(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new bf(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(s){const a={scene:s[0][i.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:i.asset,parser:n,userData:{}};return Yi(r,a,i),ii(a,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(const l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){const s=t[i].joints;for(let a=0,l=s.length;a<l;a++)e[s[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){const s=e[i];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(n[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const i=n.clone(),r=(s,a)=>{const l=this.associations.get(s);l!=null&&this.associations.set(a,l);for(const[c,u]of s.children.entries())r(u,a.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const i=e(t[n]);if(i)return i}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let i=0;i<t.length;i++){const r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,s){return n.getDependency(e,s)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Xe.KHR_BINARY_GLTF].body);const i=this.options;return new Promise(function(r,s){n.load(bs.resolveURL(t.uri,i.path),r,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){const t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){const s=el[i.type],a=Vr[i.componentType],l=i.normalized===!0,c=new a(i.count*s);return Promise.resolve(new Ye(c,s,l))}const r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(s){const a=s[0],l=el[i.type],c=Vr[i.componentType],u=c.BYTES_PER_ELEMENT,f=u*l,d=i.byteOffset||0,h=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,g=i.normalized===!0;let p,m;if(h&&h!==f){const _=Math.floor(d/h),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+_+":"+i.count;let T=t.cache.get(x);T||(p=new c(a,_*h,i.count*h/u),T=new Am(p,h/u),t.cache.add(x,T)),m=new Sc(T,l,d%h/u,g)}else a===null?p=new c(i.count*l):p=new c(a,d,i.count*l),m=new Ye(p,l,g);if(i.sparse!==void 0){const _=el.SCALAR,x=Vr[i.sparse.indices.componentType],T=i.sparse.indices.byteOffset||0,S=i.sparse.values.byteOffset||0,v=new x(s[1],T,i.sparse.count*_),w=new c(s[2],S,i.sparse.count*l);a!==null&&(m=new Ye(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let E=0,A=v.length;E<A;E++){const M=v[E];if(m.setX(M,w[E*l]),l>=2&&m.setY(M,w[E*l+1]),l>=3&&m.setZ(M,w[E*l+2]),l>=4&&m.setW(M,w[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,s=t.images[r];let a=this.textureLoader;if(s.uri){const l=n.manager.getHandler(s.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){const i=this,r=this.json,s=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+s.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=s.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);const d=(r.samplers||{})[s.sampler]||{};return u.magFilter=zh[d.magFilter]||cn,u.minFilter=zh[d.minFilter]||si,u.wrapS=Vh[d.wrapS]||Xr,u.wrapT=Vh[d.wrapT]||Xr,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Yt&&u.minFilter!==cn,i.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());const s=i.images[e],a=self.URL||self.webkitURL;let l=s.uri||"",c=!1;if(s.bufferView!==void 0)l=n.getDependency("bufferView",s.bufferView).then(function(f){c=!0;const d=new Blob([f],{type:s.mimeType});return l=a.createObjectURL(d),l});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const u=Promise.resolve(l).then(function(f){return new Promise(function(d,h){let g=d;t.isImageBitmapLoader===!0&&(g=function(p){const m=new Et(p);m.needsUpdate=!0,d(m)}),t.load(bs.resolveURL(f,r.path),g,void 0,h)})}).then(function(f){return c===!0&&a.revokeObjectURL(l),ii(f,s),f.userData.mimeType=s.mimeType||hM(s.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){const r=this;return this.getDependency("texture",n.index).then(function(s){if(!s)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(s=s.clone(),s.channel=n.texCoord),r.extensions[Xe.KHR_TEXTURE_TRANSFORM]){const a=n.extensions!==void 0?n.extensions[Xe.KHR_TEXTURE_TRANSFORM]:void 0;if(a){const l=r.associations.get(s);s=r.extensions[Xe.KHR_TEXTURE_TRANSFORM].extendTexture(s,a),r.associations.set(s,l)}}return i!==void 0&&(s.colorSpace=i),e[t]=s,s})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,s=t.attributes.normal===void 0;if(e.isPoints){const a="PointsMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new Wa,Vn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){const a="LineBasicMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new Mf,Vn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(i||r||s){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),s&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),s&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Qi}loadMaterial(e){const t=this,n=this.json,i=this.extensions,r=n.materials[e];let s;const a={},l=r.extensions||{},c=[];if(l[Xe.KHR_MATERIALS_UNLIT]){const f=i[Xe.KHR_MATERIALS_UNLIT];s=f.getMaterialType(),c.push(f.extendParams(a,r,t))}else{const f=r.pbrMetallicRoughness||{};if(a.color=new Ce(1,1,1),a.opacity=1,Array.isArray(f.baseColorFactor)){const d=f.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Kt),a.opacity=d[3]}f.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",f.baseColorTexture,yt)),a.metalness=f.metallicFactor!==void 0?f.metallicFactor:1,a.roughness=f.roughnessFactor!==void 0?f.roughnessFactor:1,f.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",f.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",f.metallicRoughnessTexture))),s=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Cn);const u=r.alphaMode||tl.OPAQUE;if(u===tl.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===tl.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&s!==oi&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Fe(1,1),r.normalTexture.scale!==void 0)){const f=r.normalTexture.scale;a.normalScale.set(f,f)}if(r.occlusionTexture!==void 0&&s!==oi&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&s!==oi){const f=r.emissiveFactor;a.emissive=new Ce().setRGB(f[0],f[1],f[2],Kt)}return r.emissiveTexture!==void 0&&s!==oi&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,yt)),Promise.all(c).then(function(){const f=new s(a);return r.name&&(f.name=r.name),ii(f,r),t.associations.set(f,{materials:e}),r.extensions&&Yi(i,f,r),f})}createUniqueName(e){const t=nt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[Xe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Hh(l,a,t)})}const s=[];for(let a=0,l=e.length;a<l;a++){const c=e[a],u=uM(c),f=i[u];if(f)s.push(f.promise);else{let d;c.extensions&&c.extensions[Xe.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Hh(new Ct,c,t),i[u]={primitive:c,promise:d},s.push(d)}}return Promise.all(s)}loadMesh(e){const t=this,n=this.json,i=this.extensions,r=n.meshes[e],s=r.primitives,a=[];for(let l=0,c=s.length;l<c;l++){const u=s[l].material===void 0?oM(this.cache):this.getDependency("material",s[l].material);a.push(u)}return a.push(t.loadGeometries(s)),Promise.all(a).then(function(l){const c=l.slice(0,l.length-1),u=l[l.length-1],f=[];for(let h=0,g=u.length;h<g;h++){const p=u[h],m=s[h];let _;const x=c[h];if(m.mode===xn.TRIANGLES||m.mode===xn.TRIANGLE_STRIP||m.mode===xn.TRIANGLE_FAN||m.mode===void 0)_=r.isSkinnedMesh===!0?new Rm(p,x):new _t(p,x),_.isSkinnedMesh===!0&&_.normalizeSkinWeights(),m.mode===xn.TRIANGLE_STRIP?_.geometry=Oh(_.geometry,of):m.mode===xn.TRIANGLE_FAN&&(_.geometry=Oh(_.geometry,Gl));else if(m.mode===xn.LINES)_=new Um(p,x);else if(m.mode===xn.LINE_STRIP)_=new Ec(p,x);else if(m.mode===xn.LINE_LOOP)_=new Nm(p,x);else if(m.mode===xn.POINTS)_=new Or(p,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(_.geometry.morphAttributes).length>0&&cM(_,r),_.name=t.createUniqueName(r.name||"mesh_"+e),ii(_,r),m.extensions&&Yi(i,_,m),t.assignFinalMaterial(_),f.push(_)}for(let h=0,g=f.length;h<g;h++)t.associations.set(f[h],{meshes:e,primitives:h});if(f.length===1)return r.extensions&&Yi(i,f[0],r),f[0];const d=new Dn;r.extensions&&Yi(i,d,r),t.associations.set(d,{meshes:e});for(let h=0,g=f.length;h<g;h++)d.add(f[h]);return d})}loadCamera(e){let t;const n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Rt(Qp.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new io(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ii(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){const r=i.pop(),s=i,a=[],l=[];for(let c=0,u=s.length;c<u;c++){const f=s[c];if(f){a.push(f);const d=new Oe;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Mc(a,l)})}loadAnimation(e){const t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,s=[],a=[],l=[],c=[],u=[];for(let f=0,d=i.channels.length;f<d;f++){const h=i.channels[f],g=i.samplers[h.sampler],p=h.target,m=p.node,_=i.parameters!==void 0?i.parameters[g.input]:g.input,x=i.parameters!==void 0?i.parameters[g.output]:g.output;p.node!==void 0&&(s.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",_)),l.push(this.getDependency("accessor",x)),c.push(g),u.push(p))}return Promise.all([Promise.all(s),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(f){const d=f[0],h=f[1],g=f[2],p=f[3],m=f[4],_=[];for(let x=0,T=d.length;x<T;x++){const S=d[x],v=h[x],w=g[x],E=p[x],A=m[x];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();const M=n._createAnimationTracks(S,v,w,E,A);if(M)for(let y=0;y<M.length;y++)_.push(M[y])}return new ql(r,void 0,_)})}createNodeMesh(e){const t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){const s=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&s.traverse(function(a){if(a.isMesh)for(let l=0,c=i.weights.length;l<c;l++)a.morphTargetInfluences[l]=i.weights[l]}),s})}loadNode(e){const t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),s=[],a=i.children||[];for(let c=0,u=a.length;c<u;c++)s.push(n.getDependency("node",a[c]));const l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(s),l]).then(function(c){const u=c[0],f=c[1],d=c[2];d!==null&&u.traverse(function(h){h.isSkinnedMesh&&h.bind(d,fM)});for(let h=0,g=f.length;h<g;h++)u.add(f[h]);return u})}_loadNodeShallow(e){const t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],s=r.name?i.createUniqueName(r.name):"",a=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let u;if(r.isBone===!0?u=new yf:c.length>1?u=new Dn:c.length===1?u=c[0]:u=new pt,u!==c[0])for(let f=0,d=c.length;f<d;f++)u.add(c[f]);if(r.name&&(u.userData.name=r.name,u.name=s),ii(u,r),r.extensions&&Yi(n,u,r),r.matrix!==void 0){const f=new Oe;f.fromArray(r.matrix),u.applyMatrix4(f)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);return i.associations.has(u)||i.associations.set(u,{}),i.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],i=this,r=new Dn;n.name&&(r.name=i.createUniqueName(n.name)),ii(r,n),n.extensions&&Yi(t,r,n);const s=n.nodes||[],a=[];for(let l=0,c=s.length;l<c;l++)a.push(i.getDependency("node",s[l]));return Promise.all(a).then(function(l){for(let u=0,f=l.length;u<f;u++)r.add(l[u]);const c=u=>{const f=new Map;for(const[d,h]of i.associations)(d instanceof Vn||d instanceof Et)&&f.set(d,h);return u.traverse(d=>{const h=i.associations.get(d);h!=null&&f.set(d,h)}),f};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){const s=[],a=e.name?e.name:e.uuid,l=[];xi[r.path]===xi.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(xi[r.path]){case xi.weights:c=Zr;break;case xi.rotation:c=Jr;break;case xi.position:case xi.scale:c=Qr;break;default:switch(n.itemSize){case 1:c=Zr;break;case 2:case 3:default:c=Qr;break}break}const u=i.interpolation!==void 0?aM[i.interpolation]:Ds,f=this._getArrayFromAccessor(n);for(let d=0,h=l.length;d<h;d++){const g=new c(l[d]+"."+xi[r.path],t.array,f,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),s.push(g)}return s}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=uc(t.constructor),i=new Float32Array(t.length);for(let r=0,s=t.length;r<s;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const i=this instanceof Jr?sM:Id;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function pM(o,e,t){const n=e.attributes,i=new Fn;if(n.POSITION!==void 0){const a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(i.set(new V(l[0],l[1],l[2]),new V(c[0],c[1],c[2])),a.normalized){const u=uc(Vr[a.componentType]);i.min.multiplyScalar(u),i.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const a=new V,l=new V;for(let c=0,u=r.length;c<u;c++){const f=r[c];if(f.POSITION!==void 0){const d=t.json.accessors[f.POSITION],h=d.min,g=d.max;if(h!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(h[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(h[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(h[2]),Math.abs(g[2]))),d.normalized){const p=uc(Vr[d.componentType]);l.multiplyScalar(p)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}o.boundingBox=i;const s=new Wn;i.getCenter(s.center),s.radius=i.min.distanceTo(i.max)/2,o.boundingSphere=s}function Hh(o,e,t){const n=e.attributes,i=[];function r(s,a){return t.getDependency("accessor",s).then(function(l){o.setAttribute(a,l)})}for(const s in n){const a=cc[s]||s.toLowerCase();a in o.attributes||i.push(r(n[s],a))}if(e.indices!==void 0&&!o.index){const s=t.getDependency("accessor",e.indices).then(function(a){o.setIndex(a)});i.push(s)}return $e.workingColorSpace!==Kt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${$e.workingColorSpace}" not supported.`),ii(o,e),pM(o,e,t),Promise.all(i).then(function(){return e.targets!==void 0?lM(o,e.targets,t):o})}const ys={sectionLabel:"02 / BEYOND THE CODE",heading:"THE HUMAN BEHIND THE CODE.",tagline:"Beyond the pixels, there’s a person.",fields:[{label:"Full Name",value:"Akash Yadav"},{label:"Role",value:"[Professional Role]"},{label:"Biography",value:"[Personal biography placeholder — supply your story]"},{label:"Education",value:"[Education & University]"},{label:"Location",value:"[Current Location]"},{label:"Technical Interests",value:"[Technical Interests]"},{label:"Career Ambitions",value:"[Career Ambitions]"},{label:"Personal Interests",value:"[Personal Interests]"},{label:"Availability",value:"[Professional Availability]"}],socials:[{name:"GitHub",icon:"GH",url:null},{name:"LinkedIn",icon:"IN",url:null},{name:"LeetCode",icon:"LC",url:null},{name:"Gmail",icon:"GM",url:null},{name:"Phone",icon:"PH",url:null},{name:"Resume",icon:"CV",url:null}]};class mM{constructor(e,t,n,i=!1){this.canvas=e,this.aboutPanel=t,this.skipBtn=n,this.reducedMotion=i,this.renderer=new Ks({canvas:e,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=qh,this.renderer.setClearColor(197640,1),this.spaceScene=new $r,this.spaceScene.fog=new Va(197640,.008),this.houseScene=new $r,this.houseScene.background=new Ce(789776),this.houseScene.fog=new Va(789776,.025),this.activeScene=this.spaceScene,this.camera=new Rt(52,window.innerWidth/window.innerHeight,.1,500),this.camera.position.set(0,0,12),this.timeline=null,this.rafId=null,this.skyGroup=new Dn,this.earthGroup=new Dn,this.cloudGroup=new Dn,this.houseGroup=new Dn,this.spaceScene.add(this.skyGroup,this.earthGroup,this.cloudGroup),this.houseScene.add(this.houseGroup),this._buildMilkyWaySky(),this._buildEarth(),this._buildVolumetricClouds(),this._buildWhiteGreyHouse(),this._loadCharacter(),this._populateAboutContent(),this._onResize=()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight)},window.addEventListener("resize",this._onResize)}_buildMilkyWaySky(){const e=new Pr(220,48,32),t=new oi({color:592662,side:Xt});new Kl().load("/assets/milky-way.jpg",u=>{u.colorSpace=yt,t.map=u,t.color.setHex(16777215),t.needsUpdate=!0},void 0,()=>{}),this.skySphere=new _t(e,t),this.skyGroup.add(this.skySphere);const i=8500,r=new Float32Array(i*3),s=new Float32Array(i*3),a=new Float32Array(i);for(let u=0;u<i;u++){const f=18+Math.random()*140,d=Math.random()*Math.PI*2,h=Math.acos(2*Math.random()-1);r[u*3]=f*Math.sin(h)*Math.cos(d),r[u*3+1]=f*Math.sin(h)*Math.sin(d),r[u*3+2]=f*Math.cos(h)-30;const g=Math.random(),p=g<.25?new Ce(10205439):g<.45?new Ce(14202110):new Ce(16777215);s[u*3]=p.r,s[u*3+1]=p.g,s[u*3+2]=p.b,a[u]=1+Math.random()*2.4}const l=new Ct;l.setAttribute("position",new Ye(r,3)),l.setAttribute("color",new Ye(s,3)),l.setAttribute("aSize",new Ye(a,1));const c=new Zt({vertexShader:`
        attribute float aSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * (40.0 / max(1.0, -mv.z));
        }
      `,fragmentShader:`
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(vColor, a * 0.9);
        }
      `,vertexColors:!0,transparent:!0,depthWrite:!1,blending:Ri});this.starPoints=new Or(l,c),this.skyGroup.add(this.starPoints)}_buildEarth(){const e=new Kl,t=e.load("/assets/earth-albedo.jpg");t.colorSpace=yt;const n=e.load("/assets/earth-clouds.png"),i=new Pr(2.8,64,64),r=new Qi({map:t,roughness:.72,metalness:.05});this.earthMesh=new _t(i,r),this.earthMesh.rotation.y=-Math.PI*.93,this.earthMesh.rotation.x=.36;const s=new Pr(2.85,64,64),a=new Qi({map:n,transparent:!0,opacity:.45,depthWrite:!1});this.cloudMesh=new _t(s,a);const l=new jl(16777215,2.4);l.position.set(6,4,8);const c=new Gu(3359846,.45);this.earthGroup.add(this.earthMesh,this.cloudMesh,l,c),this.earthGroup.position.set(0,0,-55)}_buildVolumetricClouds(){const e=new Qi({color:16777215,roughness:1,transparent:!0,opacity:.32,depthWrite:!1});for(let t=0;t<36;t++){const n=new _t(new Pr(1.6+Math.random()*2.2,16,16),e);n.position.set((Math.random()-.5)*14,(Math.random()-.5)*8,-72-Math.random()*55),n.scale.set(1.6,.7,1),this.cloudGroup.add(n)}}_buildWhiteGreyHouse(){this.houseGroup.position.set(0,0,0);const e=new _t(new lr(60,60),new Qi({color:14277081,roughness:.85,metalness:.05}));e.rotation.x=-Math.PI/2,e.receiveShadow=!0,this.houseGroup.add(e),new Bh().load("/assets/house.glb",n=>{const i=n.scene,r=new Fn().setFromObject(i),s=r.getSize(new V),a=r.getCenter(new V),c=18/(Math.max(s.x,s.y,s.z)||1);i.scale.setScalar(c),i.position.set(-a.x*c,-r.min.y*c,-a.z*c),i.traverse(u=>{u.isMesh&&(u.castShadow=!0,u.receiveShadow=!0)}),this.houseGroup.add(i)},void 0,n=>{console.error("Failed to load house.glb:",n)}),this.houseAmbient=new Gu(16777215,.08),this.houseSun=new jl(16775920,.05),this.houseSun.position.set(-6,12,8),this.houseSun.castShadow=!0,this.houseSpot=new Rf(16775920,0,22,Math.PI/4,.65),this.houseSpot.position.set(-2,1.5,1.4),this.houseSpot.target.position.set(3,1,0),this.houseGroup.add(this.houseAmbient,this.houseSun,this.houseSpot,this.houseSpot.target)}_loadCharacter(){this.mixer=null,new Bh().load("/assets/character.glb",t=>{const n=t.scene,i=new Fn().setFromObject(n),r=i.getSize(new V),s=i.getCenter(new V),a=1.75/Math.max(r.y,.01);n.scale.setScalar(a),n.position.set(-2.2-s.x*a,-i.min.y*a,1.2-s.z*a),n.rotation.y=.45,n.traverse(l=>{l.isMesh&&(l.castShadow=!0,l.receiveShadow=!0)}),this.houseGroup.add(n),t.animations&&t.animations.length>0&&(this.mixer=new pg(n),this.mixer.clipAction(t.animations[0]).play())},void 0,t=>{console.error("Failed to load character.glb:",t)})}_populateAboutContent(){const e=document.getElementById("i4-about-content");if(!e)return;const t=ys.fields.map(i=>`
      <div class="i4-field-item">
        <span class="i4-field-label">${i.label}</span>
        <span class="i4-field-value">${i.value}</span>
      </div>`).join(""),n=ys.socials.map(i=>i.url?`<a class="i4-social-pill" href="${i.url}" target="_blank" rel="noopener noreferrer"><span>${i.icon}</span><span>${i.name}</span></a>`:`<span class="i4-social-pill is-inactive" aria-disabled="true"><span>${i.icon}</span><span>${i.name}</span></span>`).join("");e.innerHTML=`
      <p class="i4-label">${ys.sectionLabel}</p>
      <h2 class="i4-heading">${ys.heading}</h2>
      <p class="i4-tagline">${ys.tagline}</p>
      <div class="i4-fields">${t}</div>
      <div class="i4-socials">${n}</div>
    `}start(){if(this._startRenderLoop(),this.reducedMotion){this.skipToHouse();return}const e={r:.012,g:.016,b:.03};this.timeline=Dt.timeline({onComplete:()=>{var t;(t=this.skipBtn)==null||t.classList.add("is-hidden")}}),this.timeline.to(this.camera.position,{z:24,y:3,duration:3.2,ease:"power2.inOut"}),this.timeline.to(this.camera.position,{z:-48.5,y:.3,duration:4.8,ease:"power3.inOut"},"+=0.6"),this.timeline.to(e,{r:.96,g:.95,b:.94,duration:2,onUpdate:()=>{this.renderer.setClearColor(new Ce(e.r,e.g,e.b),1),this.spaceScene.fog.color.setRGB(e.r,e.g,e.b)}}),this.timeline.to(this.camera.position,{z:-115,y:0,duration:3.5,ease:"power2.inOut"},"<"),this.timeline.call(()=>{this.activeScene=this.houseScene,this.camera.position.set(0,2.6,15),this.renderer.setClearColor(789776,1)}),this.timeline.to(this.camera.position,{z:5.4,y:1.55,duration:2.6,ease:"power2.inOut"}),this.timeline.to(this.houseSpot,{intensity:5.5,duration:.35,ease:"power2.out"}),this.timeline.to(this.houseSpot,{intensity:3.8,duration:.45,ease:"power1.inOut"}),this.timeline.call(()=>{var t;(t=this.aboutPanel)==null||t.classList.add("is-lit")}),this.timeline.to(this.houseAmbient,{intensity:.9,duration:1.6,ease:"power2.out"},"<"),this.timeline.to(this.houseSun,{intensity:1.2,duration:1.6,ease:"power2.out"},"<"),this.timeline.to(this.houseScene.background,{r:.96,g:.95,b:.94,duration:1.6},"<"),this.timeline.to(this.houseScene.fog.color,{r:.96,g:.95,b:.94,duration:1.6},"<")}skipToHouse(){var e,t,n;(e=this.timeline)==null||e.kill(),this.activeScene=this.houseScene,this.houseScene.background.setHex(16118767),this.houseScene.fog.color.setHex(16118767),this.renderer.setClearColor(16118767,1),this.camera.position.set(0,1.55,5.4),this.houseAmbient.intensity=.9,this.houseSun.intensity=1.2,this.houseSpot.intensity=3.8,(t=this.aboutPanel)==null||t.classList.add("is-lit"),(n=this.skipBtn)==null||n.classList.add("is-hidden")}_startRenderLoop(){const e=new Cf,t=()=>{const n=e.getDelta();this.activeScene===this.spaceScene?(this.skyGroup.rotation.y+=25e-5,this.earthMesh.rotation.y+=5e-4,this.cloudMesh&&(this.cloudMesh.rotation.y+=8e-4)):this.mixer&&this.mixer.update(n),this.renderer.render(this.activeScene,this.camera),this.rafId=requestAnimationFrame(t)};this.rafId=requestAnimationFrame(t)}dispose(){var e;(e=this.timeline)==null||e.kill(),cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}const Ld=document.getElementById("webgl-canvas"),Dd=document.getElementById("preloader-ui"),Gh=document.getElementById("preloader-percent"),il=document.getElementById("bg-typography"),ti=document.getElementById("reveal-btn"),Wh=ti.querySelector(".reveal-btn-label"),gM=document.getElementById("fallback-overlay"),_M=document.getElementById("fallback-title"),vM=document.getElementById("fallback-message"),yn=new zd,Ws=new Hd,Si=Gd(),qi=new Xd;window.__IDENTITY_LIFECYCLE__={stateManager:yn,scrollLock:Ws,onRevealComplete:o=>yn.onRevealComplete(o)};function rl(o,e){Dd.classList.add("is-hidden"),_M.textContent=o,vM.textContent=e,gM.classList.remove("is-hidden")}function sl(o){return o<.5?4*o*o*o:1-Math.pow(-2*o+2,3)/2}async function xM(){if(!ny()){rl("WEBGL UNAVAILABLE",`Your browser or device does not support WebGL.
Please enable hardware acceleration or use a modern browser to view this experience.`);return}const o=new iy(Ld,Si);let e=performance.now(),t=0,n=-1,i=0;function r(s){const a=Math.min(.05,(s-e)/1e3);e=s,qi.update(a);const l=yn.state;if(l===Wt.FORMING&&o.particleUniforms){t+=a;const c=Math.min(1,t/Si.formingDurationSec);o.particleUniforms.uFormation.value=sl(c),c>=1&&(yn.setState(Wt.INTERACTIVE),qi.enabled=!0,ti.classList.remove("is-hidden"),n=0)}if(n>=0&&o.particleUniforms){n+=a;const c=n/1.4;c<=1?(o.particleUniforms.uScanY.value=1.3-c*2.6,o.particleUniforms.uScanIntensity.value=Math.sin(c*Math.PI)):(o.particleUniforms.uScanIntensity.value=0,n=-1)}if(l===Wt.REVEALING&&o.particleUniforms){if(qi.scatterStrength>.02){o.update(a,qi),requestAnimationFrame(r);return}i+=a;const c=Math.min(1,i/Si.revealDurationSec),u=sl(c);o.particleUniforms.uRevealProgress.value=u,o.photoUniforms.uRevealProgress.value=u,c>=1&&(yn.setState(Wt.REVEALED),Ws.unlock(),ti.disabled=!1,Wh.textContent="BACK TO DOTS",ti.setAttribute("aria-label","Return to interactive particle sculpture"))}if(l===Wt.REVERSING&&o.particleUniforms){i+=a;const c=Math.min(1,i/(Si.revealDurationSec*.75)),u=1-sl(c);o.particleUniforms.uRevealProgress.value=u,o.photoUniforms.uRevealProgress.value=u,c>=1&&(yn.setState(Wt.INTERACTIVE),qi.enabled=!0,ti.disabled=!1,Wh.textContent="REVEAL",ti.setAttribute("aria-label","Reveal portrait"))}o.update(a,qi),requestAnimationFrame(r)}requestAnimationFrame(r);try{const s=performance.now(),a=Si.reducedMotion?300:2e3;let l=0;const c=Wd(f=>{l=f});await new Promise(f=>{function d(){const h=performance.now()-s,g=Math.min(100,h/a*100),p=Math.floor(Math.min(l,g));Gh.textContent=`${p}%`,h>=a&&l>=100?(Gh.textContent="100%",f()):requestAnimationFrame(d)}requestAnimationFrame(d)});const u=await c;o.initPortrait(u),o.hidePreloaderRing(),Dd.classList.add("is-hidden"),il.classList.add("is-visible"),yn.setState(Wt.FORMING)}catch(s){s instanceof Xh?rl("MISSING PORTRAIT ASSETS",`Place the following required files in public/assets/:

• ${s.missingFiles.join(`
• `)}`):rl("INITIALIZATION ERROR",s.message||"Unable to load portrait assets.")}ti.addEventListener("click",()=>{const s=yn.state;s===Wt.INTERACTIVE?(qi.disableAndRestore(),ti.disabled=!0,i=0,il.classList.add("is-crimson"),yn.setState(Wt.REVEALING)):s===Wt.REVEALED&&(Ws.lock(),ti.disabled=!0,i=0,il.classList.remove("is-crimson"),yn.setState(Wt.REVERSING))})}xM();function yM(){const o=document.getElementById("identity-stage"),e=document.getElementById("interface-02"),t=document.getElementById("shatter-canvas"),n=document.getElementById("energy-beam-canvas"),i=document.getElementById("i2-hand-img"),r=document.getElementById("i2-hand-wrap");i.addEventListener("load",()=>i.classList.remove("is-hidden"));let s=!1,a=0;async function l(){if(s||yn.state!==Wt.REVEALED)return;s=!0,Ws.lock(),e.classList.remove("is-hidden"),e.classList.add("is-active");const c=new oy(n);n.style.opacity="0";const u=new ry(t,Si.isMobile),f=()=>{const d=r.getBoundingClientRect();if(d.width>0&&d.height>0){const h=(d.left+d.width*.4)/window.innerWidth,g=1-(d.top+d.height*.66)/window.innerHeight;c.setOrigin(h,g)}};await u.play(Ld,()=>{o.style.display="none",e.classList.add("is-entered"),f(),i.complete&&i.naturalWidth>0?c.start():i.addEventListener("load",()=>{f(),c.start()},{once:!0});const d=performance.now(),h=()=>{f(),performance.now()-d<1250&&requestAnimationFrame(h)};requestAnimationFrame(h)}),Ws.unlock(),SM(r,c,f),MM(e,c)}yn.onRevealComplete(()=>{const c=h=>{h.deltaY>12&&(window.removeEventListener("wheel",c),l())},u=h=>{var g;a=((g=h.touches[0])==null?void 0:g.clientY)||0},f=h=>{var p;a-(((p=h.touches[0])==null?void 0:p.clientY)||0)>24&&(window.removeEventListener("touchstart",u),window.removeEventListener("touchmove",f),l())},d=h=>{["ArrowDown","PageDown","Space"," "].includes(h.key)&&(window.removeEventListener("keydown",d),l())};window.addEventListener("wheel",c,{passive:!0}),window.addEventListener("touchstart",u,{passive:!0}),window.addEventListener("touchmove",f,{passive:!0}),window.addEventListener("keydown",d,{passive:!0})})}function SM(o,e,t){t(),window.addEventListener("resize",t),window.addEventListener("pointermove",n=>{const i=n.clientX/window.innerWidth*2-1,r=n.clientY/window.innerHeight*2-1;o.style.transform=`translate(${i*14}px, ${r*10}px)`,t()},{passive:!0}),document.querySelectorAll(".magnetic-btn").forEach(n=>{n.addEventListener("pointermove",i=>{const r=n.getBoundingClientRect(),s=(i.clientX-(r.left+r.width/2))*.2,a=(i.clientY-(r.top+r.height/2))*.2;n.style.transform=`translate(${s}px, ${a}px)`}),n.addEventListener("pointerleave",()=>{n.style.transform=""})})}yM();function MM(o,e){const t=o.querySelector(".i2-bottom-right"),n=document.getElementById("interface-03"),i=document.getElementById("i3-starfield-canvas"),r=document.getElementById("i3-white-dot"),s=document.getElementById("i3-kinetic-word");if(!t||!n)return;let a=!1,l=!1,c=!1,u=null;const f=()=>{a||(a=!0,u=new fy(o),u.activate(),setTimeout(()=>{l=!0},1200))},d=()=>{if(!a||!l||c)return;c=!0,n.classList.remove("is-hidden"),requestAnimationFrame(()=>n.classList.add("is-active"));const p=new US(n,i,r,s,Si.reducedMotion);p.start(),setTimeout(()=>{u==null||u.dispose(),e==null||e.dispose(),o.classList.remove("is-active"),o.style.display="none"},600),TM(n,p)},h=()=>{a?l&&!c&&d():f()};let g=0;window.addEventListener("wheel",p=>{p.deltaY>12&&h()},{passive:!0}),window.addEventListener("touchstart",p=>{var m;g=((m=p.touches[0])==null?void 0:m.clientY)||0},{passive:!0}),window.addEventListener("touchmove",p=>{var m;g-(((m=p.touches[0])==null?void 0:m.clientY)||0)>24&&h()},{passive:!0}),window.addEventListener("keydown",p=>{["ArrowDown","PageDown","Space"," "].includes(p.key)&&h()},{passive:!0})}function TM(o,e){const t=document.getElementById("interface-04"),n=document.getElementById("i4-cosmic-canvas"),i=document.getElementById("i4-about-panel"),r=document.getElementById("i4-skip-btn");if(!t)return;let s=!1;const a=()=>{if(s)return;s=!0,t.classList.remove("is-hidden"),requestAnimationFrame(()=>t.classList.add("is-active"));const h=new mM(n,i,r,Si.reducedMotion);h.start(),r==null||r.addEventListener("click",()=>h.skipToHouse(),{once:!0}),setTimeout(()=>{e==null||e.dispose(),o.classList.remove("is-active"),o.style.display="none"},800)};let l=0;const c=h=>{h.deltaY>12&&(window.removeEventListener("wheel",c),a())},u=h=>{var g;l=((g=h.touches[0])==null?void 0:g.clientY)||0},f=h=>{var g;l-(((g=h.touches[0])==null?void 0:g.clientY)||0)>24&&(window.removeEventListener("touchmove",f),a())},d=h=>{["ArrowDown","PageDown","Space"," "].includes(h.key)&&(window.removeEventListener("keydown",d),a())};setTimeout(()=>{window.addEventListener("wheel",c,{passive:!0}),window.addEventListener("touchstart",u,{passive:!0}),window.addEventListener("touchmove",f,{passive:!0}),window.addEventListener("keydown",d,{passive:!0})},5500)}
