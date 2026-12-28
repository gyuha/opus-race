(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var ir=`attached`,as=1e3,au=1001,ou=1002,i=1003,a=1004,o=1005,s=1006,c=1007,l=1008,u=1009,d=1010,f=1011,p=1012,m=1013,h=1014,g=1015,_=1016,v=1017,y=1018,b=1020,x=35902,S=35899,C=1021,w=1022,T=1023,E=1026,D=1027,O=1028,k=1029,A=1030,j=1031,ee=1033,M=33776,N=33777,te=33778,P=33779,F=35840,I=35841,ne=35842,L=35843,re=36196,ie=37492,ae=37496,oe=37488,se=37489,ce=37490,le=37491,ue=37808,de=37809,fe=37810,pe=37811,me=37812,he=37813,ge=37814,_e=37815,ve=37816,ye=37817,be=37818,xe=37819,Se=37820,Ce=37821,we=36492,Te=36494,Ee=36495,et=36283,tt=36284,nt=36285,rt=36286,it=2300,at=2301,ot=2302,R=2303,st=2400,ct=2401,lt=2402,z=2500,ut=3200,dt=`srgb`,B=`srgb-linear`,V=`linear`,ft=`srgb`,pt=7680,mt=35044,ht=35048,gt=2e3;function _t(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var vt={};function yt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function bt(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function H(...e){e=bt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function U(...e){e=bt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function xt(...e){let t=e.join(` `);t in vt||(vt[t]=!0,H(...e))}var St={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Ct=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},wt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Tt=1234567,Et=Math.PI/180,en=180/Math.PI;function tn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(wt[e&255]+wt[e>>8&255]+wt[e>>16&255]+wt[e>>24&255]+`-`+wt[t&255]+wt[t>>8&255]+`-`+wt[t>>16&15|64]+wt[t>>24&255]+`-`+wt[n&63|128]+wt[n>>8&255]+`-`+wt[n>>16&255]+wt[n>>24&255]+wt[r&255]+wt[r>>8&255]+wt[r>>16&255]+wt[r>>24&255]).toLowerCase()}function W(e,t,n){return Math.max(t,Math.min(n,e))}function nn(e,t){return(e%t+t)%t}function rn(e,t,n){return(1-n)*e+n*t}function an(e){return 2**Math.floor(Math.log2(e))}function on(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function sn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=on(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function cn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=on(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var ln={DEG2RAD:Et,RAD2DEG:en,generateUUID:tn,clamp:W,euclideanModulo:nn,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:rn,damp:function(e,t,n,r){return rn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(nn(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(Tt=e);let t=Tt+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*Et},radToDeg:function(e){return e*en},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:an,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:H(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:cn,denormalize:sn},G=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},un=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:H(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(W(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dn.copy(this).projectOnVector(e),this.sub(dn)}reflect(e){return this.sub(dn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},dn=new K,fn=new un,q=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return xt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pn.makeScale(e,t)),this}rotate(e){return xt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pn.makeRotation(-e)),this}translate(e,t){return xt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pn=new q,mn=new q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hn=new q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),gn=function(){let e={enabled:!0,workingColorSpace:B,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_n(e.r),e.g=_n(e.g),e.b=_n(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vn(e.r),e.g=vn(e.g),e.b=vn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?V:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[B]:{primaries:t,whitePoint:r,transfer:V,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:dt},outputColorSpaceConfig:{drawingBufferColorSpace:dt}},[dt]:{primaries:t,whitePoint:r,transfer:ft,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:dt}}}),e}();function _n(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yn,bn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yn===void 0&&(yn=_t(`canvas`)),yn.width=e.width,yn.height=e.height;let t=yn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=_t(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_n(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_n(t[e]/255)*255):t[e]=_n(t[e]);return{data:t,width:e.width,height:e.height}}return H(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xn=0,Sn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=tn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cn(r[t].image)):e.push(Cn(r[t]))}else e=Cn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(H(`Texture: Unable to serialize Texture.`),{})}var wn=0,Tn=new K,En=class e extends Ct{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=au,i=au,a=s,o=l,c=T,d=u,f=e.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=tn(),this.name=``,this.source=new Sn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=f,this.format=c,this.internalFormat=null,this.type=d,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tn).x}get height(){return this.source.getSize(Tn).y}get depth(){return this.source.getSize(Tn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){H(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case as:e.x-=Math.floor(e.x);break;case au:e.x=e.x<0?0:1;break;case ou:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case as:e.y-=Math.floor(e.y);break;case au:e.y=e.y<0?0:1;break;case ou:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null,En.DEFAULT_MAPPING=300,En.DEFAULT_ANISOTROPY=1;var er=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=W(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this.w=W(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this.w=W(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tr=class extends Ct{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:s,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new er(0,0,e,t),this.scissorTest=!1,this.viewport=new er(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new En({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:s,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nr=class extends tr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rr=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=au,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},e=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=au,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},J=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ar.setFromMatrixColumn(e,0).length(),i=1/ar.setFromMatrixColumn(e,1).length(),a=1/ar.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sr,e,cr)}lookAt(e,t,n){let r=this.elements;return dr.subVectors(e,t),dr.lengthSq()===0&&(dr.z=1),dr.normalize(),lr.crossVectors(n,dr),lr.lengthSq()===0&&(Math.abs(n.z)===1?dr.x+=1e-4:dr.z+=1e-4,dr.normalize(),lr.crossVectors(n,dr)),lr.normalize(),ur.crossVectors(dr,lr),r[0]=lr.x,r[4]=ur.x,r[8]=dr.x,r[1]=lr.y,r[5]=ur.y,r[9]=dr.y,r[2]=lr.z,r[6]=ur.z,r[10]=dr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ar.set(r[0],r[1],r[2]).length(),o=ar.set(r[4],r[5],r[6]).length(),s=ar.set(r[8],r[9],r[10]).length();i<0&&(a=-a),or.copy(this);let c=1/a,l=1/o,u=1/s;return or.elements[0]*=c,or.elements[1]*=c,or.elements[2]*=c,or.elements[4]*=l,or.elements[5]*=l,or.elements[6]*=l,or.elements[8]*=u,or.elements[9]*=u,or.elements[10]*=u,t.setFromRotationMatrix(or),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=gt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=gt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ar=new K,or=new J,sr=new K(0,0,0),cr=new K(1,1,1),lr=new K,ur=new K,dr=new K,fr=new J,pr=new un,mr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(W(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-W(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(W(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-W(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(W(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-W(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:H(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pr.setFromEuler(this),this.setFromQuaternion(pr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mr.DEFAULT_ORDER=`XYZ`;var hr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},gr=0,_r=new K,vr=new un,yr=new J,br=new K,xr=new K,Sr=new K,Cr=new un,wr=new K(1,0,0),Tr=new K(0,1,0),Er=new K(0,0,1),ei={type:`added`},ti={type:`removed`},ni={type:`childadded`,child:null},ri={type:`childremoved`,child:null},ii=!0,ai=!0,oi=class e extends Ct{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gr++}),this.uuid=tn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new mr,r=new un,i=new K(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new J},normalMatrix:{value:new q}}),this.matrix=new J,this.matrixWorld=new J,this.matrixAutoUpdate=ii,this.matrixWorldAutoUpdate=ai,this.matrixWorldNeedsUpdate=!1,this.layers=new hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.multiply(vr),this}rotateOnWorldAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.premultiply(vr),this}rotateX(e){return this.rotateOnAxis(wr,e)}rotateY(e){return this.rotateOnAxis(Tr,e)}rotateZ(e){return this.rotateOnAxis(Er,e)}translateOnAxis(e,t){return _r.copy(e).applyQuaternion(this.quaternion),this.position.add(_r.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wr,e)}translateY(e){return this.translateOnAxis(Tr,e)}translateZ(e){return this.translateOnAxis(Er,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?br.copy(e):br.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yr.lookAt(xr,br,this.up):yr.lookAt(br,xr,this.up),this.quaternion.setFromRotationMatrix(yr),r&&(yr.extractRotation(r.matrixWorld),vr.setFromRotationMatrix(yr),this.quaternion.premultiply(vr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?U(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null):U(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ti),ri.child=e,this.dispatchEvent(ri),ri.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yr.multiply(e.parent.matrixWorld)),e.applyMatrix4(yr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,e,Sr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,Cr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return xt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ii}static set DEFAULT_MATRIX_AUTO_UPDATE(e){xt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ii=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return xt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ai}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){xt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ai=e}};oi.DEFAULT_UP=new K(0,1,0);var si=class extends oi{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ci={type:`move`},li=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new si,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new si,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new si,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ci)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new si;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ui={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},di={h:0,s:0,l:0},fi={h:0,s:0,l:0};function pi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Y=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=dt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=gn.workingColorSpace){return this.r=e,this.g=t,this.b=n,gn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=gn.workingColorSpace){if(e=nn(e,1),t=W(t,0,1),n=W(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=pi(i,r,e+1/3),this.g=pi(i,r,e),this.b=pi(i,r,e-1/3)}return gn.colorSpaceToWorking(this,r),this}setStyle(e,t=dt){function n(t){t!==void 0&&parseFloat(t)<1&&H(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:H(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);H(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=dt){let n=ui[e.toLowerCase()];return n===void 0?H(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=vn(e.r),this.g=vn(e.g),this.b=vn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=dt){return gn.workingToColorSpace(mi.copy(this),e),Math.round(W(mi.r*255,0,255))*65536+Math.round(W(mi.g*255,0,255))*256+Math.round(W(mi.b*255,0,255))}getHexString(e=dt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gn.workingColorSpace){gn.workingToColorSpace(mi.copy(this),t);let n=mi.r,r=mi.g,i=mi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=gn.workingColorSpace){return gn.workingToColorSpace(mi.copy(this),t),e.r=mi.r,e.g=mi.g,e.b=mi.b,e}getStyle(e=dt){gn.workingToColorSpace(mi.copy(this),e);let t=mi.r,n=mi.g,r=mi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(di),this.setHSL(di.h+e,di.s+t,di.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(di),e.getHSL(fi),di.s===0&&(di.h=fi.h),fi.s===0&&(fi.h=di.h);let n=rn(di.h,fi.h,t),r=rn(di.s,fi.s,t),i=rn(di.l,fi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mi=new Y;Y.NAMES=ui;var hi=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new Y(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},gi=class extends oi{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mr,this.environmentIntensity=1,this.environmentRotation=new mr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_i=new K,vi=new K,yi=new K,bi=new K,xi=new K,Si=new K,Ci=new K,wi=new K,Ti=new K,Ei=new K,ea=new er,ta=new er,na=new er,ra=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),_i.subVectors(e,t),r.cross(_i);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){_i.subVectors(r,t),vi.subVectors(n,t),yi.subVectors(e,t);let a=_i.dot(_i),o=_i.dot(vi),s=_i.dot(yi),c=vi.dot(vi),l=vi.dot(yi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,bi)!==null&&bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,bi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,bi.x),s.addScaledVector(a,bi.y),s.addScaledVector(o,bi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ea.setScalar(0),ta.setScalar(0),na.setScalar(0),ea.fromBufferAttribute(e,t),ta.fromBufferAttribute(e,n),na.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ea,i.x),a.addScaledVector(ta,i.y),a.addScaledVector(na,i.z),a}static isFrontFacing(e,t,n,r){return _i.subVectors(n,t),vi.subVectors(e,t),_i.cross(vi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),_i.cross(vi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;xi.subVectors(r,n),Si.subVectors(i,n),wi.subVectors(e,n);let s=xi.dot(wi),c=Si.dot(wi);if(s<=0&&c<=0)return t.copy(n);Ti.subVectors(e,r);let l=xi.dot(Ti),u=Si.dot(Ti);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(xi,a);Ei.subVectors(e,i);let f=xi.dot(Ei),p=Si.dot(Ei);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Si,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ci.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ci,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(xi,a).addScaledVector(Si,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ia=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(oa.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(oa.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=oa.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,oa):oa.fromBufferAttribute(r,t),oa.applyMatrix4(e.matrixWorld),this.expandByPoint(oa);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),sa.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),sa.copy(e.boundingBox)),sa.applyMatrix4(e.matrixWorld),this.union(sa)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,oa),oa.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ma),ha.subVectors(this.max,ma),ca.subVectors(e.a,ma),la.subVectors(e.b,ma),ua.subVectors(e.c,ma),!ya(va,ca,la,ua,ha)))return!1;da.subVectors(la,ca),fa.subVectors(ua,la),pa.subVectors(ca,ua);let t=[0,-da.z,da.y,0,-fa.z,fa.y,0,-pa.z,pa.y,da.z,0,-da.x,fa.z,0,-fa.x,pa.z,0,-pa.x,-da.y,da.x,0,-fa.y,fa.x,0,-pa.y,pa.x,0];return ya(t,ca,la,ua,ha)?(ga.crossVectors(da,fa),t=[ga.x,ga.y,ga.z],ya(t,ca,la,ua,ha)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,oa).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(oa).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(aa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),aa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),aa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),aa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),aa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),aa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),aa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),aa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(aa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},aa=[new K,new K,new K,new K,new K,new K,new K,new K],oa=new K,sa=new ia,ca=new K,la=new K,ua=new K,da=new K,fa=new K,pa=new K,ma=new K,ha=new K,ga=new K,_a=new K,va=[1,0,0,0,1,0,0,0,1];function ya(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){_a.fromArray(e,a);let o=i.x*Math.abs(_a.x)+i.y*Math.abs(_a.y)+i.z*Math.abs(_a.z),s=t.dot(_a),c=n.dot(_a),l=r.dot(_a);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ba=new K,xa=new G,Sa=0,Ca=class extends Ct{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=mt,this.updateRanges=[],this.gpuType=g,this.version=0,this._normalizationScale=e===void 0?void 0:on(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix3(e),this.setXY(t,xa.x,xa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyMatrix3(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyMatrix4(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.applyNormalMatrix(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ba.fromBufferAttribute(this,t),ba.transformDirection(e),this.setXYZ(t,ba.x,ba.y,ba.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?sn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?cn(e,this.array):Math.round(e*t)}},wa=class extends Ca{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Ta=class extends Ca{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Ea=class extends Ca{constructor(e,t,n){super(new Float32Array(e),t,n)}},eo=new ia,to=new K,no=new K,ro=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?eo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;to.subVectors(e,this.center);let t=to.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(to,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(no.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(to.copy(e.center).add(no)),this.expandByPoint(to.copy(e.center).sub(no)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},io=0,ao=new J,oo=new oi,so=new K,co=new ia,lo=new ia,uo=new K,fo=new K,po=new K,mo=class e extends Ct{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:io++}),this.uuid=tn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?Ta:wa)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new q().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ao.makeRotationFromQuaternion(e),this.applyMatrix4(ao),this}rotateX(e){return ao.makeRotationX(e),this.applyMatrix4(ao),this}rotateY(e){return ao.makeRotationY(e),this.applyMatrix4(ao),this}rotateZ(e){return ao.makeRotationZ(e),this.applyMatrix4(ao),this}translate(e,t,n){return ao.makeTranslation(e,t,n),this.applyMatrix4(ao),this}scale(e,t,n){return ao.makeScale(e,t,n),this.applyMatrix4(ao),this}lookAt(e){return oo.lookAt(e),oo.updateMatrix(),this.applyMatrix4(oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(so).negate(),this.translate(so.x,so.y,so.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Ea(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&H(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ia);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];co.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(this.boundingBox.min,co.min),po.addVectors(this.boundingBox.max,co.max),this.boundingBox.expandByPoint(fo),this.boundingBox.expandByPoint(po)):(this.boundingBox.expandByPoint(co.min),this.boundingBox.expandByPoint(co.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&U(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ro);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(co.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];lo.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(co.min,lo.min),po.addVectors(co.max,lo.max),co.expandByPoint(fo),co.expandByPoint(po)):(co.expandByPoint(lo.min),co.expandByPoint(lo.max))}co.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)uo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(uo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)uo.fromBufferAttribute(a,t),o&&(so.fromBufferAttribute(e,t),uo.add(so)),r=Math.max(r,n.distanceToSquared(uo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&U(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){U(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Ca(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let l=new K,u=new K,d=new K,f=new G,p=new G,m=new G,h=new K,g=new K;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new K,b=new K,x=new K,S=new K;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Ca(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)uo.fromBufferAttribute(e,t),uo.normalize(),e.setXYZ(t,uo.x,uo.y,uo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Ca(a,r,i)}if(this.index===null)return H(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ho=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=mt,this.updateRanges=[],this.version=0,this.uuid=tn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=go(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=go(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function go(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=tn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var _o=new K,vo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:on(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyMatrix4(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyNormalMatrix(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.transformDirection(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){yt(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Ca(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){yt(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?sn(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?cn(e,this.data.array):Math.round(e*t)}},yo=new K,bo=new K,xo=new q,So=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=yo.subVectors(n,t).cross(bo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(yo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xo.getNormalMatrix(e),r=this.coplanarPoint(yo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Co=0,wo=class extends Ct{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Co++}),this.uuid=tn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Y(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=pt,this.stencilZFail=pt,this.stencilZPass=pt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){H(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Y().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new So().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new G().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new G().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},To=new K,Eo=new K,es=class extends oi{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type=`LOD`,Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(e){super.copy(e,!1);let t=e.levels;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.addLevel(n.object.clone(),n.distance,n.hysteresis)}return this.autoUpdate=e.autoUpdate,this.transition=e.transition,this}addLevel(e,t=0,n=0){t=Math.abs(t);let r=this.levels,i=0;for(;i<r.length&&!(t<r[i].distance);i++);return r.splice(i,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let e=t.splice(n,1);return this.remove(e[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,r;for(n=1,r=t.length;n<r;n++){let r=t[n].distance;if(t[n].object.visible&&this.transition===!1&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){To.setFromMatrixPosition(this.matrixWorld);let n=e.ray.origin.distanceTo(To);this.getObjectForDistance(n).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){To.setFromMatrixPosition(e.matrixWorld),Eo.setFromMatrixPosition(this.matrixWorld);let n=To.distanceTo(Eo)/e.zoom,r,i;for(t[0].object.visible=!0,r=1,i=t.length;r<i;r++){let e=t[r].distance;if(t[r].object.visible&&this.transition===!1&&(e-=e*t[r].hysteresis),n>=e)t[r-1].object.visible=!1,t[r].object.visible=!0;else break}if(this._currentLevel=r-1,this._transitionProgress=0,this.transition===!0&&r<i&&t[r].hysteresis>0){let e=t[r].distance,i=e*(1-Math.min(t[r].hysteresis,1));n>i&&(t[r].object.visible=!0,this._transitionProgress=(n-i)/(e-i),r++)}for(;r<i;r++)t[r].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.transition=this.transition,t.object.levels=[];let n=this.levels;for(let e=0,r=n.length;e<r;e++){let r=n[e];t.object.levels.push({object:r.object.uuid,distance:r.distance,hysteresis:r.hysteresis})}return t}},ts=new K,ns=new K,rs=new K,is=new K,t=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ts)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ts.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ts.copy(this.origin).addScaledVector(this.direction,t),ts.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ns.copy(e).add(t).multiplyScalar(.5),rs.copy(t).sub(e).normalize(),is.copy(this.origin).sub(ns);let i=e.distanceTo(t)*.5,a=-this.direction.dot(rs),o=is.dot(this.direction),s=-is.dot(rs),c=is.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ns).addScaledVector(rs,d),f}intersectSphere(e,t){if(e.radius<0)return null;ts.subVectors(e.center,this.origin);let n=ts.dot(this.direction),r=ts.dot(ts)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ts)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,te=C/w,P=1/w,F=T-N*D,I=E-te*D,ne=O-N*A,L=k-te*A,re=j-N*M,ie=ee-te*M,ae=re*L-ie*ne,oe=F*ie-I*re,se=ne*I-L*F;if(r){if(ae<0||oe<0||se<0)return null}else if((ae<0||oe<0||se<0)&&(ae>0||oe>0||se>0))return null;let ce=ae+oe+se;if(ce===0)return null;let le=P*(ae*D+oe*A+se*M);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},os=class extends wo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ss=new J,cs=new t,ls=new ro,us=new K,ds=new K,fs=new K,ps=new K,ms=new K,hs=new K,gs=new K,_s=new G,vs=new G,ys=new G,bs=new er,xs=new er,Ss=new K,Cs=new K,ws=class extends oi{constructor(e=new mo,t=new os){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){xs.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(bs.fromBufferAttribute(a[e],t),o?xs.addScaledVector(bs,r):xs.addScaledVector(bs.sub(n),r))}n.add(xs)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ls.copy(n.boundingSphere),ls.applyMatrix4(i),cs.copy(e.ray).recast(e.near),ls.containsPoint(cs.origin)===!1&&(cs.intersectSphere(ls,us)===null||cs.origin.distanceToSquared(us)>(e.far-e.near)**2)||(ss.copy(i).invert(),cs.copy(e.ray).applyMatrix4(ss),(n.boundingBox===null||cs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,cs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=Ts(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=Ts(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=Ts(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=Ts(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ts(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ds),e.getVertexAttribute(`position`,c,fs),e.getVertexAttribute(`position`,l,ps);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;Cs.copy(s),Cs.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(Cs);return c<n.near||c>n.far?null:{distance:c,point:Cs.clone(),object:e}}(e,t,n,r,ds,fs,ps,Ss);if(u){let t=new K;ra.getBarycoord(Ss,ds,fs,ps,t),i&&(e.getVertexAttribute(`uv`,s,_s),e.getVertexAttribute(`uv`,c,vs),e.getVertexAttribute(`uv`,l,ys),u.uv=new G().addScaledVector(_s,t.x).addScaledVector(vs,t.y).addScaledVector(ys,t.z)),a&&(e.getVertexAttribute(`uv1`,s,_s),e.getVertexAttribute(`uv1`,c,vs),e.getVertexAttribute(`uv1`,l,ys),u.uv1=new G().addScaledVector(_s,t.x).addScaledVector(vs,t.y).addScaledVector(ys,t.z)),o&&(e.getVertexAttribute(`normal`,s,ms),e.getVertexAttribute(`normal`,c,hs),e.getVertexAttribute(`normal`,l,gs),u.normal=new K().addScaledVector(ms,t.x).addScaledVector(hs,t.y).addScaledVector(gs,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new K,materialIndex:0};ra.getNormal(ds,fs,ps,n.normal),u.face=n,u.barycoord=t}return u}var Es=new er,ec=new er,tc=new er,nc=new er,rc=new er,ic=new K,ac=new ro,oc=new J,sc=new t,cc=class extends ws{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=ir,this.bindMatrix=new J,this.bindMatrixInverse=new J,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ia),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,ic),this.boundingBox.expandByPoint(ic)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ro),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,ic),this.boundingSphere.expandByPoint(ic)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ac.copy(this.boundingSphere),ac.applyMatrix4(r),e.ray.intersectsSphere(ac)!==!1&&(oc.copy(r).invert(),sc.copy(e.ray).applyMatrix4(oc),this.boundingBox===null||sc.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,sc))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(rc.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,rc),n.x=rc.x,n.y=rc.y,n.z=rc.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new er,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():H(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;ec.fromBufferAttribute(r.attributes.skinIndex,e),tc.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Es.copy(t),t.set(0,0,0,0)):(Es.set(t.x,t.y,t.z,1),t.set(0,0,0)),Es.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=tc.getComponent(e);if(r!==0){let i=ec.getComponent(e);nc.copy(Es).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(nc,r)}}return t.isVector4&&(t.w=Es.w),t.applyMatrix4(this.bindMatrixInverse)}},lc=class extends oi{constructor(){super(),this.isBone=!0,this.type=`Bone`}},uc=class extends En{constructor(e=null,t=1,n=1,r,a,o,s,c,l=i,u=i,d,f){super(null,o,s,c,l,u,r,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},dc=new J,fc=new J,pc=class e{constructor(e=[],t=[]){this.uuid=tn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){H(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new J)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new J;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:fc;dc.multiplyMatrices(i,t[r]),dc.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new uc(t,e,e,T,g);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(H(`Skeleton: No bone found with UUID:`,r),i=new lc),this.bones.push(i),this.boneInverses.push(new J().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},mc=class extends Ca{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},hc=new J,gc=new J,_c=[],vc=new ia,yc=new J,bc=new ws,xc=new ro,Sc=class extends ws{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new mc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,yc)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ia),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,hc),vc.copy(e.boundingBox).applyMatrix4(hc),this.boundingBox.union(vc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ro),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,hc),xc.copy(e.boundingSphere).applyMatrix4(hc),this.boundingSphere.union(xc)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(bc.geometry=this.geometry,bc.material=this.material,bc.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xc.copy(this.boundingSphere),xc.applyMatrix4(n),e.ray.intersectsSphere(xc)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,hc),gc.multiplyMatrices(n,hc),bc.matrixWorld=gc,bc.raycast(e,_c);for(let e=0,n=_c.length;e<n;e++){let n=_c[e];n.instanceId=i,n.object=this,t.push(n)}_c.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new mc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new uc(new Float32Array(r*this.count),r,this.count,O,g));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Cc=new ro,wc=new G(.5,.5),Tc=new K,Ec=class{constructor(e=new So,t=new So,n=new So,r=new So,i=new So,a=new So){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=gt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Cc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Cc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Cc)}intersectsSprite(e){return Cc.center.set(0,0,0),Cc.radius=.7071067811865476+wc.distanceTo(e.center),Cc.applyMatrix4(e.matrixWorld),this.intersectsSphere(Cc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Tc.x=r.normal.x>0?e.max.x:e.min.x,Tc.y=r.normal.y>0?e.max.y:e.min.y,Tc.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Tc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},el=new J,tl=class e{constructor(){this.coordinateSystem=gt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];el.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Ec),n[e].setFromProjectionMatrix(el,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Ec),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},nl=class extends wo{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},rl=new K,il=new K,al=new J,ol=new t,sl=new ro,cl=new K,ll=new K,ul=class extends oi{constructor(e=new mo,t=new nl){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)rl.fromBufferAttribute(t,e-1),il.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=rl.distanceTo(il);e.setAttribute(`lineDistance`,new Ea(n,1))}else H(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sl.copy(n.boundingSphere),sl.applyMatrix4(r),sl.radius+=i,e.ray.intersectsSphere(sl)===!1)return;al.copy(r).invert(),ol.copy(e.ray).applyMatrix4(al);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=dl(this,e,ol,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=dl(this,e,ol,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=dl(this,e,ol,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=dl(this,e,ol,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function dl(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(rl.fromBufferAttribute(s,i),il.fromBufferAttribute(s,a),n.distanceSqToSegment(rl,il,cl,ll)>r)return;cl.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(cl);if(!(c<t.near||c>t.far))return{distance:c,point:ll.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var fl=new K,pl=new K,ml=class extends ul{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)fl.fromBufferAttribute(t,e),pl.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+fl.distanceTo(pl);e.setAttribute(`lineDistance`,new Ea(n,1))}else H(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},hl=class extends ul{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},gl=class extends wo{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new Y(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},_l=new J,vl=new t,yl=new ro,bl=new K,xl=class extends oi{constructor(e=new mo,t=new gl){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yl.copy(n.boundingSphere),yl.applyMatrix4(r),yl.radius+=i,e.ray.intersectsSphere(yl)===!1)return;_l.copy(r).invert(),vl.copy(e.ray).applyMatrix4(_l);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);bl.fromBufferAttribute(l,n),Sl(bl,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)bl.fromBufferAttribute(l,a),Sl(bl,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Sl(e,t,n,r,i,a,o){let s=vl.distanceSqToPoint(e);if(s<n){let n=new K;vl.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Cl=class extends En{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},wl=class extends En{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Tl=class extends En{constructor(e,t,n=h,r,a,o,s=i,c=i,l,u=E,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},El=class extends Tl{constructor(e,t=h,n=301,r,a,o=i,s=i,c,l=E){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},eu=class extends En{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},tu=class e extends mo{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Ea(c,3)),this.setAttribute(`normal`,new Ea(l,3)),this.setAttribute(`uv`,new Ea(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},nu=class e extends mo{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new Ea(u,3)),this.setAttribute(`normal`,new Ea(d,3)),this.setAttribute(`uv`,new Ea(f,2));function _(n){let i=p,a=new G,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ru=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){H(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new G:new K);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new K,r=[],i=[],a=[],o=new K,s=new J;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(W(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(W(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},iu=class extends ru{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new G){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},n=class extends iu{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function r(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var su=new K,cu=new K,lu=new r,uu=new r,du=new r,fu=class extends ru{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(cu.subVectors(n[0],n[1]).add(n[0]),s=cu);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(su.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=su),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),lu.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),uu.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),du.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(lu.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),uu.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),du.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(lu.calc(o),uu.calc(o),du.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function pu(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function mu(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function hu(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var gu=class extends ru{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(hu(e,n.x,r.x,i.x,a.x),hu(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},_u=class extends ru{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(hu(e,n.x,r.x,i.x,a.x),hu(e,n.y,r.y,i.y,a.y),hu(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},vu=class extends ru{constructor(e=new G,t=new G){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new G){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yu=class extends ru{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bu=class extends ru{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=this.v0,r=this.v1,i=this.v2;return t.set(mu(e,n.x,r.x,i.x),mu(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xu=class extends ru{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2;return t.set(mu(e,n.x,r.x,i.x),mu(e,n.y,r.y,i.y),mu(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Su=Object.freeze({__proto__:null,ArcCurve:n,CatmullRomCurve3:fu,CubicBezierCurve:gu,CubicBezierCurve3:_u,EllipseCurve:iu,LineCurve:vu,LineCurve3:yu,QuadraticBezierCurve:bu,QuadraticBezierCurve3:xu,SplineCurve:class extends ru{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new G){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(pu(a,o.x,s.x,c.x,l.x),pu(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this}}}),Cu=class e extends mo{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Ea(p,3)),this.setAttribute(`normal`,new Ea(m,3)),this.setAttribute(`uv`,new Ea(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},wu=class e extends mo{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Ea(p,3)),this.setAttribute(`normal`,new Ea(m,3)),this.setAttribute(`uv`,new Ea(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Tu=class e extends mo{constructor(e=new xu(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new G,l=new K,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new Ea(u,3)),this.setAttribute(`normal`,new Ea(d,3)),this.setAttribute(`uv`,new Ea(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new Su[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Eu(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(td(i))i.isRenderTargetTexture?(H(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(td(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ed(e){let t={};for(let n=0;n<e.length;n++){let r=Eu(e[n]);for(let e in r)t[e]=r[e]}return t}function td(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function nd(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:gn.workingColorSpace}var rd={clone:Eu,merge:ed},id=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ad=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,od=class extends wo{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=id,this.fragmentShader=ad,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Eu(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Y().setHex(r.value);break;case`v2`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new er().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new J().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},sd=class extends od{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},cd=class extends wo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Y(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ld=class extends cd{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new G(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Y(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Y(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Y(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return W(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return xt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){xt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},ud=class extends wo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ut,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},dd=class extends wo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function fd(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function pd(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function md(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function hd(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var gd=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},_d=class extends gd{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:st,endingEnd:st}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ct:i=e,o=2*t-n;break;case lt:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ct:a=e,s=2*n-t;break;case lt:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},vd=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},yd=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},bd=class extends gd{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Cd(n,t,g,y,r);i[p]=xd(x,o,_,b,m)}return i}};function xd(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Sd(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Cd(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=xd(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Sd(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var wd=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=fd(t,this.TimeBufferType),this.values=fd(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:fd(e.times,Array),values:fd(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),pd(e.settings)&&(n.settings={inTangents:fd(e.settings.inTangents,Array),outTangents:fd(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new yd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new vd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _d(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new bd(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case it:t=this.InterpolantFactoryMethodDiscrete;break;case at:t=this.InterpolantFactoryMethodLinear;break;case ot:t=this.InterpolantFactoryMethodSmooth;break;case R:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return H(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return it;case this.InterpolantFactoryMethodLinear:return at;case this.InterpolantFactoryMethodSmooth:return ot;case this.InterpolantFactoryMethodBezier:return R}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;pd(this.settings)&&(Td(this.settings.inTangents,e),Td(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;pd(this.settings)&&(Ed(this.settings.inTangents,e),Ed(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(U(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(U(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){U(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){U(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){U(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ot,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,pd(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Td(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ed(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}wd.prototype.ValueTypeName=``,wd.prototype.TimeBufferType=Float32Array,wd.prototype.ValueBufferType=Float32Array,wd.prototype.DefaultInterpolation=at;var ef=class extends wd{constructor(e,t,n){super(e,t,n)}};ef.prototype.ValueTypeName=`bool`,ef.prototype.ValueBufferType=Array,ef.prototype.DefaultInterpolation=it,ef.prototype.InterpolantFactoryMethodLinear=void 0,ef.prototype.InterpolantFactoryMethodSmooth=void 0;var tf=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}};tf.prototype.ValueTypeName=`color`;var nf=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}};nf.prototype.ValueTypeName=`number`;var rf=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)un.slerpFlat(i,0,a,c-o,a,c,s);return i}},af=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new rf(this.times,this.values,this.getValueSize(),e)}};af.prototype.ValueTypeName=`quaternion`,af.prototype.InterpolantFactoryMethodSmooth=void 0;var of=class extends wd{constructor(e,t,n){super(e,t,n)}};of.prototype.ValueTypeName=`string`,of.prototype.ValueBufferType=Array,of.prototype.DefaultInterpolation=it,of.prototype.InterpolantFactoryMethodLinear=void 0,of.prototype.InterpolantFactoryMethodSmooth=void 0;var sf=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}};sf.prototype.ValueTypeName=`vector`;var cf=class{constructor(e=``,t=-1,n=[],r=z){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=tn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(lf(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(wd.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=md(o);o=hd(o,1,c),s=hd(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new nf(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function lf(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return nf;case`vector`:case`vector2`:case`vector3`:case`vector4`:return sf;case`color`:return tf;case`quaternion`:return af;case`bool`:case`boolean`:return ef;case`string`:return of}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),pd(e.settings)&&(n.settings={inTangents:fd(e.settings.inTangents,Float32Array),outTangents:fd(e.settings.outTangents,Float32Array)}),n}var uf={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(df(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!df(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function df(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var ff=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},pf=class{constructor(e){this.manager=e===void 0?ff:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};pf.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var mf={},hf=class extends Error{constructor(e,t){super(e),this.response=t}},gf=class extends pf{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=uf.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(mf[e]!==void 0){mf[e].push({onLoad:t,onProgress:n,onError:r});return}mf[e]=[],mf[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&H(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=mf[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new hf(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{uf.add(`file:${e}`,t);let n=mf[e];delete mf[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=mf[e];if(n===void 0)throw this.manager.itemError(e),t;delete mf[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},_f=new WeakMap,vf=class extends pf{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=uf.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=_f.get(a);e===void 0&&(e=[],_f.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=_t(`img`);function s(){l(),t&&t(this);let n=_f.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}_f.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),uf.remove(`image:${e}`);let n=_f.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}_f.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),uf.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},yf=class extends pf{constructor(e){super(e)}load(e,t,n,r){let i=new En,a=new vf(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},bf=class extends oi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Y(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},xf=new J,Sf=new K,Cf=new K,wf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G(512,512),this.mapType=u,this.map=null,this.mapPass=null,this.matrix=new J,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ec,this._frameExtents=new G(1,1),this._viewportCount=1,this._viewports=[new er(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Sf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Sf),Cf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Cf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){xf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(xf,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(xf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Tf=new K,Ef=new un,ep=new K,tp=class extends oi{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new J,this.projectionMatrix=new J,this.projectionMatrixInverse=new J,this.coordinateSystem=gt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Tf,Ef,ep),ep.x===1&&ep.y===1&&ep.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tf,Ef,ep.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Tf,Ef,ep),ep.x===1&&ep.y===1&&ep.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tf,Ef,ep.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},np=new K,rp=new G,ip=new G,ap=class extends tp{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=en*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Et*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return en*2*Math.atan(Math.tan(Et*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){np.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(np.x,np.y).multiplyScalar(-e/np.z),np.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(np.x,np.y).multiplyScalar(-e/np.z)}getViewSize(e,t){return this.getViewBounds(e,rp,ip),t.subVectors(ip,rp)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Et*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},op=class extends wf{constructor(){super(new ap(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=en*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},sp=class extends bf{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(oi.DEFAULT_UP),this.updateMatrix(),this.target=new oi,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new op}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},cp=class extends wf{constructor(){super(new ap(90,1,.5,500)),this.isPointLightShadow=!0}},lp=class extends bf{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new cp}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},up=class extends tp{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},dp=class extends wf{constructor(){super(new up(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fp=class extends bf{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(oi.DEFAULT_UP),this.updateMatrix(),this.target=new oi,this.shadow=new dp}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},pp=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},mp=class extends mo{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},hp=new WeakMap,gp=class extends pf{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&H(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&H(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=uf.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{hp.has(a)===!0?(r&&r(hp.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return uf.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),hp.set(s,t),uf.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});uf.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},_p=-90,vp=1,yp=class extends oi{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ap(_p,vp,e,t);r.layers=this.layers,this.add(r);let i=new ap(_p,vp,e,t);i.layers=this.layers,this.add(i);let a=new ap(_p,vp,e,t);a.layers=this.layers,this.add(a);let o=new ap(_p,vp,e,t);o.layers=this.layers,this.add(o);let s=new ap(_p,vp,e,t);s.layers=this.layers,this.add(s);let c=new ap(_p,vp,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},bp=class extends ap{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},xp=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Sp.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Sp(){this._document.hidden===!1&&this.reset()}var Cp=RegExp(`[\\[\\]\\.:\\/]`,`g`),wp=`[^\\[\\]\\.:\\/]`,Tp=`((?:WC+[\\/:])*)`.replace(`WC`,wp),Ep=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,wp),em=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,wp),tm=RegExp(`^`+Tp+`([^\\[\\]:\\/]+)?`+Ep+em+`$`),nm=[`material`,`materials`,`bones`,`map`],rm=[`__proto__`,`constructor`,`prototype`],im=class{constructor(e,t,n){let r=n||am.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},am=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Cp,``)}static parseTrackName(e){let t=tm.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);nm.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){H(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(rm.includes(r)||rm.includes(n.objectIndex)||rm.includes(i)||rm.includes(a)){U(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){U(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){U(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){U(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){U(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){U(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){U(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){U(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function om(e,t,n,r){let i=function(e){switch(e){case u:case d:return{byteLength:1,components:1};case p:case f:case _:return{byteLength:2,components:1};case v:case y:return{byteLength:2,components:4};case h:case m:case g:return{byteLength:4,components:1};case x:case S:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case C:return e*t;case O:case k:return e*t/i.components*i.byteLength;case A:case j:return e*t*2/i.components*i.byteLength;case w:return e*t*3/i.components*i.byteLength;case T:case ee:return e*t*4/i.components*i.byteLength;case M:case N:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case te:case P:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case I:case L:return Math.max(e,16)*Math.max(t,8)/4;case F:case ne:return Math.max(e,8)*Math.max(t,8)/2;case re:case ie:case oe:case se:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ae:case ce:case le:case ue:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case de:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case fe:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case pe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case me:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case he:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ve:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Se:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Ce:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case we:case Te:case Ee:return Math.ceil(e/4)*Math.ceil(t/4)*16;case et:case tt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}am.Composite=im,am.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},am.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},am.prototype.GetterByBindingType=[am.prototype._getValue_direct,am.prototype._getValue_array,am.prototype._getValue_arrayElement,am.prototype._getValue_toArray],am.prototype.SetterByBindingTypeAndVersioning=[[am.prototype._setValue_direct,am.prototype._setValue_direct_setNeedsUpdate,am.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[am.prototype._setValue_array,am.prototype._setValue_array_setNeedsUpdate,am.prototype._setValue_array_setMatrixWorldNeedsUpdate],[am.prototype._setValue_arrayElement,am.prototype._setValue_arrayElement_setNeedsUpdate,am.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[am.prototype._setValue_fromArray,am.prototype._setValue_fromArray_setNeedsUpdate,am.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?H(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function sm(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function cm(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},lm=class extends nr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Cl(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new tu(5,5,5),i=new od({name:`CubemapFromEquirect`,uniforms:Eu(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ws(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=s),new yp(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},um=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new yp(1,10,null),this._boxMesh=new ws(new tu(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=mm(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=pm(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function dm(e,t,n){return new lm(e,{minFilter:l,generateMipmaps:t,type:_,colorSpace:B,depthBuffer:n})}function fm(e,t,n){return new od({name:e,uniforms:t,vertexShader:X.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function pm(e){return fm(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function mm(e){return fm(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var hm=256,gm=256,_m=512,vm=class{constructor(e){this._cubeMapGenerator=new um(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(an(6/i),16),hm),o=Math.min(2*a,gm),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=dm(a,!1,!1),n.texture.minFilter=s);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=fm(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(an(n),gm),_m);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=dm(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Z={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},ym={basic:{uniforms:ed([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:ed([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:ed([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:ed([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:ed([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new Y(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:ed([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:ed([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:ed([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:ed([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:ed([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:ed([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distance:{uniforms:ed([Z.common,Z.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distance_vert,fragmentShader:X.distance_frag},shadow:{uniforms:ed([Z.lights,Z.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};ym.physical={uniforms:ed([ym.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new q},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var bm={r:0,b:0,g:0},xm=new J,Sm=new q;Sm.set(-1,0,0,0,1,0,0,0,1);function Cm(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new vm(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(bm,nd(e)),n.buffers.color.setClear(bm.r,bm.g,bm.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new ws(new tu(1,1,1),new od({name:`BackgroundCubeMaterial`,uniforms:Eu(ym.backgroundCube.uniforms),vertexShader:ym.backgroundCube.vertexShader,fragmentShader:ym.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(xm.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Sm),l.material.toneMapped=gn.getTransfer(i.colorSpace)!==ft,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ws(new Cu(2,2),new od({name:`BackgroundMaterial`,uniforms:Eu(ym.background.uniforms),vertexShader:ym.background.vertexShader,fragmentShader:ym.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=gn.getTransfer(i.colorSpace)!==ft,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function wm(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function Tm(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Em(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(H(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&H(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&H(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function eh(e){let t=this,n=null,r=0,i=!1,a=!1,o=new So,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var th=256,nh=3,rh=20,ih=256,ah=16,oh=3,sh=new K,ch=new Y,lh=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new um(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=sh}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(ch));let h=new yp(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(th,an(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?th:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=dm(e,!1,!1),n=Math.log2(e)-nh;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=dm(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=fm(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ih}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=fm(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ah}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/ah);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-oh)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(ih*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=fm(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${rh}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function uh(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new lh(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new lh(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new lm(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function dh(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&xt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function fh(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Ta:wa)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function ph(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function mh(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:U(`WebGLInfo: Unknown draw mode:`,r)}}}}function hh(e,t,n){let r=new WeakMap,i=new er;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),_=new rr(h,p,m,u);_.type=g,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}d={count:u,texture:_,size:new G(p,m)},r.set(o,d),o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function gh(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var _h={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function vh(e,t,n,r,i,a){let o=new nr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new mo;u.setAttribute(`position`,new Ea([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Ea([0,2,0,0,2,0],2));let d=new sd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ws(u,d),p=new up(-1,1,1,-1,0,1),m=null,h=null,g=!1,v,y=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}),c=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Tl(t,n),a===!0&&(l.format=D,l.type=b)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&x.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,g=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},gn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=_h[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var yh=new En,bh=new Tl(1,1),xh=new El(1),Sh=new rr,Ch=new e,wh=new Cl,Th=[],Eh=[],eg=new Float32Array(16),tg=new Float32Array(9),ng=new Float32Array(4);function rg(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Th[i];if(a===void 0&&(a=new Float32Array(i),Th[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ig(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ag(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function og(e,t){let n=Eh[t];n===void 0&&(n=new Int32Array(t),Eh[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function sg(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function cg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ig(n,t))return;e.uniform2fv(this.addr,t),ag(n,t)}}function lg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ig(n,t))return;e.uniform3fv(this.addr,t),ag(n,t)}}function ug(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ig(n,t))return;e.uniform4fv(this.addr,t),ag(n,t)}}function dg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ig(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ag(n,t)}else{if(ig(n,r))return;ng.set(r),e.uniformMatrix2fv(this.addr,!1,ng),ag(n,r)}}function fg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ig(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ag(n,t)}else{if(ig(n,r))return;tg.set(r),e.uniformMatrix3fv(this.addr,!1,tg),ag(n,r)}}function pg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ig(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ag(n,t)}else{if(ig(n,r))return;eg.set(r),e.uniformMatrix4fv(this.addr,!1,eg),ag(n,r)}}function mg(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function hg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ig(n,t))return;e.uniform2iv(this.addr,t),ag(n,t)}}function gg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ig(n,t))return;e.uniform3iv(this.addr,t),ag(n,t)}}function _g(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ig(n,t))return;e.uniform4iv(this.addr,t),ag(n,t)}}function vg(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function yg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ig(n,t))return;e.uniform2uiv(this.addr,t),ag(n,t)}}function bg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ig(n,t))return;e.uniform3uiv(this.addr,t),ag(n,t)}}function xg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ig(n,t))return;e.uniform4uiv(this.addr,t),ag(n,t)}}function Sg(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Cg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?Sg(bh):yh,n.setTexture2D(t||a,i)}function wg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Ch,i)}function Tg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?Sg(xh):wh,n.setTextureCube(t||a,i)}function Eg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Sh,i)}function e_(e,t){e.uniform1fv(this.addr,t)}function t_(e,t){let n=rg(t,this.size,2);e.uniform2fv(this.addr,n)}function n_(e,t){let n=rg(t,this.size,3);e.uniform3fv(this.addr,n)}function r_(e,t){let n=rg(t,this.size,4);e.uniform4fv(this.addr,n)}function i_(e,t){let n=rg(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function a_(e,t){let n=rg(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function o_(e,t){let n=rg(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function s_(e,t){e.uniform1iv(this.addr,t)}function c_(e,t){e.uniform2iv(this.addr,t)}function l_(e,t){e.uniform3iv(this.addr,t)}function u_(e,t){e.uniform4iv(this.addr,t)}function d_(e,t){e.uniform1uiv(this.addr,t)}function f_(e,t){e.uniform2uiv(this.addr,t)}function p_(e,t){e.uniform3uiv(this.addr,t)}function m_(e,t){e.uniform4uiv(this.addr,t)}function h_(e,t,n){let r=this.cache,i=t.length,a=og(n,i),o;ig(r,a)||(e.uniform1iv(this.addr,a),ag(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?Sg(bh):yh;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function g_(e,t,n){let r=this.cache,i=t.length,a=og(n,i);ig(r,a)||(e.uniform1iv(this.addr,a),ag(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Ch,a[e])}function __(e,t,n){let r=this.cache,i=t.length,a=og(n,i),o;ig(r,a)||(e.uniform1iv(this.addr,a),ag(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?Sg(xh):wh;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function v_(e,t,n){let r=this.cache,i=t.length,a=og(n,i);ig(r,a)||(e.uniform1iv(this.addr,a),ag(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Sh,a[e])}var y_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return sg;case 35664:return cg;case 35665:return lg;case 35666:return ug;case 35674:return dg;case 35675:return fg;case 35676:return pg;case 5124:case 35670:return mg;case 35667:case 35671:return hg;case 35668:case 35672:return gg;case 35669:case 35673:return _g;case 5125:return vg;case 36294:return yg;case 36295:return bg;case 36296:return xg;case 35678:case 36198:case 36298:case 36306:case 35682:return Cg;case 35679:case 36299:case 36307:return wg;case 35680:case 36300:case 36308:case 36293:return Tg;case 36289:case 36303:case 36311:case 36292:return Eg}}(t.type)}},b_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return e_;case 35664:return t_;case 35665:return n_;case 35666:return r_;case 35674:return i_;case 35675:return a_;case 35676:return o_;case 5124:case 35670:return s_;case 35667:case 35671:return c_;case 35668:case 35672:return l_;case 35669:case 35673:return u_;case 5125:return d_;case 36294:return f_;case 36295:return p_;case 36296:return m_;case 35678:case 36198:case 36298:case 36306:case 35682:return h_;case 35679:case 36299:case 36307:return g_;case 35680:case 36300:case 36308:case 36293:return __;case 36289:case 36303:case 36311:case 36292:return v_}}(t.type)}},x_=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},S_=/(\w+)(\])?(\[|\.)?/g;function C_(e,t){e.seq.push(t),e.map[t.id]=t}function w_(e,t,n){let r=e.name,i=r.length;for(S_.lastIndex=0;;){let a=S_.exec(r),o=S_.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){C_(n,l===void 0?new y_(s,e,t):new b_(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new x_(s),C_(n,e)),n=e}}}var T_=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);w_(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function E_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var e1=37297,t1=0,n1=new q;function r1(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var i1={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},a1=new K;function o1(e){return e!==``}function s1(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function c1(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var l1=/^[ \t]*#include +<([\w\d./]+)>/gm;function u1(e){return e.replace(l1,d1)}function d1(e,t){let n=X[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return u1(n)}var f1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function p1(e){return e.replace(f1,m1)}function m1(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function h1(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var g1={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},_1={302:`ENVMAP_MODE_REFRACTION`},v1={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function y1(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return g1[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:_1[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:v1[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(o1).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(o1).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(o1).join(`
`)).length>0&&(g+=`
`)):(h=[h1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(o1).join(`
`),g=[h1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=i1[t];return n===void 0?(H(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=function(e){gn._getMatrix(n1,gn.workingColorSpace,e);let t=`mat3( ${n1.elements.map(e=>e.toFixed(4))} )`;switch(gn.getTransfer(e)){case V:return[t,`LinearTransferOETF`];case ft:return[t,`sRGBTransferOETF`];default:return H(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(gn.getLuminanceCoefficients(a1),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${a1.x.toFixed(4)}, ${a1.y.toFixed(4)}, ${a1.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(o1).join(`
`)),o=u1(o),o=s1(o,n),o=c1(o,n),s=u1(s),s=s1(s,n),s=c1(s,n),o=p1(o),s=p1(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=E_(i,i.VERTEX_SHADER,v),x=E_(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=r1(i,b,`vertex`),n=r1(i,x,`fragment`);U(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):H(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new T_(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,e1)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=t1++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var b1=0,x1=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new S1(e),t.set(e,n)),n}},S1=class{constructor(e){this.id=b1++,this.code=e,this.usedTimes=0}};function C1(e,t,n,r,i,a){let o=new hr,s=new x1,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&H(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=ym[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,te=!!i.map,P=!!i.matcap,F=!!x,I=F&&x.isPMREMTexture===!0,ne=!!i.aoMap,L=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,ie=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,Se=me&&!!i.iridescenceMap,Ce=me&&!!i.iridescenceThicknessMap,we=he&&!!i.sheenColorMap,Te=he&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,et=!!i.specularColorMap,tt=!!i.specularIntensityMap,nt=ge&&!!i.transmissionMap,rt=ge&&!!i.thicknessMap,it=!!i.gradientMap,at=!!i.alphaMap,ot=i.alphaTest>0,R=!!i.alphaHash,st=!!i.extensions,ct=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt=I?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,z={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:gn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:P,envMap:F,envMapMode:F&&x.mapping,envMapPMREM:I,envMapMaxLod:I?lt.length-1:null,envMapSize:I?lt[0].width:null,aoMap:ne,lightMap:L,bumpMap:re,normalMap:ie,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:ie&&i.normalMapType===1,normalMapTangentSpace:ie&&i.normalMapType===0,packedNormalMap:ie&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:he,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:Ee,specularColorMap:et,specularIntensityMap:tt,transmission:ge,transmissionMap:nt,thicknessMap:rt,gradientMap:it,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:at,alphaTest:ot,alphaHash:R,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:L&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:ie&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Se&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:et&&p(i.specularColorMap.channel),specularIntensityMapUv:tt&&p(i.specularIntensityMap.channel),transmissionMapUv:nt&&p(i.transmissionMap.channel),thicknessMapUv:rt&&p(i.thicknessMap.channel),alphaMapUv:at&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ie||le),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||at),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ie===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&gn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&gn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return z.vertexUv1s=c.has(1),z.vertexUv2s=c.has(2),z.vertexUv3s=c.has(3),c.clear(),z},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=ym[t];n=rd.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new y1(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function w1(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function T1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function E1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function e0(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||T1),r.length>1&&r.sort(t||E1),i.length>1&&i.sort(t||E1)}}}function t0(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new e0,e.set(t,[i])):n>=r.length?(i=new e0,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function n0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new Y};break;case`SpotLight`:n={position:new K,direction:new K,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}var r0=0;function i0(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function a0(e){let t=new n0,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new K,a=new J,o=new J;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(i0);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=r0++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function o0(e){let t=new a0(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function s0(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new o0(e),t.set(n,[a])):r>=i.length?(a=new o0(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var c0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,l0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,u0=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],d0=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],f0=new J,p0=new K,m0=new K;function h0(e,t,n){let r=new Ec,a=new G,o=new G,c=new er,l=new ud,u=new dd,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new od({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:c0,fragmentShader:l0}),v=m.clone();v.defines.HORIZONTAL_PASS=1;let y=new mo;y.setAttribute(`position`,new Ca(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new ws(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(H(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){H(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),o.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(o.x=Math.floor(f/y.x),a.x=o.x*y.x,p.mapSize.x=o.x),a.y>f&&(o.y=Math.floor(f/y.y),a.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){H(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new nr(a.x,a.y,{format:A,type:_,minFilter:s,magFilter:s,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new Tl(a.x,a.y,g),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=E,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i}else d.isPointLight?(p.map=new lm(a.x),p.map.depthTexture=new El(a.x,h)):(p.map=new nr(a.x,a.y),p.map.depthTexture=new Tl(a.x,a.y,h)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=E,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=s,p.map.depthTexture.magFilter=s):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),p0.setFromMatrixPosition(d.matrixWorld),e.position.copy(p0),m0.copy(e.position),m0.add(u0[t]),e.up.copy(d0[t]),e.lookAt(m0),e.updateMatrixWorld(),n.makeTranslation(-p0.x,-p0.y,-p0.z),f0.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(f0,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(c)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new nr(a.x,a.y,{format:A,type:_}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,m,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function g0(e,t){let n=new function(){let t=!1,n=new er,r=null,i=new er(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?re(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=St[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?re(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Y(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,N={},te=e.getParameter(e.SCISSOR_BOX),P=e.getParameter(e.VIEWPORT),F=new er().fromArray(te),I=new er().fromArray(P);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let L={};L[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),L[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),L[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),L[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),re(e.DEPTH_TEST),r.setFunc(3),ce(!1),le(1),re(e.CULL_FACE),se(0);function re(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ie(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ie(e.BLEND),p=!1);else if(p===!1&&(re(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:U(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:U(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:U(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:U(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ae[n],ae[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ce(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function le(t){t===0?ie(e.CULL_FACE):(re(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ue(t,n,i){t?(re(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ie(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:re,disable:ie,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?ie(e.CULL_FACE):re(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ue(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?re(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:le,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ue,setScissorTest:function(t){t?re(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||L[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},scissor:function(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Y(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,F.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function _0(e,t,n,r,u,d,f){let p=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new G,g=new WeakMap,_=new Set,v,y=new WeakMap,b=new Set,x=new FinalizationRegistry(e=>b.delete(e)),S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):_t(`canvas`)}function w(e,t,n){let r=1,i=ye(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);v===void 0&&(v=C(n,a));let o=t?C(n,a):v;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),H(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&H(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function E(t){e.generateMipmap(t)}function O(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function k(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];H(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||H(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?V:gn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function A(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,H(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function j(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ee(e){let t=new WeakRef(e);r.get(e).__ref=t,b.add(t),x.register(e,t,t)}function M(e){let t=r.get(e).__ref;t!==void 0&&(b.delete(t),x.unregister(t))}function N(e){P(e.target)}function te(e){F(e.target)}function P(e){e.removeEventListener(`dispose`,N),M(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=y.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&I(e),Object.keys(i).length===0&&y.delete(n)}r.remove(e)}(e),e.isVideoTexture&&g.delete(e),e.isHTMLTexture&&_.delete(e)}function F(t){t.removeEventListener(`dispose`,te),M(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&P(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),f.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function I(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=y.get(i);delete a[n.__cacheKey],f.memory.textures--}let ne=0;function L(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=f.render.frame;g.get(e)!==t&&(g.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)H(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)H(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ue(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function re(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?function(t,i,a){if(i.image.length!==6)return;let o=ce(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),l=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=w(i.image[e],!0,u.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=ve(i,m[e]);let h=m[0],g=d.convert(i.format,i.colorSpace),_=d.convert(i.type),v=k(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=j(i,h),C;if(se(e.TEXTURE_CUBE_MAP,i),i.isDepthTexture){if(v=A(i.format===D,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let a=C[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(C=i.mipmaps,y&&b){C.length>0&&S++;let t=ye(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}T(i)&&i.mipmapsAutoUpdate===!0&&E(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ie={[as]:e.REPEAT,[au]:e.CLAMP_TO_EDGE,[ou]:e.MIRRORED_REPEAT},ae={[i]:e.NEAREST,[a]:e.NEAREST_MIPMAP_NEAREST,[o]:e.NEAREST_MIPMAP_LINEAR,[s]:e.LINEAR,[c]:e.LINEAR_MIPMAP_NEAREST,[l]:e.LINEAR_MIPMAP_LINEAR},oe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function se(n,o){let s=o.magFilter,c=o.minFilter;if(o.type===1015&&o.format!==1026&&o.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((s!==1003||c!==1003&&c!==1004)&&xt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),s=i,c=c!==1003&&c!==1006&&o.mipmaps.length>0?a:i),e.texParameteri(n,e.TEXTURE_WRAP_S,ie[o.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ie[o.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ie[o.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ae[s]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ae[c]),o.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,oe[o.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(o.magFilter===1003||o.minFilter!==1005&&o.minFilter!==1008||o.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(o.anisotropy>1||r.get(o).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.anisotropy,u.getMaxAnisotropy())),r.get(o).__currentAnisotropy=o.anisotropy}}}function ce(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,N),ee(n));let i=n.source,a=y.get(i);a===void 0&&(a={},y.set(i,a));let o=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},f.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&I(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function le(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ue(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=ce(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let l=r.get(c);if(c.version!==l.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=w(i.image,!1,u.maxTextureSize);r=ve(i,r);let f=d.convert(i.format,i.colorSpace),p=d.convert(i.type),m=k(i.internalFormat,f,p,i.normalized,i.colorSpace,i.isVideoTexture);se(o,i);let h,g=i.mipmaps,v=i.isVideoTexture!==!0,y=l.__version===void 0||s===!0,b=c.dataReady,x=j(i,r);if(i.isDepthTexture)m=A(i.format===D,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,null));else if(i.isDataTexture){if(g.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=le(n.start,r.width,4),c=le(t.start,r.width,4);n.start<=i+1&&a===c&&le(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(i,r,f,p)):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,g[0].width,g[0].height,r.depth);for(let t=0,a=g.length;t<a;t++)if(h=g[t],i.format!==1023){if(f!==null){if(v){if(b){if(i.layerUpdates.size>0){let r=om(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,f,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,h.data,0,0)}else H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,f,p,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data):f===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,r.width,r.height,r.depth),b){if(i.layerUpdates.size>0){let t=om(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,f,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,r.width,r.height,r.depth,0,f,p,r.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)):n.texImage3D(e.TEXTURE_3D,0,m,r.width,r.height,r.depth,0,f,p,r.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,m,t,i,0,f,p,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas,o;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),_.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of _)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(v&&y){let t=ye(g[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,f,p,h):n.texImage2D(e.TEXTURE_2D,t,m,f,p,h);i.generateMipmaps=!1}else if(v){if(y){let t=ye(r);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,f,p,r)}else n.texImage2D(e.TEXTURE_2D,0,m,f,p,r);T(i)&&i.mipmapsAutoUpdate===!0&&E(o),l.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function de(t,i,a,o,s,c){let l=d.convert(a.format,a.colorSpace),u=d.convert(a.type),f=k(a.internalFormat,l,u,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,f,t,r,i.depth,0,l,u,null):n.texImage2D(s,c,f,t,r,0,l,u,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),_e(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,h.__webglTexture,0,ge(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,h.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function fe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=A(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;_e(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=d.convert(a.format,a.colorSpace),s=d.convert(a.type),c=k(a.internalFormat,o,s,a.normalized,a.colorSpace);_e(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ge(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ge(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function pe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?re(i.depthTexture,0):L(i.depthTexture,0);let l=s.__webglTexture,u=ge(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,f=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)_e(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else if(i.depthTexture.format===1027)_e(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function me(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)pe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?pe(i.__webglFramebuffer[0],t,0):pe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),fe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),fe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let he=[];function ge(e){return Math.min(u.maxSamples,e.samples)}function _e(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ve(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(gn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&H(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):U(`WebGLTextures: Unsupported texture color space:`,n)),t}function ye(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=ne;return e>=u.maxTextures&&H(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),ne+=1,e},this.resetTextureUnits=function(){ne=0},this.getTextureUnits=function(){return ne},this.setTextureUnits=function(e){ne=e},this.setTexture2D=L,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ue(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ue(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=re,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&de(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&me(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,te),ee(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,f.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),f.memory.textures++)}if(t.samples>0&&_e(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=d.convert(r.format,r.colorSpace),o=d.convert(r.type),c=k(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=ge(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),fe(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),se(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)de(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else de(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);T(i)?E(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),se(l,o),de(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),T(o)&&E(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),se(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)de(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else de(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);T(i)?E(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&me(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(T(a)&&a.mipmapsAutoUpdate===!0){let t=O(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(_e(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),m===!0&&(he.length=0,he.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&he.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,he))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&m){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=me,this.setupFrameBufferTexture=de,this.useMultisampledRTT=_e,this.dispose=function(){for(let e of b){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?F(t):P(t))}b.clear(),_.clear()}}function v0(e,t){return{convert:function(n,r=``){let i,a=gn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var y0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,b0=`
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

}`,x0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new eu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new od({vertexShader:y0,fragmentShader:b0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ws(new Cu(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},S0=class extends Ct{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,p=null,m=null,g=typeof XRWebGLBinding<`u`,_=new x0,v={},y=t.getContextAttributes(),x=null,S=null,C=[],w=[],O=new G,k=null,A=null,j=new ap;j.viewport=new er;let ee=new ap;ee.viewport=new er;let M=[j,ee],N=new bp,te=null,P=null;function F(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function I(){r.removeEventListener(`select`,F),r.removeEventListener(`selectstart`,F),r.removeEventListener(`selectend`,F),r.removeEventListener(`squeeze`,F),r.removeEventListener(`squeezestart`,F),r.removeEventListener(`squeezeend`,F),r.removeEventListener(`end`,I),r.removeEventListener(`inputsourceschange`,ne);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}te=null,P=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,ie.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}function ne(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function L(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new li,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,F),r.addEventListener(`selectstart`,F),r.addEventListener(`selectend`,F),r.addEventListener(`squeeze`,F),r.addEventListener(`squeezestart`,F),r.addEventListener(`squeezeend`,F),r.addEventListener(`end`,I),r.addEventListener(`inputsourceschange`,ne),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?D:E,a=y.stencil?b:h);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new nr(f.textureWidth,f.textureHeight,{format:T,type:u,depthTexture:new Tl(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new nr(p.framebufferWidth,p.framebufferHeight,{format:T,type:u,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ie.setContext(r),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),N.near=ee.near=j.near=t,N.far=ee.far=j.far=n,(te!==N.near||P!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),te=N.near,P=N.far),N.layers.mask=e.layers.mask|6,j.layers.mask=N.layers.mask&-5,ee.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;L(N,i);for(let e=0;e<a.length;e++)L(a[e],i);N.projectionMatrix.copy(j.projectionMatrix),N.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=en*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,N,i)},this.getCamera=function(){return N},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(N)},this.getCameraTexture=function(e){return v[e]};let re=null,ie=new sm;ie.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=M[n];o===void 0&&(o=new ap,o.layers.enable(n),o.viewport=new er,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new eu,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},C0=new J,w0=new q;w0.set(-1,0,0,0,1,0,0,0,1);function T0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(C0.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(w0),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,nd(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function E0(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?H(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):H(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var ev=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),tv=null,nv=class{constructor(e={}){let{canvas:t=function(){let e=_t(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:d=!1,powerPreference:f=`default`,failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:g=!1,outputBufferType:x=u}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=a;let C=x,w=new Set([ee,j,k]),T=new Set([u,h,p,b,v,y]),E=new Uint32Array(4),D=new Int32Array(4),O={textures:[],min:[],max:[],resolution:[],intensity:[]},M=null,N=null,te=[],P=[],F=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,ne=!1,L=null,re=null,ie=null,ae=null;this._outputColorSpace=dt;let oe=0,se=0,ce=null,le=-1,ue=null,de=new er,fe=new er,pe=null,me=new Y(0),he=0,ge=t.width,_e=t.height,ve=1,ye=null,be=null,xe=new er(0,0,ge,_e),Se=new er(0,0,ge,_e),Ce=!1,we=new Ec,Te=new tl,Ee=!1,et=!1,tt=new J,nt=new K,rt=new er,it={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},at=!1;function ot(){return ce===null?ve:1}let R=n;function st(e,n){return t.getContext(e,n)}let ct,lt,z,ut,B,V,ft,pt,mt,ht,vt,bt,xt,St,Ct,wt,Tt,Et,en,tn,W,nn,rn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:d,powerPreference:f,failIfMajorPerformanceCaveat:m};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,sn,!1),t.addEventListener(`webglcontextrestored`,cn,!1),t.addEventListener(`webglcontextcreationerror`,ln,!1),R===null){let t=`webgl2`;if((R=st(t,e))===null)throw st(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}an()}catch(e){throw t.removeEventListener(`webglcontextlost`,sn,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,ln,!1),U(`WebGLRenderer: `+e.message),e}function an(){ct=new dh(R),ct.init(),W=new v0(R,ct),lt=new Em(R,ct,e,W),z=new g0(R,ct),lt.reversedDepthBuffer&&g&&z.buffers.depth.setReversed(!0),re=R.createFramebuffer(),ie=R.createFramebuffer(),ae=R.createFramebuffer(),ut=new mh(R),B=new w1,V=new _0(R,ct,z,B,lt,W,ut),ft=new uh(I),pt=new cm(R),nn=new wm(R,pt),mt=new fh(R,pt,ut,nn),ht=new gh(R,mt,pt,nn,ut),Et=new hh(R,lt,V),Ct=new eh(B),vt=new C1(I,ft,ct,lt,nn,Ct),bt=new T0(I,B),xt=new t0,St=new s0(ct),Tt=new Cm(I,ft,z,ht,S,c),wt=new h0(I,ht,lt),rn=new E0(R,ut,lt,z),en=new Tm(R,ct,ut),tn=new ph(R,ct,ut),ut.programs=vt.programs,I.capabilities=lt,I.extensions=ct,I.properties=B,I.renderLists=xt,I.shadowMap=wt,I.state=z,I.info=ut}C!==1009&&(F=new vh(C,t.width,t.height,o,r,i));let on=new S0(I,R);function sn(e){e.preventDefault(),yt(`WebGLRenderer: Context Lost.`),ne=!0}function cn(){yt(`WebGLRenderer: Context Restored.`),ne=!1;let e=ut.autoReset,t=wt.enabled,n=wt.autoUpdate,r=wt.needsUpdate,i=wt.type;an(),ut.autoReset=e,wt.enabled=t,wt.autoUpdate=n,wt.needsUpdate=r,wt.type=i}function ln(e){U(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function G(e){let t=e.target;t.removeEventListener(`dispose`,G),function(e){(function(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){vt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&vt.releaseShaderCache(e)})(e),B.remove(e)}(t)}function un(e,t,n,r){L!==null&&e.isNodeMaterial&&L.setObject(r,e),Ee===!0&&Ct.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,xn(e,t,r),e.side=0,e.needsUpdate=!0,xn(e,t,r),e.side=2):xn(e,t,r)}this.xr=on,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(e){e!==void 0&&e!==ve&&(ve=e,this.setSize(ge,_e,!1))},this.getSize=function(e){return e.set(ge,_e)},this.setSize=function(e,n,r=!0){on.isPresenting?H(`WebGLRenderer: Can't change size while VR device is presenting.`):(ge=e,_e=n,t.width=Math.floor(e*ve),t.height=Math.floor(n*ve),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ge*ve,_e*ve).floor()},this.setDrawingBufferSize=function(e,n,r){ge=e,_e=n,ve=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),F!==null&&F.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)U(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){H(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}F.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(de)},this.getViewport=function(e){return e.copy(xe)},this.setViewport=function(e,t,n,r){e.isVector4?xe.set(e.x,e.y,e.z,e.w):xe.set(e,t,n,r),z.viewport(de.copy(xe).multiplyScalar(ot()).round())},this.getScissor=function(e){return e.copy(Se)},this.setScissor=function(e,t,n,r){e.isVector4?Se.set(e.x,e.y,e.z,e.w):Se.set(e,t,n,r),z.scissor(fe.copy(Se).multiplyScalar(ot()).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(e){z.setScissorTest(Ce=e)},this.setOpaqueSort=function(e){ye=e},this.setTransparentSort=function(e){be=e},this.getClearColor=function(e){return e.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor(...arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ce!==null){let t=ce.texture.format;e=w.has(t)}if(e){let e=ce.texture.type,t=T.has(e),n=Tt.getClearColor(),r=Tt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(E[0]=i,E[1]=a,E[2]=o,E[3]=r,R.clearBufferuiv(R.COLOR,0,E)):(D[0]=i,D[1]=a,D[2]=o,D[3]=r,R.clearBufferiv(R.COLOR,0,D))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),L=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,sn,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,ln,!1),F!==null&&F.dispose(),Tt.dispose(),xt.dispose(),St.dispose(),V.dispose(),B.dispose(),ft.dispose(),ht.dispose(),mt.dispose(),nn.dispose(),rn.dispose(),vt.dispose(),on.dispose(),on.removeEventListener(`sessionstart`,fn),on.removeEventListener(`sessionend`,q),pn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=it);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,c=function(e,t,n,r,i){t.isScene!==!0&&(t=it),V.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=ce===null?I.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:gn.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=ft.get(r.envMap||o,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,g=0;r.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(g=I.toneMapping);let v=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,y=v===void 0?0:v.length,b=B.get(r),x=N.state.lights;if(Ee===!0&&(et===!0||e!==ue)){let t=e===ue&&r.id===le;Ct.setState(r,e,t)}let S=!1,C=!1;r.version===b.__version?b.needsLights&&b.lightsStateVersion!==x.state.version||i.isBatchedMesh&&b.batching===!1||!i.isBatchedMesh&&b.batching===!0||i.isBatchedMesh&&b.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&b.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&b.instancing===!1||!i.isInstancedMesh&&b.instancing===!0||i.isSkinnedMesh&&b.skinning===!1||!i.isSkinnedMesh&&b.skinning===!0||i.isInstancedMesh&&b.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&b.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&b.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&b.instancingMorph===!1&&i.morphTexture!==null?S=!0:b.envMap===u?r.fog===!0&&b.fog!==a||b.numClippingPlanes!==void 0&&(b.numClippingPlanes!==Ct.numPlanes||b.numIntersection!==Ct.numIntersection)?S=!0:b.vertexAlphas===d&&b.vertexTangents===f&&b.morphTargets===p&&b.morphNormals===m&&b.morphColors===h&&b.morphTargetsCount===y&&b.numLightProbeGrids===bn(N.state.lightProbeGridArray)?(b.outputColorSpace!==c||b.toneMapping!==g)&&(C=!0):S=!0:S=!0:(S=!0,b.__version=r.version);let w=b.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=B.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=xn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,c,g):xn(r,t,i),L&&r.isNodeMaterial&&L.onUpdateProgram(r,w,b));let T=!1,E=!1,D=!1,k=w.getUniforms(),j=b.uniforms;if(z.useProgram(w.program)&&(D=E=T=!0),r.id!==le&&(le=r.id,E=!0),T||ue!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(R,`projectionMatrix`,e.projectionMatrix),k.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(R,nt.setFromMatrixPosition(e.matrixWorld)),lt.logarithmicDepthBuffer&&k.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),ue!==e&&(ue=e,D=E=!0)}if(b.needsLights&&(x.state.sunShadowMap.length>0&&k.setValue(R,`sunShadowMap`,x.state.sunShadowMap,V),x.state.directionalShadowMap.length>0&&k.setValue(R,`directionalShadowMap`,x.state.directionalShadowMap,V),x.state.spotShadowMap.length>0&&k.setValue(R,`spotShadowMap`,x.state.spotShadowMap,V),x.state.pointShadowMap.length>0&&k.setValue(R,`pointShadowMap`,x.state.pointShadowMap,V)),i.isSkinnedMesh){k.setOptional(R,i,`bindMatrix`),k.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(R,`boneTexture`,e.boneTexture,V))}i.isBatchedMesh&&(k.setOptional(R,i,`batchingTexture`),k.setValue(R,`batchingTexture`,i._matricesTexture,V),k.setOptional(R,i,`batchingIdTexture`),k.setValue(R,`batchingIdTexture`,i._indirectTexture,V),k.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(R,`batchingColorTexture`,i._colorsTexture,V));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&Et.update(i,n,w),(E||b.receiveShadow!==i.receiveShadow)&&(b.receiveShadow=i.receiveShadow,k.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(tv===null&&(tv=new uc(ev,16,16,A,_),tv.name=`DFG_LUT`,tv.minFilter=s,tv.magFilter=s,tv.wrapS=au,tv.wrapT=au,tv.generateMipmaps=!1,tv.needsUpdate=!0),tv)),E){if(k.setValue(R,`toneMappingExposure`,I.toneMappingExposure),b.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,D),a&&r.fog===!0&&bt.refreshFogUniforms(j,a),bt.refreshMaterialUniforms(j,r,ve,_e,N.state.transmissionRenderTarget[e.id]),b.needsLights&&b.numLightProbeGrids>0){let e=O,t=0;for(let n of N.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}T_.upload(R,Sn(b),j,V)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(T_.upload(R,Sn(b),j,V),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(R,`center`,i.center),k.setValue(R,`modelViewMatrix`,i.modelViewMatrix),k.setValue(R,`normalMatrix`,i.normalMatrix),k.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];rn.update(n,w),rn.bind(n,w)}}return w}(e,t,n,r,i);z.setMaterial(r,o);let l=n.index,u=1;if(r.wireframe===!0){if((l=mt.getWireframeAttribute(n))===void 0)return;u=2}let d=n.drawRange,f=n.attributes.position,p=d.start*u,m=(d.start+d.count)*u;a!==null&&(p=Math.max(p,a.start*u),m=Math.min(m,(a.start+a.count)*u)),l===null?f!=null&&(p=Math.max(p,0),m=Math.min(m,f.count)):(p=Math.max(p,0),m=Math.min(m,l.count));let h=m-p;if(h<0||h===1/0)return;nn.setup(i,r,c,n,l);let g,v=en;if(l!==null&&(g=pt.get(l),(v=tn).setIndex(g)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*ot()),v.setMode(R.LINES)):v.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*ot()),i.isLineSegments?v.setMode(R.LINES):i.isLineLoop?v.setMode(R.LINE_LOOP):v.setMode(R.LINE_STRIP)}else i.isPoints?v.setMode(R.POINTS):i.isSprite&&v.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(ct.get(`WEBGL_multi_draw`))v.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=l?pt.get(l).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),v.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)v.renderInstances(p,h,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);v.renderInstances(p,h,t)}else v.render(p,h)},this.compile=function(e,t,n=null){n===null&&(n=e),L!==null&&L.renderStart(e,t,n),N=St.get(n),N.init(t),P.push(N),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),N.setupLights(),L!==null&&L.updateLights(N.state.lightsArray),et=this.localClippingEnabled,(Ee=Ct.init(this.clippingPlanes,et))===!0&&Ct.setGlobalState(this.clippingPlanes,t),L!==null&&wt.render(N.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];un(o,n,t,e),r.add(o)}else un(i,n,t,e),r.add(i)}}),N=P.pop(),L!==null&&L.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=B.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ct.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let dn=null;function fn(){pn.stop()}function q(){pn.start()}let pn=new sm;function mn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)N.pushLight(e),e.castShadow&&N.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&rt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(tt);let i=ht.update(e),a=e.material;a.visible&&M.push(e,i,a,n,rt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=ht.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),rt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),rt.copy(e.boundingSphere.center)),rt.applyMatrix4(e.matrixWorld).applyMatrix4(tt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&M.push(e,i,c,n,rt.z,s,t)}}else a.visible&&M.push(e,i,a,n,rt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)mn(i[e],t,n,r)}function hn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;N.setupLightsView(n),Ee===!0&&Ct.setGlobalState(I.clippingPlanes,n),r&&z.viewport(de.copy(r)),i.length>0&&vn(i,t,n),a.length>0&&vn(a,t,n),o.length>0&&vn(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function _n(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[r.id]===void 0){let e=ct.has(`EXT_color_buffer_half_float`)||ct.has(`EXT_color_buffer_float`);N.state.transmissionRenderTarget[r.id]=new nr(1,1,{generateMipmaps:!0,type:e?_:u,minFilter:l,samples:Math.max(4,lt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:gn.workingColorSpace})}let a=N.state.transmissionRenderTarget[r.id],o=r.viewport||de;a.setSize(o.z*I.transmissionResolutionScale,o.w*I.transmissionResolutionScale);let s=I.getRenderTarget(),c=I.getActiveCubeFace(),d=I.getActiveMipmapLevel();I.setRenderTarget(a),I.getClearColor(me),(he=I.getClearAlpha())<1&&I.setClearColor(0xffffff,.5),I.clear(),at&&Tt.render(n);let f=I.toneMapping;I.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),N.setupLightsView(r),Ee===!0&&Ct.setGlobalState(I.clippingPlanes,r),vn(e,n,r),V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a),ct.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,yn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a))}I.setRenderTarget(s,c,d),I.setClearColor(me,he),p!==void 0&&(r.viewport=p),I.toneMapping=f}function vn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&yn(o,t,n,s,l,c)}}function yn(e,t,n,r,i,a){L!==null&&i.isNodeMaterial&&L.setObject(e,i),e.onBeforeRender(I,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(I,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,I.renderBufferDirect(n,t,r,i,e,a),i.side=2):I.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(I,t,n,r,i,a)}function bn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function xn(e,t,n){t.isScene!==!0&&(t=it);let r=B.get(e),i=N.state.lights,a=N.state.shadowsArray,o=i.state.version,s=vt.getParameters(e,i.state,a,t,n,N.state.lightProbeGridArray),c=vt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ft.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,G),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Cn(e,s),d}else s.uniforms=vt.getUniforms(e),L!==null&&e.isNodeMaterial&&L.build(e,n,s),e.onBeforeCompile(s,I),d=vt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ct.uniform),Cn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=bn(N.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Sn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=T_.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Cn(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function wn(e){let t=B.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=lt.textureFormatReadable(e.format),t.__typeReadable=lt.textureTypeReadable(e.type)),t}pn.setAnimationLoop(function(e){dn&&dn(e)}),typeof self<`u`&&pn.setContext(self),this.setAnimationLoop=function(e){dn=e,on.setAnimationLoop(e),e===null?pn.stop():pn.start()},on.addEventListener(`sessionstart`,fn),on.addEventListener(`sessionend`,q),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){U(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;L!==null&&L.renderStart(e,t);let n=on.enabled===!0&&on.isPresenting===!0,r=F!==null&&(ce===null||n)&&F.begin(I,ce);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),on.enabled===!0&&on.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(on.cameraAutoUpdate===!0&&on.updateCamera(t),t=on.getCamera()),e.isScene===!0&&e.onBeforeRender(I,e,t,ce),N=St.get(e,P.length),N.init(t),N.state.textureUnits=V.getTextureUnits(),P.push(N),tt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Te.setFromArrayCamera(t):we.setFromProjectionMatrix(tt,gt,t.reversedDepth),et=this.localClippingEnabled,Ee=Ct.init(this.clippingPlanes,et),M=xt.get(e,te.length),M.init(),te.push(M),this.info.render.frame++,on.enabled===!0&&on.isPresenting===!0){let e=I.xr.getDepthSensingMesh();e!==null&&mn(e,t,-1/0,I.sortObjects)}mn(e,t,0,I.sortObjects),M.finish(),L!==null&&L.updateLights(N.state.lightsArray),I.sortObjects===!0&&M.sort(ye,be),(at=on.enabled===!1||on.isPresenting===!1||on.hasDepthSensing()===!1)&&Tt.addToRenderList(M,e),this.info.autoReset===!0&&this.info.reset(),Ee===!0&&Ct.beginShadows();let i=N.state.shadowsArray;if(wt.render(i,e,t),Ee===!0&&Ct.endShadows(),(r&&F.hasRenderPass())===!1){let n=M.opaque,r=M.transmissive;if(N.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)_n(n,r,e,i[t]);at&&Tt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];hn(M,e,n,n.viewport)}}else r.length>0&&_n(n,r,e,t),at&&Tt.render(e),hn(M,e,t)}ce!==null&&se===0&&(V.updateMultisampleRenderTarget(ce),V.updateRenderTargetMipmap(ce)),r&&F.end(I),e.isScene===!0&&e.onAfterRender(I,e,t),nn.resetDefaultState(),le=-1,ue=null,P.pop(),P.length>0?(N=P[P.length-1],V.setTextureUnits(N.state.textureUnits),Ee===!0&&Ct.setGlobalState(I.clippingPlanes,N.state.camera)):N=null,te.pop(),M=te.length>0?te[te.length-1]:null,L!==null&&L.renderEnd()},this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return se},this.getRenderTarget=function(){return ce},this.setRenderTargetTextures=function(e,t,n){let r=B.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ce=e,oe=t,se=n;let r=null,i=!1,a=!1;if(e){let o=B.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),de.copy(e.viewport),fe.copy(e.scissor),pe=e.scissorTest,z.viewport(de),z.scissor(fe),z.setScissorTest(pe),le=-1;return}if(o.__webglFramebuffer===void 0)V.setupRenderTarget(e);else if(o.__hasExternalTextures)V.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);V.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&V.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,de.copy(e.viewport),fe.copy(e.scissor),pe=e.scissorTest}else de.copy(xe).multiplyScalar(ve).round(),fe.copy(Se).multiplyScalar(ve).round(),pe=Ce;if(n!==0&&(r=re),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(de),z.scissor(fe),z.setScissorTest(pe),i){let r=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=B.get(e.textures[r]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}le=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=z.getBoundFramebuffer(R.READ_FRAMEBUFFER);z.bindFramebuffer(R.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=wn(o);if(u.__formatReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,W.convert(c),W.convert(l),a)}finally{z.bindFramebuffer(R.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=z.getBoundFramebuffer(R.READ_FRAMEBUFFER);z.bindFramebuffer(R.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let f=wn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,p),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,W.convert(u),W.convert(d),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),z.bindFramebuffer(R.READ_FRAMEBUFFER,o);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,p),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(p),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;V.setTexture2D(e,0),z.activeTexture(R.TEXTURE0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=W.convert(t.format),_=W.convert(t.type),v;t.isData3DTexture?(V.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(V.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(V.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,ie),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,ae);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&V.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?V.setTextureCube(e,0):e.isData3DTexture?V.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?V.setTexture2DArray(e,0):V.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){oe=0,se=0,ce=null,z.reset(),nn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return gt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=gn._getDrawingBufferColorSpace(e),t.unpackColorSpace=gn._getUnpackColorSpace()}};function rv(e,t){let n=0x811c9dc5;for(let r of`${e}:${t}`)n=Math.imul(n^r.codePointAt(0),16777619);return()=>{n=n+0x6d2b79f5|0;let e=Math.imul(n^n>>>15,n|1);return(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function iv(e,t){let n=0;for(let t of e)n=Math.max(n,Math.abs(t));let r=new Float32Array(e.length);for(let i=0;i<e.length;i++)r[i]=e[i]/(n||1)*t;return r}function av(e,t,n){let r=Math.exp(-Math.PI*n/e),i=2*r*Math.cos(2*Math.PI*t/e),a=-r*r,o=0,s=0;return e=>{let t=e*(1-r)+i*o+a*s;return s=o,o=t,t}}function*ov(e){let t=rv(1,`babble`),n=new Float32Array(e*7);for(let r=0;r<520;r++){r%100==99&&(yield);let i=Math.floor(t()*n.length),a=Math.floor(e*(.09+t()*.2)),o=95+t()*190,s=av(e,320+t()*550,90),c=av(e,950+t()*1500,140),l=.25+t()**2*.75,u=(t()-.5)*.25,d=0;for(let r=0;r<a;r++){let f=r/a;d+=o*(1+u*f)/e;let p=d%1*2-1+(t()-.5)*.3;n[(i+r)%n.length]+=(s(p)+.6*c(p))*l*Math.sin(Math.PI*f)**2}}return iv(n,.8)}function sv(e,t,n,r,i,a,o){let s=Math.floor(n*t),c=Math.floor(r*t),l=0;for(let n=0;n<c;n++){let r=n/c;l+=(i+(a-i)*r)/t;let u=Math.min(1,n/(t*.006))*(1-r)**.7;e[(s+n)%e.length]+=Math.sin(2*Math.PI*l)*u*o}}function cv(e,t=rv(1,`impulse`)){let n=new Float32Array(Math.round(e*.9)),r=0;for(let i=0;i<n.length;i++)r+=(t()*2-1-r)*.45,n[i]=r*Math.exp(-i/(e*.2));for(let[t,r]of[[.011,.9],[.019,.7],[.033,.55],[.047,.4]])n[Math.round(t*e)]+=r;return n}var lv=[38,[53,57,60,64]],uv=[34,[53,57,58,62]],dv=[36,[52,55,57,60]],fv=[43,[53,57,58,62]],pv=[33,[52,55,57,60]],mv=[41,[52,55,57,60]],hv=[36,[52,55,58,62]],gv=[33,[49,55,57,61]],_v=[36,[53,55,58,62]],vv=[lv,lv,uv,dv,fv,pv,uv,hv],yv=[fv,hv,mv,uv,fv,gv,lv,lv],bv={bpm:108,parts:[{chords:vv,drums:1,bass:!1,keys:.25,lead:0},{chords:vv,drums:2,bass:!0,keys:.45,lead:0},{chords:yv,drums:2,bass:!0,keys:.3,lead:.4},{chords:vv,drums:2,bass:!0,keys:.55,lead:.2},{chords:yv,drums:0,bass:!0,keys:.2,lead:.3}]},xv=[[[0,69,3],[3,72,3],[6,77,6],[12,76,2],[14,72,2]],[[0,76,4],[4,72,4],[8,69,7]],[[0,69,3],[3,70,3],[6,74,6],[12,77,2],[14,81,2]],[[0,79,8],[8,77,2],[10,74,6]],[[0,69,3],[3,72,3],[6,77,6],[12,76,2],[14,77,2]],[[0,76,4],[4,79,4],[8,73,8]],[[0,77,3],[3,76,3],[6,74,6],[12,72,2],[14,69,2]],[[0,74,6],[6,76,2],[8,79,8]]],Sv=[[[0,74,8],[8,77,8]],[[0,76,8],[8,79,8]],[[0,77,8],[8,81,8]],[[0,79,12],[12,81,2],[14,82,2]],[[0,81,12]],[[0,77,6],[8,74,6]],[[0,74,4],[4,77,4],[8,81,4],[12,82,4]],[[0,84,14]]],Cv=[uv,pv,fv,_v,uv,gv,lv,_v],wv={bpm:94,sections:[{bars:2,chords:Cv,melody:null,drums:0,bass:!1,arpeggio:!0},{bars:8,chords:Cv,melody:xv,drums:1,bass:!0,arpeggio:!1},{bars:8,chords:Cv,melody:xv,drums:1,bass:!0,arpeggio:!0},{bars:8,chords:[lv,pv,uv,_v,mv,uv,fv,_v],melody:Sv,drums:2,bass:!0,arpeggio:!0},{bars:8,chords:Cv,melody:xv,drums:1,bass:!0,arpeggio:!0,double:!0},{bars:4,chords:[fv,pv,uv,_v],melody:null,drums:0,bass:!0,arpeggio:!1}]},Tv=e=>440*2**((e-69)/12);function Ev(e){let t=new GainNode(e,{gain:0});t.connect(e.destination);let n=new WaveShaperNode(e,{curve:Float32Array.from({length:2049},(e,t)=>{let n=(t-1024)/1024,r=Math.abs(n);return Math.sign(n)*(r<.7?r:.7+.23*Math.tanh((r-.7)/.23))})});n.connect(t);let r=new DynamicsCompressorNode(e,{threshold:-8,knee:6,ratio:8,attack:.004,release:.2}),i=new GainNode(e,{gain:.68});r.connect(i).connect(n);let a=function(e,t,n){let r=rv(1,n);return Float32Array.from({length:Math.round(e*t)},()=>r()*2-1)}(e.sampleRate,3,`noise`),o=new AudioBuffer({length:a.length,sampleRate:e.sampleRate});o.copyToChannel(a,0);let s=new GainNode(e,{gain:1});s.connect(r);let c=new BiquadFilterNode(e,{type:`lowpass`,frequency:4200,Q:.7});return c.connect(s),{compressor:r,musicBus:s,noise:o,music:function(e,t,n){let r=[],i=[],a=(t,n,a=0)=>{let o=new OscillatorNode(e,{type:t,detune:a}),s=new GainNode(e,{gain:0});return o.connect(s).connect(n),o.start(),r.push(s.gain),i.push(o.frequency),{pitch:o.frequency,gain:s.gain}},o=(n,r,i=.7)=>{let a=new BiquadFilterNode(e,{type:n,frequency:r,Q:i});return a.connect(t),a},s=o(`lowpass`,1500),c=[-7,5,-4,8].map(e=>a(`triangle`,s,e)),l=a(`sawtooth`,o(`lowpass`,320,1.2)),u=new DelayNode(e,{delayTime:.42}),d=new GainNode(e,{gain:.32}),f=new GainNode(e);f.connect(t),f.connect(u).connect(d).connect(u),u.connect(t);let p=a(`sine`,f),m=a(`sine`,f),h=a(`triangle`,f),g=a(`sine`,t),_=new BiquadFilterNode(e,{type:`lowpass`,frequency:2300,Q:.9});_.connect(f);let v=a(`square`,_),y=a(`triangle`,_,9),b=(t,i)=>{let a=new AudioBufferSourceNode(e,{buffer:n,loop:!0}),s=new GainNode(e,{gain:0});return a.connect(s).connect(o(t,i)),a.start(0,r.length%2),r.push(s.gain),s.gain},x=b(`highpass`,7500),S=b(`bandpass`,1800),C=(e,t,n,r,i)=>{e.setTargetAtTime(n,t,r/3),e.setTargetAtTime(0,t+r,i)},w=(e,t,n,r,i,a)=>{e.pitch.setValueAtTime(Tv(t),n),C(e.gain,n,r,i,a)},T=null,E=0,D=0;function O(e,t){let{bpm:n,parts:r}=bv,i=15/n,a=Math.floor(e/16),o=e%16,s=r[Math.floor(a/8)%r.length],[u,d]=s.chords[a%8];if(o===0&&c.forEach((e,n)=>{e.pitch.setValueAtTime(Tv(d[n]),t),e.gain.setTargetAtTime(.07,t,.35),e.gain.setTargetAtTime(.025,t+i*13,.3)}),s.bass&&[0,3,6,10,14].includes(o)&&w(l,o===6||o===14?u+12:u,t,.2,.012,i*1.3),s.drums>0&&(o%4==0&&(s.drums===2||o%8==0)&&(g.pitch.setValueAtTime(125,t),g.pitch.setTargetAtTime(46,t+.005,.035),C(g.gain,t,.42,.005,.09)),o%2==0&&C(x,t,o%4==2?.09:.04,.003,.025),s.drums===2&&(o===4||o===12)&&C(S,t,.2,.004,.06)),o%2==0){let e=rv(a,`race${o}`);if(e()<s.keys){let n=d[Math.floor(e()*4)]+12;w(p,n,t,.11,.008,.22),w(m,n+12,t,.025,.008,.12)}o%4==0&&e()<s.lead&&w(h,d[Math.floor(e()*4)]+24,t,.06,.04,i*3)}}let k=(e,t,n,r,i)=>{e.pitch.setValueAtTime(Tv(t),n),e.gain.setTargetAtTime(r,n,.006),e.gain.setTargetAtTime(r*.6,n+.03,.25),e.gain.setTargetAtTime(0,n+i*.88,.04)};function A(e,t){let{bpm:n,sections:r}=wv,i=15/n,a=r.reduce((e,t)=>e+t.bars,0),o=Math.floor(e/16)%a,s=e%16,u=0;for(;o>=r[u].bars;)o-=r[u++].bars;let d=r[u],[f,_]=d.chords[o%d.chords.length],b=t+s%2*i*.18,T=o===d.bars-1,E=d.drums===0&&!d.bass;if(d.drums===0&&s===0?c.forEach((e,n)=>{e.pitch.setValueAtTime(Tv(_[n]),t),e.gain.setTargetAtTime(.06,t,.25),e.gain.setTargetAtTime(.03,t+i*13,.2)}):d.drums>0&&(s===0||s===7)&&c.forEach((e,n)=>{e.pitch.setValueAtTime(Tv(_[n]),t),C(e.gain,t,.075,.015,i*1.8)}),d.bass){let e=[0,3,6,8,11,14].indexOf(s);d.drums===0?s===0&&w(l,f,t,.16,.06,i*8):e>=0&&w(l,f+[0,0,12,0,7,12][e],b,.24,.01,i*1.2)}(d.drums===2?[0,4,8,12]:d.drums===1?[0,7,10]:E?[0,8]:[]).includes(s)&&(g.pitch.setValueAtTime(130,t),g.pitch.setTargetAtTime(47,t+.005,.035),C(g.gain,t,E||s===7?.25:.46,.005,.1));let D=T&&s>=12;if((d.drums>0||E)&&(s===4||s===12)?C(S,t,E?.12:.26,.004,.07):D&&C(S,b,.07+(s-12)*.05,.003,.04),d.drums>0&&(s%2==0||d.drums===2||s===15)?C(x,b,s%4==2?.1:s%2?.025:.05,.003,.022):E&&s%2==0&&C(x,b,s%4==2?.07:.04,.003,.022),d.arpeggio&&s%2==0){let e=_[[0,1,2,3,2,1,2,3][s/2]]+12;w(p,e,t,d.melody?.045:.09,.006,.12),w(m,e+12,t,.012,.006,.08)}let O=(d.melody?.[o]??(d.drums===0&&d.bass&&o<2?xv[o]:null))?.find(([e])=>e===s);if(!O)return;let[,A,j]=O;if(!d.melody)return k(p,A,b,.09,j*i);k(v,A,b,.05,j*i),k(y,A,b,.12,j*i),d.double&&k(h,A+12,b,.035,j*i)}return{update(t){let n=e.currentTime;if(t!==T){for(let e of i)e.cancelScheduledValues(n);for(let e of r)e.cancelScheduledValues(n),e.setTargetAtTime(0,n,.1);D=n+(T===null?.05:.35),T=t,E=0}for(D<n&&(D=n+.05);D<n+2;)t===`race`?O(E++,D):A(E++,D),D+=15/(t===`race`?bv:wv).bpm}}}(e,c,o),setLevel(n){let r=e.currentTime;t.gain.cancelScheduledValues(r),t.gain.setValueAtTime(t.gain.value,r),t.gain.linearRampToValueAtTime(n,r+.05)}}}function ey(e){return Math.atan2(2*(e.x*e.z+e.w*e.y),1-2*(e.x*e.x+e.y*e.y))}function ty(e){return Math.atan2(Math.sin(e),Math.cos(e))}var ny={shibuya:23948246,gwanghwamun:25095813},ry=/^data\/gwanghwamun\/.+\.(glb|json)$/,iy=0,ay=1,oy=null;async function sy(e){let t=await fetch(`/opus-race/`+e);if(!t.ok)throw Error(`${e}: HTTP ${t.status}`);let n=new TransformStream({transform(e,t){iy+=e.byteLength,oy?.(Math.min(iy/ay,1)),t.enqueue(e)}}),r=ry.test(e)?t.body.pipeThrough(new DecompressionStream(`gzip`)):t.body;return new Response(r.pipeThrough(n),{headers:t.headers})}var cy={dusk:!1},ly=`
vec3 duskSky(vec3 d) {
  float up = max(d.y, 0.), west = pow(clamp(.5 - .5 * d.x / max(length(d.xz), 1e-4), 0., 1.), 2.2);
  vec3 rim = mix(vec3(.43, .54, .66), vec3(1.25, .86, .58), west);
  vec3 middle = mix(vec3(.120, .225, .38), vec3(.29, .37, .52), west);
  vec3 zenith = vec3(.030, .064, .130);
  return mix(mix(rim, middle, 1. - exp(-up * 9.)), zenith, 1. - exp(-up * 1.9));
}
/** 그쪽 지평선의 빛에 물든 공기. */
vec3 duskHaze(vec3 d) { return duskSky(normalize(vec3(d.x, .05 * length(d.xz), d.z))) * .52; }
/** 거리 far(m)의 물체가 공기에 묻히는 비율. */
float duskFade(float far) { return 1. - exp(-pow(far / 1500., 1.2)); }
`,uy={uLightMap:{value:null},uLightRect:{value:new er},uShadeMap:{value:null},uCarPosition:{value:Array.from({length:6},()=>new er(0,-1e4,0,0))},uCarForward:{value:Array.from({length:6},()=>new er(0,0,-1,0))},uCarBody:{value:Array.from({length:6},()=>new er)},uTime:{value:0},uShoulder:{value:.75},uRain:{value:1}},dy=`
uniform sampler2D uLightMap;
uniform vec4 uLightRect;
uniform vec4 uCarPosition[6];
uniform vec4 uCarForward[6];
uniform vec4 uCarBody[6];
uniform float uTime;
#ifdef DUSK
uniform float uShoulder;
uniform float uRain;
#endif

float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 hash32(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}

/** 거리의 빛. 법선 쪽으로 조금 옮겨 읽어, 밝은 가게를 향한 면이 더 밝다. */
vec3 streetIrradiance(vec3 p, vec3 n) {
  vec4 s = textureLod(uLightMap, (p.xz + n.xz * 2.4 - uLightRect.xy) * uLightRect.zw, 0.);
  float h = max(p.y - s.a, 0.);
#ifdef DUSK
  float fade = exp(-max(h - 4., 0.) / 3.4);
#else
  float fade = exp(-max(h - 3.5, 0.) / 7.);
#endif
  return s.rgb * fade * mix(.62, 1., clamp(n.y * .5 + .5, 0., 1.));
}

#ifdef DUSK
uniform sampler2D uShadeMap;
${ly}
/** 지면에서는 구운 그늘을 읽고, 선 면은 밑동이 어둡다. */
float contactShade(vec3 p, vec3 n) {
  vec2 at = (p.xz - uLightRect.xy) * uLightRect.zw;
  float h = p.y - textureLod(uLightMap, at, 0.).a;
  float lying = mix(1., textureLod(uShadeMap, at, 0.).r, smoothstep(.5, .15, abs(h)));
  return mix(mix(.55, 1., smoothstep(-.1, 1.3, h)), lying, smoothstep(.4, .8, n.y));
}
#endif

/** 차 여섯 대의 전조등(하향등)과 후미등. shade에는 차 밑의 그늘이 곱해진다. */
vec3 carIrradiance(vec3 p, vec3 n, inout float shade) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < 6; i++) {
    vec4 c = uCarPosition[i], f = uCarForward[i];
    vec3 r = p - c.xyz;
    // 하향등은 위로 가지 않고 50m 너머에서는 보이지 않는다.
    float far2 = dot(r, r);
    if (far2 > 2500. || abs(r.y) > 5.) continue;
    float ahead = dot(r, f.xyz);
    vec3 rightward = normalize(vec3(-f.z, 0., f.x));
    float side = dot(r, rightward);
    float up = r.y - ahead * f.y;
    // 차체 밑의 부드러운 그늘과, 타이어 네 개가 닿는 자리의 짙은 그늘. 차 자신의 옆면은 어두워지지 않는다.
    if (far2 < 20.) {
      vec4 b = uCarBody[i];
      vec2 at = abs(vec2(side, ahead)), q = at - b.wz + .2, w = abs(at - b.yx) - vec2(.1, .1);
      float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
      float level = smoothstep(.2, .7, abs(n.y));
      shade *= mix(1., mix(.05, 1., smoothstep(-.3, .95, edge)), level * smoothstep(.6, .15, abs(up)));
      shade *= mix(1., mix(.08, 1., smoothstep(0., .32, length(max(w, 0.)))), level * smoothstep(.2, .08, abs(up)));
    }
    // 자기 범퍼는 비추지 않는다. 앞 끝은 가장 긴 차가 2.49m이고 바닥에서 0.14m 넘게 떠 있다.
    if (c.w > 0. && ahead > (up > .12 ? 2.55 : 2.) && abs(side) < ahead * 1.2 + 2.) {
      float d = ahead - 2.1;
      for (int k = -1; k <= 1; k += 2) {
        vec3 l = vec3(side - float(k) * .68, up - .68, d);
        float dist2 = dot(l, l) + .4;
        float inv = inversesqrt(dist2);
        float yaw = l.x / (d + .6), pitch = l.y / (d + .6);
        // 하향등: 수평선 바로 아래가 가장 밝고 그 위는 급히 어두워진다. 왼쪽 통행이라 왼쪽 끝이 조금 올라간다.
        float cut = -.012 + .03 * smoothstep(0., .25, -yaw);
        float beam = exp(-yaw * yaw * 7.) * mix(.008, 1., smoothstep(cut + .02, cut - .012, pitch)) * exp(-max(-pitch - .03, 0.) * 4.2);
        vec3 toLamp = -(rightward * l.x + vec3(0., l.y, 0.) + f.xyz * d) * inv;
        // 노면은 거의 스치듯 비추므로 람베르트로는 너무 어둡다. 거친 아스팔트와 도색의 되비침을 근사한다.
        float facing = max(dot(n, toLamp), 0.);
        // 바짝 붙은 뒤차의 빛에 앞차 범퍼가 하얗게 날아가지 않도록 선 면의 빛은 어느 밝기부터 눌러 준다.
        float near = 420. * facing / dist2;
        near /= 1. + near * beam * mix(1.5, .1, smoothstep(30., 400., dist2));
        sum += vec3(1., .95, .86) * beam * c.w * mix(near, 3400. * sqrt(facing) / (dist2 + 45.), smoothstep(.5, .9, n.y));
      }
    }
    if (ahead < -1.9 && far2 < 200.) {
      vec3 l = vec3(max(abs(side) - .65, 0.), up - .85, ahead + 2.1);
      float dist2 = dot(l, l) + .25;
      vec3 toLamp = normalize(-(rightward * sign(side) * l.x + vec3(0., l.y, 0.) + f.xyz * l.z));
      sum += vec3(1., .045, .02) * f.w * 1.6 * smoothstep(1.9, 3.4, -ahead) / dist2 * max(dot(n, toLamp), .0);
    }
  }
  return sum;
}
`,fy=`
float band(float x, float a, float b, float w) { return clamp((min(x + w * .5, b) - max(x - w * .5, a)) / w, 0., 1.); }
`;function py(e,t){let{key:n,uniforms:r,vertexHead:i=``,vertexNormal:a=``,vertexMain:o=``,fragmentHead:s=``,surface:c=``,light:l=``,street:u=1}=t,{dusk:d}=cy;return e.onBeforeCompile=e=>{Object.assign(e.uniforms,uy,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vNightPosition;
varying vec3 vNightNormal;
${i}`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
${a}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
${o}`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vec4 nightPosition = vec4(transformed, 1.);
        vec3 nightN = objectNormal;
        #ifdef USE_INSTANCING
          nightPosition = instanceMatrix * nightPosition;
          nightN = mat3(instanceMatrix) * nightN;
        #endif
        vNightPosition = (modelMatrix * nightPosition).xyz;
        vNightNormal = normalize(mat3(modelMatrix) * nightN);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vNightPosition;
varying vec3 vNightNormal;
${d?`#define DUSK
`:``}${dy}
${s}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
        float nightRoughness = roughnessFactor;
        vec3 nightNormal = inverseTransformDirection(normal, viewMatrix);
        vec3 nightGlow = vec3(0.);
        float nightShade = 1.;
        ${c}
        roughnessFactor = nightRoughness;
        ${c.includes(`nightNormal`)?`normal = normalize((viewMatrix * vec4(nightNormal, 0.)).xyz);`:``}
        totalEmissiveRadiance += nightGlow;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
        {
          ${d?`nightShade *= contactShade(vNightPosition, nightNormal);`:``}
          vec3 carLight = carIrradiance(vNightPosition, nightNormal, nightShade);
          reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * (streetIrradiance(vNightPosition, nightNormal) * ${u.toFixed(2)} + carLight);
          reflectedLight.indirectDiffuse *= nightShade;
        }
        ${l}`),d&&(e.fragmentShader=e.fragmentShader.replace(`#include <fog_fragment>`,`
        // MSAA는 톤매핑 전의 값을 평균한다. 흰색을 훌쩍 넘는 빛은 화소의 4분의 1만 덮어도 하얘져 가장자리가 계단지므로, 넘는 만큼 눌러 상한에 가깝게 한다. 빛무리처럼 거의 투명한 것은 더해지는 양으로 잰다.
        // 눌린 세기는 불투명한 것의 알파(1 + 넘친 양)에 실어, 후처리가 번짐에만 쓴다.
        float nightOver = 0.;
        {
          float peak = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)) * gl_FragColor.a, over = peak - 1.;
          if (over > 0.) { gl_FragColor.rgb *= (1. + over / (1. + over * uShoulder)) / peak; nightOver = min(over, 80.); }
        }
        #ifdef USE_FOG
          vec3 nightRay = vNightPosition - cameraPosition;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, duskHaze(nightRay), duskFade(length(nightRay)));
        #endif
        #ifdef OPAQUE
          gl_FragColor.a = 1. + nightOver;
        #endif`))},e.customProgramCacheKey=()=>`night-${n}${d?`-dusk`:``}`,e.name||=n,e.needsUpdate=!0,e}async function my(e){let t=e.getContext(),n=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);t.flush();do await new Promise(e=>setTimeout(e));while(t.clientWaitSync(n,0,0)===t.TIMEOUT_EXPIRED);t.deleteSync(n)}var hy=[];async function gy(e,{srgb:t=!1,repeat:n=!1,folder:r=`textures`}={}){let i=new En(await createImageBitmap(await(await sy(`${r}/${e}`)).blob(),{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}));return i.flipY=!1,t&&(i.colorSpace=dt),n&&(i.wrapS=i.wrapT=as),i.anisotropy=e===`signs.webp`?16:8,i.needsUpdate=!0,hy.push(i),i}async function _y(e,t){let n=await createImageBitmap(await(await sy(`textures/${e}`)).blob(),{premultiplyAlpha:`none`,colorSpaceConversion:`none`}),r=n.width,i=document.createElement(`canvas`);i.width=r,i.height=n.height;let a=i.getContext(`2d`,{willReadFrequently:!0});a.drawImage(n,0,0);let o=new rr(new Uint8Array(a.getImageData(0,0,r,n.height).data.buffer),r,r,n.height/r);return o.colorSpace=t?dt:``,o.wrapS=o.wrapT=as,o.magFilter=s,o.minFilter=l,o.generateMipmaps=!0,o.anisotropy=8,o.needsUpdate=!0,o}var vy=[[[70,-281],[65,-194],[56,-73],[53,-40],[52,-13],[54,18],[60,80],[70,150],[84,230]],[[106,156],[86,108],[72,59],[64,18],[61,-14],[62,-40],[64,-73],[73,-194],[78,-281]]];function yy(e,t){let n=new Sc(e,t,11*vy.length);n.name=`trains`,n.frustumCulled=!1,n.layers.enable(1);let r=vy.map(e=>new fu(e.map(([e,t])=>new K(e,7.35,t)))),i=r.map(e=>e.getLength()),a=new K,o=new K,s=new K(0,1,0),c=new J,l=new J().makeScale(0,0,0);return{mesh:n,update(e){r.forEach((t,r)=>{let u=i[r]+220,d=(e+14+r*21)%34/34*14*34-(476-u)*.3;for(let e=0;e<11;e++){let u=(d-e*20)/i[r],f=(d-(e+.98)*20)/i[r];f<=0||u>=1?n.setMatrixAt(r*11+e,l):(t.getPointAt(u,a),t.getPointAt(f,o),c.lookAt(a,o,s).setPosition((a.x+o.x)/2,(a.y+o.y)/2,(a.z+o.z)/2),n.setMatrixAt(r*11+e,c))}}),n.instanceMatrix.needsUpdate=!0}}}var by={creta:{id:`creta`,displayName:`크레타`,powertrain:`combustion`,length:4.3,width:1.79,height:1.635,wheelbase:2.61,trackWidth:1.527,wheelRadius:.342,mass:1357,centerOfMassHeight:.6,frontWeightRatio:.6,frontDriveRatio:1,maxPower:84e3,maxDriveForce:3700,maxBrakeForce:15e3,maxSteerAngle:.6,dragArea:.85,maxSpeed:170/3.6},elantran:{id:`elantran`,displayName:`아반떼 N`,powertrain:`combustion`,length:4.71,width:1.825,height:1.415,wheelbase:2.72,trackWidth:1.555,wheelRadius:.328,mass:1595,centerOfMassHeight:.5,frontWeightRatio:.63,frontDriveRatio:1,maxPower:206e3,maxDriveForce:11500,maxBrakeForce:18e3,maxSteerAngle:.6,dragArea:.68,maxSpeed:250/3.6},ioniq5n:{id:`ioniq5n`,displayName:`아이오닉 5 N NPX1`,powertrain:`electric`,length:4.83,width:2.01,height:1.585,wheelbase:3,trackWidth:1.701,wheelRadius:.38,mass:2305,centerOfMassHeight:.52,frontWeightRatio:.5,frontDriveRatio:.35,maxPower:448e3,maxDriveForce:21e3,maxBrakeForce:26e3,maxSteerAngle:.6,dragArea:.85,maxSpeed:260/3.6},kona:{id:`kona`,displayName:`코나 일렉트릭`,powertrain:`electric`,length:4.355,width:1.825,height:1.575,wheelbase:2.66,trackWidth:1.587,wheelRadius:.37,mass:1848,centerOfMassHeight:.56,frontWeightRatio:.57,frontDriveRatio:1,maxPower:16e4,maxDriveForce:7800,maxBrakeForce:2e4,maxSteerAngle:.6,dragArea:.7,maxSpeed:172/3.6},ioniq6:{id:`ioniq6`,displayName:`아이오닉 6`,powertrain:`electric`,length:4.855,width:1.88,height:1.495,wheelbase:2.949,trackWidth:1.617,wheelRadius:.343,mass:2130,centerOfMassHeight:.5,frontWeightRatio:.5,frontDriveRatio:.35,maxPower:239e3,maxDriveForce:15e3,maxBrakeForce:24e3,maxSteerAngle:.6,dragArea:.49,maxSpeed:185/3.6}},xy=e=>Math.min(1,Math.max(0,e)),Sy=(e,t,n)=>{let r=xy((n-e)/(t-e));return r*r*(3-2*r)},Cy=e=>by[e].powertrain===`electric`,wy={ioniq5n:{reduction:10.6,whine:[95,3],whineLevel:1,hum:[55,.75],humGain:[.08,.17,.04],cutoff:[900,3600],regen:[110,4],regenLevel:.11,other:[70,3],otherLevel:1},kona:{reduction:10.2,whine:[62,4.5],whineLevel:.75,hum:[41,1],humGain:[.03,.05,.02],cutoff:[700,1700],regen:[180,6],regenLevel:.11,other:[70,4.5],otherLevel:1},ioniq6:{reduction:10.117873,whine:[52,2.5],whineLevel:.5,hum:[34,.6],humGain:[.025,.035,.015],cutoff:[520,1100],regen:[130,3],regenLevel:.08,other:[55,2.2],otherLevel:.6}};function Ty(e,t){return Math.abs(t)/(2*Math.PI*by[e].wheelRadius)*wy[e].reduction}function Ey(e,{speed:t,throttle:n,brake:r,reversing:i}){let a=Math.abs(t),o=Ty(e,t),s=wy[e],c=e===`ioniq5n`,l=Sy(0,4,a),[u,d,f]=s.humGain;return{whineHz:s.whine[0]+o*s.whine[1],whineGain:s.whineLevel*((.03+.09*Sy(0,30,a))*l+.14*n),secondHz:142+o*4.5,secondGain:c?.02*l+.09*n:0,humHz:s.hum[0]+o*s.hum[1],humGain:u+d*n+f*l,cutoff:s.cutoff[0]+s.cutoff[1]*n+18*a,regenHz:s.regen[0]+o*s.regen[1],regenGain:!i&&a>1?s.regenLevel*r*Sy(1,10,a):0}}function e2(e,t){let{other:n,otherLevel:r}=wy[e];return{hz:n[0]+Ty(e,t)*n[1],level:r}}var t2=({speed:e,throttle:t,reversing:n})=>n&&(Math.abs(e)>.2||t>0),n2={creta:{idle:750,launch:2300,up:2600,upLoad:2400,down:1400,downLoad:400,gears:[2.2,3.4,4.7,6.1,7.6,9.2]},elantran:{idle:950,launch:3600,up:3600,upLoad:3100,down:2500,downLoad:200,gears:[2.6,4,5.5,7.1,8.8,10.6]}};function r2(){let e=0,t=-1/0;return(n,r,i,a)=>{let{idle:o,launch:s,up:c,upLoad:l,down:u,downLoad:d,gears:f}=n2[n],p=Math.abs(i),m=e=>p/f[e]*1e3;e=Math.min(e,f.length-1);let h=0;(r<t||r-t>=.35)&&(e<f.length-1&&a>.2&&m(e)>c+l*a?h=1:e>0&&m(e)<u+d*a&&(h=-1),h&&(e+=h,t=r));let g=o+(s-o)*a;return{rpm:Math.max(o,m(e),e===0?g:0),gear:e,shifted:h}}}function i2(e,t,n){let r=e===`elantran`,i=xy(t/6500);return{cycleHz:t/120,gain:(r?.19:.11)+(r?.13:.06)*i+(r?.19:.11)*n,cutoff:(r?700:260)+(r?2600:700)*n+(r?2200:800)*i,resonanceHz:r?520:190,roarHz:(r?900:420)+t*(r?.32:.12),roarGain:(r?.07:.045)+(r?.2:.09)*n*(.3+.7*i)}}function a2(e,t,n,r){let i=n.x-e.x,a=n.z-e.z,o=Math.hypot(i,a),s=i*Math.cos(t)-a*Math.sin(t);return{distance:o,pan:Math.max(-.9,Math.min(.9,s/(o+3))),gain:1/(1+(o/r)**2)}}var o2=e=>343/(343-Math.max(-80,Math.min(80,e))),s2=e=>1-Sy(6,20,e),c2=({x:e,z:t})=>.08+.92/(1+(Math.hypot(e,t)/75)**2.4),l2={ioniq5n:{whine:[1,.5,.35,.25,.15],hum:[1,.6,.45,.3,.2],other:[1,.6,.4,.25]},kona:{whine:[1,.08,.12],hum:[1,.2],other:[1,.15,.1]},ioniq6:{whine:[1,.03],hum:[1,.1],other:[1,.05]}},u2={creta:[0,.15,0,1,0,.1,0,.75,0,0,0,.4,0,0,0,.2],elantran:[0,.45,.2,1,.25,.7,.15,.9,.1,.45,.1,.65,0,.3,0,.45,0,.2,0,.3,0,.12,0,.18]},d2=16e3,f2=function*(){let e=yield*ov(d2);yield;let t=function(e){let t=new Float32Array(e*24);for(let n=0;n<12;n+=2)sv(t,e,n,.14,2900,2100,.7),sv(t,e,n+.22,.14,2900,2100,.7),sv(t,e,n+1,.16,1250,1230,.8),sv(t,e,n+1.2,.3,1e3,985,.8);return iv(t,.8)}(d2);return yield,{murmur:e,signal:t,splash:function(e){let t=rv(1,`splash`),n=new Float32Array(e*3);for(let r=0;r<700;r++){let r=Math.floor(t()*n.length),i=Math.floor(e*(.004+t()*.02)),a=.1+t()**3*.9,o=0;for(let e=0;e<i;e++){let s=t()*2-1;o+=(s-o)*.35,n[(r+e)%n.length]+=(s-o)*a*Math.exp(-5*e/i)}}return iv(n,.9)}(48e3)}}(),p2;function m2(){if(!p2){let e=f2.next();e.done&&(p2=e.value)}return p2}function h2(e,t,n,r=Ev(e)){let{compressor:i,noise:a,music:o}=r,s=e.sampleRate,c=new Map,l=(t,n,r=.05)=>{let i=c.get(t);i!==void 0&&Math.abs(i-n)<=Math.abs(i)*.003+1e-5||(c.set(t,n),t.setTargetAtTime(n,e.currentTime,r))},u=(t=0,n)=>{let r=new GainNode(e,{gain:t});return n&&r.connect(n),r},d=(t,n,r,i=.7)=>{let a=new BiquadFilterNode(e,{type:t,frequency:n,Q:i});return a.connect(r),a},f=(e,t=s)=>{let n=new AudioBuffer({length:e.length,sampleRate:t});return n.copyToChannel(e,0),n},p=(t,n,r=0)=>{let i=new AudioBufferSourceNode(e,{buffer:t,loop:!0});return i.connect(n),i.start(0,r),i},m=(t,n=`sine`,r=100)=>{let i=new OscillatorNode(e,{type:n,frequency:r});return i.connect(t),i.start(),i},h=t=>e.createPeriodicWave(new Float32Array(t.length+1),Float32Array.from([0,...t])),g={ioniq5n:{whine:h(l2.ioniq5n.whine),hum:h(l2.ioniq5n.hum),other:h(l2.ioniq5n.other)},kona:{whine:h(l2.kona.whine),hum:h(l2.kona.hum),other:h(l2.kona.other)},ioniq6:{whine:h(l2.ioniq6.whine),hum:h(l2.ioniq6.hum),other:h(l2.ioniq6.other)}},_={creta:h(u2.creta),elantran:h(u2.elantran)},v={drive:u(0,i),city:u(1,i),music:r.musicBus,cue:u(1,i)},y=new ConvolverNode(e,{disableNormalization:!1});y.buffer=f(cv(s)),y.connect(i);let b=u(0,y);v.drive.connect(b),v.cue.connect(b);let x=m2();for(;!x;)x=m2();let S=x,C=f(S.splash,48e3),w=u(.85,v.drive),T=d(`lowpass`,900,w),E=u(0,T),D=u(0,T),O=u(0,T),k=m(E),A=m(D),j=m(O),ee=u(0,w),M=m(ee,`triangle`),N=u(0,w),te=d(`lowpass`,800,N),P=new BiquadFilterNode(e,{type:`peaking`,frequency:300,Q:2,gain:7});P.connect(te);let F=m(P),I=u(0,w),ne=u(.6,I),L=d(`bandpass`,800,ne,1.2);p(a,L,.7);let re=new GainNode(e,{gain:.4});re.connect(ne.gain);let ie=m(re),ae=u(0,w);m(ae,`sine`,900);let oe=r2(),se=null,ce=0,le=u(0,v.drive),ue=d(`bandpass`,2e3,le,.6);p(a,ue);let de=u(0,v.drive);p(a,d(`lowpass`,190,de),1.1);let fe=u(0,v.drive),pe=p(C,fe),me=u(0,v.drive),he=d(`lowpass`,300,me);p(a,he,1.9);let ge=u(0,v.drive),_e=d(`bandpass`,800,ge,6);p(a,_e,.3);let ve=u(0,v.drive);p(a,d(`bandpass`,2200,ve,1.5),.5);let ye=0,be=Array.from({length:5},(t,n)=>{let r=u(0,v.drive),i=new StereoPannerNode(e);i.connect(r);let o=d(`lowpass`,3e3,i),s=u(0,o),c=u(0,o);return p(a,d(`bandpass`,1700,c,.7),n*.53),{out:r,pan:i,air:o,tone:s,tyre:c,osc:m(s),model:null,gearbox:r2()}}),xe=(t,n=0)=>{let r=new StereoPannerNode(e,{pan:n});return r.connect(t),r};p(a,d(`lowpass`,260,u(.035,v.city)),2.2);let Se=n===`shibuya`?function(){let e=u(0,v.city),n=f(S.murmur,d2);p(n,xe(e,-.6)),p(n,xe(e,.6),2.7).playbackRate.value=.93;let r=f(S.signal,d2),i=t.streets.find(e=>e.name===`表参道`),o=[{x:0,z:0},t.centerline.find(e=>e.s>=(i?.s??0))].map(({x:e,z:t},n)=>{let i=u(0,v.city),a=xe(i);return p(r,a,n*9),{x:e,z:t,out:i,pan:a}}),c=yy(new mo,new os),h=c.mesh.instanceMatrix.array,g=c.mesh.count/2,_=e=>h[e*16+5]!==0,y=[];for(let e=0;e<34;e+=.4){c.update(e);for(let e=0;e<c.mesh.count;e++)_(e)&&y.push(h[e*16+12],h[e*16+14])}let x=f(function(e){let t=new Float32Array(Math.round(e*1.44)),n=rv(1,`rail`);for(let r of[0,.15,.36,.51]){let i=Math.floor(r*e),a=0;for(let r=0;r<e*.09;r++){a+=(n()*2-1-a)*.18;let o=Math.sin(2*Math.PI*92*r/e);t[(i+r)%t.length]+=(a*2+o*.6)*Math.exp(-r/(e*.018))}}return iv(t,.9)}(s)),C=[0,1].map(e=>{let t=u(0,v.city),n=xe(t);return p(a,d(`lowpass`,340,u(.9,n)),e*1.3),p(x,u(.55,n),e*.7),m(u(.015,n),`triangle`,415+e*23),{out:t,pan:n}});return(t,n,r)=>{l(e.gain,.36*c2(t),.3);for(let e of o){let r=a2(t,n,e,30);l(e.out.gain,r.distance>220?0:.2*r.gain,.1),l(e.pan.pan,r.pan,.1)}c.update(r),C.forEach((e,r)=>{let i=null;for(let e=r*g;e<(r+1)*g;e++){if(!_(e))continue;let r=a2(t,n,{x:h[e*16+12],z:h[e*16+14]},28);(!i||r.distance<i.distance)&&(i=r)}l(e.out.gain,i&&i.distance<250?2*i.gain:0,.12),i&&l(e.pan.pan,i.pan,.12)});let i=1/0;for(let e=0;e<y.length;e+=2)i=Math.min(i,(y[e]-t.x)**2+(y[e+1]-t.z)**2);l(b.gain,4*s2(Math.sqrt(i)),.1)}}():null,Ce=n===`gwanghwamun`?function(){let e=u(0,v.city),t=d(`highpass`,900,d(`lowpass`,6500,u(.3,e)));p(a,t,.4),p(a,t,2.1).playbackRate.value=.83;let n=(e,t,n,r,i,a)=>p(f(function(e,t,n,r,i,a){let o=rv(1,a),s=new Float32Array(Math.round(e*t)),c=Math.floor(e*i*5);for(let t=0;t<n;t++){let t=Math.floor(o()*s.length),n=2*Math.PI*(r[0]+o()*(r[1]-r[0]))/e,a=.15+o()**3*.85;for(let r=0;r<c;r++){let c=Math.min(1,r/8)*Math.exp(-r/(e*i));s[(t+r)%s.length]+=(Math.sin(n*r)+(o()-.5)*.8)*c*a}}return iv(s,.9)}(24e3,e,t,n,r,i),24e3),a);n(11,50,[1500,4200],.006,`drop-left`,xe(e,-.6)),n(13,60,[1500,4200],.006,`drop-right`,xe(e,.6));let r=u(0,e);return n(7.3,150,[350,1300],.003,`roof-front`,xe(r,-.2)),n(9.7,190,[350,1300],.003,`roof-back`,xe(r,.2)),p(C,fe,1.4).playbackRate.value=.83,(t,n)=>{l(e.gain,.1*(1-.6*xy(Math.abs(n)/45)),.3),l(r.gain,t===`menu`?0:1,.15)}}():null,we=new Set,Te=0;function Ee(t,n,r){let i={out:u(n,t),sources:[]};we.add(i);let o=0,s=(e,t,n,a,s)=>{e.connect(a),e instanceof AudioBufferSourceNode?e.start(t,s):e.start(t),e.stop(n),i.sources.push(e),o++,e.onended=()=>{e.disconnect(),--o===0&&we.delete(i)&&(i.out.disconnect(),r?.())}},c=(e,t,n,r)=>{let a=u(0,i.out);return a.gain.setValueAtTime(0,e),a.gain.linearRampToValueAtTime(r,e+t),a.gain.setTargetAtTime(0,e+t,n),a};return{item:i,tone(t,n,r,i,a=`sine`,o=t){let l=new OscillatorNode(e,{type:a,frequency:t});l.frequency.setValueAtTime(t,n),l.frequency.exponentialRampToValueAtTime(o,n+r),s(l,n,n+r+.2,c(n,.006,r/3,i))},burst(t,n,r,i,o,l=a){let u=d(t,n,c(r,.003,i/3,o));s(new AudioBufferSourceNode(e,{buffer:l}),r,r+i,u,r*7.3%1.5)}}}let et=function(){let e=new Map;return(t,n,r,i)=>{let a=xy((r-1)/15),o=e.get(n),s=o&&t>=o.time?t-o.time:1/0,c=o!==void 0&&r>o.speed*1.6+1;return s<.09||s<.3&&!c?{intensity:a,kind:i?`scrape`:`none`}:(e.set(n,{time:t,speed:r}),i&&r<3?{intensity:a,kind:`scrape`}:{intensity:a,kind:i?`wall`:`car`})}}();function tt(t,n,r){let i=Ee(v.cue,1),a=e.currentTime+.01;t.forEach((e,o)=>{let s=o===t.length-1;i.tone(e,a+o*n,s?r*3:r,.28,`triangle`),i.tone(e*2,a+o*n,r,.06)})}let nt=e.currentTime;return{buses:v,frame:function(t){let n=e.currentTime,r=Math.max(0,n-nt);nt=n;let{phase:i,paused:a}=t,s=t.vehicles[t.playerIndex],c=ey(s.orientation),u=s.position;l(v.drive.gain,i===`menu`||a?0:i===`finished`?.35:.7,.04),l(v.city.gain,a?0:i===`menu`?.2:1,a?.04:.15),l(v.music.gain,a?.25:i===`racing`?.36:i===`countdown`?.28:1,.15),o.update(i===`countdown`||i===`racing`?`race`:`menu`),function(t,n){let{model:r}=t;if(se!==r){if(se=r,Cy(r))k.setPeriodicWave(g[r].whine),A.setPeriodicWave(g[r].whine),j.setPeriodicWave(g[r].hum),l(N.gain,0),l(I.gain,0);else{F.setPeriodicWave(_[r]);for(let e of[E.gain,D.gain,O.gain,ee.gain])l(e,0)}}Cy(r)?function(e,t){let n=Ey(e,t);l(k.frequency,n.whineHz),l(E.gain,n.whineGain),l(A.frequency,n.secondHz),l(D.gain,n.secondGain),l(j.frequency,n.humHz),l(O.gain,n.humGain),l(T.frequency,n.cutoff),l(M.frequency,n.regenHz),l(ee.gain,n.regenGain)}(r,t):function(t,n,r){let i=oe(t,r,n.speed,n.throttle);i.shifted===1&&n.throttle>.3&&(ce=r+.09,t===`elantran`&&n.throttle>.7&&function(){let t=Ee(w,1),n=e.currentTime+.01;t.burst(`lowpass`,900,n,.09,.45),t.tone(95,n,.09,.3,`sine`,45)}());let a=i2(t,i.rpm,n.throttle),o=r<ce;l(F.frequency,a.cycleHz,.035),l(ie.frequency,a.cycleHz*4,.035),l(N.gain,a.gain*(o?.35:1),.02),l(te.frequency,a.cutoff),l(P.frequency,a.resonanceHz),l(L.frequency,a.roarHz),l(I.gain,a.roarGain*(o?.35:1),.02)}(r,t,n),l(ae.gain,t2(t)&&n%.8<.4?.09:0,.012)}(s,t.time);let d=function(e,t){let n=Math.abs(e),r=xy(n/50),i=Sy(.12,.8,t)*Sy(2,12,n);return{hissGain:.2*r**.9,hissHz:1500+2200*r,rumbleGain:.22*Math.sqrt(r),splashGain:.22*Sy(3,35,n),splashRate:.6+.9*r,windGain:.3*r*r,windHz:250+1400*r,skidGain:.3*i,skidHz:650+500*i}}(s.speed,s.slip);l(le.gain,d.hissGain),l(ue.frequency,d.hissHz),l(de.gain,d.rumbleGain),l(fe.gain,d.splashGain),l(pe.playbackRate,d.splashRate),l(me.gain,d.windGain),l(he.frequency,d.windHz),l(ge.gain,d.skidGain*2.2,.03),l(_e.frequency,d.skidHz),ye*=Math.exp(-r/.12),l(ve.gain,ye<.002?0:ye,.02);let f=0;for(let e of t.vehicles){if(e.index===s.index||f===be.length)continue;let n=be[f++];n.model!==e.model&&(n.model=e.model,n.osc.setPeriodicWave(Cy(e.model)?g[e.model].other:_[e.model]));let r=a2(u,c,e.position,9),i=e.position.x-u.x,a=e.position.z-u.z,o=r.distance>.1?-((e.velocity.x-s.velocity.x)*i+(e.velocity.z-s.velocity.z)*a)/r.distance:0,d=Math.abs(e.speed);if(l(n.out.gain,r.distance>90?0:r.gain),l(n.pan.pan,r.pan),l(n.air.frequency,600+5e3*xy(1-r.distance/60)),Cy(e.model)){let t=e2(e.model,d);l(n.osc.frequency,t.hz*o2(o)),l(n.tone.gain,t.level*(.03+.11*e.throttle+.07*xy(d/30)))}else{let r=i2(e.model,n.gearbox(e.model,t.time,d,e.throttle).rpm,e.throttle);l(n.osc.frequency,r.cycleHz*o2(o),.035),l(n.tone.gain,r.gain)}l(n.tyre.gain,.5*xy(d/45)+.2*e.slip)}Se?.(u,c,t.time),Ce?.(i,s.speed)},collision:function(t,{vehicle:n,other:r,impactSpeed:i,position:a}){let o=t.vehicles[t.playerIndex],s=n===o.index||r===o.index,c=a2(o.position,ey(o.orientation),a,12),l=s?1:c.gain*.7;if(l<.03)return;let{intensity:u,kind:d}=et(e.currentTime,`${n}:${r}`,i,r===null);if(d===`scrape`){ye=Math.max(ye,l*(.35+.6*u));return}if(d===`none`||Te>=6)return;let f=xe(v.drive,s?c.pan*.4:c.pan),p=Ee(f,l*(.4+.8*u),()=>{Te--,f.disconnect()}),m=e.currentTime+.005;if(Te++,d===`wall`)p.tone(105,m,.3,.9,`sine`,38),p.burst(`lowpass`,500+2800*u,m,.14+.3*u,.8),u>.4&&p.burst(`highpass`,1800,m+.04,.45,.6,C);else{p.tone(150,m,.2,.6,`sine`,70);for(let[e,t]of[[231,.3],[517,.22],[883,.16],[1409,.1]])p.tone(e,m,t*(.6+u),.17,`square`,e*.97);p.burst(`bandpass`,2600,m,.12+.2*u,.9),u>.55&&p.burst(`highpass`,4500,m+.02,.5,.5,C)}},countdown:function(t){let n=Ee(v.cue,1),r=e.currentTime+.01;t>0?n.tone(660,r,.22,.35,`triangle`):(n.tone(1320,r,.8,.35,`triangle`),n.tone(880,r,.8,.2))},lap:()=>tt([880,1174.7],.11,.18),finish:()=>tt([587.3,740,880,1174.7],.13,.25),respawn:function(){let t=Ee(v.cue,1),n=e.currentTime+.01;t.tone(900,n,.45,.22,`sine`,260),t.burst(`bandpass`,1100,n,.4,.25)},stopShots:function(){let t=e.currentTime;for(let{out:e,sources:n}of we){e.gain.setTargetAtTime(0,t,.01);for(let e of n)e.stop(t+.05)}ye=0},setLevel:r.setLevel}}var g2=`opus-race:sound`,_2=class{listeners={};on(e,t){let n=this.listeners[e]??=new Set;return n.add(t),()=>n.delete(t)}emit(e,...t){let n=this.listeners[e];if(n)for(let e of[...n])n.has(e)&&e(t[0])}},v2=1/120,y2=.1,b2=class{tick=0;accumulator=0;step;constructor(e){this.step=e}advance(e){for(this.accumulator+=Math.min(e,y2);this.accumulator>=v2;)this.accumulator-=v2,this.runTick();return this.accumulator/v2}runTo(e){let t=Math.round(e/v2);for(;this.tick<t;)this.runTick()}runTick(){this.tick++,this.step()}},x2={shibuya:`data`,gwanghwamun:`data/gwanghwamun`},S2=Object.keys(x2);function C2(e,t){return`${x2[e]}/${t}`}function w2(e,{model:t,color:n}){let r=new URLSearchParams(e);for(let e of[`course`,`start`,`time`])r.delete(e);return r.set(`vehicle`,t),r.set(`color`,n.slice(1)),`?${r}`}var T2=16,E2=30,e4=class{length;points;cells=new Map;constructor(e){this.length=e.length,this.points=e.centerline,this.addWalls(e.boundary.left,1),this.addWalls(e.boundary.right,-1)}wrap(e){return(e%this.length+this.length)%this.length}delta(e,t){let n=this.wrap(t-e);return n>this.length/2?n-this.length:n}pointAt(e){let t=this.wrap(e),n=this.segmentAt(t),r=this.points[n],i=this.points[(n+1)%this.points.length],a=(t-r.s)/this.segmentLength(n);return{x:r.x+(i.x-r.x)*a,y:r.y+(i.y-r.y)*a,z:r.z+(i.z-r.z)*a}}project(e,t,n){let r=this.points.length,i=this.segmentAt(this.wrap(n-E2)),a=1/0,o=n,s=0;for(let n=0;n<r&&s<70;n++){let c=(i+n)%r,l=this.points[c],u=this.points[(c+1)%r],d=u.x-l.x,f=u.z-l.z,p=Q(((e-l.x)*d+(t-l.z)*f)/(d*d+f*f),0,1),m=Math.hypot(e-l.x-d*p,t-l.z-f*p),h=this.segmentLength(c);m<a&&(a=m,o=l.s+h*p),s+=h}return this.wrap(o)}directionAt(e){let t=this.pointAt(e-2),n=this.pointAt(e+2),r=Math.hypot(n.x-t.x,n.z-t.z);return{x:(n.x-t.x)/r,z:(n.z-t.z)/r}}lateral(e,t,n){let r=this.pointAt(e),i=this.directionAt(e);return(t-r.x)*i.z-(n-r.z)*i.x}wallDistance(e,t,n,r,i){let a=i;for(let o of this.wallsNear(e+n*i/2,t+r*i/2,i/2)){let i=o.bx-o.ax,s=o.bz-o.az,c=n*s-r*i;if(c===0)continue;let l=((o.ax-e)*s-(o.az-t)*i)/c,u=((o.ax-e)*r-(o.az-t)*n)/c;l>=0&&l<a&&u>=0&&u<=1&&(a=l)}return a}wallsNear(e,t,n){let r=new Set;for(let i=Math.floor((e-n)/T2);i<=Math.floor((e+n)/T2);i++)for(let e=Math.floor((t-n)/T2);e<=Math.floor((t+n)/T2);e++)for(let t of this.cells.get(`${i},${e}`)??[])r.add(t);return r}segmentAt(e){let t=0,n=this.points.length-1;for(;t<n;){let r=t+n+1>>1;this.points[r].s<=e?t=r:n=r-1}return t}segmentLength(e){return(e+1<this.points.length?this.points[e+1].s:this.length)-this.points[e].s}addWalls(e,t){e.forEach((n,r)=>{let i=e[(r+1)%e.length],a=i.x-n.x,o=i.z-n.z,s=Math.hypot(a,o);if(s===0)return;let c={ax:n.x,az:n.z,bx:i.x,bz:i.z,nx:-o/s*t,nz:a/s*t};for(let e=Math.floor(Math.min(n.x,i.x)/T2);e<=Math.floor(Math.max(n.x,i.x)/T2);e++)for(let t=Math.floor(Math.min(n.z,i.z)/T2);t<=Math.floor(Math.max(n.z,i.z)/T2);t++){let n=`${e},${t}`,r=this.cells.get(n);r?r.push(c):this.cells.set(n,[c])}})}};function Q(e,t,n){return Math.min(n,Math.max(t,e))}var t4=7.4,n4=2.5,r4=58,i4=45,a4=.6,o4=.035,s4=1.4,c4=3.5,l4=120,u4=class{pose;yaw;distance=t4;pace=0;extraFov=0;pitch=null;constructor(e,t){this.yaw=ey(e.orientation),this.pose=this.update(e,t)}update(e,t){let n=ey(e.orientation),r=e.speed>3?ty(Math.atan2(-e.velocity.x,-e.velocity.z)-n):0;this.yaw+=ty(n+r*.5-this.yaw)*_4(6),this.pace+=(Q(Math.abs(e.speed)/i4,0,1)-this.pace)*_4(2.5);let i=t4+1.4000000000000004*this.pace,a=Math.sin(this.yaw),o=Math.cos(this.yaw),s=function(e,t,n,r,i){let a=[...e.wallsNear(t.x,t.z,i+a4)],o=0;for(;o<i;){let e=h4(a,t.x+n*o,t.z+r*o)-a4;if(e<.005)return o;o+=e}return i}(t,e.position,a,o,i);this.distance=Math.min(s,this.distance+(i-this.distance)*_4(3));let c=e.position.x+a*this.distance,l=e.position.z+o*this.distance,u=Q((5-this.distance)/3,0,1),d=t.pointAt(t.project(c,l,t.wrap(e.progress))).y,f=Math.max(e.position.y,d)+n4+1.7000000000000002*u;return this.pose={position:{x:c,y:f,z:l},target:{x:e.position.x-a*3,y:e.position.y+1.1,z:e.position.z-o*3},fov:r4+12*this.pace},this.keepCarInFrame(e,a,o),this.pose}keepCarInFrame(e,t,n){let{position:r,target:i}=this.pose,a=function(e,t,n,r){let i=m4(t).map(t=>p4(e,t,n,r)),a=Math.min(...i)-o4,o=Math.max(...i)+o4,s=e.fov*Math.PI/360,c=p4(e,e.target,n,r);if(o<=c+s)return{pitch:0,fov:0};let l=Math.min(Math.max(o-s,c),(a+o)/2,s4);return{pitch:l-c,fov:Math.max(0,l-a-s,o-l-s)*360/Math.PI}}(this.pose,e,t,n),o=p4(this.pose,i,t,n),s=o+a.pitch;if(this.pitch===null?this.extraFov=a.fov:(s=g4(this.pitch,s,c4*v2),this.extraFov=g4(this.extraFov,a.fov,l4*v2)),this.pitch=s,this.pose.fov+=this.extraFov,s===o)return;let c=Math.hypot(r.x-i.x,r.y-i.y,r.z-i.z);this.pose.target={x:r.x-t*Math.cos(s)*c,y:r.y-Math.sin(s)*c,z:r.z-n*Math.cos(s)*c}}};function d4(e,t,n){let r=Math.max(Math.hypot(t.x-e.x,t.z-e.z),.01),i=(t.x-e.x)/r,a=(t.z-e.z)/r,o=n.position.x-e.x,s=n.position.z-e.z,c=o*i+s*a,l=Math.abs(o*a-s*i),{length:u,width:d}=by[n.model],f=ey(n.orientation)-Math.atan2(-i,-a),p=Math.abs(Math.cos(f))/2,m=Math.abs(Math.sin(f))/2,h=f4(c+u*p+d*m,1.5,3.5),g=f4(r-c,1,3),_=1-f4(l-d*p-u*m,.7,1.7);return h*g*_}function f4(e,t,n){let r=Q((e-t)/(n-t),0,1);return r*r*(3-2*r)}function p4({position:e},t,n,r){return Math.atan2(e.y-t.y,(e.x-t.x)*n+(e.z-t.z)*r)}function m4({model:e,position:t,orientation:n}){let{length:r,width:i,height:a}=by[e],o={x:1-2*(n.y*n.y+n.z*n.z),y:2*(n.x*n.y+n.w*n.z),z:2*(n.x*n.z-n.w*n.y)},s={x:2*(n.x*n.y-n.w*n.z),y:1-2*(n.x*n.x+n.z*n.z),z:2*(n.y*n.z+n.w*n.x)},c={x:2*(n.x*n.z+n.w*n.y),y:2*(n.y*n.z-n.w*n.x),z:1-2*(n.x*n.x+n.y*n.y)},l=[];for(let e of[-i/2,i/2])for(let n of[0,a])for(let i of[-r/2,r/2])l.push({x:t.x+o.x*e+s.x*n+c.x*i,y:t.y+o.y*e+s.y*n+c.y*i,z:t.z+o.z*e+s.z*n+c.z*i});return l}function h4(e,t,n){let r=1/0;for(let i of e){let e=i.bx-i.ax,a=i.bz-i.az,o=Q(((t-i.ax)*e+(n-i.az)*a)/(e*e+a*a),0,1);r=Math.min(r,Math.hypot(t-i.ax-e*o,n-i.az-a*o))}return r}function g4(e,t,n){return Math.abs(t-e)<=n?t:e+Math.sign(t-e)*n}function _4(e){return 1-Math.exp(-e*v2)}var v4=class{shown=[];options;idle=[];loading=!1;waiting=[];constructor(e){this.options=e}get ready(){return this.has(this.options.cars.length)}whenReady(e=this.options.cars.length){return this.has(e)?Promise.resolve():new Promise(t=>this.waiting.push({count:e,resolve:t}))}has(e){return this.options.cars.slice(0,e).every((e,t)=>this.shown[t]?.model===e.model)}refresh(){let{cars:e,show:t,hide:n}=this.options;e.forEach(({model:e,color:r},i)=>{let a=this.shown[i];if(a?.model!==e){let r=this.idle.findIndex(t=>t.model===e);if(r<0)return;let[o]=this.idle.splice(r,1);a&&(n(a.body),this.idle.push(a)),this.shown[i]=o,t(o.body)}this.shown[i].body.setColor(r)}),this.waiting=this.waiting.filter(({count:e,resolve:t})=>!this.has(e)||(t(),!1)),this.loadNext()}missing(){return this.options.cars.find((e,t)=>this.shown[t]?.model!==e.model)?.model}async loadNext(){if(this.loading)return;let e=this.missing();if(e){this.loading=!0;try{this.idle.push({model:e,body:await this.options.load(e)})}catch(t){if(this.options.cars.some((t,n)=>t.model===e&&this.shown[n]?.model!==e)){this.options.fail(t);return}}finally{this.loading=!1}this.refresh()}}},y4={shibuya:{position:{x:3,y:0,z:-8},yaw:-2.1,view:1.69,distance:{landscape:7,portrait:9.5}},gwanghwamun:{position:{x:15,y:2.14,z:-512},yaw:2.55,view:.06,distance:{landscape:7,portrait:9.5}}},b4=1.35,x4={x:.66,y:.6,size:.5},S4={x:.5,y:.28,size:.86},C4=.05,w4=48,T4={throttle:0,brake:0,steer:0,handbrake:!1},E4={throttle:[`KeyW`,`ArrowUp`],brake:[`KeyS`,`ArrowDown`],left:[`KeyA`,`ArrowLeft`],right:[`KeyD`,`ArrowRight`],handbrake:[`Space`]},e3=new Set(Object.values(E4).flat()),t3=.12,n3=.4,r3=12,i3=.001;function a3(e){return e.mass*(e.length**2+e.width**2)/12}function o3(e,t,n,r,i){let a={x:e.x+t,z:e.z+n,yaw:e.yaw},o=i.wallsNear(a.x,a.z,Math.hypot(r.length,r.width)/2+n3*2);for(let t=0;t<r3;t++){let t=s3(a,r,o);if(!t)return Math.hypot(a.x-e.x,a.z-e.z)<n3*2?a:e;a.x+=t.dx*(t.depth+i3),a.z+=t.dz*(t.depth+i3)}return e}function s3(e,t,n){let r=null;for(let i of n){let n=c3(e,t,i);n&&n.depth>(r?.depth??0)&&(r=n)}return r}function c3(e,t,n){let r=t.length/2,i=t.width/2,a=-Math.sin(e.yaw),o=-Math.cos(e.yaw),s=-o,c=a,l=n.ax-e.x,u=n.az-e.z,d=n.bx-e.x,f=n.bz-e.z,p=l*a+u*o,m=d*a+f*o,h=l*s+u*c,g=d*s+f*c,_=Math.min(p,m),v=Math.max(p,m),y=Math.min(h,g),b=Math.max(h,g);if(_>=r||v<=-r||y>=i||b<=-i)return null;let x=n.nx*a+n.nz*o,S=n.nx*s+n.nz*c,C=r*Math.abs(x)+i*Math.abs(S),w=-(l*n.nx+u*n.nz);if(w>=C||w<=-C)return null;let T=-Q(x*10,-1,1)*r,E=-Q(S*10,-1,1)*i,D={dx:n.nx,dz:n.nz,depth:C-w,rx:a*T+s*E,rz:o*T+c*E},O=(e,t,n,l)=>{if(t*e<.5||n>=D.depth)return;let u=l?-e*r:Q((_+v)/2,-r,r),d=l?Q((y+b)/2,-i,i):-e*i;D.dx=(l?a:s)*e,D.dz=(l?o:c)*e,D.depth=n,D.rx=a*u+s*d,D.rz=o*u+c*d};return O(1,x,v+r,!0),O(-1,x,r-_,!0),O(1,S,b+i,!1),O(-1,S,i-y,!1),D}function l3(e,t,n){let r=e.velocity.x+e.yawRate*n.rz,i=e.velocity.z-e.yawRate*n.rx,a=-(r*n.dx+i*n.dz);if(a<=0)return 0;let o=a3(t)*2,s=(r,i,a)=>{e.velocity.x+=r*a/t.mass,e.velocity.z+=i*a/t.mass,e.yawRate+=(n.rz*r-n.rx*i)*a/o},c=(e,r)=>1/(1/t.mass+(n.rz*e-n.rx*r)**2/o),l=a*1.15*c(n.dx,n.dz);s(n.dx,n.dz,l);let u=-n.dz,d=n.dx;return s(u,d,Q(-(r*u+i*d)*c(u,d),-l*t3,l*t3)),e.yawRate=Q(e.yawRate,-5,5),a}var u3=9.81,d3=.85,f3=1.2,p3=.013,m3=.9,h3=.7,g3=10,_3=12.4,v3=1.5,y3=1.1,b3=.6,x3=.88,S3=.78,C3=.62,w3=.6,T3=.5,E3=.35,e6=.16,t6=.85,n6=.4;function r6(e,t){let n=Math.max(t*t,1);return Math.min(e.maxSteerAngle,Math.atan(e.wheelbase*d3*u3/n)+.1)}function i6(e,t,n){let r=e.mass*u3,i=n*Math.min(e.maxDriveForce,e.maxPower*m3/Math.max(t,1)),a=Math.min(i*e.frontDriveRatio,r*e.frontWeightRatio*d3),o=Math.min(i*(1-e.frontDriveRatio),r*(1-e.frontWeightRatio)*d3*y3),s=.5*f3*e.dragArea*t*t;return(a+o-s)/e.mass-p3*u3}function a6(e,t,n,r,i,a,o){let s=-Math.atan(n/Math.max(Math.abs(t),3)),c=Math.sin(v3*Math.atan(_3*s)),l=Math.max(i,Math.sqrt(1-c*c)),u=Q(Q(r/e,-l,l)+Q(a/e,-o,o),-.98,.98),d=Q((Math.abs(r/e)-l)*1.5,0,.6),f=Q((Math.abs(a/e)-o)*1.5,0,.5);return{forward:u*e,left:c*Math.sqrt(1-u*u)*e,slip:Math.max(Q((Math.abs(s)-.1)/.35,0,1),d,f)}}var o6=new J,s6=new K,c6=new K,l6=new K,u6=new un;function d6(e,t,n,r){let i=n.wrap(e.progress),a=n.project(r.x,r.z,i);e.progress+=n.delta(i,a);let o=-Math.sin(r.yaw),s=-Math.cos(r.yaw),c=(e,t)=>{let i=r.x+o*e-s*t,c=r.z+s*e+o*t;return n.pointAt(n.project(i,c,a)).y},l=t.wheelbase/2,u=t.trackWidth/2,d=c(l,-u),f=c(l,u),p=c(-l,-u),m=c(-l,u),h=(d+f+p+m)/4;s6.set(o,(d+f-p-m)/2/t.wheelbase,s).normalize(),c6.set(-s,(f+m-d-p)/2/t.trackWidth,o),l6.crossVectors(c6,s6).normalize(),c6.crossVectors(s6,l6),u6.setFromRotationMatrix(o6.makeBasis(c6,l6,s6.negate())),e.velocity.y=(h-e.position.y)/v2,e.position={x:r.x,y:h,z:r.z},e.orientation={x:u6.x,y:u6.y,z:u6.z,w:u6.w}}var f6=.25,p6=8;function m6(e){return{x:e.position.x,z:e.position.z,yaw:ey(e.orientation)}}function h6(e,t,n){let r=e.map((e,n)=>({car:e,spec:by[e.model],pose:m6(e),before:t[n]})),i=new Map,a=new Set,o=(e,t)=>{let n=!1;for(let i=0;i<r.length;i++)for(let a=i+1;a<r.length;a++){let o=g6(r[i].pose,r[i].spec,r[a].pose,r[a].spec);!o||o.depth<=e||(n=!0,t(r[i],r[a],o))}return n};for(let e=0;e<p6&&o(0,(e,t,r)=>{a.add(e).add(t);let o=y6(e,t,r),s=`${e.car.index},${t.car.index}`;o>(i.get(s)?.speed??0)&&i.set(s,{a:e.car.index,b:t.car.index,speed:o,x:r.x,z:r.z});let c=r.depth+.001,l=t.pose;t.pose=o3(t.pose,r.dx*c/2,r.dz*c/2,t.spec,n);let u=(t.pose.x-l.x)*r.dx+(t.pose.z-l.z)*r.dz,d=Math.max(c-u,0);e.pose=o3(e.pose,-r.dx*d,-r.dz*d,e.spec,n)});e++);for(let e=0;e<r.length&&o(.01,(e,t)=>{let n=e.spec.mass+t.spec.mass,r=(e.car.velocity.x*e.spec.mass+t.car.velocity.x*t.spec.mass)/n,i=(e.car.velocity.z*e.spec.mass+t.car.velocity.z*t.spec.mass)/n;for(let n of[e,t])a.add(n),n.pose=n.before,n.car.velocity.x=r,n.car.velocity.z=i,n.car.yawRate=0});e++);for(let{car:e,spec:t,pose:r}of a){let i=e.velocity.y;d6(e,t,n,r),e.velocity.y=i,e.speed=-e.velocity.x*Math.sin(r.yaw)-e.velocity.z*Math.cos(r.yaw)}return[...i.values()]}function g6(e,t,n,r){let i=n.x-e.x,a=n.z-e.z,o=Math.hypot(t.length,t.width)/2+Math.hypot(r.length,r.width)/2;if(i*i+a*a>=o*o)return null;let s=_6(e,t),c=_6(n,r),l=1/0,u=0,d=0;for(let[e,t,n]of[...s,...c]){let r=e/n,o=t/n,f=i*r+a*o,p=[...s,...c].reduce((e,[t,n])=>e+Math.abs(t*r+n*o),0)-Math.abs(f);if(p<=0)return null;if(p<l){l=p;let e=f<0?-1:1;u=r*e,d=o*e}}let f=[...v6(e,s,n,c),...v6(n,c,e,s)],p=f.length;return{dx:u,dz:d,depth:l,x:p?f.reduce((e,t)=>e+t.x,0)/p:e.x+i/2,z:p?f.reduce((e,t)=>e+t.z,0)/p:e.z+a/2}}function _6({yaw:e},t){let n=t.length/2,r=t.width/2;return[[-Math.sin(e)*n,-Math.cos(e)*n,n],[Math.cos(e)*r,-Math.sin(e)*r,r]]}function v6(e,t,n,r){let[i,a]=t;return[[1,1],[1,-1],[-1,1],[-1,-1]].map(([t,n])=>({x:e.x+i[0]*t+a[0]*n,z:e.z+i[1]*t+a[1]*n})).filter(e=>r.every(([t,r,i])=>Math.abs((e.x-n.x)*t+(e.z-n.z)*r)<=i*i))}function y6(e,t,n){let r=a3(e.spec)*2,i=a3(t.spec)*2,a=n.x-e.pose.x,o=n.z-e.pose.z,s=n.x-t.pose.x,c=n.z-t.pose.z,l=e.car.velocity,u=t.car.velocity,d=u.x+t.car.yawRate*c-l.x-e.car.yawRate*o,f=u.z-t.car.yawRate*s-l.z+e.car.yawRate*a,p=-(d*n.dx+f*n.dz);if(p<=0)return 0;let m=(n,l)=>1/(1/e.spec.mass+1/t.spec.mass+(o*n-a*l)**2/r+(c*n-s*l)**2/i),h=(n,d,f)=>{l.x-=n*f/e.spec.mass,l.z-=d*f/e.spec.mass,e.car.yawRate-=(o*n-a*d)*f/r,u.x+=n*f/t.spec.mass,u.z+=d*f/t.spec.mass,t.car.yawRate+=(c*n-s*d)*f/i},g=p*1.1*m(n.dx,n.dz);h(n.dx,n.dz,g);let _=-n.dz,v=n.dx;return h(_,v,Q(-(d*_+f*v)*m(_,v),-g*f6,g*f6)),e.car.yawRate=Q(e.car.yawRate,-5,5),t.car.yawRate=Q(t.car.yawRate,-5,5),p}var b6=[32,16,8,4],x6=150,S6=1.9,C6=60,w6=class{step;curvature;offsets;leftRoom;rightRoom;constructor(e){let t=[0],n=[];for(let r of b6){let i=Math.ceil(e.length/r);n=T6(e,i);let a=t;t=n.map((e,t)=>tb(a,t/i*a.length)),E6(n,t)}this.step=e.length/n.length,this.offsets=t,this.leftRoom=n.map(e=>e.left),this.rightRoom=n.map(e=>e.right),this.curvature=function(e,t){let n=e.length,r=e.map((e,n)=>({x:e.x+e.lx*t[n],z:e.z+e.lz*t[n]}));return r.map((e,t)=>eb(r[(t-2+n)%n],e,r[(t+2)%n]))}(n,t)}offsetAt(e){return tb(this.offsets,e/this.step)}curvatureAt(e){return tb(this.curvature,e/this.step)}clampToRoad(e,t,n){let r=tb(this.leftRoom,e/this.step)-n,i=n-tb(this.rightRoom,e/this.step);return i>r?(i+r)/2:Q(t,i,r)}};function T6(e,t){return Array.from({length:t},(n,r)=>{let i=r/t*e.length,{x:a,z:o}=e.pointAt(i),s=e.directionAt(i);return{x:a,z:o,lx:s.z,lz:-s.x,left:e.wallDistance(a,o,s.z,-s.x,C6),right:e.wallDistance(a,o,-s.z,s.x,C6)}})}function E6(e,t){let n=e.length,r=e=>(e+n)%n,i=(n,i,a)=>{let[o,s,c]=[r(n-1),r(n),r(n+1)],l=e[o].x+e[o].lx*t[o]-2*(e[s].x+e[s].lx*t[s])+e[c].x+e[c].lx*t[c],u=e[o].z+e[o].lz*t[o]-2*(e[s].z+e[s].lz*t[s])+e[c].z+e[c].lz*t[c];return l*i+u*a};for(let r=0;r<x6;r++)for(let r=0;r<n;r++){let{lx:n,lz:a,left:o,right:s}=e[r],c=i(r-1,n,a)-2*i(r,n,a)+i(r+1,n,a),l=o-S6,u=S6-s;t[r]=u>l?(u+l)/2:Q(t[r]-c/6,u,l)}}function eb(e,t,n){let r=(t.z-e.z)*(n.x-t.x)-(t.x-e.x)*(n.z-t.z),i=Math.hypot(t.x-e.x,t.z-e.z)*Math.hypot(n.x-t.x,n.z-t.z)*Math.hypot(n.x-e.x,n.z-e.z);return i>0?2*r/i:0}function tb(e,t){let n=e.length,r=Math.floor(t),i=t-r,a=e[(r%n+n)%n];return a+(e[((r+1)%n+n)%n]-a)*i}var nb=12,rb=1.8,ib=3.2,ab=.8,ob=.18,sb=1,cb=1.6,lb=3,ub=.03,db=150,fb=.55;function pb(e,t,n,r){let i=hb(t,n,r),a=null,o=0,s=0,c=1/0,l=[],u=0,d=0,f=n=>{let r=e.wrap(n.progress);return e.lateral(r,n.position.x,n.position.z)-t.offsetAt(r)},p=n=>{let r=e.pointAt(n),i=e.directionAt(n),o=t.clampToRoad(n,t.offsetAt(n)+(a??0),rb);return{x:r.x+i.z*o,z:r.z-i.x*o}},m=e=>Math.abs(a??0)<.1?t.curvatureAt(e):eb(p(e-7),p(e),p(e+7));return{sample(h,g){let _=h.vehicles[g];if(h.raceTime<r.reaction)return{throttle:0,brake:0,steer:0,handbrake:!0};let v=Math.max(_.speed,0),y=e.wrap(_.progress),b=_.finishTime!==null;if(s--<=0){s=nb;let u=f(_);(a===null||Math.abs(u-a)>3&&v>5)&&(a=u),l=function(e,t,n,r,i,a,o){let s=e.wrap(n.progress),c=[];for(let l of t.vehicles){if(l===n)continue;let t=e.delta(s,e.wrap(l.progress)),u=Math.max(n.speed-l.speed,0),d=l.speed<3?30:12;if(t<-7||t>d+Math.max(n.speed,0)*.6+u*u/10||t>9&&u<.5&&o<l.speed+1)continue;let f=e.directionAt(s+t),p=ty(ey(l.orientation)-Math.atan2(-f.x,-f.z)),m=by[l.model],h=(Math.abs(Math.cos(p))*m.width+Math.abs(Math.sin(p))*m.length)/2;c.push({car:l,ahead:t,shift:a(l),gap:r.width/2+h+.7-.35*i.boldness})}return c}(e,h,_,n,r,f,tb(i,y/t.step)),o=function(e,t,n,r,i){let a=[n,r];for(let e of i)a.push(e.shift-e.gap,e.shift+e.gap);let o=n,s=1/0;for(let c of a){let a=Math.abs(c-n)*.5+Math.abs(c-r)*.3;for(let n of i){let i=t+Math.max(n.ahead,0),o=e.offsetAt(i)+c;Math.abs(e.clampToRoad(i,o,rb)-o)>.3&&(a+=20),(n.shift-c)*(n.shift-r)<0&&Math.abs(n.ahead)<4.6&&(a+=30),Math.abs(c-n.shift)<n.gap-.05&&(a+=n.ahead<6?20:8)}a<s&&(s=a,o=c)}return o}(t,y,b?t.offsetAt(y)>0?-4:4:0,a,l),c=Math.abs(a)>.4?function(e,t,n,r){let i=d3*u3,a=10+n*n/(2*r.brake*i),o=1/0;for(let n=0;n<a;n+=6){let a=r.corner*i/Math.max(Math.abs(e(t+n)),1e-6);o=Math.min(o,Math.sqrt(a+2*r.brake*i*n))}return o}(m,y,v,r):1/0}a??=0;let x=Q(1.1-Math.abs(t.curvatureAt(y)*v*v)/(d3*u3),.1,1),S=Math.min(ib,.5+v*.25)*x*v2;a+=Q(o-a,-S,S);let C=p(y-2),w=p(y+2),T=Math.atan2(C.x-w.x,C.z-w.z),E=ey(_.orientation),D=ty(T-E),O=v>3?Math.atan2(-_.velocity.x,-_.velocity.z):E,k=((C.x+w.x)/2-_.position.x)*Math.cos(T)-((C.z+w.z)/2-_.position.z)*Math.sin(T),A=2.5+v*.42,j=m(y+v*ob)+1.6*ty(T-O)/A-Q(k,-A/2,A/2)/(A*A);if(u=Math.abs(_.speed)<.7?u+v2:0,d<=0&&u>sb&&(d=cb),d>0)return d-=v2,u=0,{throttle:0,brake:1,steer:Q(_.yawRate-D*2,-1,1),handbrake:!1};let ee=Math.abs(D)>1.6?Math.sign(D):Q(function(e,t,n){let r=Q(n*t*t/(d3*u3),-.98,.98),i=Math.tan(Math.asin(r)/v3)/_3;return Q((e.wheelbase*n*(t>3?1-t6/2:1)+i)/r6(e,t),-1,1)}(n,v,j)+(j*v-_.yawRate)*ab,-1,1),M=y+v*.15,N=Math.min(tb(i,M/t.step),c)*(_.index===h.playerIndex?1:1-ub*Q((_.progress-h.vehicles[h.playerIndex].progress)/db,-1,1));b&&(N=Math.min(N*fb,20)),Math.abs(D)>1.6&&(N=Math.min(N,5));for(let t of l){let i=mb(e,_,t,f,n,r),o=Math.abs(a-t.shift)>=t.gap-.25;N=Math.min(N,o?Math.max(i,lb):i)}let te=v-N;return{throttle:Q(-te*.6,0,r.throttle),brake:te>.5?Q(te*.4,0,1):0,steer:ee,handbrake:!1}}}}function mb(e,t,n,r,i,a){let o=e.delta(e.wrap(t.progress),e.wrap(n.car.progress));if(o<=1||Math.abs(r(t)-n.shift)>=n.gap-.25)return 1/0;let s=o-(i.length+by[n.car.model].length)/2-(3-2*a.boldness),c=Math.max(n.car.speed,0);return s>0?Math.sqrt(c*c+8*s):Math.max(c+s,0)}function hb(e,t,n){let r=d3*u3,i=e.curvature.map(e=>Math.min(t.maxSpeed,Math.sqrt(n.corner*r/Math.max(Math.abs(e),1e-6)))),a=i.length;for(let t=2*a-1;t>=0;t--){let o=i[(t+1)%a];i[t%a]=Math.min(i[t%a],Math.sqrt(o*o+2*n.brake*r*e.step))}return i}function gb(e,t,n,r){let i=hb(e,t,n),a=i.length,o=0,s=n.reaction;for(let c=0;c<r*a;c++){let r=i6(t,o,n.throttle),l=Math.min(i[(c+1)%a],Math.sqrt(Math.max(o*o+2*r*e.step,1)));s+=2*e.step/(o+l),o=l}return s}var _b=class{passed=0;gates;track;constructor(e,t){this.track=e,this.gates=t.map(({s:t})=>{let{x:n,z:r}=e.pointAt(t),i=e.directionAt(t);return{s:t,x:n,z:r,dx:i.x,dz:i.z,left:e.wallDistance(n,r,i.z,-i.x,100),right:e.wallDistance(n,r,-i.z,i.x,100)}})}update(e,t){let n=this.passed%this.gates.length,r=this.gates[n],i=(e.x-r.x)*r.dx+(e.z-r.z)*r.dz,a=(t.x-r.x)*r.dx+(t.z-r.z)*r.dz;if(i>=0||a<0)return null;let o=i/(i-a),s=e.x+(t.x-e.x)*o-r.x,c=e.z+(t.z-e.z)*o-r.z,l=s*r.dz-c*r.dx;return l>r.left||l<-r.right?null:(this.passed++,{checkpoint:n,fraction:o})}nextDistance(){let e=this.gates.length;return Math.floor(this.passed/e)*this.track.length+this.gates[this.passed%e].s}},vb={corner:.78,brake:.68,throttle:1,reaction:.2,boldness:.6},yb=[{slower:.006,reaction:.12,boldness:1},{slower:.016,reaction:.15,boldness:.8},{slower:.026,reaction:.2,boldness:.6},{slower:.036,reaction:.28,boldness:.4},{slower:.046,reaction:.35,boldness:.2}],bb=yb.length,xb=.025,Sb=e=>({corner:.5+.36*e,brake:.42+.34*e,throttle:.4+.6*e}),Cb=3,wb=1,Tb=1.2,Eb=4,e8=6,t8=[`#c0392b`,`#1f5fbf`,`#e0a80d`,`#1f8a5b`,`#e9ecef`,`#23262b`,`#7a4fb5`],n8=class{state;options;line;entries=[];round=0;countdown=0;finishedFor=0;constructor(e){this.options=e,this.line=new w6(e.track),this.state={loadProgress:1,loadError:null,phase:`menu`,startPending:!1,paused:!1,time:0,raceTime:0,totalLaps:2,resultsFinal:!1,selection:{...e.selection},vehicles:[],playerIndex:0},this.lineUpForMenu();let{commands:t}=e;t.on(`selectVehicle`,e=>{this.state.phase===`menu`&&(this.state.selection={...e},this.lineUpForMenu())}),t.on(`start`,()=>{this.state.phase===`menu`&&(this.state.startPending=!0,this.startWhenReady())}),t.on(`restart`,()=>{this.state.phase!==`menu`&&this.beginCountdown()}),t.on(`exitToMenu`,()=>{this.state.phase!==`menu`&&(this.setPaused(!1),this.lineUpForMenu(),this.setPhase(`menu`))}),t.on(`setPaused`,({paused:e})=>{(this.state.phase===`countdown`||this.state.phase===`racing`)&&this.setPaused(e)}),t.on(`respawn`,()=>{let e=this.state.vehicles[this.state.playerIndex];this.state.phase===`racing`&&!this.state.paused&&this.entries[e.index].holdTime<=0&&this.respawn(e)})}step(){let{state:e}=this;e.paused||(e.time+=v2,e.startPending?this.startWhenReady():e.phase===`countdown`?this.stepCountdown():(e.phase===`racing`||e.phase===`finished`&&!e.resultsFinal)&&this.stepRacing())}setPhase(e){let t=this.state.phase;this.state.phase=e,this.options.events.emit(`phase`,{phase:e,previous:t})}setPaused(e){this.state.paused!==e&&(this.state.paused=e,this.options.events.emit(`pause`,{paused:e}))}lineUp(){let{course:e,track:t,seed:n,playerInput:r}=this.options,{state:i,line:a}=this,o=rv(n,`grid${this.round}`),s=function(e){let t=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),n=t(e),r=e=>t(e).reduce((e,t,r)=>e+(t-n[r])**2,0),i=t8.length-bb,a=[...t8].sort((e,t)=>r(e)-r(t)).slice(0,i);return t8.filter(e=>!a.includes(e))}(i.selection.color),c=function(e,t,n){let r=gb(e,by[t],vb,2);return function(e,t){let n=Object.keys(by),r=new Map(n.map(t=>[t,gb(e,by[t],vb,2)])),i=e=>Math.abs(r.get(e)-r.get(t)),a=n.reduce((e,t)=>i(t)>i(e)?t:e);return n.sort((e,t)=>r.get(e)-r.get(t)),n.flatMap(e=>e===t?[e,e]:e===a?[]:[e])}(e,t).map((t,i)=>{let{slower:a,reaction:o,boldness:s}=yb[i],c=r*(1+a+(n()*2-1)*xb),l=0,u=1;for(let n=0;n<8;n++){let n=(l+u)/2,r={...Sb(n),reaction:o,boldness:s};gb(e,by[t],r,2)>c?l=n:u=n}return{model:t,skill:{...Sb(u),reaction:o,boldness:s}}})}(a,i.selection.model,o),l=function(e,t){for(let n=e.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[e[n],e[r]]=[e[r],e[n]]}return e}(c.map((e,t)=>t),o),u=[{selection:i.selection,skill:vb,slot:bb},...c.map(({model:e,skill:t},n)=>({selection:{model:e,color:s[n]},skill:t,slot:l[n]}))];i.raceTime=0,i.resultsFinal=!1,this.finishedFor=0,this.entries=u.map(({selection:n,skill:o},s)=>({input:s===i.playerIndex&&r?r:pb(t,a,by[n.model],o),laps:new _b(t,e.checkpoints),wrongWayTime:0,stuckTime:0,holdTime:0})),u.forEach(({selection:n,slot:r},a)=>{let o=r8(e,t,n,a,e.startGrid[r]);i.vehicles[a]?Object.assign(i.vehicles[a],o):i.vehicles.push(o)}),this.updateRanks()}lineUpForMenu(){this.lineUp();let{course:e,track:t,menuSlot:n}=this.options,{vehicles:r,playerIndex:i,selection:a}=this.state;n&&Object.assign(r[i],r8(e,t,a,i,n))}startWhenReady(){this.state.loadProgress<1||this.options.ready&&!this.options.ready()||(this.state.startPending=!1,this.beginCountdown())}beginCountdown(){this.setPaused(!1),this.lineUp(),this.round++,this.countdown=0,this.setPhase(`countdown`),this.options.events.emit(`countdown`,{count:Cb})}stepCountdown(){let e=Math.round(1/v2);if(this.countdown++,this.countdown%e!==0)return;let t=Cb-this.countdown/e;t===0&&this.setPhase(`racing`),this.options.events.emit(`countdown`,{count:t})}stepRacing(){let{state:e,entries:t}=this,{track:n,events:r}=this.options;e.raceTime+=v2;let i=e.vehicles.map(m6),a=e.vehicles.map(e=>this.inputFor(e));e.vehicles.forEach((e,t)=>{let r=function(e,t,n,r){let i=v2,a=ey(e.orientation),o=-Math.sin(a),s=-Math.cos(a),c=e.velocity.x*o+e.velocity.z*s,l=e.velocity.x*s-e.velocity.z*o,u=Math.sign(c);Math.abs(c)<.5&&(n.throttle>0?e.reversing=!1:n.brake>0&&(e.reversing=!0)),e.throttle=e.reversing?n.brake:n.throttle,e.brake=e.reversing?n.throttle:n.brake;let d=Math.abs(c)>3?Math.atan2(l,Math.abs(c)):0,f=r6(t,c),p=c>0?d*t6:0,m=Q(n.steer*f+p,-t.maxSteerAngle,t.maxSteerAngle),h=Math.max(f,.2)/e6*i;e.steerAngle+=Q(m-e.steerAngle,-h,h);let g=t.mass*u3,_=b3*t.mass*e.accelForward*t.centerOfMassHeight/t.wheelbase,v=Q(g*t.frontWeightRatio-_,g*.1,g*.9),y=g-v,b=e.reversing?-1:1,x=e.reversing?g3:t.maxSpeed,S=t.maxPower*m3/Math.max(Math.abs(c),1),C=Q((x-c*b)/1.5,0,1),w=b*e.throttle*C*Math.min(t.maxDriveForce,S),T=-u*e.brake*t.maxBrakeForce,E=e.throttle===0?-u*h3*t.mass:0,D=t.wheelbase*(1-t.frontWeightRatio),O=t.wheelbase*t.frontWeightRatio,k=Math.cos(e.steerAngle),A=Math.sin(e.steerAngle),j=l+e.yawRate*D,ee=w3+.32000000000000006*(Q((Math.abs(d)-.12)/.2,0,1)*Math.abs(n.steer)),M=a6(v*d3,c*k+j*A,j*k-c*A,w*t.frontDriveRatio,ee,T*C3+E*t.frontDriveRatio,x3),N=a6(y*d3*y3,c,l-e.yawRate*O,w*(1-t.frontDriveRatio),ee,T*.38+E*(1-t.frontDriveRatio),S3+.18999999999999995*Q(Math.abs(n.steer)*2-1,0,1));if(n.handbrake){let e=y*d3;N.forward=-u*T3*e,N.left*=E3,N.slip=Math.max(N.slip,Q(Math.abs(c)/5,0,1))}let te=.5*f3*t.dragArea*c*Math.abs(c),P=u*p3*g,F=M.forward*k-M.left*A+N.forward-te-P,I=M.forward*A+M.left*k,ne=I+N.left,L=F/t.mass,re=ne/t.mass,ie=(I*D-N.left*O)/a3(t),ae=Math.abs(d)-n6;ae>0&&e.yawRate*d<0&&(ie-=e.yawRate*Math.min(ae*40,15)),e.yawRate+=ie*i;let oe=e.orientation,se=2*(oe.w*oe.x-oe.y*oe.z),ce=-2*(oe.x*oe.y+oe.w*oe.z),le=c+(L-u3*se)*i,ue=l+(re-u3*ce)*i;(e.throttle===0||n.handbrake)&&(le*c<0||Math.abs(le)<.1)&&(le=0),e.velocity.x=o*le+s*ue,e.velocity.z=s*le-o*ue;let de=1-Math.exp(-i/.08);e.accelForward+=(L-e.accelForward)*de,e.accelLeft+=(re-e.accelLeft)*de;let{pose:fe,impact:pe}=function(e,t,n,r,i){let a={x:e.position.x,z:e.position.z,yaw:t},o=Math.hypot(n.length,n.width)/2,s=null,c=i;for(;c>1e-9;){let t=Math.hypot(e.velocity.x,e.velocity.z)+Math.abs(e.yawRate)*o,i=t*c>n3?n3/t:c;c-=i;let l={...a};a.x+=e.velocity.x*i,a.z+=e.velocity.z*i,a.yaw+=e.yawRate*i;let u=r.wallsNear(a.x,a.z,o+n3*2),d=s3(a,n,u);for(let t=0;d&&t<r3;t++){a.x+=d.dx*(d.depth+i3),a.z+=d.dz*(d.depth+i3);let t=l3(e,n,d);t>(s?.speed??0)&&(s={speed:t,x:a.x+d.rx,z:a.z+d.rz}),d=s3(a,n,u)}let f=Math.hypot(a.x-l.x,a.z-l.z);if(d||f>n3*2){Object.assign(a,l),e.velocity.x=0,e.velocity.z=0,e.yawRate=0;break}}return{pose:a,impact:s}}(e,a,t,r,i);d6(e,t,r,fe),e.speed=e.velocity.x*-Math.sin(fe.yaw)+e.velocity.z*-Math.cos(fe.yaw),e.slip=Math.abs(c)+Math.abs(l)>1?Math.max(M.slip,N.slip):0;let me=e.speed/t.wheelRadius*i;return e.wheelSpin[0]+=me,e.wheelSpin[1]+=me,n.handbrake||(e.wheelSpin[2]+=me,e.wheelSpin[3]+=me),pe}(e,by[e.model],a[t],n);r&&this.reportCollision(e.index,null,r)});for(let t of h6(e.vehicles,i,n))this.reportCollision(t.a,t.b,t);let o=e.vehicles.filter(e=>this.updateLap(e,i[e.index]));this.updateRanks();for(let e of o.sort((e,t)=>e.rank-t.rank))r.emit(`finish`,{vehicle:e.index,rank:e.rank,time:e.finishTime});e.vehicles.forEach((e,n)=>this.updateTrouble(e,t[n],a[n])),this.updateResults()}inputFor(e){let t=this.entries[e.index];return t.holdTime>0?(t.holdTime-=v2,{...T4,handbrake:!0}):t.input.sample(this.state,e.index)}reportCollision(e,t,n){if(n.speed<=wb)return;let r=this.state.vehicles[e].position.y+.5;this.options.events.emit(`collision`,{vehicle:e,other:t,impactSpeed:n.speed,position:{x:n.x,y:r,z:n.z}})}updateLap(e,t){let{events:n,track:r,course:i}=this.options,{laps:a}=this.entries[e.index],o=a.nextDistance(),s=a.update(t,e.position);if(!s||e.finishTime!==null||(e.progress+=Math.round((o-e.progress)/r.length)*r.length,n.emit(`checkpoint`,{vehicle:e.index,checkpoint:s.checkpoint}),s.checkpoint!==0)||(e.lap=(a.passed-1)/i.checkpoints.length+1,e.lap===1))return!1;let c=this.state.raceTime-(1-s.fraction)*v2,l=c-e.lapStart;e.lapTimes=[...e.lapTimes,l],e.bestLap=Math.min(...e.lapTimes),e.lapStart=c;let u=e.lap-1;return u===this.state.totalLaps&&(e.lap=u,e.finishTime=c),n.emit(`lap`,{vehicle:e.index,lap:u,lapTime:l}),e.finishTime!==null}updateRanks(){let e=e=>Math.min(e.progress,this.entries[e.index].laps.nextDistance());[...this.state.vehicles].sort((t,n)=>(t.finishTime??1/0)-(n.finishTime??1/0)||e(n)-e(t)||t.index-n.index).forEach((e,t)=>e.rank=t+1)}updateTrouble(e,t,n){let{track:r}=this.options,i=r.directionAt(r.wrap(e.progress));t.wrongWayTime=e.velocity.x*i.x+e.velocity.z*i.z<-2?t.wrongWayTime+v2:0,e.wrongWay=t.wrongWayTime>Tb,e.index===this.state.playerIndex&&this.state.phase===`racing`&&(t.stuckTime=(n.throttle>.1||n.brake>.1)&&Math.abs(e.speed)<.5?t.stuckTime+v2:0,t.stuckTime>Eb||t.wrongWayTime>e8)&&this.respawn(e)}updateResults(){let{state:e}=this,t=e.vehicles[e.playerIndex];if(e.phase===`racing`){if(t.finishTime===null)return;if(this.options.playerInput){let{track:e}=this.options;this.entries[t.index].input=pb(e,this.line,by[t.model],vb)}this.setPhase(`finished`)}this.finishedFor+=v2,e.resultsFinal=this.finishedFor>60||e.vehicles.every(e=>e.finishTime!==null)}respawn(e){let{track:t,events:n}=this.options,r=this.state.vehicles.filter(t=>t!==e),i=e.progress-6,a=this.freeSpot(i,r);for(;!a;)i-=6,a=this.freeSpot(i,r);Object.assign(e,{progress:i,velocity:{x:0,y:0,z:0},speed:0,yawRate:0,accelForward:0,accelLeft:0,steerAngle:0,throttle:0,brake:0,slip:0,reversing:!1,wrongWay:!1}),d6(e,by[e.model],t,a),e.velocity.y=0;let o=this.entries[e.index];o.holdTime=2,o.stuckTime=0,o.wrongWayTime=0,n.emit(`respawn`,{vehicle:e.index})}freeSpot(e,t){let{track:n}=this.options,r=n.wrap(e),i=n.pointAt(r),a=n.directionAt(r);for(let e of[0,3,-3]){if(this.line.clampToRoad(r,e,1.5)!==e)continue;let n=i.x+a.z*e,o=i.z-a.x*e;if(t.every(e=>Math.hypot(e.position.x-n,e.position.z-o)>6))return{x:n,z:o,yaw:Math.atan2(-a.x,-a.z)}}return null}};function r8(e,t,n,r,{position:i,yaw:a}){let o={...n,index:r,position:{...i},orientation:{x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)},velocity:{x:0,y:0,z:0},speed:0,yawRate:0,accelForward:0,accelLeft:0,reversing:!1,steerAngle:0,wheelSpin:[0,0,0,0],throttle:0,brake:0,slip:0,lap:0,progress:i8(e,i),rank:1,wrongWay:!1,lapTimes:[],bestLap:null,lapStart:0,finishTime:null};return d6(o,by[n.model],t,{...i,yaw:ey(o.orientation)}),o.velocity.y=0,o}function i8(e,{x:t,z:n}){let r=e=>Math.hypot(e.x-t,e.z-n);return e.centerline.reduce((e,t)=>r(t)<r(e)?t:e).s-e.length}function a8(e){let t=Math.round(e*100),n=e=>String(e).padStart(2,`0`);return`${Math.floor(t/6e3)}:${n(Math.floor(t/100)%60)}.${n(t%100)}`}function o8(e,t){e.textContent!==t&&(e.textContent=t)}function s8(e){let t=document.createElement(`button`);t.type=`button`,t.className=`sound`,t.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>
  <path class="off" d="m16 9 6 6m0-6-6 6"/>
</svg>`,t.setAttribute(`aria-label`,`음소거`),t.addEventListener(`click`,()=>{e.setMuted(!e.muted),n()});let n=()=>{let n=String(e.muted);t.getAttribute(`aria-pressed`)!==n&&t.setAttribute(`aria-pressed`,n)};return n(),{element:t,update:n}}var c8=[[`#c8ccd0`,`실버`],[`#f26a1b`,`오렌지`],[`#ee4f8f`,`핑크`],[`#a8d62a`,`라임`],[`#19c2c9`,`민트`],[`#6e1423`,`버건디`],[`#0d0e10`,`검정`],[`#ffffff`,`흰색`]],l8={...Object.fromEntries(c8),"#c0392b":`빨강`,"#1f5fbf":`파랑`,"#e0a80d":`노랑`,"#1f8a5b":`초록`,"#e9ecef":`흰색`,"#23262b":`검정`,"#7a4fb5":`보라`},u8=Object.assign({"./assets/menu/gwanghwamun_creta.webp":`/opus-race/assets/gwanghwamun_creta-Bisp3FA8.webp`,"./assets/menu/gwanghwamun_elantran.webp":`/opus-race/assets/gwanghwamun_elantran-B7GgQ813.webp`,"./assets/menu/gwanghwamun_ioniq5n.webp":`/opus-race/assets/gwanghwamun_ioniq5n-Byo4GShP.webp`,"./assets/menu/gwanghwamun_ioniq6.webp":`/opus-race/assets/gwanghwamun_ioniq6-D3VNj6KU.webp`,"./assets/menu/gwanghwamun_kona.webp":`/opus-race/assets/gwanghwamun_kona-CtySW71N.webp`,"./assets/menu/shibuya_creta.webp":`/opus-race/assets/shibuya_creta-Cytxvzlr.webp`,"./assets/menu/shibuya_elantran.webp":`/opus-race/assets/shibuya_elantran-DqF0swkV.webp`,"./assets/menu/shibuya_ioniq5n.webp":`/opus-race/assets/shibuya_ioniq5n-krb7zVzo.webp`,"./assets/menu/shibuya_ioniq6.webp":`/opus-race/assets/shibuya_ioniq6-PZbbqMDf.webp`,"./assets/menu/shibuya_kona.webp":`/opus-race/assets/shibuya_kona-CLUIGAr4.webp`}),d8=(e,t)=>u8[`./assets/menu/${e}_${t}.webp`],f8=({frontDriveRatio:e})=>e===1?`전륜구동`:e===0?`후륜구동`:`4륜구동`,p8={electric:`전기`,combustion:`엔진`},m8={creta:0,elantran:1,ioniq6:2,ioniq5n:3,kona:4},h8=[[`크레타`,`2020 Hyundai ix25 - 2022 Hyundai Creta`,`2020-hyundai-ix25-2022-hyundai-creta-fa88bbdbe0df406b8eab167b9591d2f2`,`by-nc`],[`아반떼 N`,`2024 Hyundai Elantra N`,`2024-hyundai-elantra-n-4ba1b1b0eb844e318cc708ada1f2f51f`,`by-nc-sa`],[`아이오닉 5 N NPX1`,`2024 Hyundai Ioniq 5 N NPX1 Concept`,`2024-hyundai-ioniq-5-n-npx1-concept-357dc384d32342dea4be8f2511b969b3`,`by-nc-sa`],[`코나 일렉트릭`,`2024 Hyundai Kona Electric`,`2024-hyundai-kona-electric-897f9ee7eeda4b989f030988e237ae9a`,`by-nc-sa`]],g8=[[`아이오닉 6`,`2023 Hyundai Ioiq 6`,`2023-hyundai-ioiq-6-5ae73f32c4fb4e1cb291944a1ea007ed`,`by`]],_8=(e,t)=>`<a href="${e}" target="_blank" rel="noreferrer">${t}</a>`,v8=e=>e.map(([e,t,n,r])=>`<li>${e}: ${_8(`https://sketchfab.com/3d-models/${n}`,t)} — ${_8(`http://creativecommons.org/licenses/${r}/4.0/`,`CC ${r.toUpperCase()} 4.0`)}</li>`).join(``),y8={shibuya:{creditLine:`3D 도시 모델(Project PLATEAU, 일본 국토교통성)을 가공하여 제작 · © OpenStreetMap contributors · 일본 국토지리원 표고 타일을 가공하여 제작`,credits:`
      <li>3D 도시 모델 Project PLATEAU 시부야구·미나토구(2025년도), 일본 국토교통성 — <a href="https://www.mlit.go.jp/plateau/site-policy/" target="_blank" rel="noreferrer">PLATEAU 사이트 정책</a>(CC BY 4.0 호환)</li>
      <li>도로·횡단보도·건물 이름·나무 © OpenStreetMap contributors — <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">ODbL 1.0</a></li>
      <li>기반지도정보 수치표고모델 DEM5A·지오이드고, 일본 국토지리원 — <a href="https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html" target="_blank" rel="noreferrer">콘텐츠 이용규약</a></li>`},gwanghwamun:{creditLine:`© OpenStreetMap contributors · Copernicus DEM GLO-30을 가공하여 제작`,credits:`
      <li>도로, 차로 수, 횡단보도, 보도와 광장, 건물 윤곽·높이·층수, 담, 가로등 자리: © OpenStreetMap contributors — <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">ODbL 1.0</a></li>
      <li>노면 높이, 지면, 북악산·인왕산·북한산·남산: Copernicus DEM GLO-30 — © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</li>`}},b8=`
  <header class="menu-head">
    <h1>OPUS RACE</h1>
    <p class="steps"><span>1 코스</span><b aria-current="step">2 차량</b></p>
    <button type="button" class="route">
      <span class="route-name"></span>
      <span class="route-info"><span>실제 도로 <b data-km></b>km · <b data-laps></b>랩</span> <em>코스 다시 고르기</em></span>
    </button>
  </header>
  <div class="menu-body">
    <fieldset class="models">
      <legend class="sr-only">차종</legend>
      ${Object.values(by).sort((e,t)=>m8[e.id]-m8[t.id]).map(e=>`<label><input type="radio" name="model" value="${e.id}"><span><b>${e.displayName}</b>
            <small><em class="${e.powertrain}">${p8[e.powertrain]}</em> ${(e=>`${e.maxPower/1e3}kW`)(e)}</small></span></label>`).join(``)}
    </fieldset>
    <dl class="specs">
      <div><dt>구동</dt><dd data-spec="drive"></dd></div>
      <div><dt>중량(운전자 포함)</dt><dd data-spec="mass"></dd></div>
      <div><dt>게임 최고 속도</dt><dd data-spec="speed"></dd></div>
    </dl>
    <p class="concept" hidden>NPX1은 콘셉트 차라, 제원은 양산형 아이오닉 5 N 기준입니다.</p>
    <fieldset class="colors">
      <legend class="sr-only">차 색</legend>
      ${c8.map(([e,t])=>`<label title="${t}"><input type="radio" name="color" value="${e}" aria-label="${t}"><span style="background:${e}"></span></label>`).join(``)}
    </fieldset>
    <button type="button" class="start"><span>레이스 시작</span> <kbd aria-hidden="true">Enter</kbd></button>
    <div class="menu-foot">
      <button type="button" data-open="controls">조작법</button>
      <button type="button" data-open="credits">출처</button>
      <p class="credit-line"></p>
    </div>
  </div>
  <div class="preload">
    <p role="progressbar" aria-label="도시 불러오기 진행률" aria-valuemin="0" aria-valuemax="100">도시 불러오는 중 <b></b><i></i></p>
    <p class="preload-color" hidden>고른 색은 3D 화면에서 보입니다.</p>
  </div>
  <dialog data-dialog="controls" aria-labelledby="controls-title">
    <h2 id="controls-title">조작법</h2>
    <dl class="keys">
      <div><dt>W / ↑</dt><dd>가속</dd></div>
      <div><dt>S / ↓</dt><dd>제동 · 후진</dd></div>
      <div><dt>A D / ← →</dt><dd>조향</dd></div>
      <div><dt>Space</dt><dd>핸드브레이크</dd></div>
      <div><dt>R</dt><dd>코스로 복귀</dd></div>
      <div><dt>P / Esc</dt><dd>일시정지</dd></div>
      <div><dt>M</dt><dd>소리 끄기·켜기</dd></div>
    </dl>
    <p>게임패드(주행 전용): 왼쪽 스틱·십자키 좌우로 조향, RT 가속, LT 제동, A 핸드브레이크</p>
    <p>터치 기기에서는 화면 버튼으로 운전합니다.</p>
    <form method="dialog"><button>닫기</button></form>
  </dialog>
  <dialog data-dialog="credits" aria-labelledby="credits-title">
    <!-- 첫 초점이 외부 링크면 Enter에 새 탭이 열린다. -->
    <h2 id="credits-title" tabindex="-1" autofocus>출처</h2>
    <p>아래 공개 자료를 게임용으로 가공했습니다. 원본 그대로가 아니며, 제공 기관이 이 결과물을 보증하지 않습니다.</p>
    <ul data-course-credits>
      <li>노면·벽 텍스처: ambientCG(CC0 1.0)</li>
      <li>사람 모델: Blender Human Base Meshes를 가공(CC0 1.0)</li>
      <li>글꼴: 간판은 Google Fonts, 제목은 Bebas Neue(SIL OFL 1.1)</li>
      <li>간판·광고의 상호와 제품은 가상이며, 일부 그림은 AI 생성 이미지입니다.</li>
    </ul>
    <h3>차량 모델</h3>
    <p>원본을 게임용으로 변환했습니다(축척 조정, 삼각형 감축, 재질 병합, 바퀴 분리 등). 작성자와 라이선스는 차마다 다릅니다.</p>
    <p>작성자 ${_8(`https://sketchfab.com/ddiaz-design`,`Ddiaz Design`)}. <strong>비상업 조건이라 상업적으로 쓸 수 없습니다.</strong></p>
    <ul>${v8(h8)}</ul>
    <p>작성자 ${_8(`https://sketchfab.com/tonielpro520`,`tonielpro520`)}. 출처를 밝히면 상업적으로도 쓸 수 있습니다.</p>
    <ul>${v8(g8)}</ul>
    <p>SA가 붙은 모델은 변환한 파일도 같은 라이선스(동일조건변경허락)로 배포합니다.</p>
    <form method="dialog"><button>닫기</button></form>
  </dialog>
`;function x8({state:e,course:t,courseId:n,commands:r},i,a,o){let s=document.createElement(`div`);s.className=`still`,s.setAttribute(`aria-hidden`,`true`),s.innerHTML=`<img alt="">`;let c=s.querySelector(`img`),l=document.createElement(`main`);l.className=`menu`,l.dataset.screen=`menu`,l.hidden=!0,l.innerHTML=b8,i.append(s,l);let u=s8(a);l.querySelector(`.credit-line`).before(u.element);let{creditLine:d,credits:f}=y8[n];l.querySelector(`.route-name`).textContent=i.querySelector(`.loading-route`).dataset[n],l.querySelector(`.route`).addEventListener(`click`,()=>r.emit(`changeCourse`)),l.querySelector(`.credit-line`).textContent=d,l.querySelector(`[data-course-credits]`).insertAdjacentHTML(`afterbegin`,f),l.querySelector(`[data-km]`).textContent=(t.length/1e3).toFixed(2);let p=e=>l.querySelector(e),m=p(`.start`),h=p(`.start span`),g=()=>{!l.hidden&&!e.startPending&&r.emit(`start`)};l.addEventListener(`change`,t=>{let{name:n,value:i}=t.target;r.emit(`selectVehicle`,{...e.selection,...n===`model`?{model:i}:{color:i}})}),m.addEventListener(`click`,g);for(let e of l.querySelectorAll(`[data-open]`))e.addEventListener(`click`,()=>p(`[data-dialog="${e.dataset.open}"]`).showModal());addEventListener(`keydown`,e=>{e.code!==`Enter`&&e.code!==`NumpadEnter`||l.hidden||l.querySelector(`dialog[open]`)||e.target instanceof Element&&e.target.closest(`[data-open], .sound, .route`)||(e.preventDefault(),e.repeat||g())});let _=p(`.preload`),v=p(`[role="progressbar"]`),y=-1,b=``;return t=>{let r=e.loadProgress===1;if(s.classList.toggle(`gone`,r||o),_.hidden=r,!r&&!o){let t=d8(n,e.selection.model);c.getAttribute(`src`)!==t&&(c.src=t);let r=Math.floor(e.loadProgress*100);r!==y&&(y=r,v.querySelector(`b`).textContent=`${r}%`,v.querySelector(`i`).style.transform=`scaleX(${e.loadProgress})`,v.setAttribute(`aria-valuenow`,String(r))),p(`.preload-color`).hidden=e.selection.color===c8[0][0]}let i=e.phase===`menu`&&e.loadError===null&&!t;if(l.hidden===i){if(l.hidden=!i,i)m.focus({preventScroll:!0});else for(let e of l.querySelectorAll(`dialog`))e.close()}if(!i)return;u.update();let a=String(e.startPending);m.getAttribute(`aria-busy`)!==a&&(m.setAttribute(`aria-busy`,a),m.setAttribute(`aria-disabled`,a),h.textContent=e.startPending?`차 준비 중…`:`레이스 시작`);let{model:d,color:f}=e.selection,g=`${d} ${f} ${e.totalLaps}`;if(g===b)return;b=g;let x=by[d];((e,t)=>l.querySelector(`input[name="${e}"][value="${t}"]`))(`model`,d).checked=!0;for(let e of l.querySelectorAll(`input[name="color"]`))e.checked=e.value===f;p(`[data-laps]`).textContent=String(e.totalLaps),p(`.concept`).hidden=d!==`ioniq5n`,p(`[data-spec="drive"]`).textContent=f8(x),p(`[data-spec="mass"]`).textContent=`${x.mass.toLocaleString(`ko-KR`)}kg`,p(`[data-spec="speed"]`).textContent=`${Math.round(x.maxSpeed*3.6)}km/h`}}function S8(e,t,n,r){let i=document.createElement(`div`);return i.className=`panel ${t}`,i.dataset.screen=t,i.hidden=!0,i.innerHTML=`<div class="panel-box" role="dialog" aria-modal="true" aria-labelledby="${t}-title">
    <h2 id="${t}-title">${n}</h2>${r}</div>`,e.append(i),i}function C8({state:e,commands:t},n,r){let i=S8(n,`pause`,`일시정지`,`<button type="button" class="primary" data-do="resume">계속</button>
    <button type="button" data-do="restart">다시 시작</button>
    <button type="button" data-do="exit">메뉴로</button>
    <div class="volume"><label>음량 <input type="range" min="0" max="100" step="5"></label></div>`),a=S8(n,`result`,`결과`,`<table>
      <thead><tr><th scope="col">순위</th><th scope="col">차</th><th scope="col">기록</th><th scope="col">차이</th></tr></thead>
      <tbody></tbody>
    </table>
    <p class="my-laps"></p>
    <div class="actions">
      <button type="button" class="primary" data-do="restart">다시 시작 <kbd aria-hidden="true">Enter</kbd></button>
      <button type="button" data-do="exit">메뉴로</button>
    </div>`);for(let e of[i,a])e.addEventListener(`click`,e=>{let n=e.target.closest(`[data-do]`)?.dataset.do;n===`resume`&&t.emit(`setPaused`,{paused:!1}),n===`restart`&&t.emit(`restart`),n===`exit`&&t.emit(`exitToMenu`)});let o=s8(r),s=i.querySelector(`input`);s.addEventListener(`input`,()=>r.setVolume(s.valueAsNumber/100)),i.querySelector(`.volume`).append(o.element);let c=a.querySelector(`tbody`),l=a.querySelector(`.my-laps`),u=``;function d(){let t=[...e.vehicles].sort((e,t)=>e.rank-t.rank),n=e.vehicles[e.playerIndex],r=JSON.stringify([e.resultsFinal,t.map(e=>[e.index,e.finishTime])]);if(r===u)return;u=r;let i=t[0].finishTime;c.innerHTML=t.map(t=>{let r=t.finishTime===null?e.resultsFinal?`미완주`:`주행 중`:a8(t.finishTime),a=t.finishTime===null||t.rank===1?`—`:`+${(t.finishTime-i).toFixed(2)}`,o=l8[t.color]??t.color;return`<tr${t===n?` class="me"`:``}><td>${t.rank}</td>
          <td><i style="background:${t.color}" role="img" aria-label="${o}"></i>${by[t.model].displayName}${t===n?` <em>나</em>`:``}</td>
          <td>${r}</td><td>${a}</td></tr>`}).join(``),o8(l,``),l.innerHTML=n.lapTimes.map((e,t)=>`<span${e===n.bestLap?` class="best"`:``}>${t+1}랩 ${a8(e)}${e===n.bestLap?` 최고`:``}</span>`).join(``)}let f=null;return()=>{let t=e.paused?i:e.phase===`finished`?a:null;if(t!==f&&(f&&(f.hidden=!0),f=t,u=``,f&&(f.hidden=!1,f===a&&d(),f.querySelector(`.primary`).focus({preventScroll:!0}))),f===a&&d(),f===i){o.update();let e=String(Math.round(r.volume*100));s.value!==e&&(s.value=e)}}}var w8={shibuya:{shot:`/opus-race/assets/loading-C2eP-K3Y.webp`,km:`3.17`,intro:`스크램블 교차로에서 오모테산도를 도는 네온 밤거리`},gwanghwamun:{shot:`/opus-race/assets/card-gwanghwamun-CaRkdQMp.webp`,km:`3.26`,intro:`광화문에서 율곡로·을지로·소공로를 도는 큰길`}};function T8({state:e,commands:t},n){addEventListener(`keydown`,r=>{let{code:i,repeat:a,target:o}=r;if(r.metaKey||r.ctrlKey||r.altKey)return;let s=i===`Enter`||i===`NumpadEnter`;a?(s||i===`Space`)&&(e.paused||e.phase===`finished`)&&r.preventDefault():(i===`KeyM`&&n.setMuted(!n.muted),i!==`KeyP`&&i!==`Escape`||e.phase!==`countdown`&&e.phase!==`racing`||(r.preventDefault(),t.emit(`setPaused`,{paused:!e.paused})),s&&e.phase===`finished`&&!(o instanceof Element&&o.closest(`[data-do="exit"]`))&&(r.preventDefault(),t.emit(`restart`)))})}function E8(e,t){let n=e.querySelector(`[data-screen="loading"]`),r=n.querySelector(`.loading-error`);if(r.hidden){n.classList.remove(`done`),delete document.documentElement.dataset.entry,e.querySelector(`[data-screen="course"]`)?.remove(),n.querySelector(`.loading-run`).hidden=!0,r.querySelector(`.loading-detail`).textContent=`자세한 정보: ${t}`,r.hidden=!1;for(let t of e.querySelectorAll(`dialog[open]`))t.close();r.querySelector(`button`).focus()}}var ex=(function(){var e=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),t=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!=`object`)return{supported:!1};var n=WebAssembly.validate(e)?a(`b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb`):a(`b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb`),r,i=WebAssembly.instantiate(n,{}).then(function(e){(r=e.instance).exports.__wasm_call_ctors()});function a(e){for(var n=new Uint8Array(e.length),r=0;r<e.length;++r){var i=e.charCodeAt(r);n[r]=i>96?i-97:i>64?i-39:i+4}for(var a=0,r=0;r<e.length;++r)n[a++]=n[r]<60?t[n[r]]:(n[r]-60)*64+n[++r];return n.buffer.slice(0,a)}function o(e,t,n,r,i,a,o){var s=e.exports.sbrk,c=r+3&-4,l=s(c*i),u=s(a.length),d=new Uint8Array(e.exports.memory.buffer);d.set(a,u);var f=t(l,r,i,u,a.length);if(f==0&&o&&o(l,c,i),n.set(d.subarray(l,l+r*i)),s(l-s(0)),f!=0)throw Error(`Malformed buffer data: `+f)}var s={NONE:``,OCTAHEDRAL:`meshopt_decodeFilterOct`,QUATERNION:`meshopt_decodeFilterQuat`,EXPONENTIAL:`meshopt_decodeFilterExp`,COLOR:`meshopt_decodeFilterColor`},c={ATTRIBUTES:`meshopt_decodeVertexBuffer`,TRIANGLES:`meshopt_decodeIndexBuffer`,INDICES:`meshopt_decodeIndexSequence`},l=[],u=0;function d(e){var t={object:new Worker(e),pending:0,requests:{}};return t.object.onmessage=function(e){var n=e.data;t.pending-=n.count,t.requests[n.id][n.action](n.value),delete t.requests[n.id]},t}function f(e){var t=e.data;self.ready.then(function(e){if(!t.id)return self.close();try{var n=new Uint8Array(t.count*t.size);o(e,e.exports[t.mode],n,t.count,t.size,t.source,e.exports[t.filter]),self.postMessage({id:t.id,count:t.count,action:`resolve`,value:n},[n.buffer])}catch(e){self.postMessage({id:t.id,count:t.count,action:`reject`,value:e})}})}return{ready:i,supported:!0,useWorkers:function(e){(function(e){for(var t=`self.ready = WebAssembly.instantiate(new Uint8Array([`+new Uint8Array(n)+`]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = `+f.name+`;`+o.toString()+f.toString(),r=new Blob([t],{type:`text/javascript`}),i=URL.createObjectURL(r),a=l.length;a<e;++a)l[a]=d(i);for(var a=e;a<l.length;++a)l[a].object.postMessage({});l.length=e,URL.revokeObjectURL(i)})(e)},decodeVertexBuffer:function(e,t,n,i,a){o(r,r.exports.meshopt_decodeVertexBuffer,e,t,n,i,r.exports[s[a]])},decodeIndexBuffer:function(e,t,n,i){o(r,r.exports.meshopt_decodeIndexBuffer,e,t,n,i)},decodeIndexSequence:function(e,t,n,i){o(r,r.exports.meshopt_decodeIndexSequence,e,t,n,i)},decodeGltfBuffer:function(e,t,n,i,a,l){o(r,r.exports[c[a]],e,t,n,i,r.exports[s[l]])},decodeGltfBufferAsync:function(e,t,n,a,d){return l.length>0?function(e,t,n,r,i){for(var a=l[0],o=1;o<l.length;++o)l[o].pending<a.pending&&(a=l[o]);return new Promise(function(o,s){var c=new Uint8Array(n),l=++u;a.pending+=e,a.requests[l]={resolve:o,reject:s},a.object.postMessage({id:l,count:e,size:t,source:c,mode:r,filter:i},[c.buffer])})}(e,t,n,c[a],s[d]):i.then(function(){var i=new Uint8Array(e*t);return o(r,r.exports[c[a]],i,e,t,n,r.exports[s[d]]),i})}}})();function tx(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new mo;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=nx(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=nx(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function nx(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?g:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Ca(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function rx(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function ix(e){let t=new Map,n=new Map,r=e.clone();return ax(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function ax(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)ax(e.children[r],t.children[r],n)}var ox=class extends pf{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new fx(e)}),this.register(function(e){return new px(e)}),this.register(function(e){return new mx(e)}),this.register(function(e){return new Cx(e)}),this.register(function(e){return new wx(e)}),this.register(function(e){return new Tx(e)}),this.register(function(e){return new gx(e)}),this.register(function(e){return new _x(e)}),this.register(function(e){return new vx(e)}),this.register(function(e){return new yx(e)}),this.register(function(e){return new dx(e)}),this.register(function(e){return new bx(e)}),this.register(function(e){return new hx(e)}),this.register(function(e){return new Sx(e)}),this.register(function(e){return new xx(e)}),this.register(function(e){return new lx(e)}),this.register(function(e){return new Ex(e,$.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new Ex(e,$.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new e5(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=pp.extractUrlBase(e);a=pp.resolveURL(t,this.path)}else a=pp.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new gf(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===t5){try{a[$.KHR_BINARY_GLTF]=new i5(e)}catch(e){r&&r(e);return}i=JSON.parse(a[$.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new t7(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case $.KHR_MATERIALS_UNLIT:a[t]=new ux;break;case $.KHR_DRACO_MESH_COMPRESSION:a[t]=new a5(i,this.dracoLoader);break;case $.KHR_TEXTURE_TRANSFORM:a[t]=new o5;break;case $.KHR_MESH_QUANTIZATION:a[t]=new s5;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function sx(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function cx(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var $={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},lx=class{constructor(e){this.parser=e,this.name=$.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new Y(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],B);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new fp(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new lp(s),o.distance=c;break;case`spot`:o=new sp(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),S5(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},ux=class{constructor(){this.name=$.KHR_MATERIALS_UNLIT}getMaterialType(){return os}extendParams(e,t,n){let r=[];e.color=new Y(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],B),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,dt))}return Promise.all(r)}},dx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},fx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new G(e,e)}return Promise.all(r)}},px=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},mx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_DISPERSION}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},hx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},gx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_SHEEN}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new Y(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],B)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,dt)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},_x=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},vx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_VOLUME}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new Y().setRGB(i[0],i[1],i[2],B),Promise.all(r)}},yx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_IOR}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},bx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_SPECULAR}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new Y().setRGB(i[0],i[1],i[2],B),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,dt)),Promise.all(r)}},xx=class{constructor(e){this.parser=e,this.name=$.EXT_MATERIALS_BUMP}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},Sx=class{constructor(e){this.parser=e,this.name=$.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return cx(this.parser,e,this.name)===null?null:ld}extendMaterialParams(e,t){let n=cx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},Cx=class{constructor(e){this.parser=e,this.name=$.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},wx=class{constructor(e){this.parser=e,this.name=$.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},Tx=class{constructor(e){this.parser=e,this.name=$.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},Ex=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},e5=class{constructor(e){this.name=$.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==d5.TRIANGLES&&e.mode!==d5.TRIANGLE_STRIP&&e.mode!==d5.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new J,n=new K,a=new un,s=new K(1,1,1),c=new Sc(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new mc(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new mo,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new mc(t.array,t.itemSize,t.normalized))}oi.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},t5=`glTF`,n5=12,r5={JSON:0x4e4f534a,BIN:5130562},i5=class{constructor(e){this.name=$.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,n5),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==t5)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-n5,i=new DataView(e,n5),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===r5.JSON){let r=new Uint8Array(e,n5+a,t);this.content=n.decode(r)}else if(r===r5.BIN){let n=n5+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},a5=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=$.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=g5[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=g5[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=f5[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,B,n)})})}},o5=class{constructor(){this.name=$.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},s5=class{constructor(){this.name=$.KHR_MESH_QUANTIZATION}},c5=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},l5=new un,u5=class extends c5{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return l5.fromArray(i).normalize().toArray(i),i}},d5={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},f5={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},p5={9728:i,9729:s,9984:a,9985:c,9986:o,9987:l},m5={33071:au,33648:ou,10497:as},h5={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},g5={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},_5={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},v5={CUBICSPLINE:void 0,LINEAR:at,STEP:it},y5={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function b5(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new cd({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function x5(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function S5(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function C5(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function w5(e){let t,n=e.extensions&&e.extensions[$.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+T5(n.attributes):e.indices+`:`+T5(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+T5(e.targets[n]);return t}function T5(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function E5(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var e7=new J,t7=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new sx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new yf(this.options.manager):new gp(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new gf(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return x5(i,a,r),S5(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[$.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(pp.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=h5[r.type],t=f5[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new Ca(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=h5[r.type],o=f5[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new ho(f,u/s),t.cache.add(n,c)),p=new vo(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new Ca(f,a,d);if(r.sparse!==void 0){let t=h5.SCALAR,n=f5[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new Ca(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=p5[n.magFilter]||1006,t.minFilter=p5[n.minFilter]||1008,t.wrapS=m5[n.wrapS]||1e3,t.wrapT=m5[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new En(e);t.needsUpdate=!0,n(t)}),t.load(pp.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),S5(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[$.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[$.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[$.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new gl,wo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new nl,wo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return cd}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[$.KHR_MATERIALS_UNLIT]){let e=r[$.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new Y(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],B),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,dt)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||y5.OPAQUE;if(l===y5.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===y5.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==os&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new G(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==os&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==os){let e=i.emissiveFactor;o.emissive=new Y().setRGB(e[0],e[1],e[2],B)}return i.emissiveTexture!==void 0&&a!==os&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,dt)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),S5(n,i),t.associations.set(n,{materials:e}),i.extensions&&x5(r,n,i),n})}createUniqueName(e){let t=am.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[$.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return n7(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=w5(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[$.KHR_DRACO_MESH_COMPRESSION]?i(o):n7(new mo,o,t),o.mode===d5.TRIANGLE_STRIP?e=e.then(e=>rx(e,1)):o.mode===d5.TRIANGLE_FAN&&(e=e.then(e=>rx(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?b5(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===d5.TRIANGLES||u.mode===d5.TRIANGLE_STRIP||u.mode===d5.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new cc(l,f):new ws(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===d5.LINES)d=new ml(l,f);else if(u.mode===d5.LINE_STRIP)d=new ul(l,f);else if(u.mode===d5.LINE_LOOP)d=new hl(l,f);else if(u.mode===d5.POINTS)d=new xl(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&C5(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),S5(d,i),u.extensions&&x5(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&x5(r,c[0],i),c[0];let l=new si;i.extensions&&x5(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new ap(ln.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new up(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),S5(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new J;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new pc(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new cf(i,void 0,l);return S5(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,e7)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new K().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new lc:t.length>1?new si:t.length===1?t[0]:new oi)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),S5(o,i),i.extensions&&x5(n,o,i),i.matrix!==void 0){let e=new J;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new si;n.name&&(i.name=r.createUniqueName(n.name)),S5(i,n),n.extensions&&x5(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(ix(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof wo||e instanceof En)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(_5[i.path]===_5.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),_5[i.path]){case _5.weights:c=nf;break;case _5.rotation:c=af;break;case _5.translation:case _5.scale:c=sf;break;default:c=n.itemSize===1?nf:sf}let u=r.interpolation===void 0?at:v5[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+_5[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=E5(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof af?u5:c5)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function n7(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=g5[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return gn.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${gn.workingColorSpace}" not supported.`),S5(e,t),function(e,t,n){let r=t.attributes,i=new ia;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new K(t[0],t[1],t[2]),new K(a[0],a[1],a[2])),e.normalized){let t=E5(f5[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new K,t=new K;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=E5(f5[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new ro;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var r7=[`wheel_FL`,`wheel_FR`,`wheel_RL`,`wheel_RR`],i7=[`body`,`glass`,...r7,`headlight`,`taillight`],a7=[0,20,60],o7=.1,s7=4,c7=.02,l7=1.3,u7=7,d7=new ox().setMeshoptDecoder(ex),f7=new Map,p7=class e{object=new es;paint=[];headlights=[];taillights=[];wheels=r7.map(()=>[]);calipers=[];headlightsOn=!0;static async load(t,n){let r=new e(await function(e){let t=f7.get(e);return t||(t=Promise.all(a7.map(async(t,n)=>{let{scene:r}=await d7.loadAsync(`/opus-race/models/${e}_lod${n}.glb`);for(let t of i7)if(!r.getObjectByName(t))throw Error(`${e} LOD${n}에 노드 ${t}이 없습니다`);return r})),f7.set(e,t),t.catch(()=>f7.delete(e))),t}(t));return r.setColor(n),r.setHeadlights(!0),r.setBrake(0),r}constructor(e){e.forEach((e,t)=>{let n=e.clone();this.object.addLevel(n,a7[t],o7);let r=new Map;n.traverse(e=>{let t=r7.indexOf(e.name);if(t>=0&&this.wheels[t].push(e),e.name.startsWith(`caliper_`)&&this.calipers.push(e),!(e instanceof ws))return;e.castShadow=!0,e.receiveShadow=!0;let n={paint:this.paint,headlight:this.headlights,taillight:this.taillights}[e.material.name];if(!n)return;let i=r.get(e.material);i||(i=e.material.clone(),r.set(e.material,i),n.push(i)),e.material=i})});for(let e of[...this.wheels.flat(),...this.calipers])e.rotation.order=`YXZ`}setColor(e){for(let t of this.paint)t.color.set(e)}setHeadlights(e){this.headlightsOn=e;for(let t of this.headlights)t.emissiveIntensity=e?s7:0}setBrake(e){let t=this.headlightsOn?l7:c7;for(let n of this.taillights)n.emissiveIntensity=e>.01?u7:t}update(e){this.object.position.copy(e.position),this.object.quaternion.copy(e.orientation),this.wheels.forEach((t,n)=>{let r=n<2?e.steerAngle:0;for(let i of t)i.rotation.set(-e.wheelSpin[n],r,0)});for(let t of this.calipers)t.rotation.y=e.steerAngle;this.setBrake(e.brake)}dispose(){for(let e of[...this.paint,...this.headlights,...this.taillights])e.dispose()}};async function m7(e=`shibuya`){let t=await(await sy(C2(e,`city.json`))).json(),n=new ox().setMeshoptDecoder(ex),r=new si;r.name=`city`;let i=new Map;return await Promise.all(t.tiles.map(async t=>{let{scene:a}=await n.parseAsync(await(await sy(C2(e,`city/${t.file}`))).arrayBuffer(),``);a.name=t.file.replace(`.glb`,``),a.traverse(e=>{if(!(e instanceof ws))return;let t=e.material,n=t.name,r=i.get(n);r?(e.material=r,t.dispose()):(n.startsWith(`marking`)&&(t.polygonOffset=!0,t.polygonOffsetFactor=-2,t.polygonOffsetUnits=-8),i.set(n,t)),e.matrixAutoUpdate=!1,e.updateMatrix()}),r.add(a)})),{root:r,index:t,materials:i,dispose(){r.traverse(e=>{e instanceof ws&&e.geometry.dispose()});for(let e of i.values())e.dispose();r.removeFromParent()}}}var h7=new up(-1,1,1,-1,0,1),g7=new class extends mo{constructor(){super(),this.setAttribute(`position`,new Ea([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new Ea([0,2,0,0,2,0],2))}},_7=class{constructor(e){this._mesh=new ws(g7,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,h7)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},v7=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,y7=class{raw=new nr(1,1,{type:_,depthBuffer:!1,minFilter:i,magFilter:i});smooth=this.raw.clone();march;blur;uniforms;inverse=new J;eye=new K;constructor(e){this.uniforms={uHaze:{value:this.smooth.texture},uDepth:{value:e},uClip:{value:new G}},this.march=new _7(new od({defines:{DUSK:``},uniforms:{...uy,uDepth:{value:e},uInverse:{value:this.inverse},uEye:{value:this.eye}},vertexShader:v7,fragmentShader:`
        varying vec2 vUv;
        uniform highp sampler2D uDepth;
        uniform mat4 uInverse;
        uniform vec3 uEye;
        ${dy}
        const int STEPS = 12;
        /** 전조등과 후미등이 공기를 비춘 빛. */
        vec3 carAir(vec3 p, vec3 ray, bool near[6]) {
          vec3 sum = vec3(0.);
          for (int i = 0; i < 6; i++) {
            if (!near[i]) continue;
            vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
            float ahead = dot(r, f), side = dot(r, normalize(vec3(-f.z, 0., f.x))), up = r.y - ahead * f.y - .68;
            if (ahead > 2.) {
              float d = ahead - 1.6, yaw = side / d, pitch = up / d;
              // 마주 오는 전조등은 보는 쪽으로 곧장 흩어져 더 밝다
              sum += vec3(1., .95, .86) * 260. * exp(-yaw * yaw * 8. - max(pitch - .02, 0.) * 26. - max(-pitch - .03, 0.) * 7.) / (d * d + 14.) * (.6 + 3. * pow(max(-dot(ray, f), 0.), 6.)) * exp(-d * .045);
            } else if (ahead < -1.6) {
              vec3 l = vec3(max(abs(side) - .6, 0.), up - .17, ahead + 2.2);
              sum += vec3(1., .045, .02) * uCarForward[i].w * 1.0 / (dot(l, l) + .5);
            }
          }
          return sum;
        }
        void main() {
          ivec2 px = ivec2(gl_FragCoord.xy);
          vec4 h = uInverse * vec4(vec3(vUv, texelFetch(uDepth, min(px * 2, textureSize(uDepth, 0) - 1), 0).r) * 2. - 1., 1.);
          vec3 ray = h.xyz / h.w - uEye;
          float far = length(ray), reach = min(far, 160.);
          ray /= far;
          bool near[6];
          for (int i = 0; i < 6; i++) {
            vec3 to = uCarPosition[i].xyz + uCarForward[i].xyz * 9. - uEye;
            float along = clamp(dot(to, ray), 0., reach);
            vec3 miss = to - ray * along;
            near[i] = dot(miss, miss) < 320.;
          }
          ivec2 b = px & 3;
          int order = ((b.x ^ b.y) & 1) * 8 + (b.y & 1) * 4 + (((b.x ^ b.y) >> 1) & 1) * 2 + ((b.y >> 1) & 1);   // 4×4 베이어
          float start = (float(order) + .5) / 16.;
          vec3 air = duskHaze(vec3(ray.x, 0., ray.z)) * .8, sum = vec3(0.);
          for (int i = 0; i < STEPS; i++) {
            float a = (float(i) + start) / float(STEPS), t = reach * a * a, width = reach * 2. * a / float(STEPS);
            vec3 p = uEye + ray * t;
            vec4 lit = textureLod(uLightMap, (p.xz - uLightRect.xy) * uLightRect.zw, 0.);
            float high = max(p.y - lit.a, 0.);
            // 낮게 깔린 물안개는 바람에 밀리며 뭉치고, 위로는 고르고 옅다
            float mist = exp(-high / 2.6) * mix(.35, 1.65, noise(p.xz * .085 + vec2(uTime * .22, uTime * .10) + high * .15));
            float dense = .55 * exp(-high / 26.) + 1.15 * mist;
            sum += (lit.rgb * exp(-max(high - 5.5, 0.) / 2.4) + carAir(p, ray, near) + air) * dense * width * exp(-t * .007);
          }
          gl_FragColor = vec4(min(sum * .00094, vec3(4.)), min(dot(h.xyz / h.w - uEye, ray) , 400.));
        }`,depthTest:!1,depthWrite:!1})),this.blur=new _7(new od({uniforms:{uMap:{value:this.raw.texture}},vertexShader:v7,fragmentShader:`
        uniform sampler2D uMap;
        void main() {
          ivec2 px = ivec2(gl_FragCoord.xy), edge = textureSize(uMap, 0) - 1;
          float here = texelFetch(uMap, px, 0).a, total = 0.;
          vec3 sum = vec3(0.);
          for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
            vec4 s = texelFetch(uMap, clamp(px + ivec2(x, y), ivec2(0), edge), 0);
            float w = exp(-abs(s.a - here) / (here * .08 + .3)) + 1e-3;
            sum += s.rgb * w; total += w;
          }
          gl_FragColor = vec4(sum / total, here);
        }`,depthTest:!1,depthWrite:!1}))}get passes(){return[this.march,this.blur]}setSize(e,t){for(let n of[this.raw,this.smooth])n.setSize(Math.ceil(e/2),Math.ceil(t/2))}render(e,t){this.inverse.multiplyMatrices(t.matrixWorld,t.projectionMatrixInverse),this.eye.setFromMatrixPosition(t.matrixWorld),this.uniforms.uClip.value.set(t.near,t.far),e.setRenderTarget(this.raw),this.march.render(e),e.setRenderTarget(this.smooth),this.blur.render(e)}dispose(){this.raw.dispose(),this.smooth.dispose();for(let e of this.passes)e.material.dispose(),e.dispose()}},b7=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,x7=()=>cy.dusk?{DUSK:``}:{},S7=class{scene=new nr(1,1,{type:_,samples:4,...cy.dusk&&{depthTexture:new Tl(1,1)}});haze=cy.dusk?new y7(this.scene.depthTexture):null;chain=Array.from({length:6},()=>new nr(1,1,{type:_,depthBuffer:!1}));down=new _7(new od({uniforms:{uMap:{value:null},uTexel:{value:new G},uFirst:{value:0}},defines:x7(),vertexShader:b7,fragmentShader:`
      varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel; uniform float uFirst;
      #ifdef DUSK
        // 장면의 알파에는 눌리기 전의 세기가 실려 있다(night.ts). 흰 벽이나 창처럼 흰색 언저리인 것은 거의 번지지 않고, 등과 간판은 세기만큼 번진다.
        vec3 at(float x, float y) {
          vec4 s = max(texture2D(uMap, vUv + vec2(x, y) * uTexel), 0.);
          if (uFirst < .5) return s.rgb;
          float peak = max(s.r, max(s.g, s.b)), over = max(s.a - 1., 0.);
          return min(s.rgb * (.05 + .5 * smoothstep(.9, 2., peak) + over), vec3(60.));
        }
        float weight(vec3 c) { return 1. / (1. + max(c.r, max(c.g, c.b)) * uFirst * .12); }
      #else
      vec3 at(float x, float y) { return min(texture2D(uMap, vUv + vec2(x, y) * uTexel).rgb, vec3(40.)); }
      float weight(vec3 c) { return 1. / (1. + max(c.r, max(c.g, c.b)) * uFirst); }
      #endif
      void main() {
        vec3 a = (at(-1., -1.) + at(1., -1.) + at(-1., 1.) + at(1., 1.)) * .25;
        vec3 b = (at(-2., -2.) + at(0., -2.) + at(-2., 0.) + at(0., 0.)) * .25, c = (at(2., -2.) + at(0., -2.) + at(2., 0.) + at(0., 0.)) * .25;
        vec3 d = (at(-2., 2.) + at(0., 2.) + at(-2., 0.) + at(0., 0.)) * .25, e = (at(2., 2.) + at(0., 2.) + at(2., 0.) + at(0., 0.)) * .25;
        // 첫 단계는 밝은 점 하나가 번쩍이지 않도록 밝기로 가중한다.
        float wa = weight(a) * .5, wb = weight(b) * .125, wc = weight(c) * .125, wd = weight(d) * .125, we = weight(e) * .125;
        gl_FragColor = vec4((a * wa + b * wb + c * wc + d * wd + e * we) / (wa + wb + wc + wd + we), 1.);
      }`,depthTest:!1,depthWrite:!1}));up=new _7(new od({uniforms:{uMap:{value:null},uTexel:{value:new G}},defines:x7(),vertexShader:b7,fragmentShader:`
      varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel;
      vec3 at(float x, float y) { return texture2D(uMap, vUv + vec2(x, y) * uTexel).rgb; }
      #ifdef DUSK
        const float SPREAD = 1.; // 젖은 공기에서는 넓고 옅은 무리가 더 남는다
      #else
        const float SPREAD = .9;
      #endif
      void main() { gl_FragColor = vec4((at(0., 0.) * 4. + (at(1., 0.) + at(-1., 0.) + at(0., 1.) + at(0., -1.)) * 2. + at(1., 1.) + at(-1., 1.) + at(1., -1.) + at(-1., -1.)) / 16. * SPREAD, 1.); }`,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}));grade=new _7(new od({uniforms:{uScene:{value:this.scene.texture},uBloom:{value:this.chain[0].texture},uExposure:{value:1.3},uStrength:{value:.1},...this.haze?.uniforms},defines:x7(),vertexShader:b7,fragmentShader:`
      varying vec2 vUv; uniform sampler2D uScene, uBloom; uniform float uExposure, uStrength;
      ${cy.dusk?`
uniform sampler2D uHaze;
uniform sampler2D uDepth;
uniform vec2 uClip;
float metres(float z) { return uClip.x * uClip.y / (uClip.y - z * (uClip.y - uClip.x)); }
/** rgb = 공기가 내는 빛, a = 뒤의 것이 남는 비율. */
vec4 haze() {
  float here = min(metres(texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r), 400.), total = 0.;
  vec2 at = gl_FragCoord.xy * .5 - .5, f = fract(at);
  ivec2 base = ivec2(floor(at)), edge = textureSize(uHaze, 0) - 1;
  vec3 sum = vec3(0.);
  for (int i = 0; i < 4; i++) {
    ivec2 o = ivec2(i & 1, i >> 1);
    vec4 s = texelFetch(uHaze, clamp(base + o, ivec2(0), edge), 0);
    float w = (o.x > 0 ? f.x : 1. - f.x) * (o.y > 0 ? f.y : 1. - f.y) / (.02 + abs(s.a - here) / here) + 1e-4;
    sum += s.rgb * w; total += w;
  }
  return vec4(sum / total, exp(-min(here, 160.) * .0009));
}
`:``}
      // 밝은 색의 색상을 지키며 하얗게 눌러 주는 곡선(Khronos PBR Neutral을 어깨만 부드럽게 바꾼 것)
      vec3 tone(vec3 c) {
        float peak = max(c.r, max(c.g, c.b));
        const float start = .55;
        if (peak > start) {
          float over = peak - start, range = 1. - start;
          float to = start + range * (1. - 1. / (1. + over / range * 1.0));
          c *= to / peak;
          c = mix(c, vec3(to), 1. - 1. / (1. + .11 * (peak - to)));
        }
        return c;
      }
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        #ifdef DUSK
          vec4 s = max(texture2D(uScene, vUv), 0.);
          vec3 c = s.rgb, glow = texture2D(uBloom, vUv).rgb;
          // 아주 센 등은 가운데가 희게 탄다
          c = mix(c, vec3(max(c.r, max(c.g, c.b))), .8 * smoothstep(.8, 9., s.a - 1.));
          vec4 air = haze();
          c = c * air.a + air.rgb;
          c += glow * uStrength * .7;
        #else
        vec3 c = max(texture2D(uScene, vUv).rgb, 0.);
        vec3 glow = texture2D(uBloom, vUv).rgb;
        c = mix(c, glow, uStrength) + glow * uStrength * .5;
        #endif
        c = tone(c * uExposure);
        #ifdef DUSK
          // 필름처럼: 어두운 곳은 청록, 밝은 곳은 호박색으로 조금 가르고 중간 대비를 올린다. 네 귀는 살짝 어둡다
          c = min(c, 1.);
          float level = dot(c, vec3(.2126, .7152, .0722)), shade = 1. - smoothstep(0., .16, level), high = smoothstep(.22, .85, level);
          c *= mix(vec3(1.), vec3(.86, 1.02, 1.09), shade) * mix(vec3(1.), vec3(1.035, 1.0, .945), high);
          vec3 curve = sqrt(c);
          c = mix(curve, curve * curve * (3. - 2. * curve), .27);
          c *= c;
          vec2 away = (vUv - .5) * vec2(1., .82);
          c *= 1. - .40 * smoothstep(.14, .56, dot(away, away) * 1.25);
        #endif
        // 검은 부분에 살짝 남색, 중간은 그대로
        float luma = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(luma), c, 1.08);
        c = pow(max(c, 0.), vec3(1.13)) + vec3(.0006, .0008, .0018) * (1. - luma);
        c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
        gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
      }`,depthTest:!1,depthWrite:!1}));setSize(e,t){this.scene.setSize(e,t),this.haze?.setSize(e,t),this.chain.forEach((n,r)=>n.setSize(Math.max(1,e>>r+1),Math.max(1,t>>r+1)))}async prepare(e,t){for(let[n,r]of[[this.down,this.scene],[this.up,this.scene],...(this.haze?.passes??[]).map(e=>[e,this.scene]),[this.grade,null]])e.setRenderTarget(r),n.render(e),await t();e.setRenderTarget(null)}render(e,t){this.haze?.render(e,t);let{chain:n}=this,r=(t,n,r)=>{let{uniforms:i}=t.material;i.uMap.value=n.texture,i.uTexel.value.set(1/n.width,1/n.height),e.setRenderTarget(r),t.render(e)},{uFirst:i}=this.down.material.uniforms;n.forEach((e,t)=>{i.value=+(t===0),r(this.down,t===0?this.scene:n[t-1],e)}),e.autoClear=!cy.dusk;for(let e=5;e>0;e--)r(this.up,n[e],n[e-1]);e.autoClear=!0,e.setRenderTarget(null),this.grade.render(e)}dispose(){this.haze?.dispose(),this.scene.dispose();for(let e of this.chain)e.dispose();for(let e of[this.down,this.up,this.grade])e.material.dispose(),e.dispose()}},C7={uReflection:{value:null},uReflectionMatrix:{value:new J}},w7=`
uniform sampler2D uColorMap;
uniform sampler2D uDetailMap;
uniform sampler2D uReflection;
uniform mat4 uReflectionMatrix;
float nightPuddle;
float nightWet;
float nightGap;
float detailGrain;
/** 돌마다 다른 거칠기의 배율. */
float nightHone;

#ifdef DUSK
/** 빗방울이 고인 물에 그리는 동그란 파문의 기울기. 칸마다 한 방울이 0.7초 동안 퍼지며 잦아들고, 다음에는 다른 자리에 떨어진다. */
vec2 rainRings(vec2 at, float wide) {
  vec2 sum = vec2(0.);
  for (int i = 0; i < 3; i++) {
    vec2 q = at / .52 + float(i) * vec2(.37, .71), cell = floor(q);
    float shift = hash12(cell + float(i) * 17.), turn = uTime / .7 + shift;
    vec3 r = hash32(cell + floor(turn) * 7.3 + float(i) * 31.);
    vec2 d = (fract(q) - .5 - (r.xy - .5) * .3) * .52;
    float age = fract(turn), far = length(d), front = age * .20, wave = far - front;
    sum += d / max(far, 1e-3) * sin(wave * 120.) * exp(-wave * wave * 1500.) * (1. - age) * smoothstep(.25, .17, far) * step(.35, r.z);
  }
  return sum * clamp(1.35 - wide * 9., 0., 1.);
}
#endif

/** 가장 가까운 차의 바닥 둘레까지의 거리(m). 가까운 것일수록 젖은 노면에 또렷하게 비친다. */
float carGap(vec3 p) {
  float gap = 9.;
  for (int i = 0; i < 6; i++) {
    vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
    if (dot(r, r) > 80.) continue;
    vec2 q = abs(vec2(dot(r.xz, normalize(vec2(-f.z, f.x))), dot(r, f))) - uCarBody[i].wz;
    gap = min(gap, length(max(q, 0.)));
  }
  return gap;
}

/** 젖은 노면에 비친 후미등. 범퍼 바로 뒤에서 시작해 보는 쪽으로 길게 풀어진다. */
vec3 tailGlow(vec3 p) {
  float sum = 0.;
  for (int i = 0; i < 6; i++) {
    vec4 f = uCarForward[i], b = uCarBody[i];
    vec3 r = p - uCarPosition[i].xyz;
    if (f.w <= 0. || dot(r, r) > 400. || dot(r, f.xyz) > .9 - b.z) continue;
    vec2 ahead = normalize(f.xz), rightward = vec2(-ahead.y, ahead.x);
    for (int k = -1; k <= 1; k += 2) {
      vec2 lamp = uCarPosition[i].xz - ahead * (b.z - .1) + rightward * float(k) * (b.w - .3);
      vec2 toEye = normalize(cameraPosition.xz - lamp), q = p.xz - lamp;
      float along = dot(q, toEye), aside = dot(q, vec2(-toEye.y, toEye.x)) / (.17 + .06 * max(along, 0.));
      // 등은 뒤에서만 보인다.
      sum += f.w * exp(-aside * aside) * smoothstep(-.7, -.1, along) * exp(-max(along, 0.) * .5) * smoothstep(.1, .5, -dot(toEye, ahead));
    }
  }
  return vec3(1., .05, .025) * sum;
}

/**
 * 젖은 거친 면의 반사. 비스듬히 보면 반사 방향이 위아래로 넓게 퍼지므로 화면에서 세로로 길게 늘여 모은다.
 * 점마다 시작 위치를 흩어 아스팔트의 알갱이처럼 보이게 한다.
 */
vec3 wetReflection(vec3 p, vec3 n, float roughness) {
  vec4 q = uReflectionMatrix * vec4(p, 1.);
  vec2 uv = q.xy / q.w;
  vec3 v = normalize(cameraPosition - p);
  float dist = length(cameraPosition - p);
  // 법선이 기운 만큼 비치는 곳이 옮겨간다.
  uv += vec2(n.x * viewMatrix[0][0] + n.z * viewMatrix[2][0], (n.x * v.x + n.z * v.z)) * vec2(-.29, .58) * min(1., 8. / dist);
  float spread = roughness * .62;
  if (spread < .015) return textureLod(uReflection, uv, 0.).rgb;
  float jitter = (hash12(gl_FragCoord.xy + 17.) - .5) * SCATTER;
  float side = (hash12(gl_FragCoord.yx + 5.) - .5) * spread * .1 * SCATTER;
  float lod = clamp(log2(spread * 60.), 0., 4.);
  vec3 sum = vec3(0.);
  float total = 0.;
  for (int i = 0; i < 8; i++) {
    float t = (float(i) + .5 + jitter) / 8. * 2. - 1.;
    float w = exp(-t * t * 3.2);
    vec2 at = uv + vec2(side * (float(i & 1) * 2. - 1.), t * spread) * .833;
    sum += min(textureLod(uReflection, at, lod).rgb, vec3(9.)) * w;
    total += w;
  }
  return sum / total;
}
`,T7=({tile:e,tint:t,rough:n,puddles:r,extra:i=``,plane:a=`vNightPosition.xz`})=>`
  vec2 at = ${a};
  vec2 tileUv = at / ${e.toFixed(2)};
  vec3 base = texture2D(uColorMap, tileUv).rgb;
  vec3 detail = texture2D(uDetailMap, tileUv).rgb;
  // 넓게 보면 되풀이되는 무늬가 드러나므로 큰 얼룩과 보수한 자국을 겹친다.
  float blotch = noise(at * .09);
  // 골재: 3cm 안팎의 알갱이마다 밝기가 조금씩 다르다. 멀어지면 평균만 남는다.
  float stones = clamp(1.3 - fwidth(at.x + at.y) * 45., 0., 1.);
  float grit = noise(at * 47.) * .6 + noise(at * 113.) * .4;
  diffuseColor.rgb = base * vec3(${t}) * mix(.95, 1.04, blotch) * mix(1., .62 + .76 * grit, stones);
  // 크고 완만한 얼룩만 써서 작은 조각이 외따로 생기지 않게 하고, 가장자리는 젖은 아스팔트로 넓게 풀어 준다.
  float pool = noise(at * .15 + 3.) * .72 + noise(at * .34 + 9.) * .28;
  nightPuddle = smoothstep(${(.6-r*.2).toFixed(3)}, ${(.86-r*.2).toFixed(3)}, pool + (.5 - detail.b) * .05) * smoothstep(.95, .985, vNightNormal.y); // 비탈에는 물이 고이지 않는다
  nightWet = mix(.88, 1., smoothstep(.3, .6, pool));
  nightHone = 1.;
  ${i}
  diffuseColor.rgb *= mix(1., .48, nightWet);
  float slope = mix(.55, .0, nightPuddle);
  vec2 bump = (detail.rg * 2. - 1.) * slope;
  vec2 ripple = (vec2(noise(at * 1.7 + uTime * .5), noise(at * 1.7 + 40. - uTime * .4)) - .5) * .005 * nightPuddle;
  #ifdef DUSK
    if (uRain > 0. && nightPuddle > .02) ripple += rainRings(at, fwidth(at.x) + fwidth(at.y)) * .12 * nightPuddle * uRain;
  #endif
  nightNormal = normalize(nightNormal + vec3(bump.x + ripple.x, 0., -bump.y + ripple.y));
  nightRoughness = mix(${n.toFixed(3)} * mix(1.25, .85, nightWet) * nightHone, .05, nightPuddle);
  detailGrain = mix(detail.b, 1., nightPuddle);
  nightGap = carGap(vNightPosition);
  nightRoughness *= mix(.5, 1., smoothstep(.2, 1.6, nightGap));
`,E7=(e=`.95, .88, .92`)=>`
  {
    vec3 toEye = normalize(cameraPosition - vNightPosition);
    float facing = clamp(dot(toEye, mix(vec3(0., 1., 0.), nightNormal, .35)), 0., 1.);
    float fresnel = .022 + .978 * pow(1. - facing, 5.);
    vec3 flatNormal = vec3(nightNormal.x, 0., nightNormal.z) * mix(.22, 1., nightPuddle);
    vec3 mirrored = wetReflection(vNightPosition, flatNormal, nightRoughness);
    #ifdef DUSK
      // 거친 자리의 반사는 골재의 젖은 꼭대기에서만 나와 알갱이로 부서진다
      mirrored *= mix(mix(1., .30 + 1.4 * grit, stones), 1., nightPuddle);
    #endif
    // 거친 면은 골이 서로 가려 비스듬한 각도의 반사가 약하다.
    float rough = clamp(nightRoughness * 1.6, 0., 1.);
    reflectedLight.indirectSpecular = mirrored * mix(fresnel, fresnel * .85 + .03, rough) * mix(nightShade, 1., .12) * nightWet * smoothstep(.88, .98, vNightNormal.y);
    // 차 바로 둘레에는 차체와 등이 옅게라도 비쳐야 노면에 붙어 보인다.
    reflectedLight.indirectSpecular *= mix(2., 1., smoothstep(.2, 1.6, nightGap));
    reflectedLight.indirectSpecular += tailGlow(vNightPosition) * mix(.026, .09, detailGrain);
    // 구름에 되비친 도심의 빛. 가게와 가로등에서 먼 차로 가운데도 아스팔트의 결이 보인다.
    reflectedLight.indirectDiffuse += material.diffuseColor * vec3(${e}) * nightShade;
    reflectedLight.indirectDiffuse *= mix(1., .55, nightPuddle);
  }
`,e9=E7(),t9=(e,t=`1.3, 1.28, 1.22`)=>`float scuff = smoothstep(.56, .8, noise(at * 1.7) * .45 + noise(at * 9.) * .35 + noise(at * 29.) * .2);
  float worn = 1. - ${e.toFixed(2)} * scuff - .06 * noise(at * 5.);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${t}), worn * .86);`,n9=`vec2 turned(vec2 at, float index) { float a = floor(index + .5) * ${(Math.PI/60).toFixed(8)}; return vec2(at.x * cos(a) + at.y * sin(a), at.y * cos(a) - at.x * sin(a)); }
`,r9=`vec3 tone = vPaintKind < .5 ? vec3(1.3, 1.28, 1.22) : vPaintKind < 1.5 ? vec3(1.25, .72, .08) : vPaintKind < 2.5 ? vec3(.16, .62, 1.15) : vPaintKind < 3.5 ? vec3(1.2, .42, .5) : vPaintKind < 4.5 || vPaintKind > 9.5 ? vec3(.80, .49, .075) : vPaintKind < 5.5 ? vec3(.42, .41, .39) : vPaintKind < 6.5 ? vec3(.62, .13, .09) : vec3(.075, .072, .07);
  if (vPaintKind > 3.5 && vPaintKind < 5.5 || vPaintKind > 6.5) {
    vec2 p = turned(at, vPaintTurn), w = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
    bool gutter = vPaintKind > 4.5 && vPaintKind < 5.5;
    if (vPaintKind < 5.5 || vPaintKind > 9.5) {
      // 점자 블록: 0.3m 판마다 길을 따라 난 네 줄이나 서른여섯 개의 점. 물받이는 1m마다의 이음매만 있다
      vec2 cell = gutter ? vec2(1.) : vec2(.3), f = fract(p / cell) * cell, seen = clamp(1.4 - w / cell * 2., 0., 1.);
      tone *= mix(1., mix(.55, 1., band(f.x, .006, cell.x - .006, w.x)), seen.x) * mix(1., mix(.55, 1., gutter ? 1. : band(f.y, .006, cell.y - .006, w.y)), seen.y) * mix(.85, 1.08, blotch);
      if (!gutter) {
        tone *= .9 + .16 * hash12(floor(p / .3)) * seen.x;
        // 돌기: 윗면은 닳아 밝고 둘레에는 때와 물이 고인다
        vec2 g = vPaintKind < 4.5 ? vec2(0., (fract(f.y / .075) - .5) * .075) : (fract(f / .05) - .5) * .05;
        if (vPaintKind < 4.5) g.x = max(abs(f.x - .15) - .125, 0.);
        float r = length(g), wide = max(w.x, w.y), knob = smoothstep(.019 + wide * .5, .013 - wide * .5, r), fine = clamp(1.5 - w.y * 34., 0., 1.);
        tone *= mix(1., mix(.60, 1.22, knob), fine);
        nightNormal = normalize(nightNormal + vec3(g.x, 0., g.y) * 22. * step(.010, r) * step(r, .020) * clamp(1.3 - wide * 90., 0., 1.));
      }
    } else {
      // 주철 덮개: 테두리, 미끄럼 막는 돌기, 손잡이 구멍. 빗물받이는 살이다
      vec2 f = fract(p) - .5;
      float wide = max(w.x, w.y), fine = clamp(1.4 - wide * 26., 0., 1.);
      if (vPaintKind < 8.5) {
        float rim = vPaintKind < 7.5 ? length(f) - .33 : max(abs(f.x), abs(f.y)) - .42;
        vec2 knob = abs(fract(p / .06 + .5 * mod(floor(p.y / .06), 2.) * vec2(1., 0.)) - .5);
        tone *= mix(1., mix(.62, 1.5, smoothstep(.36, .28, max(knob.x, knob.y))), fine);
        tone = mix(vec3(.21, .205, .195), tone, smoothstep(-.045 + wide, -.045 - wide, rim));
        tone *= 1. - .75 * smoothstep(.012 + wide, .004, abs(rim + .05)) * clamp(1.3 - wide * 12., 0., 1.);
        if (vPaintKind > 7.5) tone *= 1. - .6 * smoothstep(.010 + wide, .003, abs(f.x)) * clamp(1.3 - wide * 14., 0., 1.);
      } else tone *= mix(.55, mix(.10, 1.7, band(fract(p.x / .05) * .05, .012, .038, w.x)), clamp(1.4 - w.x * 34., 0., 1.));
      nightPuddle *= .2;
    }
  }
  ${t9(.4,`tone`)}`,i9=`
  {
    nightPuddle = smoothstep(.30, .72, nightPuddle);
    float dry = smoothstep(.40, .66, noise(at * .11 + 20.) * .55 + noise(at * .31 + 31.) * .30 + noise(at * 1.3 + 5.) * .15) * (1. - nightPuddle);
    vec2 yard = at / vec2(5.2, 7.6), lot = floor(yard), inside = abs(fract(yard) - .5);
    vec3 pick = hash32(lot + 3.);
    float mend = step(.80, pick.x) * step(max(inside.x - .16 - .14 * pick.y, inside.y - .18 - .16 * pick.z), 0.);
    diffuseColor.rgb *= mix(1., 1.35, dry) * mix(1., .86, mend);
    nightWet *= mix(1., .86, dry);
    nightHone = mix(1., 1.25, dry) * mix(1., .8, mend);
    detail.rg = mix(vec2(.5), detail.rg, mix(1.15, 1.7, dry));
    nightPuddle *= 1. - .3 * mend;
  }`,a9=`
  {
    float plaza = max(max(max(band(at.x, -80., 13., .5) * band(at.y, -640., -20., .5), band(at.x, -62., 70., .5) * band(at.y, -668., -606., .5)), max(band(at.x, 38., 112., .5) * band(at.y, 45., 92., .5), band(at.x, 570., 620., .5) * band(at.y, -25., 40., .5))), band(at.x, 30., 160., .5) * band(at.y, 372., 560., .5));
    vec2 size = plaza > .5 ? vec2(1.2, .6) : vec2(.6, .3), p = turned(at, vWalkTurn), q = p / size, w = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
    q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = fract(q) * size, clear = smoothstep(vec2(.6), vec2(.14), w / size);
    float gap = plaza > .5 ? .006 : .005;
    // 줄눈은 가로와 세로를 따로 흐린다. 비스듬히 보면 길을 가로지르는 줄눈이 먼저 사라진다
    float open = mix(.96, band(f.x, gap, size.x - gap, w.x), clear.x) * mix(.94, band(f.y, gap, size.y - gap, w.y), clear.y);
    float seen = min(clear.x, clear.y);
    vec3 stone = hash32(floor(q));
    vec3 granite = mix(vec3(.40, .395, .385), vec3(.52, .51, .49), mix(.5, stone.x, seen)) * mix(vec3(1.), vec3(1.04, .985, .93), stone.y * seen);
    // 보도의 판석은 회색 두세 가지가 섞이고 몇 장은 짙거나 붉다. 4.8m마다 짙은 띠가 건너간다
    if (plaza < .5) {
      granite = mix(vec3(.265, .26, .25), vec3(.375, .365, .35), mix(.5, stone.x, seen)) * mix(vec3(1.), stone.y < .12 ? vec3(.74, .75, .78) : stone.y > .9 ? vec3(1.06, .98, .93) : vec3(1.), seen);
      granite *= 1. - .30 * band(fract(p.x / 4.8) * 4.8, 0., .3, w.x);
      // 껌 자국과 얼룩
      vec2 spot = floor(p / .45); vec3 k = hash32(spot + 31.);
      granite *= 1. - .35 * step(.86, k.z) * smoothstep(.022, .014, length((fract(p / .45) - .2 - .6 * k.xy) * .45)) * clamp(1.4 - w.y * 40., 0., 1.);
    }
    nightNormal = normalize(nightNormal + vec3(stone.z - .5, 0., stone.x - .5) * .035 * seen);        // 판마다 아주 조금씩 기울어 반사가 갈린다
    detail.rg = mix(vec2(.5), detail.rg, .22);                                                       // 아스팔트의 거친 결은 돌에 없다
    // 감사의 정원 둘레의 줄무늬: 기둥마다 짙고 밝은 띠가 동서로 지난다
    float lines = band(at.x, -52., -14., .3) * band(at.y, -384., -353., .3);
    granite *= mix(1., mix(.62, 1.12, band(fract(at.y / 2.04) * 2.04, 0., 1.02, w.y)), lines);
    granite *= mix(1., .9 + .2 * grit, stones) * mix(.86, 1.06, blotch);
    diffuseColor.rgb = granite * mix(.42, 1., open);
    nightHone = mix(1., mix(.62, 1.45, stone.z), seen);                                              // 닳아 매끈한 돌과 거친 돌
    nightPuddle *= mix(.4 * noise(at * .8), .12, plaza);
    nightWet *= mix(.8, .55, plaza);                          // 광장의 밝은 판석은 거의 말랐다
  }`,o9=`
  {
    // 필지마다 포장이 다르다: 흐트러뜨린 26m 칸을 필지로 삼는다
    vec2 lot = floor((at + 7. * vec2(noise(at * .05), noise(at.yx * .05 + 9.))) / 26.);
    vec3 pick = hash32(lot);
    bool alley = vYardKind < .5;
    vec2 size = vYardKind > 1.5 ? vec2(.9, .6) : alley ? vec2(2.4) : pick.x < .5 ? vec2(.6, .3) : vec2(.4);
    vec2 q = at / size, w = max(vec2(length(vec2(dFdx(at.x), dFdy(at.x))), length(vec2(dFdx(at.y), dFdy(at.y)))), 1e-4);
    q.x += .5 * mod(floor(q.y), 2.) * step(size.y + .01, size.x);
    vec2 f = fract(q) * size;
    float seen = smoothstep(.55, .12, max(w.x / size.x, w.y / size.y));
    float open = band(f.x, .006, size.x - .006, w.x) * band(f.y, .006, size.y - .006, w.y);
    vec3 stone = hash32(floor(q));
    vec3 paving = (vYardKind > 1.5 ? mix(vec3(.40, .39, .37), vec3(.47, .45, .42), pick.y) : mix(vec3(.27, .265, .255), vec3(.38, .34, .30), pick.y)) * mix(1., .84 + .3 * stone.x, seen);
    // 골목은 아스팔트와 콘크리트 판이 섞인다
    vec3 slab = alley && pick.x < .55 ? diffuseColor.rgb * 1.6 : alley ? vec3(.27, .265, .25) : paving;
    float joint = alley && pick.x < .55 ? 1. : mix(.95, mix(.45, 1., open), seen);
    diffuseColor.rgb = slab * joint * mix(1., .88 + .24 * grit, stones) * mix(.78, 1.08, blotch);
    if (!alley) detail.rg = mix(vec2(.5), detail.rg, .3);
    nightWet *= .7;
    nightPuddle *= .25;
  }`;async function s9(e){let t=e===`gwanghwamun`,[n,r,i,a]=await Promise.all([gy(`asphalt_c.webp`,{srgb:!0,repeat:!0}),gy(`asphalt_n.webp`,{repeat:!0}),...t?[]:[gy(`paving_c.webp`,{srgb:!0,repeat:!0}),gy(`paving_n.webp`,{repeat:!0})]]),o=(e,o=!1,s={})=>py(new cd({name:e.key,roughness:1,...s}),{key:`wet-${e.key}${t?`-seoul`:``}`,uniforms:{...C7,uColorMap:{value:o?i:n},uDetailMap:{value:o?a:r}},...e.vertex&&{vertexHead:e.vertex[0],vertexMain:e.vertex[1]},fragmentHead:(e.vertex?e.vertex[0]:``)+`#define SCATTER ${e.extra===a9||e.extra===o9?`.3`:t?`.6`:`1.`}
`+(e.extra===a9||e.vertex?w7+fy+n9:w7),surface:T7(e),street:e.extra===a9?2:t?1.7:1,light:e.key.startsWith(`marking`)||e.key===`lettering`?(t?E7(`.22, .24, .30`):e9)+`
  {
    float peak = max(reflectedLight.indirectDiffuse.r, .4), over = peak - .4;
    reflectedLight.indirectDiffuse *= (.4 + over / (1. + over * 2.4)) / peak;
  }
`:e.extra===a9?E7(`.07, .085, .12`):e.extra===i9?E7(`.33, .36, .44`):t?E7(`.20, .23, .31`):e9}),s=t?{extra:i9}:{};return{road:o({key:`road`,tile:2.6,tint:`2.1`,rough:.3,puddles:.5,...s}),carriageway:o({key:`carriageway`,tile:2.6,tint:`2.2`,rough:.32,puddles:.45,...s}),sidewalk:t?o({key:`granite`,tile:2.6,tint:`1.`,rough:.34,puddles:.2,extra:a9,vertex:[`flat varying float vWalkTurn;
`,`vWalkTurn = uv.x;`]}):o({key:`sidewalk`,tile:2.4,tint:`.8, .76, .72`,rough:.36,puddles:.25},!0),ground:o({key:`ground`,tile:3.1,tint:t?`2.3`:`.9`,rough:.45,puddles:t?.02:.2,...t&&{extra:o9,vertex:[`flat varying float vYardKind;
`,`vYardKind = uv.x;`]}}),curb:o({key:`curb`,tile:1.9,tint:`3.4`,rough:.45,puddles:0,plane:`vNightNormal.y > .5 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(vNightNormal.z, -vNightNormal.x) + 1e-5)), vNightPosition.y)`,extra:`if (vNightNormal.y < .5) diffuseColor.rgb *= smoothstep(0., .02, abs(fract(at.x / .6) - .5) * .6) * .6 + .4;
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .3);`}),marking:o({key:`marking`,tile:2.6,tint:`1.`,rough:.24,puddles:.12,...t?{extra:r9,vertex:[`flat varying float vPaintKind;
flat varying float vPaintTurn;
`,`vPaintKind = uv.x; vPaintTurn = uv.y;`]}:{extra:t9(.45)}},!1,{polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),marking_yellow:o({key:`marking_yellow`,tile:2.6,tint:`1.`,rough:.24,puddles:.12,extra:t9(.35,`1.25, .72, .08`)},!1,{polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),lettering:o({key:`lettering`,tile:2.6,tint:`1.`,rough:.34,puddles:-2,extra:`${t9(.3)}
      // 글자의 가장자리를 화소 한 개 반 폭으로 편다. 밝은 칠은 톤매핑을 거치면 반쯤 투명해도 하얘지므로 제곱해 고르게 옅어지게 한다.
      float cover = 0.;
      for (int i = 0; i < 9; i++) cover += texture2D(map, vMapUv + (float(i % 3) - 1.) * .7 * dFdx(vMapUv) + (float(i / 3) - 1.) * .7 * dFdy(vMapUv)).a;
      diffuseColor.a = pow(cover / 9., 1.8);`},!1,{polygonOffset:!0,polygonOffsetFactor:-8,polygonOffsetUnits:-64,transparent:!0,depthWrite:!1})}}var c9=1.2,l9=class{target=new nr(1152,648,{type:_,samples:4,generateMipmaps:!0,minFilter:l});camera=new ap;normal=new K;point=new K;plane=new So;clip=new er;q=new er;course;constructor(e){this.course=e,this.camera.layers.set(1),C7.uReflection.value=this.target.texture}fitPlane(e){let t=this.course.centerline,n=e.getWorldDirection(new K),r=e.position.x+n.x*14,i=e.position.z+n.z*14,a=0,o=1/0;t.forEach((t,n)=>{let s=(t.x-r)**2+(t.z-i)**2+(t.y-e.position.y)**2*.01;s<o&&([o,a]=[s,n])});let s=t.length,c=t[(a-6+s)%s],l=t[(a+6)%s],u=new K(l.x-c.x,l.y-c.y,l.z-c.z),d=new K(-u.z,0,u.x);this.normal.crossVectors(d,u).normalize(),this.normal.y<0&&this.normal.negate(),this.point.set(t[a].x,t[a].y,t[a].z)}render(e,t,n){n.updateMatrixWorld(),this.fitPlane(n);let{normal:r,point:i}=this,a=n.position.clone(),o=(e,t)=>e.addScaledVector(r,-2*(t?e.clone().sub(i).dot(r):e.dot(r))),s=n.getWorldDirection(new K).add(a),c=this.camera;c.position.copy(o(a.clone(),!0)),c.up.copy(o(new K(0,1,0).applyQuaternion(n.quaternion),!1)),c.lookAt(o(s,!0)),c.near=n.near,c.far=n.far,c.updateMatrixWorld(),c.projectionMatrix.copy(n.projectionMatrix),c.projectionMatrix.elements[0]/=c9,c.projectionMatrix.elements[5]/=c9,C7.uReflectionMatrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse),this.plane.setFromNormalAndCoplanarPoint(r,i).applyMatrix4(c.matrixWorldInverse),this.clip.set(this.plane.normal.x,this.plane.normal.y,this.plane.normal.z,this.plane.constant-.02);let l=c.projectionMatrix.elements;this.q.set((Math.sign(this.clip.x)+l[8])/l[0],(Math.sign(this.clip.y)+l[9])/l[5],-1,(1+l[10])/l[14]),this.clip.multiplyScalar(2/this.clip.dot(this.q)),l[2]=this.clip.x,l[6]=this.clip.y,l[10]=this.clip.z+1,l[14]=this.clip.w,c.projectionMatrixInverse.copy(c.projectionMatrix).invert(),e.setRenderTarget(this.target),e.clear();let u=uy.uShoulder.value;uy.uShoulder.value=0,e.render(t,c),uy.uShoulder.value=u,e.setRenderTarget(null)}dispose(){this.target.dispose()}},u9=[[7,700],[20,2400],[52,5200]],d9={flamed:0,honed:1,brick:2,concrete:3,metal:4,render:5},f9=null;async function p9(){let[e,t]=await(f9??=Promise.all([_y(`walls_c.webp`,!0),_y(`walls_n.webp`,!1)]));return{uWallColor:{value:e},uWallDetail:{value:t}}}var m9=`
uniform sampler2DArray uWallColor;
uniform sampler2DArray uWallDetail;
/** 마감재 kind의 결. at은 벽의 좌표(m), id와 cell은 판의 번호와 크기다. tilt는 법선의 기울기(가로, 위)이고 xyz = 색에 곱할 값, w = 거칠기다. 화소보다 작아진 기울기는 거칠기로 바뀐다. */
vec4 wallFinish(float kind, vec2 at, vec2 id, vec2 cell, vec2 fw, out vec2 tilt) {
  float wide = max(fw.x, fw.y), near = clamp(1.4 - wide * 26., 0., 1.), panel = clamp(1.4 - max(fw.x / cell.x, fw.y / cell.y) * 2.5, 0., 1.);
  float layer = kind > 2.5 && kind < 3.5 ? 3. : 4.;
  vec3 uv = vec3(at / (layer < 3.5 ? 2.6 : 1.7), layer);
  vec3 scan = texture(uWallColor, uv).rgb, detail = texture(uWallDetail, uv).rgb;
  vec2 scanned = (detail.rg * 2. - 1.) * vec2(1., -1.);
  vec3 one = hash32(id + 3.7);
  vec2 lean = (one.xy - .5) * panel;
  vec3 tone = vec3(1.);
  float rough = .8, lost = 0.;
  if (kind < 1.5) {
    // 화강석: 희고 검은 알갱이. 버너로 구운 면은 우툴두툴하고, 연마한 면은 판마다 조금씩 기울어 비친 상이 끊긴다
    float close = clamp(1.4 - wide * 60., 0., 1.), speck = close > 0. ? noise(at * 71.) * .55 + noise(at * 163. + 7.) * .45 : .5;
    bool honed = kind > .5;
    tone *= mix(1., mix(.70, 1.30, speck), close) * mix(1., .88 + .24 * one.z, panel);
    tilt = honed ? lean * .045 : scanned * .26 * near + lean * .03;
    rough = honed ? .26 + .10 * one.x : .82;
    lost = honed ? .0 : .05 * (1. - near);
  } else if (kind < 2.5) {
    // 벽돌: 길이 0.21m, 높이 0.075m를 반 장씩 어긋나게 쌓고 줄눈이 들어가 있다
    const vec2 size = vec2(.21, .075);
    vec2 q = at / size;
    q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = (fract(q) - .5) * size, edge = size * .5 - abs(f);
    vec3 r = hash32(floor(q) + id * 17.);
    float seen = clamp(1.4 - wide / size.y * 2.2, 0., 1.), mortar = 1. - smoothstep(.004 - wide * .5, .006 + wide * .5, min(edge.x, edge.y));
    tone *= mix(vec3(1.), mix(mix(vec3(.72), vec3(1.22, 1.16, 1.12), r.x), vec3(1.05, 1.18, 1.28), mortar), seen);
    tilt = (sign(f) * smoothstep(.016, .004, edge) * .55 * (1. - mortar) + (r.yz - .5) * .06 + scanned * .10) * seen;
    rough = mix(.72 + .16 * r.y, .95, mortar * seen);
    lost = .10 * (1. - seen);
  } else if (kind < 3.5) {
    // 콘크리트: 거푸집의 이음과 0.9m마다 남은 폼타이 구멍
    vec2 g = (fract(at / vec2(.9, .6) + .25) - .5) * vec2(.9, .6);
    float hole = smoothstep(.020 + wide * .5, .014 - wide * .5, length(g)) * near;
    tone *= clamp(scan / .105, .55, 1.6) * (1. - .7 * hole);
    tilt = scanned * .75 * mix(.35, 1., near) + lean * .02 + normalize(g + 1e-5) * hole * .4;
    rough = mix(.62, .92, detail.b);
  } else if (kind < 4.5) {
    // 도장 금속판: 평평하지 않고 판마다 가운데가 살짝 울어 비친 상이 굽는다
    vec2 f = fract(at / cell) - .5;
    tilt = lean * .05 + (f * vec2(.035, -.030) + (vec2(noise(at * 1.3 + id), noise(at * 1.3 + 9. - id)) - .5) * .030) * panel;
    tone *= mix(1., .94 + .12 * one.z, panel);
    rough = .30 + .10 * one.x;
    lost = .03 * (1. - panel);
  } else {
    tone *= clamp(scan / .66, .75, 1.25);
    tilt = scanned * .30 * mix(.4, 1., near);
    rough = .88;
  }
  return vec4(tone, sqrt(rough * rough + lost));
}
/** 벽에 난 빗물 자국: 위쪽 난간과 창턱에서 흘러내려 어둡고 매끈하게 젖은 띠. drop은 가장 가까운 위쪽 턱에서 내려온 거리(m). */
float wetRun(vec2 at, float drop, float seed) {
  float vein = noise(vec2(at.x * 2.1 + seed * 60., at.y * .05)) * .6 + noise(vec2(at.x * 7.3 + seed * 90., at.y * .16)) * .4;
  return smoothstep(.50, .72, vein + .16 * exp(-drop * .35) - .04);
}
`,h9=[[.3,.26,.2],[.26,.18,.1],[.32,.31,.29],[.42,.44,.45],[.02,.02,.022],[.28,.2,.12],[.25,.2,.14],[.12,.1,.08]],g9=`
float inT; vec3 inC;
void slab(vec3 o, vec3 r, vec3 lo, vec3 hi, vec3 color) {
  vec3 a = (lo - o) / r, b = (hi - o) / r, n = min(a, b), f = max(a, b);
  float t = max(max(n.x, n.y), n.z);
  if (t > min(min(f.x, f.y), f.z) || t < .01 || t > inT) return;
  float y = o.y + r.y * t;
  inT = t;
  inC = color * (t == n.y ? 1.25 : t == n.x ? .55 : .85) * mix(.7, 1., smoothstep(0., .5, y));
}
void globe(vec3 o, vec3 r, vec3 c, float radius, vec3 color) {
  vec3 d = o - c;
  float b = dot(d, r), k = b * b - dot(d, d) + radius * radius;
  if (k > 0. && -b - sqrt(k) < inT && b < 0.) { inT = -b - sqrt(k); inC = color; }
}
/** 서 있거나(1) 앉은(.7) 사람의 윤곽 */
void figure(vec3 o, vec3 r, vec3 feet, float tall, float pick) {
  float t = (feet.z - o.z) / r.z;
  if (t > inT || t < .01) return;
  vec2 q = o.xy + r.xy * t - feet.xy;
  float h = q.y / tall, x = abs(q.x), lean = .03 * sin(pick * 40.);
  float legs = h < .47 ? step(x, .13 - .05 * h) * step(.018 * (1. - h), x) : 0.;
  float body = h >= .45 && h < .83 ? step(x, mix(.17, .215, smoothstep(.45, .75, h)) * smoothstep(.86, .78, h)) : 0.;
  float head = step(length((q - vec2(lean, tall * .915)) / vec2(.085, .115)), 1.);
  if (legs + body + head < .5) return;
  vec3 coat = pick < .25 ? vec3(.10, .12, .17) : pick < .5 ? vec3(.34, .30, .25) : pick < .7 ? vec3(.30, .10, .09) : pick < .85 ? vec3(.55, .54, .5) : vec3(.09, .15, .13);
  inT = t;
  inC = (head > .5 ? (q.y > tall * .925 ? vec3(.05, .04, .035) : vec3(.5, .34, .25)) : body > .5 ? coat : vec3(.055, .06, .08)) * (.75 + .5 * smoothstep(.2, -.2, q.x));
}
/** 진열된 물건: 가로 폭 w의 칸마다 색과 높이가 다르다. */
vec3 goods(vec2 p, float w, float shelf, float soft) {
  vec2 c = floor(p / vec2(w, shelf)), f = fract(p / vec2(w, shelf));
  vec3 k = hash32(c + 7.);
  vec3 hue = .55 + .45 * cos(6.283 * (floor(k.x * 6.) / 6. + vec3(0., .33, .67)));
  hue = mix(mix(vec3(dot(hue, vec3(.33))), hue, .55), vec3(.8, .78, .74), step(.5, k.y));
  vec3 item = mix(vec3(.10), hue * .62, step(f.y, .45 + .4 * k.z) * step(.08, f.x) * step(.08, f.y));
  return mix(item, vec3(.33, .32, .30), clamp(soft / w * .9 - .3, 0., 1.));
}
/** 안쪽 벽. 0 돌, 1 카페, 2 은행, 3 편의점, 4 빈 점포, 5 나무, 6 라운지 */
vec3 backWall(int kind, vec2 p, float H, float seed, float soft) {
  float wash = .42 + .9 * exp(-(H - p.y) * .55), fine = clamp(1.4 - soft * 9., 0., 1.);
  if (kind == 0 || kind == 5) {
    vec3 stone = seed < .4 ? vec3(.62, .55, .45) : seed < .7 ? vec3(.40, .39, .38) : vec3(.66, .64, .60);
    vec2 q = p / vec2(1.5, .9);
    float joint = step(.008, fract(q.x)) * step(.014, fract(q.y));
    vec3 c = stone * (.86 + .22 * hash12(floor(q) + seed * 9.) + .16 * (noise(p * vec2(1.3, 4.)) - .5)) * mix(1., mix(.6, 1., joint), fine);
    if (kind == 5) { float s = fract(p.x / .16); c = vec3(.50, .29, .15) * (.8 + .4 * hash12(vec2(floor(p.x / .16), 3.))) * mix(.8, mix(.35, 1.05, smoothstep(.0, .3, s)), fine); }
    // 벽을 따라 내려오는 등의 부채꼴
    wash *= .72 + .5 * pow(.5 + .5 * cos(p.x * 2.6), 3.) * smoothstep(0., H, p.y);
    c *= wash;
    // 승강기 홀: 들어간 자리의 문 두 짝과 층 표시등
    float bay = mod(p.x + seed * 9., 9.) - 4.5;
    if (abs(bay) < 2.3 && p.y < 2.75) {
      float lift = abs(abs(bay) - 1.15);
      c = lift < .55 && p.y < 2.2 ? vec3(.36, .35, .33) * (.55 + .5 * smoothstep(0., 2.2, p.y)) * (lift < .012 ? .3 : 1.) : c * .5;
      if (lift < .10 && abs(p.y - 2.42) < .05) c = vec3(1.8, .6, .2);
    }
    // 벽에 건 큰 그림
    vec2 art = vec2(mod(p.x + seed * 9. + 4.5, 9.) - 4.5, p.y - 2.3);
    if (abs(art.x) < 1.1 && abs(art.y) < .75) c = mix(vec3(.50, .44, .36), seed < .5 ? vec3(.10, .15, .22) : vec3(.34, .12, .07), smoothstep(.42, .55, noise(art * 1.6 + seed * 30.))) * wash * step(.04, min(1.1 - abs(art.x), .75 - abs(art.y)));
    return c;
  }
  if (kind == 1) {
    vec2 q = p / vec2(.24, .075); q.x += .5 * mod(floor(q.y), 2.);
    vec3 c = seed < .5 ? vec3(.10, .17, .14) : vec3(.44, .24, .15) * (.8 + .4 * hash12(floor(q))) * mix(1., mix(.6, 1., step(.05, fract(q.x)) * step(.12, fract(q.y))), clamp(1.3 - soft * 25., 0., 1.));
    c *= wash;
    float x = mod(p.x, 4.2);
    if (x > .3 && x < 3.4 && p.y > 2.15 && p.y < 2.85) c = vec3(.03) + vec3(1.1, 1., .85) * step(.62, hash12(floor(p * vec2(14., 13.)))) * step(.35, fract(p.y * 6.5)) * fine * .8;    // 글자처럼 보이는 차림표
    else if (p.y > 1.1 && p.y < 2.05) c = goods(p - vec2(0., 1.1), .12, .47, soft) * vec3(1., .8, .6) * .8 * step(.05, fract((p.y - 1.1) / .47)) + vec3(.25, .15, .07) * step(fract((p.y - 1.1) / .47), .05);
    return c;
  }
  if (kind == 2) {
    vec3 brand = seed < .33 ? vec3(.06, .20, .42) : seed < .66 ? vec3(.08, .32, .26) : vec3(.42, .30, .10);
    vec3 c = vec3(.62, .61, .58) * wash;
    if (p.y > 1.9 && p.y < 2.75) c = brand * 1.3 * wash;
    float x = mod(p.x, 2.4) - 1.2;
    if (abs(x) < .36 && abs(p.y - 2.32) < .17) c = vec3(.02) + vec3(1.6, .35, .12) * step(.45, hash12(floor(vec2(x * 13., p.y * 11.)) + floor(p.x / 2.4))) * fine;                    // 번호 표시기
    return c;
  }
  if (kind == 3) {
    // 냉장 진열장: 밝은 문짝과 음료
    float door = fract(p.x / .8);
    if (p.y > .3 && p.y < 2.15) return goods(p - vec2(0., .3), .085, .37, soft) * 1.35 * vec3(.92, 1., 1.06) * mix(1., .25, step(door, .05)) + .06;
    return p.y > 2.15 && p.y < 2.6 ? vec3(.25, .5, .42) * 1.2 : vec3(.62) * wash;
  }
  if (kind == 8) return (p.y < 1.9 && hash12(vec2(floor(p.x / 1.8), 5. + floor(seed * 90.))) < .5 ? goods(p, .06, .38, soft) * vec3(.7, .66, .6) : vec3(.50, .49, .46)) * wash * .75;
  if (kind == 4) return vec3(.05, .048, .045) * (.6 + .6 * noise(p * 1.4 + seed * 20.));
  // 라운지: 책장과 녹색 식물 벽
  float third = mod(p.x + seed * 11., 7.5);
  if (third < 2.4) return mix(vec3(.01, .02, .008), vec3(.09, .13, .045), noise(p * 9.) * .6 + noise(p * 21.) * .4) * (wash + .3);
  vec2 f = fract(p / vec2(.9, .42));
  if (p.y < 2.95) return f.x < .04 || f.y < .08 ? vec3(.40, .26, .15) * wash : goods(p, .055, .42, soft) * vec3(.75, .62, .5) * wash;
  return vec3(.55, .48, .40) * wash;
}
vec3 interior(float style, vec2 at, float W, float H, vec3 ray, float seed, float soft) {
  int kind = int(style + .5) - 20;
  vec3 o = vec3(at, 0.), r = normalize(vec3(ray.xy, max(ray.z, .02)) + 1e-5);
  bool wide = kind == 0 || kind == 5 || kind == 6;
  float D = wide ? 8.5 : kind == 7 ? 1.2 : 6., top = min(H, kind == 0 || kind == 5 ? 9. : kind == 3 || kind == 2 ? 3.4 : 4.);
  vec3 lamp = kind == 2 || kind == 3 || kind == 8 ? vec3(1., .99, .93) : seed < .5 ? vec3(1.08, .82, .55) : vec3(1.05, .90, .70);
  // 천장보다 높은 유리의 뒤는 바닥판과 그 위층의 사무실이다
  if (at.y > top) {
    if (at.y < top + .5) return vec3(.05, .046, .042);
    o.y -= top + .5; top = max(H - top - .5, 2.4); kind = 8; wide = true; D = 7.;
  }
  if (kind == 7) {
    // 커튼: 주름은 유리 바로 뒤에서 접히고 한쪽이 걷혀 안이 보인다
    vec2 p = at + r.xy / max(r.z, .1) * .25;
    float fold = sin(p.x * 21. + 2.2 * sin(p.x * 5.3 + seed * 20.)), gap = smoothstep(.04, .0, abs(p.x / W - .3 - .4 * seed) - .09);
    return .5 * mix(vec3(.34, .29, .22) * (.62 + .3 * fold * clamp(1.3 - soft * 6., 0., 1.)) * mix(.6, 1., p.y / H), vec3(.5, .4, .27), gap);
  }
  // 껍데기: 바닥, 천장, 안쪽 벽, 옆벽
  float down = -o.y / min(r.y, -1e-4), up = (top - o.y) / max(r.y, 1e-4), back = D / r.z, side = wide ? 1e3 : ((r.x > 0. ? W : 0.) - o.x) / r.x;
  inT = min(min(r.y < 0. ? down : 1e3, r.y > 0. ? max(up, 0.) : 1e3), min(back, side));
  vec3 p = o + r * inT;
  float far = soft * (1. + inT * .25);
  if (inT == back) inC = backWall(kind, p.xy, top, seed, far) * lamp * 1.25;
  else if (inT == side) inC = (kind == 1 ? vec3(.34, .24, .16) : kind == 3 ? vec3(.58) : kind == 4 ? vec3(.05) : vec3(.55, .54, .51)) * (.45 + .6 * exp(-(top - p.y) * .6)) * lamp;
  else if (r.y > 0.) {
    // 천장: 로비는 작은 매입등, 가게는 줄등
    vec2 cell = kind == 2 || kind == 3 || kind == 8 ? vec2(1.5, 2.) : vec2(1.8, 1.7), q = (fract(p.xz / cell) - .5) * cell;
    float lit = kind == 2 || kind == 3 || kind == 8 ? step(abs(q.x), .09) * step(abs(q.y), .75) : smoothstep(.12 + far, .07, length(q));
    inC = (kind == 1 ? vec3(.05, .045, .04) : kind == 4 ? vec3(.02) : vec3(.40, .38, .35)) * lamp + (kind == 4 ? 0. : 3.4) * lit * lamp * clamp(1.6 - far * 3., .25, 1.);
  } else {
    // 바닥은 안쪽 벽과 등을 비춘다
    vec3 tile = kind == 1 || kind == 6 ? vec3(.24, .15, .09) * (.8 + .4 * hash12(vec2(floor(p.x / .14), floor(p.z / 1.2 + hash12(vec2(floor(p.x / .14), 1.)) * 3.)))) : kind == 4 ? vec3(.04) : vec3(.36, .35, .33) * (.94 + .1 * hash12(floor(p.xz / .9)));
    vec2 q = fract(p.xz / .9);
    tile *= mix(1., mix(.7, 1., step(.012, q.x) * step(.012, q.y)), clamp(1.3 - far * 10., 0., 1.));
    float rise = p.y + (D - p.z) * -r.y / r.z;
    inC = tile * lamp * .8 + backWall(kind, vec2(p.x + (D - p.z) * r.x / r.z, min(rise, top)), top, seed, far + .1) * (kind == 1 || kind == 6 ? .10 : .26);
  }
  float a = fract(seed * 7.13), b = fract(seed * 13.7), c = fract(seed * 29.3);
  if (kind == 0 || kind == 5) {
    vec3 stone = kind == 0 ? vec3(.30, .28, .25) : vec3(.52, .50, .46);
    float x = W * (.28 + .44 * a);
    for (int i = -1; i < 3; i++) slab(o, r, vec3(float(i) * 6. + b * 3., 0., 4.4), vec3(float(i) * 6. + b * 3. + .8, top, 5.2), stone * 1.3);
    slab(o, r, vec3(x - 1.7, 0., 5.9), vec3(x + 1.7, 1.08, 6.6), stone);
    slab(o, r, vec3(x - 1.75, 1.08, 5.8), vec3(x + 1.75, 1.13, 6.7), lamp * 1.1);
    figure(o, r, vec3(x + .4, 0., 7.), 1.66, c);
    figure(o, r, vec3(W * b, 0., 2.6 + 2. * c), 1.72, fract(c + .37));
    figure(o, r, vec3(W * c, 0., 3.6), 1.63, fract(a + .61));
    slab(o, r, vec3(W * c + 1.3, 0., 1.), vec3(W * c + 1.75, .5, 1.45), vec3(.16, .155, .15));                       // 화분
    globe(o, r, vec3(W * c + 1.52, 1.05, 1.22), .48, mix(vec3(.01, .02, .008), vec3(.09, .13, .045), noise((o + r * 1.5).xy * 14.)));
    for (int i = 0; i < 4; i++) slab(o, r, vec3(W * .5 - 1.5 + float(i) * .95, 0., 3.4), vec3(W * .5 - 1.5 + float(i) * .95 + .22, 1., 4.6), vec3(.20, .21, .22));          // 출입 게이트
  } else if (kind == 1) {
    slab(o, r, vec3(W * .3, 0., 4.2), vec3(W - .2, 1.1, 4.9), vec3(.34, .20, .11));
    slab(o, r, vec3(W * .62, 1.1, 4.3), vec3(W * .62 + .9, 1.55, 4.8), vec3(.9, .8, .6));
    figure(o, r, vec3(W * .5, 0., 5.3), 1.68, a);
    for (int i = 0; i < 3; i++) {
      float x = W * (.2 + .3 * float(i)), z = 1.3 + 1.1 * fract(b + float(i) * .4);
      slab(o, r, vec3(x - .35, .70, z - .3), vec3(x + .35, .74, z + .3), vec3(.42, .27, .15));
      slab(o, r, vec3(x - .03, 0., z - .03), vec3(x + .03, .70, z + .03), vec3(.04));
      slab(o, r, vec3(x + .5, 0., z - .2), vec3(x + .9, .45, z + .2), vec3(.12, .08, .05));
      slab(o, r, vec3(x + .84, .45, z - .2), vec3(x + .9, .85, z + .2), vec3(.12, .08, .05));
      if (fract(c + float(i) * .37) < .7) figure(o, r, vec3(x + .68, -.42, z), 1.66, fract(a + float(i) * .31));
      globe(o, r, vec3(x, 2.25, z), .15, vec3(2.4, 1.75, 1.0));
      slab(o, r, vec3(x - .008, 2.38, z - .008), vec3(x + .008, top, z + .008), vec3(.02));
    }
  } else if (kind == 2) {
    slab(o, r, vec3(.2, 0., 4.), vec3(W - .2, 1.12, 4.6), vec3(.52, .46, .38));
    for (int i = 0; i < 3; i++) {
      float x = W * (.2 + .3 * float(i));
      slab(o, r, vec3(x - .02, 1.12, 3.95), vec3(x + .02, 1.7, 4.6), vec3(.5, .6, .6));
      slab(o, r, vec3(x + .3, 1.12, 4.7), vec3(x + .8, 1.5, 4.75), vec3(.05, .06, .07));
      figure(o, r, vec3(x + .55, -.25, 5.), 1.66, fract(a + float(i) * .27));
      slab(o, r, vec3(x - .5, .40, 1.7), vec3(x + .6, .48, 2.2), vec3(.10, .16, .26));                                // 기다리는 의자
      slab(o, r, vec3(x - .5, .48, 1.7), vec3(x + .6, .85, 1.76), vec3(.10, .16, .26));
    }
    figure(o, r, vec3(W * b, 0., 3.2), 1.7, c);
  } else if (kind == 3) {
    for (int i = 0; i < 3; i++) {
      // 낮은 진열대 셋: 앞면에 물건이 보인다
      float z = 1.2 + 1.3 * float(i), t = inT;
      slab(o, r, vec3(W * .08, 0., z), vec3(W * .70, 1.45, z + .5), vec3(.7));
      if (inT < t) { vec3 q = o + r * inT; inC = q.y > 1.44 ? vec3(.7) : goods(q.xy, .10, .29, far) * (.8 + .3 * q.y); }
    }
    slab(o, r, vec3(W * .78, 0., 2.), vec3(W * .97, 1.05, 3.8), vec3(.55, .53, .48));
    figure(o, r, vec3(W * .9, 0., 4.1), 1.7, a);
    figure(o, r, vec3(W * (.2 + .5 * b), 0., 2.2), 1.68, c);
  } else if (kind == 8) {
    for (int i = 0; i < 4; i++) slab(o, r, vec3(float(i) * 2.3 + a, 0., 2.6), vec3(float(i) * 2.3 + a + 1.7, 1.15, 2.7), vec3(.30, .31, .32));
    figure(o, r, vec3(W * b, 0., 2.2), 1.7, c);
  } else if (kind == 4) {
    slab(o, r, vec3(W * a, 0., 3.), vec3(W * a + 1.1, .8, 3.8), vec3(.07, .06, .045));
    slab(o, r, vec3(W * b, 0., 4.4), vec3(W * b + .06, 2., 4.5), vec3(.08));
  } else {
    for (int i = 0; i < 3; i++) {
      float x = W * (.15 + .32 * float(i)) , z = 2. + 1.6 * fract(b + float(i) * .43);
      vec3 cloth = i == 1 ? vec3(.36, .17, .09) : vec3(.17, .19, .20);
      slab(o, r, vec3(x - .8, .12, z), vec3(x + .8, .44, z + .8), cloth);
      slab(o, r, vec3(x - .8, .44, z + .62), vec3(x + .8, .84, z + .8), cloth);
      slab(o, r, vec3(x - .4, .28, z - .9), vec3(x + .4, .34, z - .4), vec3(.45, .30, .18));
      if (fract(c + float(i) * .41) < .6) figure(o, r, vec3(x + .25, -.36, z + .5), 1.66, fract(a + float(i) * .23));
      globe(o, r, vec3(x, 2.5, z), .24, vec3(1.9, 1.45, .95));
    }
    figure(o, r, vec3(W * c, 0., 4.8), 1.72, b);
  }
  // 안으로 갈수록 등이 겹쳐 보여 살짝 뿌예진다
  inC = kind == 4 ? inC : mix(inC, vec3(.42, .33, .22), clamp(soft * 1.4 - .2, 0., .5));
  // 거리의 노출에서 방은 그늘까지 읽히고 등만 하얗게 넘친다
  inC *= mix(.45, 1.35, smoothstep(.02, .55, dot(inC, vec3(.33))));
  return inC * (.42 + .3 * smoothstep(.8, 2.5, max(inC.r, inC.g)));
}
`,_9=`
/** 해 진 하늘의 푸른 빛과 거리에서 되비친 따뜻한 빛. 거리의 빛은 1층 처마를 넘으면 급히 줄고, 서쪽을 보는 면은 남은 노을을 받는다. */
vec3 cityGlow(vec3 p, vec3 n) {
  float h = max(p.y - textureLod(uLightMap, (p.xz + n.xz * 2. - uLightRect.xy) * uLightRect.zw, 0.).a, 0.);
  vec3 sky = mix(vec3(.05, .085, .16), vec3(.36, .33, .36), pow(clamp(.5 - .5 * n.x, 0., 1.), 2.)) * mix(.5, 1.15, n.y * .5 + .5);
  return sky + vec3(1.5, .98, .55) * exp(-max(h - 3., 0.) / 3.2);
}
`,v9={punched:0,ribbon:1,curtain:2,ribs:3,louver:4,blank:5,hive:6,cells:7,arch:8,stagger:9,fins:10},y9={kyobo:{mode:`ribbon`,wall:[.37,.235,.14],grid:[3,3.75,.96,.42],glass:[.03,.04,.05,.36],base:[.06,.045,.04,7.5],lamp:[.45,.9]},kyoboGlass:{mode:`curtain`,wall:[.1,.075,.06],grid:[1.6,3.75,.95,.74],glass:[.05,.08,.13,.4],base:[.05,.05,.05,0],lamp:[.3,.2]},greenLouver:{mode:`louver`,wall:[.17,.3,.22],grid:[4,4,.9,.6],glass:[.05,.08,.06,.1],base:[.1,.1,.1,0],lamp:[.3,.2]},umber:{mode:`blank`,wall:[.075,.05,.04],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.08,.06,.05,0],lamp:[.4,.4]},ktWest:{mode:`ribs`,wall:[.56,.57,.58],grid:[1.9,3.9,.66,.86],glass:[.05,.065,.08,.32],base:[.06,.075,.08,9],lamp:[.2,.4]},smoke:{mode:`curtain`,wall:[.12,.13,.14],grid:[1.6,3.9,.95,.7],glass:[.035,.05,.062,.34],base:[.05,.05,.05,0],lamp:[.2,.1]},metal:{mode:`blank`,wall:[.55,.56,.57],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.2,0,0,1]},white:{mode:`blank`,wall:[.66,.65,.62],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.3,.25,0,1]},ktEast:{mode:`curtain`,wall:[.42,.44,.44],grid:[1.5,4.1,.95,.74],glass:[.09,.13,.14,.4],base:[.3,.29,.27,9],lamp:[.25,.3]},complex:{mode:`ribs`,wall:[.2,.18,.16],grid:[2.15,4.05,.8,.72],glass:[.014,.017,.022,.24],base:[.4,.385,.36,7],lamp:[.1,.7]},cement:{mode:`blank`,wall:[.5,.485,.455],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.2,.45,0,1]},taupe:{mode:`blank`,wall:[.4,.35,.3],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.3,.45,0,1]},annex:{mode:`punched`,wall:[.6,.54,.45],grid:[3.6,3.8,.52,.5],glass:[.02,.028,.036,.3],base:[.45,.41,.35,8],lamp:[.15,.5]},annexTop:{mode:`punched`,wall:[.6,.54,.45],grid:[3.6,8,.5,.82],glass:[.02,.028,.036,.2],base:[.45,.41,.35,0],lamp:[.15,.1]},museum:{mode:`fins`,wall:[.56,.6,.59],grid:[1.6,4.4,1,.9],glass:[.3,.37,.36,.12],base:[.4,.39,.37,5],lamp:[.3,.5]},embassy:{mode:`punched`,wall:[.46,.45,.43],grid:[6.4,2.85,.9,.6],glass:[.016,.034,.032,.24],base:[.4,.39,.37,4],lamp:[.3,.6,0,1]},lattice:{mode:`louver`,wall:[.24,.235,.23],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.2,.2,.2,0],lamp:[.3,.2]},arts:{mode:`blank`,wall:[.42,.4,.36],grid:[3,4,.5,.5],glass:[.02,.02,.02,.2],base:[.42,.4,.36,0],lamp:[.8,1.2]},ilmin:{mode:`punched`,wall:[.56,.44,.29],grid:[4.3,3.55,.56,.62],glass:[.012,.012,.013,.4],base:[.5,.39,.26,4.2],lamp:[.75,.9,1.1,.75]},ilminStone:{mode:`blank`,wall:[.6,.48,.33],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.75,.4,0,.75]},pale:{mode:`curtain`,wall:[.4,.42,.41],grid:[1.9,3.8,.95,.8],glass:[.08,.11,.11,.5],base:[.05,.06,.06,0],lamp:[.35,.4]},post:{mode:`ribbon`,wall:[.62,.62,.61],grid:[3.8,3.85,.97,.5],glass:[.05,.11,.22,.32],base:[.5,.49,.47,6],lamp:[.2,.5]},dark:{mode:`curtain`,wall:[.05,.055,.06],grid:[3.8,5,.95,.8],glass:[.02,.024,.03,.06],base:[.02,.02,.02,0],lamp:[.2,0]},media:{mode:`curtain`,wall:[.46,.5,.49],grid:[1.7,4.05,.95,.68],glass:[.14,.19,.19,.42],base:[.1,.13,.13,17.5],lamp:[.25,.3]},drum:{mode:`curtain`,wall:[.4,.45,.44],grid:[1.4,4.05,.95,.74],glass:[.17,.215,.205,.5],base:[.06,.09,.09,18],lamp:[.35,.3]},gwanghwamunBuilding:{mode:`ribbon`,wall:[.52,.44,.34],grid:[3.4,3.85,.97,.3],glass:[.02,.024,.026,.3],base:[.03,.035,.035,9],lamp:[.3,.3]},teal:{mode:`curtain`,wall:[.1,.13,.13],grid:[1.7,3.85,.95,.76],glass:[.035,.075,.085,.32],base:[.03,.03,.03,0],lamp:[.2,.1]},sand:{mode:`blank`,wall:[.54,.46,.355],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.5,.5,0],lamp:[.4,.2]},hyundai:{mode:`ribbon`,wall:[.13,.095,.072],grid:[2.6,3.13,.97,.54],glass:[.02,.022,.026,.36],base:[.06,.05,.045,7],lamp:[.4,.4]},graphite:{mode:`blank`,wall:[.15,.155,.17],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.1,.1,.1,0],lamp:[.2,.2]},council:{mode:`punched`,wall:[.67,.62,.52],grid:[3.3,4.6,.36,.7],glass:[.012,.014,.018,.3],base:[.31,.09,.06,2],lamp:[.5,.9,0,1]},cream:{mode:`blank`,wall:[.68,.615,.49],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.6,.5,.4,0],lamp:[.6,1,0,1]},slit:{mode:`curtain`,wall:[.03,.03,.035],grid:[.9,4.4,.9,.8],glass:[.02,.022,.027,.3],base:[.02,.02,.02,0],lamp:[.6,0]},black:{mode:`blank`,wall:[.018,.018,.02],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.02,.02,.02,0],lamp:[.3,.2]},plinth:{mode:`blank`,wall:[.31,.09,.06],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.4,.1,.065,0],lamp:[.6,.7]},koreana:{mode:`blank`,wall:[.58,.6,.62],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.35,.35,.36,9],lamp:[.2,.7]},navy:{mode:`curtain`,wall:[.11,.13,.16],grid:[1.7,3.55,.95,.76],glass:[.028,.042,.065,.42],base:[.02,.02,.02,0],lamp:[.4,.1]},dtower:{mode:`ribbon`,wall:[.25,.11,.065],grid:[3.4,4.1,.92,.52],glass:[.02,.022,.024,.6],base:[.05,.04,.035,5],lamp:[.6,.7]},holesDark:{mode:`punched`,wall:[.095,.08,.072],grid:[1.8,2.05,.5,.5],glass:[.03,.034,.04,.36],base:[.05,.05,.05,0],lamp:[.35,.1]},holesCopper:{mode:`punched`,wall:[.52,.3,.175],grid:[1.8,2.05,.5,.5],glass:[.016,.016,.018,.36],base:[.05,.05,.05,0],lamp:[.35,.1]},silver:{mode:`curtain`,wall:[.32,.35,.38],grid:[1.5,4.1,.95,.72],glass:[.09,.125,.165,.4],base:[.05,.05,.05,0],lamp:[.2,.1]},umberFins:{mode:`louver`,wall:[.23,.17,.14],grid:[4,4,.9,.6],glass:[.05,.05,.05,.1],base:[.1,.1,.1,0],lamp:[.3,.1]},press:{mode:`ribs`,wall:[.54,.5,.44],grid:[2.7,3.9,.7,.8],glass:[.014,.014,.016,.34],base:[.3,.27,.24,8],lamp:[.3,.6]},sfc:{mode:`punched`,wall:[.68,.545,.47],grid:[3.3,3.95,.6,.56],glass:[.04,.034,.032,.32],base:[.4,.31,.25,9],lamp:[.4,.5]},bronze:{mode:`curtain`,wall:[.045,.035,.03],grid:[1.3,3.95,.95,.8],glass:[.022,.017,.015,.28],base:[.02,.02,.02,0],lamp:[.5,.1]},sfcWing:{mode:`punched`,wall:[.68,.545,.47],grid:[4.4,4,.66,.55],glass:[.03,.027,.026,.34],base:[.42,.33,.265,8],lamp:[.5,.9]},sfcStone:{mode:`blank`,wall:[.65,.515,.44],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.4,.3,.25,0],lamp:[.4,.5]},plaza:{mode:`hive`,wall:[.42,.35,.27],grid:[3.7,3.3,.4,.46],glass:[.05,.06,.075,.42],base:[.03,.06,.035,0],lamp:[.85,.1]},cocoa:{mode:`ribs`,wall:[.062,.038,.034],grid:[.9,4,.5,0],glass:[.02,.02,.02,0],base:[.05,.03,.03,0],lamp:[.4,.3]},tan:{mode:`blank`,wall:[.33,.265,.205],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.3,.2,.1,0],lamp:[.6,.1]},moss:{mode:`ribbon`,wall:[.03,.085,.045],grid:[5.5,4.2,.97,.5],glass:[.03,.026,.02,.7],base:[.03,.03,.028,4.4],lamp:[.85,.5]},net:{mode:`cells`,wall:[.6,.55,.48],grid:[2.6,3.8,.5,.5],glass:[.03,.03,.034,.5],base:[.05,.05,.05,0],lamp:[.8,.6]},centro:{mode:`stagger`,wall:[.18,.185,.21],grid:[1.75,4.15,.6,.82],glass:[.14,.185,.23,.16],base:[.1,.1,.1,0],lamp:[.2,.2]},cage:{mode:`stagger`,wall:[.18,.185,.21],grid:[1.75,4.15,.6,.82],glass:[.012,.018,.035,0],base:[.1,.1,.1,0],lamp:[.2,0]},centroStone:{mode:`punched`,wall:[.27,.205,.175],grid:[5,4.6,.72,.66],glass:[.03,.045,.05,.5],base:[.03,.028,.028,5.6],lamp:[.6,.6]},lotteStore:{mode:`blank`,wall:[.66,.62,.55],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.42,.38,.32,9],lamp:[.7,2.4]},lotteHotel:{mode:`ribs`,wall:[.72,.71,.69],grid:[1.9,3.75,.62,.6],glass:[.014,.014,.018,.14],base:[.05,.05,.05,0],lamp:[.75,.2]},forecourt:{mode:`ribbon`,wall:[.27,.15,.095],grid:[4,4.4,.96,.3],glass:[.03,.025,.02,.6],base:[.24,.13,.085,5],lamp:[.95,1.6]},redStone:{mode:`punched`,wall:[.36,.15,.085],grid:[3.25,3.75,.5,.48],glass:[.018,.022,.028,.34],base:[.22,.095,.055,6],lamp:[.45,.8]},scBank:{mode:`blank`,wall:[.62,.57,.48],grid:[3.9,3.8,.46,1],glass:[.01,.11,.13,.16],base:[.5,.46,.38,6],lamp:[.3,.6]},scStone:{mode:`blank`,wall:[.62,.57,.48],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.5,.46,.4,0],lamp:[.4,.8]},greenGlass:{mode:`curtain`,wall:[.2,.26,.24],grid:[1.7,3.9,.95,.74],glass:[.06,.135,.12,.4],base:[.05,.05,.05,0],lamp:[.3,.2]},azure:{mode:`curtain`,wall:[.12,.18,.25],grid:[1.5,3.85,.95,.74],glass:[.04,.11,.2,.32],base:[.05,.05,.05,0],lamp:[.25,.1]},imCenter:{mode:`punched`,wall:[.56,.48,.38],grid:[3.3,3.7,.64,.58],glass:[.015,.13,.13,.3],base:[.02,.17,.14,10],lamp:[.4,.5]},donga:{mode:`blank`,wall:[.55,.46,.37],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.4,.33,.26,7],lamp:[.4,.7]},greyStone:{mode:`blank`,wall:[.4,.385,.365],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.24,.23,.22,6],lamp:[.3,.7]},samsungFire:{mode:`ribbon`,wall:[.6,.59,.57],grid:[4.6,3.6,.97,.5],glass:[.025,.038,.045,.34],base:[.05,.05,.05,0],lamp:[.25,.4]},rosyBand:{mode:`ribbon`,wall:[.43,.22,.165],grid:[3,3.15,.97,.5],glass:[.035,.02,.018,.34],base:[.12,.065,.05,7],lamp:[.5,.7]},hana:{mode:`curtain`,wall:[.15,.19,.24],grid:[1.6,4.3,.95,.78],glass:[.045,.1,.165,.32],base:[.08,.11,.12,9],lamp:[.25,.3]},hanwha:{mode:`punched`,wall:[.7,.7,.68],grid:[3.6,3.9,.76,.74],glass:[.035,.1,.18,.3],base:[.42,.4,.36,8],lamp:[.1,.4]},dongduk:{mode:`ribbon`,wall:[.47,.47,.46],grid:[3.4,3.9,.97,.5],glass:[.03,.1,.24,.26],base:[.2,.2,.2,5],lamp:[.25,.5]},mirror:{mode:`curtain`,wall:[.12,.16,.165],grid:[1.9,3.75,.95,.8],glass:[.07,.115,.125,.32],base:[.1,.1,.1,8],lamp:[.3,.3]},redBrick:{mode:`blank`,wall:[.19,.075,.05],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.2,.1,.08,0],lamp:[.6,.6]},daeil:{mode:`punched`,wall:[.6,.595,.58],grid:[4.9,3.9,.82,.48],glass:[.03,.095,.17,.28],base:[.2,.2,.2,6],lamp:[.3,.6]},kyowon:{mode:`curtain`,wall:[.08,.13,.2],grid:[1.55,3.7,.95,.76],glass:[.03,.1,.2,.26],base:[.05,.05,.05,6],lamp:[.2,.3]},twintree:{mode:`fins`,wall:[.2,.26,.34],grid:[2.6,3.75,1,.84],glass:[.022,.06,.12,.42],base:[.05,.06,.07,6],lamp:[.35,.3]},kTwin:{mode:`ribs`,wall:[.42,.46,.5],grid:[2.1,3.9,.84,.9],glass:[.025,.05,.085,.36],base:[.05,.08,.08,9],lamp:[.25,.2]},kto:{mode:`punched`,wall:[.74,.735,.72],grid:[3.3,3.75,.6,.48],glass:[.022,.026,.032,.38],base:[.09,.09,.09,6.5],lamp:[.3,.7]},president:{mode:`punched`,wall:[.36,.17,.11],grid:[1.75,3,.8,.5],glass:[.035,.04,.046,.42],base:[.03,.03,.032,0],lamp:[.8,0]},presidentTop:{mode:`ribs`,wall:[.6,.59,.56],grid:[3.5,3.2,.8,.8],glass:[.05,.06,.07,.7],base:[.03,.03,.03,0],lamp:[.7,0]},screen:{mode:`stagger`,wall:[.5,.36,.23],grid:[1.15,1,.56,.56],glass:[.05,.03,.02,0],base:[.03,.03,.03,0],lamp:[.9,.8]},kookje:{mode:`ribbon`,wall:[.5,.38,.27],grid:[3,3.8,.97,.72],glass:[.04,.03,.022,.36],base:[.12,.09,.07,6],lamp:[.5,.5]},tileWhite:{mode:`punched`,wall:[.62,.59,.53],grid:[3.6,3.3,.4,.4],glass:[.022,.03,.036,.34],base:[.3,.27,.23,4.6],lamp:[.5,.5]},tileBands:{mode:`ribbon`,wall:[.62,.58,.51],grid:[3,3.3,.96,.52],glass:[.03,.095,.17,.3],base:[.3,.27,.23,0],lamp:[.4,.3]},curvedDark:{mode:`curtain`,wall:[.055,.05,.046],grid:[1.8,3.6,.95,.6],glass:[.03,.03,.03,.36],base:[.05,.05,.05,6],lamp:[.35,.3]},skyrex:{mode:`punched`,wall:[.43,.39,.345],grid:[3.6,3.3,.76,.66],glass:[.035,.085,.135,.36],base:[.3,.27,.24,5],lamp:[.5,.2]},semicolon:{mode:`ribbon`,wall:[.7,.69,.67],grid:[2.4,3.6,.97,.54],glass:[.024,.085,.18,.26],base:[.05,.05,.055,9],lamp:[.3,.5]},oldStone:{mode:`punched`,wall:[.48,.42,.34],grid:[3.2,3.9,.4,.56],glass:[.02,.024,.028,.36],base:[.4,.35,.28,4.4],lamp:[.6,1]},centerOne:{mode:`curtain`,wall:[.36,.43,.5],grid:[1.6,4.3,.95,.8],glass:[.11,.17,.24,.32],base:[.3,.3,.3,0],lamp:[.25,.2]},g1:{mode:`stagger`,wall:[.5,.55,.6],grid:[3.2,4.1,.5,.86],glass:[.04,.09,.16,.4],base:[.05,.05,.05,0],lamp:[.25,.1]},avenuel:{mode:`ribs`,wall:[.6,.52,.41],grid:[3.6,3.8,.6,.66],glass:[.03,.04,.045,.36],base:[.5,.45,.37,12],lamp:[.6,1.2]},hyde:{mode:`curtain`,wall:[.42,.42,.44],grid:[3.2,4.6,.95,.66],glass:[.075,.075,.13,.36],base:[.4,.37,.33,14],lamp:[.35,.6]},blueGlass:{mode:`curtain`,wall:[.06,.1,.16],grid:[1.7,3.95,.95,.78],glass:[.025,.08,.19,.2],base:[.03,.04,.06,9],lamp:[.2,.2]},oliveGrid:{mode:`punched`,wall:[.16,.18,.155],grid:[3.2,3.7,.76,.56],glass:[.035,.055,.045,.4],base:[.1,.11,.1,7],lamp:[.4,.3]},umberGlass:{mode:`curtain`,wall:[.13,.11,.09],grid:[1.6,3.7,.95,.62],glass:[.03,.03,.03,.4],base:[.05,.05,.05,6],lamp:[.4,.3]},seorin:{mode:`punched`,wall:[.05,.055,.065],grid:[3.3,4.3,.78,.74],glass:[.045,.062,.08,.4],base:[.06,.065,.075,10],lamp:[.25,.3]},lemeilleur:{mode:`ribs`,wall:[.52,.47,.38],grid:[3.4,3.45,.56,.8],glass:[.035,.07,.06,.4],base:[.3,.26,.2,9],lamp:[.7,.5]},grand:{mode:`curtain`,wall:[.4,.43,.46],grid:[1.6,4.2,.95,.76],glass:[.07,.11,.15,.42],base:[.2,.2,.2,9],lamp:[.25,.3]},arcade:{mode:`arch`,wall:[.56,.555,.54],grid:[4,3.9,.56,.82],glass:[.02,.024,.03,.36],base:[.4,.39,.37,8],lamp:[.3,.5]},terracotta:{mode:`punched`,wall:[.4,.235,.135],grid:[3,3.7,.56,.52],glass:[.02,.022,.026,.36],base:[.3,.2,.13,6],lamp:[.5,.5]},hotel:{mode:`punched`,wall:[.5,.45,.37],grid:[3.6,3.5,.6,.66],glass:[.02,.022,.026,.5],base:[.42,.36,.28,11],lamp:[.95,1.1]},rose:{mode:`punched`,wall:[.36,.235,.185],grid:[3,3.8,.6,.6],glass:[.016,.018,.022,.38],base:[.32,.24,.2,9],lamp:[.5,1]},smoked:{mode:`curtain`,wall:[.16,.17,.18],grid:[1.6,4,.95,.7],glass:[.03,.05,.06,.46],base:[.2,.2,.2,9],lamp:[.2,.3]},whiteBands:{mode:`ribbon`,wall:[.58,.57,.54],grid:[3.2,3.7,.95,.46],glass:[.02,.026,.032,.36],base:[.3,.29,.28,6],lamp:[.25,.7]},buff:{mode:`punched`,wall:[.5,.41,.3],grid:[3.4,3.8,.66,.56],glass:[.016,.02,.026,.3],base:[.34,.3,.25,8],lamp:[.15,.6]},gwanggyo:{mode:`ribs`,wall:[.66,.65,.62],grid:[2.1,6.6,.72,.86],glass:[.03,.045,.05,.4],base:[.03,.035,.04,4.7],lamp:[.2,.7,0,1]},reflect:{mode:`curtain`,wall:[.08,.14,.22],grid:[1.9,3.7,.95,.8],glass:[.035,.11,.21,-.07],base:[.03,.04,.06,0],lamp:[.15,.1]},frost:{mode:`curtain`,wall:[.5,.515,.53],grid:[1.5,3.2,.97,.1],glass:[.24,.25,.262,.05],base:[.05,.05,.05,0],lamp:[.2,.2]},scGlass:{mode:`curtain`,wall:[.03,.08,.09],grid:[2.3,3.8,.97,.88],glass:[.02,.12,.14,.2],base:[.03,.03,.03,0],lamp:[.25,.1]},archGlass:{mode:`curtain`,wall:[.4,.42,.44],grid:[1.5,4.1,.95,.84],glass:[.06,.11,.17,.42],base:[.3,.3,.3,5],lamp:[.45,.5]},finBox:{mode:`ribs`,wall:[.62,.62,.61],grid:[1.1,4.2,.74,.9],glass:[.05,.08,.11,.3],base:[.03,.03,.03,0],lamp:[.3,.2,0,1]},whiteBox:{mode:`blank`,wall:[.62,.61,.59],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.1,.1,.1,4.4],lamp:[.3,.8]},basalt:{mode:`punched`,wall:[.19,.195,.2],grid:[3.3,3.1,.64,.6],glass:[.045,.065,.085,.34],base:[.05,.05,.055,7],lamp:[.3,.3]},blueBands:{mode:`ribbon`,wall:[.045,.06,.085],grid:[2.4,3.85,.97,.6],glass:[.04,.15,.3,.2],base:[.05,.05,.05,0],lamp:[.25,.1]},koreanaGlass:{mode:`curtain`,wall:[.36,.385,.41],grid:[1.5,3.4,.95,.56],glass:[.1,.13,.165,.12],base:[.05,.05,.05,0],lamp:[.2,.2]},skyrexBase:{mode:`punched`,wall:[.43,.39,.345],grid:[4.4,3.4,.84,.72],glass:[.035,.085,.135,.4],base:[.3,.27,.24,4.2],lamp:[.5,.2]},granite:{mode:`punched`,wall:[.43,.41,.385],grid:[3,3.7,.56,.56],glass:[.018,.022,.028,.3],base:[.26,.25,.24,5.5],lamp:[.3,.5]},brick:{mode:`punched`,wall:[.21,.115,.082],grid:[3.1,3.4,.5,.5],glass:[.02,.022,.026,.32],base:[.2,.19,.18,4.6],lamp:[.75,.3]},beige:{mode:`ribbon`,wall:[.5,.43,.33],grid:[3.3,3.6,.93,.46],glass:[.018,.022,.026,.34],base:[.27,.24,.21,5],lamp:[.45,.4]},glassy:{mode:`curtain`,wall:[.36,.38,.4],grid:[1.5,4,.95,.72],glass:[.045,.075,.085,.44],base:[.28,.28,.28,8],lamp:[.25,.3]},slate:{mode:`ribs`,wall:[.27,.28,.3],grid:[2.4,3.9,.6,.68],glass:[.016,.02,.028,.36],base:[.2,.2,.21,6],lamp:[.2,.4]},tile:{mode:`punched`,wall:[.52,.5,.46],grid:[3.2,3.3,.6,.5],glass:[.02,.024,.03,.36],base:[.2,.18,.16,4.2],lamp:[.6,.2]},palace:{mode:`blank`,wall:[.24,.1,.06],grid:[3,4,.5,.5],glass:[.02,.02,.02,0],base:[.3,.27,.23,1],lamp:[1,.6]}},b9={osm_way_141957172:`kyobo`,osm_way_141957176:`ktWest`,osm_way_525629947:`ktEast`,osm_way_196076051:`complex`,osm_way_196076050:`annex`,osm_way_141957171:`museum`,osm_way_1215689839:`museum`,osm_way_196079106:`embassy`,osm_way_223158436:`arts`,osm_way_223158439:`arts`,osm_way_543729862:`arts`,osm_way_223166193:`media`,osm_way_141779172:`ilmin`,osm_way_141957147:`post`,osm_way_142096705:`gwanghwamunBuilding`,osm_way_142096702:`basalt`,osm_way_377289798:`koreana`,osm_way_223418692:`council`,osm_way_537163288:`hotel`,osm_way_506252766:`dtower`,osm_way_233593643:`lemeilleur`,osm_way_141957173:`seorin`,osm_way_233593617:`press`,osm_way_332565592:`sfc`,osm_way_1215689859:`sfcWing`,osm_way_1215689858:`sfcWing`,osm_way_332565595:`arcade`,osm_way_332565598:`arcade`,osm_way_233593619:`plaza`,osm_way_233593641:`blueGlass`,osm_way_233593622:`hanwha`,osm_way_233593644:`president`,osm_way_233593627:`oliveGrid`,osm_way_233593640:`curvedDark`,osm_way_233593626:`blueGlass`,osm_way_196077510:`terracotta`,osm_relation_18709268:`grand`,osm_way_446597148:`twintree`,osm_way_446597149:`twintree`,osm_way_560045906:`navy`,osm_way_355644303:`dongduk`,osm_way_840120858:`centro`,osm_way_840120859:`centro`,osm_way_400821755:`forecourt`,osm_way_142096704:`imCenter`,osm_way_431428106:`donga`,osm_way_431428105:`greyStone`,osm_way_518561379:`greyStone`,osm_way_233593620:`samsungFire`,osm_way_233593621:`rosyBand`,osm_way_506246962:`daeil`,osm_way_355849661:`kyowon`,osm_way_554305325:`kTwin`,osm_way_223158453:`kTwin`,osm_way_256815224:`kto`,osm_way_431428104:`kookje`,osm_way_492414693:`tileWhite`,osm_way_609732052:`semicolon`,osm_way_512604959:`skyrex`,osm_way_358297322:`gwanggyo`,osm_way_772209894:`frost`,osm_way_555212631:`archGlass`,osm_way_1279049505:`archGlass`,osm_way_555212633:`whiteBox`,osm_way_609732053:`oldStone`,osm_way_332565611:`mirror`,osm_way_358295173:`centerOne`,osm_way_1:`g1`,osm_way_233592423:`avenuel`,osm_way_609732051:`hyde`,osm_way_358297315:`press`,osm_way_554305316:`grand`,osm_way_223158455:`kTwin`,osm_way_196079103:`whiteBands`,osm_way_512604958:`hyundai`,osm_way_997854850:`smoked`,osm_way_332565589:`rose`,osm_way_141957146:`post`,osm_way_142096706:`gwanghwamunBuilding`,osm_way_233593634:`greenGlass`,osm_way_431428103:`kookje`,osm_way_358295174:`grand`,osm_way_1010216758:`blueGlass`,osm_way_555337332:`annex`,osm_way_555337331:`lemeilleur`,osm_way_555212412:`arcade`,osm_way_555212411:`gwanghwamunBuilding`,osm_way_233593645:`teal`,osm_way_544015940:`rosyBand`,osm_way_142096701:`grand`,osm_way_821108000:`hyundai`,osm_way_223418027:`kto`,osm_way_518561421:`grand`,osm_way_512604960:`press`,osm_way_223158459:`scBank`,osm_way_141957167:`redStone`,osm_way_223165015:`hana`,osm_way_223165016:`blueGlass`,osm_way_233592424:`lotteStore`,osm_way_117914845:`lotteHotel`},x9=Object.keys(y9),S9={kyobo:`brick`,brick:`brick`,redBrick:`brick`,terracotta:`brick`,tile:`brick`,tileWhite:`brick`,tileBands:`brick`,rosyBand:`brick`,president:`brick`,dtower:`brick`,hyundai:`honed`,gwanghwamunBuilding:`honed`,sfc:`honed`,sfcWing:`honed`,sfcStone:`honed`,redStone:`honed`,black:`honed`,centroStone:`honed`,scStone:`honed`,slate:`honed`,rose:`honed`,kookje:`honed`,embassy:`concrete`,kto:`concrete`,oliveGrid:`concrete`,beige:`concrete`,daeil:`concrete`,basalt:`metal`,graphite:`metal`,seorin:`metal`,semicolon:`metal`,samsungFire:`metal`,kTwin:`metal`,koreana:`metal`,skyrex:`metal`,skyrexBase:`metal`,hanwha:`metal`,palace:`render`},C9=(e,{mode:t,lamp:n})=>d9[S9[e]??([`curtain`,`fins`,`louver`,`stagger`].includes(t)?`metal`:n[3]?`render`:`flamed`)],w9=x9.flatMap(e=>{let t=y9[e],{mode:n,wall:r,grid:i,glass:a,base:o,lamp:s}=t;return[...r,v9[n],...i,...a,...o,s[0],s[1],s[2]??0,(s[3]??0)+C9(e,t)*2]}),T9=new uc(new Float32Array(w9),5,x9.length,T,g);T9.needsUpdate=!0;var E9={looks:T9,key:`facade-seoul`,fragmentHead:`
    uniform highp sampler2D uLook;
    varying vec2 vWallUv;
    flat varying vec4 vWall;
    flat varying vec4 vStyle;
    ${fy}
    ${_9}
    ${g9}
    ${m9}
    /** 창 너머의 방: 줄지어 켜진 천장등, 뒷벽, 책상 높이의 어두운 띠. at은 창 안의 자리(m), room은 방의 폭과 높이. */
    vec3 officeRoom(vec2 at, vec2 room, vec3 ray, float seed, vec3 lamp) {
      float depth = 6.5;
      vec3 r = ray / max(ray.z, .05);
      float up = r.y > 0. ? (room.y - at.y) / max(r.y, 1e-3) : at.y / max(-r.y, 1e-3), t = min(up, depth);
      vec3 hit = vec3(at + r.xy * t, t);
      if (up < depth && r.y > 0.) {
        vec2 q = vec2(fract(hit.x / 2.4 + seed) - .5, fract(hit.z / 2.2) - .5);
        float soft = clamp(t * .12, .05, .4);
        return lamp * (.42 + 2.2 * smoothstep(.12 + soft * .3, .08, abs(q.x)) * smoothstep(.42, .36, abs(q.y)));
      }
      float shelf = hash12(vec2(floor(hit.x / 1.3), floor(seed * 90.))), back = .35 + .4 * shelf * step(hit.y, 1.2 + 1.2 * shelf) + .25 * noise(vec2(hit.x * 1.7, seed * 20.));
      return lamp * mix(.24, .62, back) * (up < depth ? .5 : mix(.45, 1., smoothstep(.7, 1.3, hit.y)));
    }`,surface:`
    vec3 N = normalize(vNightNormal), T = normalize(vec3(N.z, 0., -N.x));
    int look = int(vStyle.x + .5);
    vec4 body = texelFetch(uLook, ivec2(0, look), 0), grid = texelFetch(uLook, ivec2(1, look), 0), pane = texelFetch(uLook, ivec2(2, look), 0), plinth = texelFetch(uLook, ivec2(3, look), 0), lamp = texelFetch(uLook, ivec2(4, look), 0);
    float mode = body.w, seed = vStyle.y, flags = vWall.w, stuff = floor(lamp.w * .5);
    lamp.w -= stuff * 2.;
    bool lifted = flags > 7.5, named = vStyle.x < ${(x9.indexOf(`granite`)-.5).toFixed(1)};    // 땅에서 떨어진 덩어리에는 저층부와 아래에서 비추는 빛이 없다
    if (lifted) { flags -= 8.; plinth.w = 0.; lamp.y = 0.; }
    float width = max(vWall.x, .5), u = vWallUv.x, v = vWallUv.y - vWall.y, top = vWall.z - vWall.y;
    vec2 fw = max(fwidth(vec2(u, v)), 1e-4);
    // 이름 없는 건물은 같은 외벽이라도 칸의 폭과 층고, 창의 폭을 조금씩 바꾼다. tools/city/seoul/street.py의 facades()가 같은 식을 쓴다.
    if (!named) grid.xyz = vec3(grid.x * (.84 + .42 * fract(seed * 7.)), grid.y * (.94 + .16 * fract(seed * 11.)), min(grid.z * (.82 + .36 * fract(seed * 17.)), .95));
    // 낮은 건물은 1층을 낮추고 남은 높이를 층수로 고르게 나눠, 창 없는 띠가 남지 않는다
    if (!named && !lifted && top < 24.) {
      if (top < 14.) plinth.w = min(plinth.w, 4.2);
      if (top - plinth.w > 2.4) grid.y = (top - plinth.w - .62) / max(1., floor((top - plinth.w - .5) / grid.y + .35));
    }
    float first = plinth.w, bays = max(1., floor(width / grid.x + .5)), bay = width / bays;
    float level = floor((v - first) / grid.y), slip = mode > 8.5 && mode < 9.5 && grid.x < 2. ? .5 * bay * mod(level, 2.) : 0., column = clamp(floor((u + slip) / bay), 0., bays);   // slip: 층마다 어긋난 창
    if (slip <= 0.) column = min(column, bays - 1.);
    float x = u + slip - column * bay, y = v - first - level * grid.y;
    vec3 cell = hash32(vec2(column + seed * 517., level * 3.7 + floor(N.x * 7.3 + 20.) + floor(N.z * 7.3 + 20.) * 41.)), row = hash32(vec2(level * 1.7 + seed * 211., 5.));
    bool upper = level >= 0. && first + (level + 1.) * grid.y < top - .6, blind = flags >= 4. || width < 1.8;
    if (mode > 8.5 && mode < 9.5 && grid.y > 2.) pane.rgb *= grid.x < 2. ? mix(.6, 1.4, cell.y) : mod(column + level, 2.) > .5 ? 3.4 : .35;
    // 창
    float side = bay * (1. - grid.z) * .5, sill = grid.y * (1. - grid.w) * .55, head = sill + grid.y * grid.w;
    if (mode > .5 && mode < 1.5) side = 0.;
    bool windows = mode < 4.5 || mode > 5.5 && mode < 6.5 || mode > 7.5;
    float glass = upper && !blind && windows ? band(x, side, bay - side, fw.x) * band(y, sill, head, fw.y) : 0.;
    // 저층부에서 꼭대기 아래까지 한 번에 뚫린 창 홈
    float slot = 0.;
    if (mode > 7.5 && mode < 8.5) {
      float r = bay * .5 - side, d = x - bay * .5;
      slot = band(x, side, bay - side, fw.x) * smoothstep(-fw.y, fw.y, top - 4. - r + sqrt(max(r * r - d * d, 0.)) - v) * step(first, v);
      glass *= slot;
    }
    if (lamp.z > 0.) glass *= 1. - band(x, (bay - lamp.z) * .5, (bay + lamp.z) * .5, fw.x);
    float trimHole = 0.;
    // 벽: 판의 이음매, 층 사이의 그늘, 흘러내린 물때
    vec2 plate = mode < .5 || mode > 4.5 ? vec2(1.5, .9) : vec2(bay, grid.y * .5);
    vec2 q = vec2(u, v - first) / plate, f = abs(fract(q) - .5) * plate, joint = plate * .5 - f;
    float seen = clamp(1.4 - max(fw.x / plate.x, fw.y / plate.y) * 2.5, 0., 1.) * (1. - lamp.w);
    float seam = 1. - .4 * seen * (1. - smoothstep(.006, .012 + max(fw.x, fw.y), min(joint.x, joint.y)));
    float grime = noise(vec2(u * .8, v * .11) + seed * 90.) * .6 + noise(vec2(u * 3.7, v * .4) + seed * 40.) * .4;
    vec3 paint = body.rgb * seam * mix(1., mix(.88, 1.1, hash12(floor(q) + seed * 31.)), seen) * mix(.7, 1.1, grime);
    // 마감재의 결. 저층부는 연마한 돌이다
    if (v < first && first > 2.) stuff = 1.;
    vec2 tilt = vec2(0.);
    vec4 skin = wallFinish(stuff, vec2(u, v), floor(q) + floor(seed * 97.), plate, fw, tilt);
    tilt += sign(fract(q) - .5) * smoothstep(.022, .006, joint) * .5 * clamp(1.4 - max(fw.x, fw.y) * 40., 0., 1.) * seen;
    float run = wetRun(vec2(u, v), v < first ? first - v : y > sill ? 9. : sill - y, seed) * smoothstep(top + .1, top - .8, v);
    if (mode > 1.5 && mode < 2.5 || mode > 9.5) paint = mix(body.rgb, pane.rgb * 1.8 + .02, mode > 9.5 ? 1. : band(x, .05, bay - .05, fw.x)) * mix(.8, 1.05, grime);
    // 창 둘레의 깊이: 윗벽 그늘과 창턱의 밝은 선
    if (upper && !blind && mode < .5) paint *= 1. - .35 * band(y, head, head + .14, fw.y) * band(x, side, bay - side, fw.x) + .25 * band(y, sill - .12, sill, fw.y) * band(x, side, bay - side, fw.x);
    if (mode > 2.5 && mode < 3.5 && !blind) paint *= mix(named ? .2 : .42, 1.12, 1. - band(x, side, bay - side, fw.x));
    paint *= 1. - .85 * slot;
    // 유리 앞에 층마다 네 줄씩 나온 가로 핀: 핀은 빛을 받고 바로 아래 유리에는 그늘이 진다
    if (mode > 9.5 && v > first) {
      float pitch = grid.y / 4., h = mod(v - first, pitch), fin = band(h, 0., .24, fw.y);
      paint = mix(paint * (1. - .4 * smoothstep(pitch * .5, pitch, h)), body.rgb, fin);
      glass *= 1. - fin;
    }
    if (mode > 3.5 && mode < 4.5) paint *= mix(.86, mix(.45, 1.15, smoothstep(.1, .5, fract(v / .4))), clamp(1.4 - fw.y / .4 * 2.5, 0., 1.));
    // 창에서 바깥으로 네 면이 기울어 나온 틀. 면마다 하늘빛을 받는 정도가 다르다.
    if (mode > 5.5 && mode < 6.5 && upper) {
      vec2 p = (vec2(x, y) - vec2(bay, grid.y) * .5) / (vec2(bay, grid.y) * .5), a = max(abs(p) - vec2(grid.z, grid.w), 0.) / (1. - vec2(grid.z, grid.w));
      float facet = a.x > a.y ? p.x > 0. ? 1.02 : .72 : p.y > 0. ? .42 : 1.45;
      paint *= mix(.88, facet, clamp(1.4 - max(fw.x, fw.y) * .8, 0., 1.));
    }
    // 크기가 다른 둥근 구멍이 뚫린 그물
    if (mode > 6.5 && mode < 7.5) {
      vec2 g = vec2(u / grid.x, v / 1.9); g.x += .5 * mod(floor(g.y), 2.);
      vec2 r = hash32(vec2(floor(g))).xy, d = (fract(g) - .5 - (r - .5) * .12) / vec2(.24 + .34 * r.x, .22 + .34 * r.y);
      float hole = smoothstep(1.08, .95, length(d));
      paint = mix(paint, pane.rgb, hole); trimHole = hole;
    }
    paint *= 1. - .3 * smoothstep(1.1, .9, top - v) * step(.6, top - v) ;
    if (v > top - .6) paint = body.rgb * 1.1;

    // 불빛 띠: 어떤 건물은 모서리나 꼭대기에 가는 줄조명을 두른다
    vec3 trim = vec3(0.);
    if (mod(flags, 2.) > .5 && top > 22. && !blind && !named) {
      vec3 tint = fract(seed * 23.) < .55 ? vec3(1., .8, .52) : fract(seed * 23.) < .8 ? vec3(.7, .86, 1.) : vec3(.45, .7, 1.);
      float edge = min(u, width - u), soft = max(fw.x, .02);
      if (fract(seed * 41.) < .34) trim += tint * 1.6 * smoothstep(.16 + soft, .16, edge) * step(first, v) * min(1., .16 / soft);
      if (fract(seed * 53.) < .38) trim += tint * (1.5 * band(v, top - .5, top - .34, fw.y) + .22 * smoothstep(3.2, 0., top - .5 - v) * step(v, top - .5));
    }
    trim += trimHole * vec3(1., .72, .42) * .03;
    // 저층부: 기둥 사이의 높은 유리와 로비
    bool ground = v < first && first > 2. && !blind;
    float lobby = 0.;
    bool mezzanine = false;
    if (v < first) {
      paint = plinth.rgb * mix(.75, 1.1, grime) * (1. - .45 * seen * (1. - smoothstep(.006, .012 + fw.y, abs(fract(v / .9) - .5) * -.9 + .45)));
      if (ground) {
        float span = max(bay, 1.) * ceil(5. / max(bay, 1.)), px = mod(u, span);
        bool open = hash12(vec2(floor(u / span) + seed * 77., 2.)) < (mod(flags, 2.) > .5 ? .85 : .6);
        // 높은 저층부는 로비 위에 중이층의 창을 한 줄 낸다
        float head_ = first > 6.2 ? 4.3 : first - 1.1;
        lobby = open ? band(px, .55, span - .55, fw.x) * band(v, .25, head_, fw.y) : 0.;
        float bars = 1. - .85 * (1. - band(mod(px - .55, 1.6), .035, 1.565, fw.x)) - .85 * band(v, 2.75, 2.85, fw.y);
        x = px; y = v; glass = max(lobby * bars, 0.);
        if (first > 6.2) {
          float bx = mod(u, bay), upper_ = band(bx, bay * .14, bay * .86, fw.x) * band(v, 5.15, first - .75, fw.y);
          paint *= 1. - .4 * band(v, 4.7, 4.82, fw.y);
          if (lobby < .003 && upper_ > .003) {
            x = bx; y = v - 5.; glass = upper_; mezzanine = true;
            cell = hash32(vec2(floor(u / bay) + seed * 311., 9.)); row = hash32(vec2(floor(u / bay / 3.) + seed * 71., 2.));
          }
        }
      }
    }
    // 아래에서 올려 비추는 조명
    vec3 warm = mix(vec3(.86, .93, 1.), vec3(1., .74, .46), lamp.x);
    float wash = lamp.y * (mod(flags, 2.) > .5 ? 1. : .35) * exp(-max(v - 1., 0.) / 7.) * (.72 + .28 * cos((fract(u / 6.) - .5) * 6.283));
    // 기운 면은 위의 하늘과 가로등, 아래의 바닥등 가운데 센 쪽을 향할 때 밝다
    paint *= skin.rgb * clamp(1. + tilt.x * .7 + tilt.y * mix(1.3, -1.6, wash / (wash + .3)), .3, 1.8) * (1. - (named ? .20 : .34) * run);
    diffuseColor.rgb = paint;
    nightGlow = paint * warm * wash + trim;
    nightRoughness = mix(skin.w, .20, run * .85);
    nightNormal = normalize(N + (T * tilt.x + vec3(0., tilt.y, 0.)) * (1. - glass));

    if (glass > .003) {
      vec3 view = normalize(vNightPosition - cameraPosition);
      vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
      // 사무실은 층이나 층의 일부가 통째로 켜진다.
      // 건물마다 늦게까지 일하는 정도가 다르고, 층마다 밝기와 색이 다르다.
      float suite = floor(column / (2. + floor(fract(seed * 19.) * 4.))), chance = clamp(pane.w * mix(.7, 2.1, fract(seed * 37.)), .16, .82);
      bool on = lobby > 0. || row.x < chance * 1.25 && hash12(vec2(suite + seed * 33., level + 7.)) < mix(.45, .95, row.y) || cell.x < chance * .22;
      if (pane.w < 0.) on = cell.x < -pane.w;                // 음수면 층과 상관없이 한 칸씩 흩어져 켜진다
      if (mezzanine) on = row.x < .6;
      if (mode > 9.5 && lobby <= 0. && !mezzanine) on = row.x < chance;
      // 한 칸 폭으로 켜져 있는 계단실
      bool stairs = !named && lobby <= 0. && !mezzanine && fract(seed * 61.) < .4 && abs(column - floor(bays * mix(.15, .85, fract(seed * 5.)))) < .5;
      if (stairs) on = true;
      vec3 light = mix(vec3(.86, .94, 1.), vec3(1., .74, .46), clamp(lamp.x + (lobby > 0. ? .35 : 0.) + (cell.y - .5) * .3 + (row.z - .5) * .5, 0., 1.));
      vec2 room = vec2(bay, grid.y);
      vec3 inside = officeRoom(vec2(x + mod(column, 4.) * bay, y), room, ray, fract(row.y + suite * .37), light);
      if (lobby > 0.) {
        // 로비: 돌벽, 나무벽, 라운지. 건물마다 하나다
        float kind = fract(seed * 13.) < .45 ? 20. : fract(seed * 13.) < .8 ? 25. : 26.;
        inside = interior(kind, vec2(x, y), max(bay, 1.) * ceil(5. / max(bay, 1.)), first > 6.2 ? 4.4 : first - .9, ray, fract(seed * 7. + floor(u / 5.) * .37), max(fw.x, fw.y));
      }
      if (stairs) inside = light * (.5 + .4 * step(.5, fract((y / grid.y + x / bay * (mod(level, 2.) < .5 ? 1. : -1.)))));
      // 멀면 방의 모양은 화소보다 작다. 평균만 남긴다.
      inside = mix(inside, light * (lobby > 0. ? .3 : .5), clamp(max(fw.x, fw.y) * 1.8 - .4, 0., 1.));
      if (lobby <= 0. && !stairs) {
        // 블라인드와 커튼: 층마다 내린 정도가 비슷하고 몇 칸만 다르다
        float drop = cell.z > .8 ? fract(cell.x * 9.) : row.z > .45 ? row.x * .6 : 0., line = head - (head - sill) * drop;
        inside = mix(inside, light * .30 * (.85 + .15 * sin(y * 60.) * clamp(1.5 - fw.y * 40., 0., 1.)), step(line, y) * step(.02, drop));
      }
      if (mode > 9.5 && lobby <= 0. && !mezzanine) inside = light * .75 * band(y, head - .62, head - .12, fw.y) + inside * .06;   // 핀 사이로는 층마다 천장의 가는 띠만 샌다
      float frame = lobby > 0. || mezzanine || mode > 9.5 ? 0. : max(1. - band(x, side + .05, bay - side - .05, fw.x), grid.x > 2. && lamp.z <= 0. ? band(x, bay * .5 - .03, bay * .5 + .03, fw.x) : 0.);
      nightGlow = mix(nightGlow, inside * (on ? lobby > 0. ? .95 : mix(.6, 1.15, cell.y) * mix(.55, 1.3, row.y) : .012) * (1. - .9 * frame), glass);
      diffuseColor.rgb = mix(paint, mix(pane.rgb, body.rgb * .5, frame), glass);
      nightRoughness = mix(nightRoughness, .08, glass * (1. - frame));
      // 유리에 비친 저녁: 맞은편 건물의 윤곽(드문드문 켜진 창) 위로 하늘이 보인다. 판마다 조금씩 기울고 가운데가 배불러 상이 어긋나고 굽는다.
      vec2 belly = lobby > 0. ? vec2(0.) : vec2(x / bay - .5, y / grid.y - .5) * .020 + (vec2(noise(vec2(u, v) * .9), noise(vec2(v, u) * .9 + 9.)) - .5) * .012;
      vec3 away = reflect(view, normalize(N + (cell - .5) * vec3(.030, .046, .030) + T * belly.x + vec3(0., belly.y, 0.)));
      vec2 flat_ = normalize(away.xz + 1e-5);
      vec3 across = vNightPosition + away * (38. / max(length(away.xz), .05));
      float block = dot(across.xz, vec2(-N.z, N.x)), id = floor(block / 23.), roof = 9. + 44. * hash12(vec2(id, floor(seed * 7.)));
      float soft_ = max(fwidth(across.y), .05), hidden = smoothstep(roof + soft_, roof - soft_, across.y);
      vec2 pick_ = across.xy / vec2(3., 3.6); pick_.x = block / 3.;
      vec3 other = vec3(.012, .017, .028) + vec3(.5, .44, .34) * step(.74, hash12(floor(pick_) + 3.)) * step(.3, fract(pick_.y)) * clamp(1.3 - soft_, 0., 1.);
      float fresnel = (mode > 1.5 && mode < 2.5 || mode > 9.5 ? .26 : .12) + .74 * pow(1. - max(-dot(view, N), 0.), 5.);
      if (lobby <= 0.) nightGlow += mix(duskSky(away), other, hidden) * fresnel * glass * (1. - frame);
    }`,light:`reflectedLight.indirectDiffuse *= .5; reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal);`},eS={mixed:0,retail:1,office:2,apartment:3,tower:4,silver:5},tS={busy:0,meiji:1,omotesando:2,aoyama:3},nS={shibuya:{type:function(e,t,n,r){return e===`bldg_aba50b67-9267-4c80-9004-08ebfc7682d8`?eS.silver:t===`共同住宅`||t===`住宅`?eS.apartment:n>58?eS.tower:t===`業務施設`||t===`官公庁施設`?r<.25?eS.tower:eS.office:t===`商業施設`?n>26&&r<.35?eS.retail:r<.5?eS.office:eS.mixed:t===`店舗等併用住宅`||t===`不明`||t===`作業所併用住宅`?eS.mixed:t===`宿泊施設`?eS.apartment:eS.office},zone:function(e,t,n){let r=0,i=1/0;for(let a of e.centerline){let e=(a.x-t)**2+(a.z-n)**2;e<i&&([i,r]=[e,a.s])}return r<130||r>2502?tS.aoyama:r<1200?tS.busy:r<1764?tS.meiji:tS.omotesando}},gwanghwamun:{type:function(e,t,n,r){let i=(...e)=>e[Math.floor(r*e.length)%e.length],a=e.split(`#`)[1];return a?x9.indexOf(a):x9.indexOf(b9[e]??(t===`palace`?`palace`:n>58?i(`glassy`,`slate`,`granite`,`glassy`,`whiteBands`):n>24?i(`granite`,`beige`,`glassy`,`brick`,`whiteBands`,`slate`):i(`tile`,`brick`,`granite`,`beige`,`brick`,`tile`)))},zone:()=>0}},rS=`
uniform sampler2D uRooms;
vec3 roomColor(float room, vec2 at, vec2 dx, vec2 dy, vec3 ray, vec2 size, float depth) {
  // 비스듬히 볼수록 벽 위의 간격은 넓어지지만 방 안의 간격은 그대로다.
  float slant = max(ray.z, .18);
  vec3 r = ray / vec3(size * .5, depth);
  r.z = max(r.z, 1e-4);
  vec2 q = (sign(r.xy) - at) / mix(r.xy, vec2(1e-5), vec2(lessThan(abs(r.xy), vec2(1e-5))));
  float t = min(min(q.x, q.y), 1. / r.z);
  vec3 hit = vec3(at, 0.) + r * t;
  vec2 uv = hit.xy / (1. + clamp(hit.z, 0., 1.)) * .5 + .5;
  uv = clamp(uv, .006, .994);
  vec2 cell = vec2(mod(room, 8.), 3. - floor(room / 8.));
  return textureGrad(uRooms, (cell + uv) / vec2(8., 4.), dx / 16. * slant, dy / 8. * slant).rgb;
}
`,iS=`
uniform sampler2DArray uWallColor;
uniform sampler2DArray uWallDetail;
varying vec2 vWallUv;
flat varying vec4 vWall;
flat varying vec4 vStyle;
${rS}

${fy}
/** 가는 빛줄기. 화면에서 두 화소보다 가늘어지면 폭을 유지하고 밝기를 줄여, 토막 나거나 깜박이지 않게 한다. */
float filament(float d, float width, float w) { float wide = max(width, w * 2.); return clamp((wide * .5 - abs(d)) / w + .5, 0., 1.) * width / wide; }
`,aS=`
varying vec2 vWallUv;
flat varying float vSeed;
`;async function oS(e,t,n){let r=e===`gwanghwamun`,[i,a,o]=await Promise.all([sy(C2(e,`buildings.json`)).then(e=>e.json()),gy(`rooms.webp`,{srgb:!0}),p9()]),s={uRooms:{value:a},...o},c=t.materials.get(`building_wall`);c.color.set(`#fff`),py(c,{...r?{...E9,uniforms:{uLook:{value:E9.looks},...o}}:{key:`facade`,uniforms:s,fragmentHead:iS,surface:`
  vec3 N = normalize(vNightNormal);
  vec3 T = normalize(vec3(N.z, 0., -N.x));
  bool silver = vStyle.x > 4.5;
  float kind = silver ? 1. : vStyle.x, seed = vStyle.y, height = vStyle.z;
  float width = max(vWall.x, .5), u = vWallUv.x, v = vWallUv.y - vWall.y, top = vWall.z - vWall.y;
  float flags = vWall.w;
  bool blind = flags >= 4., street = mod(flags, 2.) > .5;
  float zone = vStyle.w;
  bool omotesando = zone > 1.5 && zone < 2.5, aoyama = zone > 2.5;
  vec3 pick = hash32(vec2(seed * 917., seed * 331. + 7.));
  vec2 fw = max(fwidth(vec2(u, v)), 1e-4);

  // ── 치수: 층고, 1층 높이, 창 한 칸의 폭, 창의 안쪽 여백(왼쪽·오른쪽, 아래, 위) ──
  float storey = 3.4, first = 4.3, bayWidth = 3.3, margin = .28, sill = .85, head = 2.75;
  float ribbon = step(.5, pick.x);
  if (kind < .5) { margin = mix(.35, .06, ribbon); sill = mix(.8, .55, pick.z); }
  else if (kind < 1.5) { storey = 4.4; bayWidth = 5.2; margin = .1; sill = .3; head = 3.7; }
  else if (kind < 2.5) { storey = 3.9; bayWidth = mix(1.8, 3.6, ribbon); margin = mix(.22, .04, ribbon); sill = .95; head = 3.0; }
  else if (kind < 3.5) { storey = 3.0; first = 3.3; bayWidth = 3.4; margin = .45; sill = .1; head = 2.15; }
  // 109: 1층은 통유리 입구, 위층은 층마다 창 띠. 탑의 창은 가늘고 꼭대기는 글자를 위해 비운다.
  bool drum = silver && length(vNightPosition.xz - vec2(-142., -9.5)) < 6.4;
  if (silver) { storey = 4.1; first = 6.6; bayWidth = 1.3; margin = .035; sill = drum ? 1.75 : 1.15; head = drum ? 2.75 : 3.05; if (drum) top -= 9.6; }
  bool lobby = silver && v < first;
  if (kind > 3.5) { storey = 4.1; first = 5.5; bayWidth = 1.7; margin = .035; sill = .35; head = 3.95; }
  float bays = max(1., floor(width / bayWidth + .5));
  float bay = width / bays;
  float column = clamp(floor(u / bay), 0., bays - 1.);
  float level = floor((v - first) / storey);
  if (lobby) { level = 0.; storey = 5.3; first = 0.; sill = .06; head = 4.9; }
  float x = u - column * bay, y = v - first - level * storey;
  float wallId = floor(N.x * 7.3 + 20.) + floor(N.z * 7.3 + 20.) * 41.;
  vec3 cellRandom = hash32(vec2(column + seed * 517., level * 3.7 + wallId));
  vec3 floorRandom = hash32(vec2(level * 1.7 + seed * 211., 5.));
  // 매장이 통째로 쓰는 층은 창이 없는 간판 벽일 때가 많다.
  bool panelFloor = !silver && kind > .5 && kind < 1.5 && floorRandom.x < (vWall.x < 3.6 ? .3 : .62);
  if (silver) blind = false;
  bool windows = !blind && level >= 0. && v < top - .5 && width > 1.5 && (first + (level + 1.) * storey) < top + .4 && !panelFloor;
  float glass = windows ? band(x, margin, bay - margin, fw.x) * band(y, sill, head, fw.y) : 0.;

  // ── 벽 ──
  float layer = pick.y < .2 ? 0. : pick.y < .5 ? 1. : pick.y < .62 ? 2. : pick.y < .8 ? 3. : 4.;
  if (kind > 3.5) layer = pick.y < .5 ? 2. : 4.;
  float tile = layer < .5 ? .9 : layer < 1.5 ? 1.7 : layer < 2.5 ? 1.5 : 2.6;
  vec3 wallUv = vec3(u / tile, v / tile, layer);
  vec3 paint = pick.z < .3 ? vec3(.78, .74, .66) : pick.z < .5 ? vec3(.62, .62, .63) : pick.z < .64 ? vec3(.46, .3, .22) : pick.z < .8 ? vec3(.9, .9, .88) : pick.z < .9 ? vec3(.3, .31, .34) : vec3(.55, .5, .42);
  if (omotesando && !silver) { layer = pick.y < .55 ? 3. : 4.; tile = 2.6; paint = pick.z < .7 ? vec3(.92, .87, .78) : vec3(.3, .29, .28); }
  if (layer > 1.5 && layer < 2.5) paint = vec3(1.4);
  vec3 body = texture(uWallColor, wallUv).rgb * paint;
  vec3 detail = texture(uWallDetail, wallUv).rgb;
  float grime = noise(vec2(u * .9, v * .13) + seed * 90.) * .6 + noise(vec2(u * 4., v * .35) + seed * 40.) * .4;
  body *= mix(.55, 1.08, smoothstep(.2, .75, grime));
  // 창 아래로 흘러내린 빗물 자국과 층 사이의 띠
  body *= 1. - .3 * smoothstep(sill, sill - 1.2, y) * step(y, sill) * noise(vec2(u * 7., level));
  if (kind > .5 && kind < 1.5) body *= 1. - .5 * (1. - band(x, .02, bay - .02, fw.x)) ;
  body *= 1. - .35 * band(y, -.05, .05, fw.y);
  if (kind > 2.5 && kind < 3.5 && windows) {
    // 발코니: 허리 벽은 밝고 그 위는 안으로 들어가 어둡다.
    float rail = band(y, -.12, 1.0, fw.y);
    glass *= 1. - rail * .92;
    body *= mix(.34, 1.15, rail);
    body *= 1. - .6 * band(x, -.05, .05, fw.x);
  }
  vec3 wash = vec3(0.);
  if (kind > .5 && kind < 1.5) {
    // 매장 건물의 막힌 벽: 금속 패널과 이음매, 아래에서 올려 비추는 조명, 세로 조명 줄
    vec2 panel = vec2(silver ? 1.25 : 1.5, silver ? 1.025 : 2.2);
    vec2 seam = abs(fract(vec2(u, v) / panel) - .5) * panel;
    float joint = min(smoothstep(.0, .025, panel.x * .5 - seam.x), smoothstep(.0, .025, panel.y * .5 - seam.y));
    joint = mix(joint, .93, clamp(max(fw.x, fw.y) * 22. - .4, 0., 1.));
    float tilt = hash12(floor(vec2(u, v) / panel) + seed * 71.);
    vec3 metal = silver ? vec3(.5, .52, .56) : mix(vec3(.5, .49, .47), vec3(.2, .21, .24), step(.55, pick.x));
    body = metal * mix(.9, 1.06, tilt) * mix(.4, 1., joint) * mix(.8, 1.05, grime);
    detail = vec3(.5, .5, .35);
    vec3 lamp = silver ? vec3(1., .97, .92) : pick.z < .3 ? vec3(1., .72, .42) : pick.z < .6 ? vec3(.75, .85, 1.) : pick.z < .8 ? vec3(1., .45, .62) : vec3(.5, .6, 1.);
    if (zone > .5) lamp = vec3(1., .76, .5);
    float spot = silver ? 1. : .55 + .45 * cos((fract(u / 4.8) - .5) * 6.28);
    if (silver) {
      float roof = vWall.z - vWall.y;
      // 층 사이의 줄조명이 아래위 패널을 비추고, 그 사이는 어둡다.
      float line = y - .72;
      wash = body * lamp * (.09 + .85 * exp(-abs(line) / .5) * step(first + .1, v) * step(v, top));
      wash += vec3(1., .9, .76) * filament(line, .07, fw.y) * step(first, v) * step(v, top - .4) * 1.9;
      // 창 띠의 위아래 그림자
      body *= 1. - .55 * band(y, head, head + .22, fw.y) * float(windows);
      if (drum && v > top) wash = body * lamp * (.3 + .55 * exp(-(v - top) / 2.6) + .5 * exp(-(roof - v) / 1.6)) + lamp * (filament(v - top - .5, .1, fw.y) + filament(roof - v - .35, .1, fw.y)) * 1.8;
      // 입구 위의 빛나는 차양
      if (v > 5.3 && v < 6.6) wash = mix(vec3(1.7, 1.66, 1.6), vec3(1.5, .14, .5), band(v, 5.42, 5.72, fw.y)) * mix(.75, 1., joint);
      else if (lobby) wash = vec3(0.);
    } else if (v > 3.5) wash = body * lamp * .42 * (exp(-(v - 3.5) / 8.) * spot + .03);
    if (!silver && pick.y > .45) {
      float strip = filament(mod(u - .035 + bay, bay * 2.) - bay, .07, fw.x) * step(3.8, v) * step(v, top - .8);
      wash += lamp * strip * 1.6;
    }
  }
  // 고급 매장 거리: 이름판 위에서 외벽을 은은하게 올려 비춘다.
  if (omotesando && street && v > 5.) wash += body * vec3(1., .74, .46) * .34 * exp(-(v - 5.) / 5.) * (.5 + .5 * cos((fract(u / 3.6) - .5) * 6.28));
  diffuseColor.rgb = body;
  nightGlow = wash;
  nightRoughness = mix(.5, .9, detail.b);
  nightNormal = normalize(N + (T * (detail.r * 2. - 1.) + vec3(0., 1., 0.) * (detail.g * 2. - 1.)) * .5 * (1. - glass));

  // ── 창 ──
  if (glass > .003) {
    float frame = max(1. - band(x, margin + .05, bay - margin - .05, fw.x) * band(y, sill + .05, head - .05, fw.y), band(x, bay * .5 - .025, bay * .5 + .025, fw.x));
    if (kind > 3.5) frame = max(frame * .6, band(y, 2.95, 3.0, fw.y));
    // 켜진 창: 밤 10시. 업소는 층 단위로, 집은 칸 단위로 켜진다.
    float tenant = kind < .5 || kind > 1.5 && kind < 2.5 || kind > 3.5 ? floorRandom.y : cellRandom.x;
    float chance = kind < .5 ? .5 : kind < 1.5 ? .7 : kind < 2.5 ? .3 : kind < 3.5 ? .42 : .34;
    if (aoyama && kind > 1.5) chance = kind < 2.5 || kind > 3.5 ? .55 : .42;
    bool on = lobby || tenant < chance && cellRandom.y < (kind < .5 ? .9 : .82);
    vec3 view = normalize(vNightPosition - cameraPosition);
    vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
    // 한 업소가 창 세 칸을 쓴다. 층과 업소마다 다른 방이고, 창마다 방의 다른 곳이 보인다.
    float suite = floor(column / 3.);
    float choice = fract(floorRandom.z * 7. + (kind > 2.5 && kind < 3.5 ? cellRandom.z * 5. : hash12(vec2(suite, level + seed * 90.)) * 3.));
    float room;
    if (kind < .5 && zone > .5 && zone < 1.5) { float k = floor(choice * 8.); room = k < 2. ? 7. : k < 4. ? 4. : k < 5. ? 5. : k < 6. ? 6. : k < 7. ? 10. : 27.; }
    else if (kind < .5 && zone > 1.5) room = omotesando ? (choice < .35 ? 12. : choice < .7 ? 4. : 6.) : choice < .6 ? 16. + floor(choice * 6.) : choice < .8 ? 26. : 6.;
    else if (kind < .5) { float k = floor(choice * 11.); room = k < 1. ? 20. : k < 2. ? 21. : k < 4. ? 22. : k < 6. ? 23. : k < 7. ? 24. : k < 8. ? 25. : k < 9. ? 27. : k < 10. ? 17. : 6.; }
    else if (kind < 1.5) room = choice < .4 ? 4. : choice < .7 ? 7. : zone > 1.5 ? 12. : 8.;
    else if (kind < 2.5 || kind > 3.5) room = 16. + floor(choice * 4.);
    else room = 26. + floor(choice * 5.);
    vec2 rooms = vec2(bay, storey);
    if (kind < 2.5 || kind > 3.5) { rooms.x = bay * 3.; x += mod(column, 3.) * bay; if (hash12(vec2(suite, level) + 9.) > .5) { x = rooms.x - x; ray.x = -ray.x; } }
    vec2 at = vec2(x, y) / rooms * 2. - 1.;
    vec3 inside = roomColor(room, at, dFdx(vWallUv) / rooms * 2., dFdy(vWallUv) / rooms * 2., ray, rooms, 4.6);
    if (lobby) room = suite < 1. || mod(suite, 3.) < 1. ? 8. : mod(suite, 3.) < 2. ? 4. : 7.;
    float power = lobby ? 1.7 : on ? mix(.55, 1.35, cellRandom.z) * (kind < .5 || kind > .5 && kind < 1.5 ? 1.25 : .75) : .012;
    // 블라인드를 반쯤 내린 칸
    if (kind > 1.5 && cellRandom.z > .72) power *= mix(1., .35, step(head - (head - sill) * fract(cellRandom.x * 9.), y));
    nightGlow = inside * power * 1.5 * glass * (1. - frame * .94);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.012, .014, .018), vec3(.09), frame), glass);
    nightRoughness = mix(nightRoughness, mix(.06, .45, frame), glass);
  }
`},vertexHead:`
attribute vec4 _wall;
attribute vec4 aStyle;
varying vec2 vWallUv;
flat varying vec4 vWall;
flat varying vec4 vStyle;
`,vertexMain:`vWallUv = uv; vWall = vec4(_wall.xyz / 64. - vec3(0., 16., 0.), _wall.w); vStyle = aStyle;`}),t.materials.get(`far_wall`).fog=r,py(t.materials.get(`far_wall`),{...r?{key:`far-seoul`,fragmentHead:aS+fy+_9,surface:`
  float kind = fract(vSeed * 7.31), tone = fract(vSeed * 31.7);
  bool glassy = kind > .74, ribbon = kind < .3;
  vec2 cell = glassy ? vec2(1.6, 3.9) : ribbon ? vec2(6.4, 3.7) : vec2(mix(2.4, 3.4, tone), 3.5);
  vec2 at = vWallUv / cell, id = floor(at), f = fract(at), fw = max(fwidth(at), vec2(1e-4));
  vec3 r = hash32(id + vSeed * 713.), row = hash32(vec2(id.y + vSeed * 97., floor(id.x / 5.)));
  vec4 hole = glassy ? vec4(.05, .95, .24, .98) : ribbon ? vec4(.02, .98, .34, .82) : vec4(.2, .8, .28, .8);
  float window = band(f.x, hole.x, hole.y, fw.x) * band(f.y, hole.z, hole.w, fw.y);
  float seen = clamp(1.4 - max(fw.x, fw.y) * 1.3, 0., 1.);
  float on = mix(.17, step(row.x, .42) * step(r.x, .5), seen);
  vec3 wall = kind < .3 ? mix(vec3(.44, .43, .41), vec3(.56, .54, .50), tone) : kind < .55 ? mix(vec3(.42, .35, .27), vec3(.52, .45, .36), tone) : kind < .74 ? mix(vec3(.36, .27, .23), vec3(.40, .39, .39), tone) : mix(vec3(.13, .20, .25), vec3(.22, .27, .29), tone);
  vec3 pane = glassy ? mix(vec3(.05, .10, .15), vec3(.08, .13, .15), tone) : vec3(.05, .065, .08);
  diffuseColor.rgb = mix(wall * mix(.88, 1.06, noise(vWallUv * vec2(.35, .12) + vSeed * 40.)), pane, window);
  nightGlow = mix(vec3(1., .78, .5), vec3(.82, .92, 1.), step(.5, row.y)) * window * on * mix(.3, .95, r.y) * smoothstep(1., 6., vWallUv.y);
  nightRoughness = mix(.9, .25, window);
  nightGlow += vec3(.018, .03, .045) * window * (glassy ? 1. : .5);     // 꺼진 유리도 하늘을 받는다
`,light:`reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal) * .6; reflectedLight.indirectDiffuse *= .5;`}:{key:`far`,fragmentHead:aS,surface:`
  vec2 cell = vec2(2.4, 3.6);
  vec2 at = vWallUv / cell, id = floor(at), f = fract(at);
  vec3 r = hash32(id + vSeed * 713.), row = hash32(vec2(id.y + vSeed * 97., 3.));
  vec2 fw = fwidth(at);
  float far = clamp(max(fw.x, fw.y) * 1.6 - .5, 0., 1.);
  float window = smoothstep(.12, .2, f.x) * smoothstep(.12, .2, 1. - f.x) * smoothstep(.25, .33, f.y) * smoothstep(.14, .2, 1. - f.y);
  float on = step(row.x, .55) * step(r.x, .5);
  float glow = mix(window * on, .13, far);
  nightGlow = mix(vec3(1., .78, .5), vec3(.82, .92, 1.), step(.5, row.y)) * glow * mix(.18, .6, r.y) * smoothstep(1., 6., vWallUv.y);
  diffuseColor.rgb = mix(vec3(.12, .12, .14), vec3(.3, .28, .27), vSeed) * (1. - window * .7);
  // 거리의 안개를 그대로 받으면 1km 밖에서 불빛까지 사라진다. 밤하늘 아랫단의 빛에 조금씩만 묻는다.
  float haze = 1. - exp(-length(vNightPosition - cameraPosition) / 2600.);
  diffuseColor.rgb *= 1. - haze;
  nightGlow = mix(nightGlow, vec3(.05, .042, .048), haze);
`},vertexHead:`attribute float _feature;
varying vec2 vWallUv;
flat varying float vSeed;`,vertexMain:`vWallUv = uv; vSeed = fract(sin(_feature * 12.9898 + modelMatrix[3].x * .37) * 43758.5453);`});let l=(e,n,r,i=``)=>{let a=t.materials.get(e);a&&(a.color.set(n),a.roughness=r,py(a,{key:`concrete-${e}`,surface:`float stain = noise(vNightPosition.xz * .4 + vNightPosition.y) * .6 + noise(vNightPosition.xz * 2.1 + vNightPosition.y * .3) * .4; diffuseColor.rgb *= mix(.5, 1.15, stain); nightRoughness *= mix(.75, 1., stain);`+i,fragmentHead:i&&`
float band(float x, float a, float b, float w) { return clamp((min(x + w * .5, b) - max(x - w * .5, a)) / w, 0., 1.); }
`}))};if(r){let e=t.materials.get(`building_roof`);e.color.set(`#55565a`),py(e,{key:`roof-seoul`,fragmentHead:fy+_9,surface:`
        float stain = noise(vNightPosition.xz * .4 + vNightPosition.y) * .6 + noise(vNightPosition.xz * 2.1 + vNightPosition.y * .3) * .4;
        vec3 N = normalize(vNightNormal);
        bool tiled = N.y < .98;
        if (tiled) {
          float at = dot(vNightPosition.xz, normalize(vec2(-N.z, N.x))) / .34, f = fract(at), seen = clamp(1.5 - fwidth(at) * 2., 0., 1.);
          diffuseColor.rgb = vec3(.045, .05, .058) * mix(.8, mix(.35, 1.3, smoothstep(.12, .3, f) * smoothstep(.88, .7, f)), seen) * mix(.75, 1.15, stain);
        } else diffuseColor.rgb *= mix(.5, 1.15, stain);
        nightRoughness = tiled ? .42 : .8 * mix(.75, 1., stain);`,light:`if (tiled) reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal);`})}else l(`building_roof`,`#55565a`,.8);l(`far_roof`,`#3a3b40`,.95),r?py(t.materials.get(`far_ground`),{key:`low-town`,street:0,surface:`
        vec2 at = vNightPosition.xz / 13., cell = floor(at), f = fract(at);
        vec3 r = hash32(cell);
        float w = max(fwidth(at.x), fwidth(at.y)), seen = clamp(1.4 - w * 1.6, 0., 1.);
        float town = smoothstep(.25, .6, noise(vNightPosition.xz / 170.));
        float roof = mix(1., mix(.55, 1.25, r.x), seen);
        vec3 window = mix(vec3(1., .72, .4), vec3(.8, .9, 1.), step(.7, r.y)) * smoothstep(.16, .06, length(f - .2 - .6 * r.yz)) * step(.45, r.x);
        diffuseColor.rgb = vec3(0.);
        nightGlow = vec3(.021, .023, .029) * roof + town * mix(vec3(.011, .0105, .011), window * .5, seen);
        nightRoughness = 1.;`,light:`reflectedLight.indirectDiffuse *= 0.; reflectedLight.indirectSpecular *= 0.;`}):l(`far_ground`,`#26272a`,1),l(`bridge`,`#8b8a86`,.7,`
  if (vNightPosition.x > 46. && vNightPosition.x < 98. && abs(vNightPosition.z) < 32.) {
    vec3 N = normalize(vNightNormal);
    vec2 along = normalize(vec2(N.z, -N.x) + 1e-5);
    float h = vNightPosition.y - textureLod(uLightMap, (vNightPosition.xz + N.xz * 1.5 - uLightRect.xy) * uLightRect.zw, 0.).a;
    float u = dot(vNightPosition.xz, along);
    vec2 fw = max(fwidth(vec2(u, h)), 1e-4);
    if (abs(N.y) > .5) {
      // 밑면: 코스를 가로지르는 거더와 그 사이의 어두운 골
      float g = mod(vNightPosition.x, 2.6), w = max(fwidth(vNightPosition.x), 1e-4);
      float beam = band(g, 0., .5, w);
      diffuseColor.rgb = mix(vec3(.16, .17, .17), vec3(.36, .4, .38), beam) * mix(.6, 1.1, stain);
      diffuseColor.rgb *= 1. - .5 * band(g, .5, .75, w) - .35 * band(mod(vNightPosition.z, 4.), 0., .06, max(fwidth(vNightPosition.z), 1e-4));
    } else if (vNightPosition.y > 5.1) {
      // 거더의 옆면: 보강재와 아래 플랜지, 녹물
      float g = mod(u, 1.6);
      float rust = noise(vec2(u * 3.1, 2.)) * smoothstep(.45, .8, noise(vec2(u * 5., h * .5)));
      diffuseColor.rgb = mix(vec3(.3, .36, .34), vec3(.25, .13, .07), rust * .55) * mix(.75, 1.1, stain);
      diffuseColor.rgb *= 1. + .35 * band(g, 0., .06, fw.x) - .45 * band(g, .06, .16, fw.x) - .4 * band(vNightPosition.y, 5.3, 5.38, fw.y);
      nightRoughness = .5;
    } else {
      float grime = noise(vec2(u * 1.3, h * .25) + 7.) * .6 + noise(vec2(u * 5., h * .5)) * .4;
      float drip = smoothstep(.5, .85, noise(vec2(u * 2.7, h * .12) + 31.));
      if (h < 2.75) {
        vec2 size = vec2(.3, .15), q = vec2(u + step(1., mod(h / size.y, 2.)) * .15, h) / size, f = abs(fract(q) - .5) * size;
        // 멀면 줄눈이 평균 밝기로 섞인다.
        float seen = clamp(1.6 - max(fw.x / size.x, fw.y / size.y) * 3., 0., 1.);
        float joint = 1. - (1. - smoothstep(0., .008, min(size.x * .5 - f.x, size.y * .5 - f.y))) * seen;
        float shade = mix(1., .86 + .2 * hash12(floor(q)), seen);
        vec3 glaze = mix(vec3(.62, .6, .53), vec3(.1, .34, .22), band(h, 2.25, 2.4, fw.y) + band(h, .0, .3, fw.y) * .7);
        diffuseColor.rgb = glaze * shade * mix(vec3(.5, .47, .42), vec3(1.), joint) * mix(.55, 1.02, smoothstep(.15, .6, grime)) * (1. - .4 * smoothstep(.5, 0., h));
        nightRoughness = mix(.7, .16, joint);
        nightNormal = normalize(N + (hash32(floor(q)) - .5) * .05 * seen);
      } else {
        diffuseColor.rgb = vec3(.4, .39, .37) * mix(.5, 1.1, grime);
        vec2 form = vec2(1.8, .9), q = vec2(u, h - 2.75), f = abs(fract(q / form) - .5) * form;
        float joint = min(form.x * .5 - f.x, form.y * .5 - f.y);
        diffuseColor.rgb *= 1. - .4 * band(joint, -.02, .015, max(fw.x, fw.y));
        // 거푸집 긴결재 구멍
        vec2 hole = (fract(q / .9 + .5 * vec2(1., 0.)) - .5) * .9;
        diffuseColor.rgb *= 1. - .6 * smoothstep(.035, .02, length(hole)) * clamp(1.5 - max(fw.x, fw.y) * 25., 0., 1.);
        // 타일 위의 받침돌
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .49, .46), band(h, 2.75, 2.87, fw.y));
        nightRoughness = .8;
      }
      // 이음새에서 흘러내린 물때
      diffuseColor.rgb *= 1. - .5 * drip * smoothstep(.5, 3., h);
    }
  }
`),r?py(t.materials.get(`furniture`),{key:`stone-wall`,fragmentHead:fy,surface:`
      vec3 N = normalize(vNightNormal);
      vec2 at = abs(N.y) > .7 ? vNightPosition.xz : vec2(dot(vNightPosition.xz, normalize(vec2(N.z, -N.x))), vNightPosition.y);
      vec2 size = vec2(.9, .45), q = at / size, w = max(fwidth(at), 1e-4);
      q.x += .5 * mod(floor(q.y), 2.);
      vec2 f = fract(q) * size;
      float seen = smoothstep(.7, .2, max(w.x / size.x, w.y / size.y));
      float joint = band(f.x, .012, size.x - .012, w.x) * band(f.y, .012, size.y - .012, w.y);
      diffuseColor.rgb = vec3(.36, .335, .295) * mix(.92, mix(.35, 1., joint) * mix(.8, 1.15, hash12(floor(q))), seen) * mix(.9, 1.08, noise(at * 5.));
      nightRoughness = .9;
      nightGlow = diffuseColor.rgb * .2;`}):l(`furniture`,`#6d7378`,.5);let u=t.materials.get(`lawn`);return u&&py(u,{key:`lawn`,surface:`float tuft = noise(vNightPosition.xz * 6.) * .5 + noise(vNightPosition.xz * 21.) * .5, clump = noise(vNightPosition.xz * .5);
        diffuseColor.rgb = mix(vec3(.03, .05, .015), vec3(.11, .16, .05), tuft) * mix(.6, 1.15, clump); nightRoughness = .8;`,light:`reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.5, .47, .5);`}),t.root.traverse(t=>{if(!(t instanceof ws)||t.material!==c)return;let r=i.tiles[t.parent.name].map(([t,r,i,,a,o])=>{let s=Math.abs(Math.sin(a*12.9898+o*78.233)*43758.5453)%1;return[nS[e].type(t,r,i,s*13%1),s,i,nS[e].zone(n,a,o)]}),a=t.geometry.getAttribute(`_feature`),o=new Float32Array(a.count*4);for(let e=0;e<a.count;e++)o.set(r[a.getX(e)],e*4);t.geometry.setAttribute(`aStyle`,new Ca(o,4))}),a}function sS(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function cS(e,t,n=3){let r=sS(n),i=[],a=new K(0,1,0),o=(e,t,n,r)=>{let o=t.clone().sub(e),s=new nu(r,n,o.length(),6,1,!0).toNonIndexed();s.applyQuaternion(new un().setFromUnitVectors(a,o.normalize())).translate(...e.clone().add(t).multiplyScalar(.5).toArray());let c=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,-1,0);i.push(s)},s=new K(0,3.1,0);o(new K(0,-.1,0),s,.2,.15);let c=[];for(let e=0;e<7;e++){let t=e/7*Math.PI*2+r()*.6,n=e===6?.3:1.5+r()*.9,i=new K(Math.cos(t)*n*.45,4.6+r()*.7,Math.sin(t)*n*.45);o(s,i,.1,.065);for(let e=0;e<2;e++){let e=t+(r()-.5)*1.5,a=n*(.9+r()*.6),s=new K(Math.cos(e)*a,6+r()*2.4,Math.sin(e)*a);o(i,s,.055,.02),c.push(s)}}let l=new K(0,6.2,0),u=new K,d=new K;for(let n=0;n<e;n++){let e=c[n%c.length];u.set(r()-.5,(r()-.5)*.8,r()-.5).multiplyScalar(2.5).add(e);let a=t*(.7+r()*.6),o=new Cu(a,a).toNonIndexed();o.applyQuaternion(new un().setFromEuler(new mr(r()*6.3,r()*6.3,r()*6.3))).translate(u.x,u.y,u.z),d.copy(u).sub(l).normalize();let s=o.getAttribute(`normal`);for(let e=0;e<s.count;e++)s.setXYZ(e,d.x,d.y,d.z);i.push(o)}return tx(i)}function lS(e){let t=sS(11+e.length),n=document.createElement(`canvas`);n.width=n.height=512;let r=n.getContext(`2d`,{willReadFrequently:!0});r.lineCap=`round`;let i=[],a=(n,a,s,c,l,u)=>{let d=Math.ceil(c/13),f=(t()-.5)*.09;r.strokeStyle=`rgb(62,62,62)`,r.lineWidth=l,r.beginPath(),r.moveTo(n,a);for(let p=1;p<=d&&(s+=f+(t()-.5)*.16,n+=Math.cos(s)*13,a+=Math.sin(s)*13,!(Math.hypot(n-256,a-256)>226));p++){r.lineTo(n,a);let f=p%2?1:-1;u<2&&p>1&&t()<(u?.3:.62)&&o.push([n,a,s+f*(.55+t()*.5),c*(.62-p/d*.3)*(.6+t()*.6),l*.6,u+1]),e!==`pine`&&(u>0||p>3)?i.push([n,a,s+f*(.5+t()*.7)]):e===`pine`&&u>0&&(p>d-2||t()<.3)&&i.push([n,a,s])}r.stroke()},o=[],c={broad:9,ginkgo:7,pine:6}[e];for(let e=0;e<c;e++)o.push([256,256,(e+t()*.7)/c*Math.PI*2,110+t()*125,3.5,0]);for(;o.length;)a(...o.shift());let u=i.map(e=>[t(),e]).sort((e,t)=>e[0]-t[0]);u.forEach(([,[n,i,a]],o)=>{let s=Math.round(205*(.34+.66*(o/u.length))*(.72+t()*.5)),c=(e===`pine`?1:.8)*(.75+t()*.5);if(r.save(),r.translate(n,i),r.rotate(a),r.scale(c,c*(e===`pine`?1:.55+t()*.45)),r.fillStyle=r.strokeStyle=`rgb(${s},${s},${s})`,r.beginPath(),e===`pine`){r.lineWidth=1.5;for(let e=0;e<20;e++){let n=(e/19-.5)*2.5+(t()-.5)*.14,i=20+t()*12;r.moveTo(0,0),r.lineTo(Math.cos(n)*i,Math.sin(n)*i)}r.stroke()}else e===`ginkgo`?(r.moveTo(0,0),r.lineTo(8,-1),r.quadraticCurveTo(13,-4,17,-12),r.quadraticCurveTo(24,-8,25,-1.5),r.lineTo(20,0),r.lineTo(25,1.5),r.quadraticCurveTo(24,8,17,12),r.quadraticCurveTo(13,4,8,1)):(r.moveTo(0,0),r.bezierCurveTo(5,-8,14,-7,25,0),r.bezierCurveTo(14,7,5,8,0,0)),r.fill();r.restore()});let d=r.getImageData(0,0,512,512).data,f=new Float32Array(262144),p=new Float32Array(262144);for(let e=0;e<262144;e++)[f[e],p[e]]=[d[e*4]*(d[e*4+3]/255),d[e*4+3]];let m=p.reduce((e,t)=>e+ +(t>102),0)/p.length,h=[];for(let e=512;;e/=2){let t=new Uint32Array(256);for(let e of p)t[Math.round(e)]++;let n=255;for(let r=t[255];n>1&&r<m*e*e;r+=t[--n]);let r=e===512?1:102/n,i=new Uint8Array(e*e*2);for(let t=0;t<e*e;t++)i[t*2]=p[t]>0?Math.min(255,f[t]/(p[t]/255)):110,i[t*2+1]=Math.min(255,p[t]*r);if(h.push({data:i,width:e,height:e}),e===1)break;let a=t=>Float32Array.from({length:e*e/4},(n,r)=>{let i=r%(e/2)*2,a=Math.floor(r/(e/2))*2;return(t[a*e+i]+t[a*e+i+1]+t[(a+1)*e+i]+t[(a+1)*e+i+1])/4});[f,p]=[a(f),a(p)]}let g=new uc(h[0].data,512,512,A);return g.mipmaps=h,g.magFilter=s,g.minFilter=l,g.unpackAlignment=1,g.anisotropy=4,g.needsUpdate=!0,g}function uS(e,t,n){let r={broad:0,ginkgo:1,pine:2}[e],i=sS(31+r*7),a=[],o=r===2?-2:-1,s=(e,t,n)=>new K(e,t,n),c=(e,t,n,r,i=5)=>{let s=new fu(e),c=new Tu(s,r,1,i).toNonIndexed(),l=c.getAttribute(`position`),u=c.getAttribute(`uv`),d=new K,f=new K;for(let e=0;e<u.count;e++){let r=u.getX(e);s.getPointAt(r,d),f.fromBufferAttribute(l,e).sub(d).multiplyScalar(t+(n-t)*r).add(d),l.setXYZ(e,f.x,f.y,f.z),u.setXY(e,o,0)}a.push(c.setAttribute(`aPlate`,new Ca(new Float32Array(u.count*3),3)))},l=[];if(e===`broad`){c([s(0,-.1,0),s(.05,1,.04),s(.04,2.3,0)],.25,.17,3,8);let e=Array.from({length:5},(e,t)=>{let n=t*1.257+i()*.5,r=.75+i()*.7,a=[s(.04,1.75+t*.09,0),s(Math.cos(n)*r*.36,3.2,Math.sin(n)*r*.36),s(Math.cos(n)*r,4.9+i()*.5,Math.sin(n)*r),s(Math.cos(n)*r*1.45,6.8+i(),Math.sin(n)*r*1.45)];return c(a,.135,.035,6,6),new fu(a)});for(let t=0;t<24;t++){let n=1-2*(t+.5)/24,r=Math.sqrt(1-n*n)*(.7+i()*.5),a=t*2.4+i()*.7,o=s(Math.cos(a)*r*2.9,6.5+n*2.35+(i()-.5)*.8,Math.sin(a)*r*2.9);l.push({at:o,wide:.72+i()*.5,tall:.45+i()*.25});let u=e.map(e=>e.getPoint(.45+.5*i())).sort((e,t)=>e.distanceTo(o)-t.distanceTo(o))[0];c([u,s((u.x+o.x)/2,(u.y+o.y)/2+.15,(u.z+o.z)/2),o],.045,.012,2,4)}}else if(e===`ginkgo`){c([s(0,-.1,0),s(.08,3.4,-.05),s(-.04,7,.08),s(.1,10.4,0)],.2,.03,6,6);for(let e=0;e<13;e++){let t=(e+i()*.6)/13,n=e*2.4+i()*.9,r=(.9+1.5*Math.sin(Math.PI*Math.min(t*.8+.24,1)))*(.6+i()*.6),a=2.4+t*6.2,o=.9+i()*1.1,u=s(Math.cos(n)*r,a+o,Math.sin(n)*r);c([s(0,a,0),s(u.x*.55,a+o*.35,u.z*.55),u],.055,.012,3,4),l.push({at:u,wide:.72+i()*.25,tall:.55},{at:s(u.x*.5,a+o*.45,u.z*.5),wide:.62,tall:.6})}l.push({at:s(.05,10.2,0),wide:.5,tall:.85})}else{let e=[s(0,-.1,0),s(.32,1.7,.1),s(.12,3.6,.32),s(.52,5.4,.12),s(.22,7,-.05),s(.4,8.5,0)],t=new fu(e);c(e,.2,.05,11,7);for(let e=0;e<12;e++){let n=e/11,r=e*2.4+i()*.9,a=e===11?.2:(2.4-1.3*n)*(.55+i()*.6),o=s(.3+Math.cos(r)*a,5.1+n*3.8+(i()-.5)*.4,Math.sin(r)*a),u=t.getPointAt(Math.min(.52+n*.44,.96));l.push({at:o,wide:1.2-.35*n+i()*.3,tall:.3}),c([u,s((u.x+o.x)/2,Math.min(u.y,o.y)+.05,(u.z+o.z)/2),o],.06,.02,3,4)}}let u=s(0,0,0),d=s(0,0,0),f=s(0,e===`pine`?6:5.8,0),p=e===`ginkgo`?2.3:3.3;for(let o=0;o<t;o++){let{at:t,wide:c,tall:m}=l[o%l.length],h=i()*Math.PI*2,g=i()*2-1,_=Math.sqrt(1-g*g)*Math.cbrt(i());u.set(Math.cos(h)*_*c,g*m,Math.sin(h)*_*c).add(t);let v=n*(.65+i()*.7),y=new Cu(v,v).toNonIndexed(),b=e===`pine`,x=new un().setFromEuler(new mr(b?Math.PI/2+(i()-.5)*1.9:i()*6.3,b?(i()-.5)*1.9:i()*6.3,i()*6.3)),S=s(0,0,1).applyQuaternion(x).toArray();y.applyQuaternion(x).translate(u.x,u.y,u.z),d.copy(u).sub(t).normalize().multiplyScalar(.9).add(u.clone().sub(f).normalize()).normalize();let C=Math.min(1,Math.hypot(u.x,u.z)/p)*.55+Math.max(0,(u.y-4.4)/5)*.35+(g+1)/2*.3,w=y.getAttribute(`normal`),T=y.getAttribute(`uv`),E=Math.round(Math.min(C,1)*7);for(let e=0;e<w.count;e++)w.setXYZ(e,d.x,d.y,d.z),T.setXY(e,T.getX(e)+r*2,T.getY(e)+E*2);a.push(y.setAttribute(`aPlate`,new Ca(new Float32Array(w.count*3).map((e,t)=>S[t%3]),3)))}return tx(a)}var dS=(e,t)=>Array.from({length:e.length/t},(n,r)=>e.slice(r*t,(r+1)*t));function fS(e,t,n){let r=new mp;r.index=e.index;for(let[t,n]of Object.entries(e.attributes))r.setAttribute(t,n);r.instanceCount=t;for(let[e,t]of Object.entries(n))r.setAttribute(e,new mc(new Float32Array(t),4));return r}var pS=`
attribute vec4 iPlace;
attribute vec4 iSize;
attribute vec4 iMore;
vec3 turned(vec3 p) { float s = sin(iPlace.w), c = cos(iPlace.w); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
`;function mS(e,t,n,r=!0){t.name=n,t.frustumCulled=!1,r&&t.layers.enable(1),e.add(t)}var hS=class{mesh;spots;near;far;matrices;tints=null;nearby=[];constructor(e,t,n,r,i){this.spots=n,this.near=r,this.far=i,this.mesh=new Sc(e,t,n.length),this.matrices=this.mesh.instanceMatrix.array,this.mesh.instanceMatrix.setUsage(ht),n[0]?.tint&&(this.mesh.geometry=e.clone(),this.tints=new Float32Array(n.length*4),this.mesh.geometry.setAttribute(`aTint`,new mc(this.tints,4)))}gather(e){let{near:t,far:n}=this;this.nearby=this.spots.filter(({x:r,z:i})=>{let a=(r-e.x)**2+(i-e.z)**2;return a>=t*t&&a<n*n})}cull(e,t,n){let r=0;for(let{x:i,z:a,matrix:o,tint:s}of this.nearby){if(t){let r=i-e.x,o=a-e.z;if(r*t.x+o*t.z<Math.hypot(r,o)*n-6)continue}o.toArray(this.matrices,r*16),s&&this.tints.set(s,r*4),r++}this.mesh.count=r,this.mesh.visible=r>0,this.mesh.instanceMatrix.needsUpdate=!0,this.tints&&(this.mesh.geometry.getAttribute(`aTint`).needsUpdate=!0)}},gS=new K(0,1,0),_S=(e,t,n,r,i=1)=>new J().compose(new K(e,t,n),new un().setFromAxisAngle(gS,r),new K(i,i,i)),vS=()=>py(new cd({side:2}),{key:`prop`,vertexHead:`attribute vec4 color;
varying vec4 vPaint;
varying vec2 vFinish;
varying vec3 vPole;
flat varying float vSpot;`,vertexMain:`vPaint = color; vFinish = vec2(uv.x, uv.y); vPole = position; vSpot = fract(instanceMatrix[3].x * .37 + instanceMatrix[3].z * .73);`,fragmentHead:`varying vec4 vPaint;
varying vec2 vFinish;
varying vec3 vPole;
flat varying float vSpot;
${fy}`,surface:`diffuseColor.rgb = vPaint.rgb * mix(1., .75, noise(vNightPosition.xz * 3. + vNightPosition.y * 2.));
    float worn = 0.;
    #ifdef DUSK
      // 길가의 쇠기둥: 용접선, 점검구, 관리 스티커, 빗물 자국과 아래쪽의 때
      float r = length(vPole.xz), h = vPole.y, fine = fwidth(h) + .002;
      if (abs(vFinish.x - .45) < .02 && r > .06 && r < .32 && h < 7.6) {
        float turn = atan(vPole.x, vPole.z), wide = turn * r, side = (abs(turn) - .95) * r;
        worn = (1. - smoothstep(.05, 1.3, h + .7 * noise(vec2(turn * 3., h * 2. + vSpot * 40.)))) * .6;
        worn += .28 * smoothstep(.45, .8, noise(vec2(turn * 7. + vSpot * 30., h * .5))) * smoothstep(7., 1., h);
        worn += .45 * band(mod(h + vSpot, 2.6), 1.3, 1.315, fine);
        float door = band(wide, -.065, .065, fine) * band(h, .62, 1.02, fine), leaf = band(wide, -.056, .056, fine) * band(h, .632, 1.008, fine);
        worn += .6 * (door - leaf);
        diffuseColor.rgb *= 1. - .75 * min(worn, 1.);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .27, .22) * .35, .35 * min(worn, 1.));
        float label = band(side, -.05, .05, fine) * band(h, 1.42, 1.60, fine) * step(.35, vSpot), text = band(mod(h, .04), .008, .022, fine) * band(side, -.038, .03, fine);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .46, .06), vec3(.05), text), label * .85);
      }
    #endif
    nightRoughness = max(vFinish.x * .85 + .35 * min(worn, 1.), .06); metalnessFactor = 1. - vFinish.y; nightGlow = vPaint.rgb * vPaint.a * (vPaint.a > .99 && vPaint.g > .6 && vPaint.r > .9 ? 60. : 14.); // 가로등은 번져 보이게 더 밝다`}),yS=()=>py(new cd({side:2,transparent:!0,depthWrite:!1}),{key:`clear`,vertexHead:`attribute vec4 color;
uniform float uTime;
varying vec3 vStair;
flat varying vec3 vAcross;
flat varying vec3 vOut;
flat varying float vJet;`,vertexMain:`vStair = position; vAcross = instanceMatrix[0].xyz; vOut = instanceMatrix[2].xyz;
    // 정점 색이 검으면 바닥분수의 물줄기다. 물결처럼 차례로 솟는다.
    vJet = color.r < .5 ? .55 + 1.25 * pow(.5 + .5 * sin(uTime * 1.3 + instanceMatrix[3].x * .5 + instanceMatrix[3].z * .33), 1.5) : 0.;
    if (vJet > 0.) transformed.y *= vJet;`,fragmentHead:`varying vec3 vStair;
flat varying vec3 vAcross;
flat varying vec3 vOut;
flat varying float vJet;
${fy}`,surface:`
    vec3 view = normalize(vNightPosition - cameraPosition);
    diffuseColor.rgb = vec3(.02, .024, .024);
    if (vJet > 0.) {
      float h = vStair.y, r = length(vStair.xz) / .22;
      float drops = noise(vec2(r * 5. + vNightPosition.x * 7., h * vJet * 9. - uTime * 7.)) * .6 + noise(vec2(r * 13., h * vJet * 23. - uTime * 11. + vNightPosition.z)) * .4;
      float wide = mix(.20, .62, h * h), body = smoothstep(wide, wide * .25, r) * smoothstep(1., .8, h + .25 * r);
      diffuseColor = vec4(vec3(.5), body * smoothstep(.12, .75, drops + .30 * (1. - h)) * .8);
      nightGlow = mix(vec3(.62, .84, 1.) * 1.5, vec3(.5, .5, .56) * .5, sqrt(h)) * (.5 + drops);
      nightRoughness = .6;
    } else if (abs(vNightNormal.y) < .5) {
      float facing = abs(dot(view, normalize(vNightNormal)));
      float dots = smoothstep(.022, .016, length(fract(vec2(vStair.x + vStair.z, vStair.y) / .07) * .07 - .035)) * band(vStair.y, 1.42, 1.62, .01); // 부딪히지 않게 붙인 점무늬 띠
      nightGlow = vec3(1., .9, .76) * (.03 + .1 * smoothstep(1.6, 2.66, vStair.y));
      diffuseColor.rgb += dots * .4;
      diffuseColor.a = clamp(.13 + .6 * pow(1. - facing, 4.) + dots * .4, 0., 1.);
      nightRoughness = .05;
    } else {
      // 실제 비례(기울기 32도)로는 눈높이에서 디딤판이 가려진다. 계단을 눕히고 시선을 더 숙여, 멀리서도 디딤판이 읽히게 그린다.
      const float W = 1.52, DEEP = 6.8, TREAD = .55, RISE = .22;
      vec3 r = vec3(dot(view, vAcross), 0., dot(view, vOut)), p = vec3(vStair.x, 0., vStair.z);
      r.y = min(view.y, -1e-3) * 1.15 - .33 * length(r.xz);
      if (abs(r.x) < 1e-4) r.x = 1e-4;
      float side = (sign(r.x) * W - p.x) / r.x, t = 0., slope = max(abs(r.z), 1e-4), hitT = side, kind = 2.;
      float z = -p.z, way = r.z < 0. ? 1. : -1.; // z는 안으로 들어간 거리
      float k = floor(z / TREAD);
      for (int i = 0; i < 26; i++) {
        float floor_ = -(k + 1.) * RISE, down = floor_ / r.y;
        float next = ((k + (way > 0. ? 1. : 0.)) * TREAD - z) * way / slope;
        if (down <= next) { if (down < side) { hitT = down; kind = 0.; } break; }
        t = next;
        k += way;
        if (k * TREAD > DEEP) { if (t < side) { hitT = t; kind = 3.; } break; }
        if (k < 0.) { if (t < side) { hitT = t; kind = 1.; } break; }
        if (way < 0. && r.y * t < -(k + 1.) * RISE) { if (t < side) { hitT = t; kind = 1.; } break; }
        if (t > side) break;
      }
      vec3 h = p + r * hitT;
      float into = -h.z, depth = -h.y, blur = (distance(vNightPosition, cameraPosition) + hitT) * .0011 / max(-r.y, .12);
      vec3 tile = vec3(.62, .6, .55) * (.86 + .14 * band(fract((into + depth * .6) / .6) * .6, .012, .588, .01) * band(fract(depth / .3) * .3, .008, .292, .01));
      vec3 paint = kind > 1.5 ? tile : kind > .5 ? vec3(.2, .195, .185) : vec3(.42, .4, .37) * (.85 + .3 * noise(h.xz * 9.));
      if (kind < .5) {
        // 디딤판: 챌판 밑은 그늘지고 앞코에 노란 미끄럼 방지 띠가 있다
        float at = fract(into / TREAD) * TREAD, clear_ = clamp(1.6 - blur / TREAD * 2., 0., 1.);
        paint *= mix(.62, mix(.12, 1.2, smoothstep(0., .36, at)), clear_);
        paint = mix(paint, vec3(.80, .56, .07), mix(.05, band(at, TREAD - .10, TREAD - .03, blur * .7 + .004), clear_));
        paint *= 1. - .5 * clear_ * smoothstep(TREAD - .022, TREAD - .006, at);
      }
      if (kind > 1.5 && kind < 2.5) { float rail = depth - (into + .3) * RISE / TREAD + .85; paint = mix(paint, vec3(.2, .21, .22), smoothstep(.035, .02, abs(rail))); }
      // 입구의 빛은 내려갈수록 옅어지고, 바닥 가까이에서 통로의 조명이 다시 비친다
      float lit = .95 * exp(-into / 1.7) + .07 + .55 * smoothstep(4.6, 6.8, into) * smoothstep(1.2, 2.5, depth);
      nightGlow = paint * vec3(1., .91, .77) * lit * (1. - .45 * smoothstep(.9, 1.52, abs(h.x)) * step(kind, 1.5));
      if (kind > 2.5) {
        // 맞은편: 어두운 인방 아래로 보이는 통로와 천장의 줄조명
        float hall = band(depth, 1.15, 9., .02) * band(h.x, -1.3, 1.3, .02);
        nightGlow = mix(tile * .10, vec3(.50, .45, .36) * mix(.5, 1., smoothstep(1.2, 2.6, depth)), hall);
        nightGlow += vec3(2.4, 2.2, 1.85) * hall * (band(depth, 1.24, 1.32, .01) * band(abs(h.x), .15, 1.05, .01));
      }
      diffuseColor = vec4(0., 0., 0., 1.);
      nightRoughness = 1.;
    }`}),bS=`varying vec4 vPaint;
flat varying vec4 vTint;
varying vec4 vRest;`,xS=`
  ${bS}
  vec3 pickTop(float t) { float k = floor(t * 13.); return k < 1. ? vec3(.05, .055, .075) : k < 2. ? vec3(.42, .4, .36) : k < 3. ? vec3(.08, .11, .2) : k < 4. ? vec3(.3, .21, .12) : k < 5. ? vec3(.13, .14, .15) : k < 6. ? vec3(.32, .05, .05) : k < 7. ? vec3(.46, .46, .47) : k < 8. ? vec3(.12, .16, .1) : k < 9. ? vec3(.07, .065, .065) : k < 10. ? vec3(.36, .27, .1) : k < 11. ? vec3(.22, .3, .38) : k < 12. ? vec3(.33, .2, .24) : vec3(.2, .19, .17); }
  vec3 pickBottom(float t) { float k = floor(t * 7.); return k < 1. ? vec3(.05, .052, .062) : k < 2. ? vec3(.05, .075, .14) : k < 3. ? vec3(.2, .17, .13) : k < 4. ? vec3(.07) : k < 5. ? vec3(.13, .19, .28) : k < 6. ? vec3(.17, .17, .18) : vec3(.12, .08, .06); }
  /** 가운데가 0이고 반폭이 w인 줄. 화소보다 가늘면 그만큼 옅어진다. */
  float line_(float d, float w) { float f = fwidth(d) + 1e-4; return smoothstep(w + f, w - f * .3, abs(d)) * min(1., w * 2.2 / f); }
`,SS=`
  vec3 at = vRest.xyz;
  float neck = vRest.w, ax = abs(at.x);
  float dice = fract(vTint.x * 57.31 + vTint.y * 31.77), dice2 = fract(vTint.y * 91.7 + vTint.z * 17.3);
  float torso = vPaint.r, legs = vPaint.g, bare = vPaint.b, other = max(0., 1. - torso - legs - bare);
  bool ahead = at.z < .01;
  // ── 상의: 여밈, 깃, 주머니, 무늬
  vec3 cloth = pickTop(vTint.x);
  vec3 shirt = dice2 < .4 ? vec3(.45) : dice2 < .7 ? vec3(.06, .065, .08) : vec3(.3, .24, .2);
  if (dice > .8) cloth = mix(cloth, shirt, .55 * step(.5, fract(at.y / .07)) * step(neck, -.05));
  else if (dice > .68) cloth *= 1. - .32 * (step(.5, fract(at.x / .06)) + step(.5, fract(at.y / .06)));
  float mid = step(ax, .13);
  if (ahead && dice < .68) {
    float open = step(neck, .02) * smoothstep(.006, -.006, ax - clamp((neck + .27) * .3, 0., .075));
    cloth = mix(cloth, shirt, open);
    cloth *= 1. - .5 * line_(ax - clamp((neck + .27) * .3, 0., .075), .006) * step(neck, .0) * step(-.27, neck);
    cloth *= 1. - .55 * line_(at.x, .005) * step(neck, -.27);
    vec2 button = vec2(at.x - .022, (fract(neck / .12) - .5) * .12);
    cloth = mix(cloth, cloth * 2.2 + .04, smoothstep(.012, .007, length(button)) * step(neck, -.27) * step(dice, .4));
    cloth *= 1. - .5 * line_(at.y - 1.0 + (ax - .12) * .5, .007) * step(.075, ax) * step(ax, .165);
  }
  if (!ahead) cloth *= 1. - .3 * line_(at.x, .004) * mid - .22 * line_(neck + .13, .006) * step(ax, .17);
  float collar = smoothstep(-.085, -.07, neck) * smoothstep(.03, .0, neck) * mid;
  cloth = mix(cloth, dice < .4 ? cloth * .5 : cloth * 1.35 + .015, collar * .8);
  cloth *= 1. - .6 * line_(at.y - 1.03, .018) * step(.35, dice) * step(dice, .55) * step(ax, .19); // 허리띠
  // ── 하의: 옆선과 주름선
  vec3 trousers = pickBottom(vTint.y);
  trousers *= 1. - .35 * line_(ax - .11, .004);
  // ── 옷 주름. 늘어진 곳은 세로로, 굽는 곳은 비스듬히 잡힌다.
  float drape = noise(vec2(at.x * 26. + at.z * 19. + dice * 40., at.y * 3.2)), crease = noise(vec2(at.x * 11. + at.y * 9. + dice2 * 30., at.y * 17. - at.z * 9.));
  float hang = smoothstep(1.1, .8, at.y), fold = mix(crease, drape, .3 + .6 * hang), covered = clamp(torso + legs, 0., 1.);
  // ── 살갗과 얼굴
  vec3 skin = mix(vec3(.46, .27, .18), vec3(.66, .43, .32), vTint.z);
  if (neck > .03 && ahead) {
    float eye = smoothstep(.019, .008, abs(ax - .032)) * smoothstep(.0095, .004, abs(neck - .152));
    float brow = smoothstep(.024, .013, abs(ax - .033)) * line_(neck - .172, .0035);
    float socket = smoothstep(.034, .0, length(vec2(ax - .032, (neck - .157) * 1.3)));
    float mouth = smoothstep(.026, .014, ax) * line_(neck - .088, .0035);
    float under = smoothstep(.02, .01, ax) * line_(neck - .117, .004);
    skin *= 1. - .3 * socket - .28 * smoothstep(.055, .085, ax) - .35 * under;
    skin = mix(skin, vec3(.02, .014, .012), max(eye, brow * .75));
    skin = mix(skin, vec3(.32, .1, .09), mouth * .85);
    skin *= mix(vec3(1.), vec3(1.12, .92, .9), smoothstep(.03, .0, length(vec2(ax - .045, neck - .115))));
  }
  skin *= 1. - .5 * smoothstep(.055, .03, neck) * step(-.1, neck);
  // ── 머리카락, 신발, 가방
  float strand = noise(vec2(atan(at.x, at.z) * 13., neck * 5.)) * .6 + noise(vec2(atan(at.x, at.z) * 37., neck * 9.)) * .4;
  vec3 hair = dice2 < .5 ? vec3(.014, .012, .012) : dice2 < .75 ? vec3(.035, .02, .012) : dice2 < .93 ? vec3(.09, .048, .024) : vec3(.2, .19, .18);
  hair = hair * (.45 + 1.3 * strand) + vec3(.03, .028, .03) * strand * smoothstep(.05, .0, abs(neck - .215));
  vec3 shoe = dice < .35 ? vec3(.4, .39, .37) : dice < .7 ? vec3(.022, .02, .022) : vec3(.13, .07, .04);
  shoe = mix(shoe, dice < .7 ? vec3(.42) : vec3(.03), smoothstep(.022, .014, at.y));
  vec3 bag = dice2 < .3 ? vec3(.16, .085, .045) : dice2 < .55 ? vec3(.035, .036, .042) : dice2 < .8 ? vec3(.05, .07, .13) : vec3(.36, .3, .22);
  bag *= 1. - .5 * line_(fract(at.y / .15) * .15 - .075, .005);
  float kind = vPaint.a / max(other, .25);
  vec3 rest = kind < .25 ? hair : kind < .75 ? shoe : bag;
  if (other < .5 && kind > .25) rest = vPaint.a > .75 ? bag : shoe;
  diffuseColor.rgb = (cloth * torso + trousers * legs) * mix(.62, 1.2, fold) + skin * bare + rest * other;
  // 밑단·소매·허리처럼 두 천이 만나는 곳의 그늘
  diffuseColor.rgb *= 1. - .5 * clamp(4. * torso * (1. - torso), 0., 1.) - .25 * clamp(4. * legs * (1. - legs), 0., 1.);
  // 접힌 곳은 법선도 꺾어 빛을 다르게 받게 한다.
  vec3 dx = dFdx(vNightPosition), dy = dFdy(vNightPosition), r1 = cross(dy, nightNormal), r2 = cross(nightNormal, dx);
  float det = dot(dx, r1), relief = (fold * covered + strand * .5 * step(kind, .25) * other) * .02;
  vec3 slope = sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2);
  nightNormal = normalize(nightNormal * abs(det) - clamp(slope, -abs(det), abs(det)));
  float fabric = dice < .3 ? .42 : dice < .65 ? .95 : .75; // 나일론, 모직, 면
  nightRoughness = mix(mix(.5, kind < .25 ? .38 : .3, other), fabric, covered);`,CS=`{
  vec2 at = vNightPosition.xz;
  #define LIT(x, z) dot(textureLod(uLightMap, (at + vec2(x, z) - uLightRect.xy) * uLightRect.zw, 0.).rgb, vec3(.3, .5, .2))
  vec2 slope = vec2(LIT(2.5, 0.) - LIT(-2.5, 0.), LIT(0., 2.5) - LIT(0., -2.5));
  vec3 toward = normalize(vec3(slope.x, LIT(0., 0.) * .22 + .001, slope.y));
  vec3 key = streetIrradiance(vNightPosition + vec3(toward.x, 0., toward.z) * 1.5, vec3(0., 1., 0.));
  key /= 1. + dot(key, vec3(.3, .5, .2)) * .12;
  float lit = saturate(dot(nightNormal, toward) * .8 + .2);
  float rim = 1. - saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
  reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * key * (lit * lit * 1.05 + .3 + .16 * nightNormal.y) + material.diffuseColor * vec3(.14, .13, .16) + key * lit * rim * rim * rim * .015;
}`;function wS(e,t,n,r){let i=e.centerline,a=Math.min(Math.floor(t/e.length*i.length),i.length-1),o=i[a],s=i[(a+1)%i.length],c=Math.hypot(s.x-o.x,s.z-o.z),l=(s.x-o.x)/c,u=(s.z-o.z)/c,d=t-o.s,f=Math.sign(n)*(Math.abs(n)+o.widthLeft);return r.set(o.x+l*d-u*f,o.y+(s.y-o.y)*d/c+.15,o.z+u*d+l*f),Math.atan2(l,u)}async function TS(e,t,n,r){let i=async e=>new ox().parseAsync(await(await sy(e)).arrayBuffer(),``),a=e===`gwanghwamun`,[o,s,c,l,u,d,f,p]=await Promise.all([sy(C2(e,`dress.json`)).then(e=>e.json()),gy(`signs.webp`,{srgb:!0,...a&&{folder:`data/gwanghwamun`}}),a?null:gy(`screens.webp`,{srgb:!0}),i(`models/street/props.glb`),i(`models/street/people.glb`),sy(`models/street/walkers.json`).then(e=>e.json()),sy(`models/street/walkers.bin`).then(e=>e.arrayBuffer()),a?i(C2(e,`props.glb`)):null]),m=new si,h=[];m.name=`dress`;let _=[...o.floods??[]];mS(m,function(e,t,n){let r=dS(e.signs,10),{size:i,sprites:a}=e.atlas,o=[],s=[],c=[];for(let[e,t,l,u,d,f,p,m,h,g]of r){let[r,_,v,y,b,x,S]=a[e];o.push(t,l,u,d),s.push(f,p,m,g?-h-.001:h),c.push(r/i,1-(_+y)/i,v/i,y/i);let C=f*p*h*3.2;h>.3&&n.push(t,l,u,Math.sin(d),Math.cos(d),g,b*C,x*C,S*C,0)}let l=py(new cd({roughness:.35}),{key:`sign`,uniforms:{uSigns:{value:t}},vertexHead:`${pS}
varying vec2 vSignUv;
varying vec2 vFace;
flat varying vec4 vRect;
flat varying float vGlow;
flat varying vec2 vExtent;`,vertexNormal:`objectNormal = turned(normal);`,vertexMain:`
      transformed = turned(position * iSize.xyz) + iPlace.xyz;
      vFace = vec2(normal.z, 0.);
      vSignUv = uv; vRect = iMore; vGlow = iSize.w; vExtent = iSize.xy;`,fragmentHead:`uniform sampler2D uSigns;
varying vec2 vSignUv;
varying vec2 vFace;
flat varying vec4 vRect;
flat varying float vGlow;
flat varying vec2 vExtent;`,surface:`
      float glow = abs(vGlow);
      bool lit = vFace.x > .5 || vFace.x < -.5 && vGlow < 0.;
      if (lit) {
        vec2 at = vSignUv;
        vec2 uv = vRect.xy + vRect.zw * clamp(at, .004, .996);
        vec4 art = textureGrad(uSigns, uv, dFdx(at) * vRect.zw, dFdy(at) * vRect.zw);
        if (art.a < .5) discard;
        vec2 edge = min(at, 1. - at) * vExtent;
        // 안쪽 형광등이 비추는 상자형 간판: 테두리로 갈수록 어둡고 등의 줄이 옅게 보인다.
        float tube = .8 + .2 * smoothstep(0., .18, min(edge.x, edge.y));
        tube *= .93 + .07 * sin(at.y * vExtent.y * 9.);
        float frame = smoothstep(.018, .03, min(edge.x, edge.y));
        diffuseColor.rgb = art.rgb * frame * .8;
        nightGlow = art.rgb * glow * ${3.2.toFixed(2)} * tube * frame * step(.03, glow);
        nightRoughness = .25;
      } else {
        // 옆판. 돌출 간판은 밝은 금속 상자라 옆에서도 두께가 보인다.
        diffuseColor.rgb = vGlow < 0. ? vec3(.4, .41, .42) : vec3(.05, .052, .056);
        nightGlow = vec3(.05, .052, .056) * step(vGlow, -.3);
      }`});return new ws(fS(new tu(1,1,1),r.length,{iPlace:o,iSize:s,iMore:c}),l)}(o,s,_),`signs`),mS(m,function(e,t,n,r){let i=r?`floor(W / H + .5)`:null,a=r?`2.6`:null,o=r?`(mod(floor(vShop.x / span), 2.) > .5 ? vKind.y : vRoom.z)`:`vRoom.z`,s=r?` * vKind.z`:``,c=r?`if (vRoom.z > 19.5) inside = interior(vRoom.z, vShop, W, H, vec3(dot(view, T), view.y, max(-dot(view, N), .02)), seed, max(fw.x, fw.y));`:``,l=r?`nightGlow += duskSky(reflect(view, N)) * (.04 + .7 * pow(1. - max(-dot(view, N), 0.), 5.)) * open;`:``,u=dS(e.shops,9),d=[],f=[],p=[];for(let[t,i,a,o,s,c,l,m,h]of u){let u=r?l%32:l,g=r?.6+.1*Math.floor(l/1024):1;if(d.push(t,i,a,o),f.push(s,c,u,m),p.push(h,r?Math.floor(l/32)%32:0,g,0),h===1)continue;let[_,v,y]=r&&u>=20?h9[u-20]:e.atlas.rooms[u],b=s*c*2.8*g*[1.3,0,.6,1.1,.8,.5][h];n.push(t,i+1.8,a,Math.sin(o),Math.cos(o),0,_*b,v*b,y*b,0)}let m=py(new cd({roughness:.3}),{key:r?`shop-seoul`:`shop`,uniforms:{uRooms:{value:t}},vertexHead:`${pS}
varying vec2 vShop;
flat varying vec4 vRoom;
flat varying vec3 vKind;`,vertexNormal:`objectNormal = turned(normal);`,vertexMain:`
      vShop = vec2(uv.x * iSize.x, uv.y * iSize.y);
      transformed = turned(vec3(position.x * iSize.x, (position.y + .5) * iSize.y, 0.)) + iPlace.xyz;
      vRoom = iSize; vKind = iMore.xyz;`,fragmentHead:`varying vec2 vShop;
flat varying vec4 vRoom;
flat varying vec3 vKind;
${rS}
${fy}${r?g9:``}`,surface:`
      vec2 fw = max(fwidth(vShop), 1e-4);
      float W = vRoom.x, H = vRoom.y, seed = vRoom.w;
      vec3 N = normalize(vNightNormal), T = normalize(vec3(N.z, 0., -N.x));
      if (vKind.x > .5 && vKind.x < 1.5) {
        // 내린 셔터
        float slat = fract(vShop.y / .085);
        diffuseColor.rgb = mix(vec3(.42, .43, .42), vec3(.5, .47, .4), seed) * mix(.72, 1., smoothstep(0., .35, slat)) * mix(.6, 1.05, noise(vShop * vec2(2., .6) + seed * 50.));
        nightNormal = normalize(N + vec3(0., (slat - .5) * .5, 0.));
        nightRoughness = .45;
        diffuseColor.rgb *= mix(.35, 1., band(vShop.x, .06, W - .06, fw.x));
      } else if (vKind.x > 4.5) {
        // 지하 주차장 입구: 노랑·검정 띠와 어두운 경사로
        vec2 at = vShop / vec2(W, H) * 2. - 1.;
        vec3 view = normalize(vNightPosition - cameraPosition);
        float open = band(vShop.x, .12, W - .12, fw.x) * band(vShop.y, 0., H - .38, fw.y);
        nightGlow = roomColor(vRoom.z, at, dFdx(vShop) / vec2(W, H) * 2., dFdy(vShop) / vec2(W, H) * 2., vec3(dot(view, T), view.y, max(-dot(view, N), .02)), vec2(W, H), 9.) * 1.6 * open;
        float stripe = step(.5, fract((vShop.x + vShop.y) / .5)) * clamp(1.5 - fw.x * 4., 0., 1.) + .5 * clamp(fw.x * 4. - .5, 0., 1.);
        diffuseColor.rgb = mix(mix(vec3(.02), vec3(.9, .62, .02), stripe), vec3(.02), open);
        nightRoughness = .5;
      } else if (vKind.x > 2.5) {
        // 통유리 매장과 로비: 얇은 창틀, 낮은 돌 기단, 위쪽의 줄조명. 유리벽 전체가 방 하나다.
        bool lobby = vKind.x > 3.5;
        float panes = max(2., floor(W / (lobby ? 1.5 : 2.3) + .5)), pane = W / panes, px = fract(vShop.x / pane) * pane;
        float line = .025 + fw.x * .3, base = lobby ? .05 : .16;
        float open = band(px, line, pane - line, fw.x) * band(vShop.y, base, H - .3, fw.y) * band(vShop.x, .1, W - .1, fw.x);
        open *= 1. - (lobby ? .9 : .0) * band(vShop.y, 2.42, 2.48, fw.y);
        vec3 view = normalize(vNightPosition - cameraPosition);
        vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
        float rooms = max(1., ${i??`floor(W / (H * 2.2) + .5)`}), span = W / rooms;
        vec2 size = vec2(span, H), at = vec2(mod(vShop.x, span), vShop.y) / size * 2. - 1.;
        if (mod(floor(vShop.x / span) + floor(seed * 2.), 2.) > .5) { at.x = -at.x; ray.x = -ray.x; }
        vec3 inside = roomColor(${o}, at, dFdx(vShop) / size * 2., dFdy(vShop) / size * 2., ray, size, ${a??`6.5`});
        ${c}
        vec3 metal = seed < .35 ? vec3(.3, .21, .12) : seed < .7 ? vec3(.05, .052, .056) : vec3(.55, .53, .49);
        nightGlow = inside * ${2.8.toFixed(2)} * open * (lobby ? .8 : .78)${s};
        ${l}
        nightGlow += vec3(1., .78, .5) * 2.2 * band(vShop.y, H - .1, H - .05, fw.y) * (lobby ? .4 : 1.);
        diffuseColor.rgb = mix(metal, vec3(.01), open);
        nightRoughness = mix(.28, .04, open);
      } else {
        float panes = max(2., floor(W / 1.35 + .5)), pane = W / panes;
        float px = fract(vShop.x / pane) * pane;
        float door = floor(seed * 7.13 * panes / 7.13) ;
        bool isDoor = abs(floor(vShop.x / pane) - door) < .5;
        float base = isDoor ? .04 : mix(.12, .5, step(.55, fract(seed * 13.7)));
        float open = band(px, .035, pane - .035, fw.x) * band(vShop.y, base, H - .42, fw.y) + band(vShop.x, .05, W - .05, fw.x) * band(vShop.y, H - .36, H - .06, fw.y);
        open = clamp(open, 0., 1.);
        vec3 view = normalize(vNightPosition - cameraPosition);
        vec3 ray = vec3(dot(view, T), view.y, max(-dot(view, N), .02));
        float rooms = max(1., ${i??`floor(W / 5.6 + .5)`}), span = W / rooms;
        vec2 size = vec2(span, H);
        vec2 at = vec2(mod(vShop.x, span), vShop.y) / size * 2. - 1.;
        if (mod(floor(vShop.x / span), 2.) > .5) { at.x = -at.x; ray.x = -ray.x; }
        vec3 inside = roomColor(${o}, at, dFdx(vShop) / size * 2., dFdy(vShop) / size * 2., ray, size, ${a??`5.`});
        ${c}
        nightGlow = inside * ${2.8.toFixed(2)} * open * (vKind.x > 1.5 ? .55 : .8)${s};
        ${l}
        diffuseColor.rgb = mix(vec3(.22, .22, .23) * mix(.25, 1.3, fract(seed * 5.3)), vec3(.01), open);
        nightRoughness = mix(.35, .05, open);
      }`});return new ws(fS(new Cu(1,1),u.length,{iPlace:d,iSize:f,iMore:p}),m)}(o,r,_,a),`shops`),c&&mS(m,function(e,t,n){let r=dS(e.screens,7),i=[],a=[],o=[];for(let[t,s,c,l,u,d,f]of r){i.push(t,s,c,l),a.push(u,d,.5,1),o.push(f,0,0,0);let[r,p,m]=e.atlas.screens[f%8],h=u*d*3.4,g=(r+p+m)/3;n.push(t,s,c,Math.sin(l),Math.cos(l),0,(r+g)/2*h,(p+g)/2*h,(m+g)/2*h,0)}let s=py(new cd({roughness:.6}),{key:`screen`,uniforms:{uScreens:{value:t}},vertexHead:`${pS}
varying vec2 vShop;
flat varying vec3 vScreen;
varying float vFront;`,vertexNormal:`objectNormal = turned(normal);`,vertexMain:`vShop = uv; vFront = normal.z; vScreen = vec3(iSize.xy, iMore.x);
      transformed = turned(position * iSize.xyz) + iPlace.xyz;`,fragmentHead:`
      uniform sampler2D uScreens;
      varying vec2 vShop;
      flat varying vec3 vScreen;
      varying float vFront;
      /** 가로로 넓은 화면은 16:9 그림, 나머지는 2:3 그림을 비율에 맞게 잘라 쓴다. 자리는 tools/city/look/signs.ts와 같다. */
      vec3 advert(float number, vec2 uv, float zoom, float aspect) {
        bool wide = aspect > 1.15;
        float shape = wide ? 16. / 9. : 2. / 3., n = mod(number, 8.);
        vec2 q = (uv - .5) / zoom * (aspect > shape ? vec2(1., shape / aspect) : vec2(aspect / shape, 1.));
        q = clamp(q + .5, .004, .996);
        vec2 size = wide ? vec2(1024., 576.) : vec2(512., 768.);
        vec2 cell = wide ? vec2(mod(n, 2.), floor(n / 2.)) : vec2(mod(n, 4.), floor(n / 4.));
        vec2 pixel = cell * size + vec2(q.x, 1. - q.y) * size + vec2(0., wide ? 0. : 2304.);
        return textureLod(uScreens, vec2(pixel.x / 2048., 1. - pixel.y / 3904.), max(0., log2(max(length(dFdx(uv)), length(dFdy(uv))) * size.x) - .3)).rgb;
      }`,surface:`
      diffuseColor.rgb = vec3(.02);
      if (vFront > .5) {
        float aspect = vScreen.x / vScreen.y;
        float clock = uTime / 7. + vScreen.z * .37, turn = floor(clock), t = fract(clock);
        float next = smoothstep(.93, 1., t);
        vec3 now = advert(vScreen.z + turn, vShop, 1. + t * .07, aspect);
        vec3 then = advert(vScreen.z + turn + 1., vShop, 1., aspect);
        float wipe = step(vShop.x + noise(vec2(floor(vShop.y * 12.), turn)) * .2, next * 1.2);
        vec3 image = mix(now, then, wipe);
        // 가로 화면 아래쪽에 흐르는 자막
        float strip = vScreen.y * .11;
        if (aspect > 1.15 && vShop.y * vScreen.y < strip) {
          vec2 q = vec2(vShop.x * vScreen.x / (strip * 32.) + uTime * .035 + vScreen.z * .21, vShop.y * vScreen.y / strip);
          image = textureGrad(uScreens, vec2(fract(q.x), (q.y * 62. + 1.) / 3904.), dFdx(q) * vec2(1., .016), dFdy(q) * vec2(1., .016)).rgb;
        }
        // LED 화소. 멀어지면 평균 밝기만 남는다.
        vec2 dot_ = vShop * vScreen.xy / .045;
        float fine = clamp(1.3 - max(fwidth(dot_.x), fwidth(dot_.y)) * 1.4, 0., 1.);
        vec2 f = fract(dot_) - .5;
        image *= mix(1., 1.7 * smoothstep(.55, .2, length(f)), fine);
        // 모듈마다 조금 다른 밝기와 이음매
        vec2 cabinet = vShop * vScreen.xy / .96;
        image *= .94 + .1 * hash12(floor(cabinet) + vScreen.z);
        vec2 seam = min(fract(cabinet), 1. - fract(cabinet)) * .96;
        image *= mix(1., smoothstep(0., .012, min(seam.x, seam.y)), .35 * fine);
        vec2 edge = min(vShop, 1. - vShop) * vScreen.xy;
        nightGlow = image * ${3.4.toFixed(2)} * smoothstep(.1, .14, min(edge.x, edge.y));
      }`});return new ws(fS(new tu(1,1,1),r.length,{iPlace:i,iSize:a,iMore:o}),s)}(o,c,_),`screens`),mS(m,function(e){let t=dS(e.blocks,8),n=py(new cd,{key:`block`,vertexHead:`${pS}
varying vec2 vShop;
flat varying float vStyle;`,vertexNormal:`objectNormal = turned(normal);`,vertexMain:`vStyle = iMore.x; vShop = abs(normal.y) > .5 ? position.xz * iSize.xz : vec2(dot(position.xz * iSize.xz, vec2(abs(normal.z), abs(normal.x))), (position.y + .5) * iSize.y);
      transformed = turned(vec3(position.x * iSize.x, (position.y + .5) * iSize.y, position.z * iSize.z)) + iPlace.xyz;`,fragmentHead:`varying vec2 vShop;
flat varying float vStyle;
${fy}`,surface:`
      vec2 fw = max(fwidth(vShop), 1e-4);
      float stain = noise(vShop * vec2(1.1, .35) + vStyle * 9.) * .6 + noise(vShop * 4.3) * .4;
      if (vStyle > 3.5) {
        // 잎 덩어리
        float leaf = noise(vShop * 17.) * .55 + noise(vShop * 39.) * .45;
        diffuseColor.rgb = mix(vec3(.012, .022, .008), vec3(.09, .15, .045), smoothstep(.25, .8, leaf));
        nightNormal = normalize(nightNormal + (hash32(floor(vShop * 24.)) - .5) * 1.1);
        nightRoughness = .65;
      } else {
        vec2 size = vStyle < .5 ? vec2(1.2, .6) : vStyle < 1.5 ? vec2(.6, 3.) : vStyle < 2.5 ? vec2(.24, .08) : vec2(1.8, .9);
        vec2 q = vShop / size + vec2(step(1., mod(vShop.y / size.y, 2.)) * .5 * step(1.5, vStyle) * step(vStyle, 2.5), 0.);
        vec2 f = (.5 - abs(fract(q) - .5)) * size;
        float seen = clamp(1.5 - max(fw.x / size.x, fw.y / size.y) * 3., 0., 1.);
        float joint = mix(.93, mix(.55, 1., smoothstep(.0, .014, min(f.x, f.y))), seen);
        vec3 paint = vStyle < .5 ? vec3(.62, .58, .5) : vStyle < 1.5 ? vec3(.12, .125, .135) : vStyle < 2.5 ? vec3(.34, .15, .09) : vec3(.42, .42, .4);
        diffuseColor.rgb = paint * joint * mix(1., .8 + .4 * hash12(floor(q)), seen) * mix(.6, 1.1, stain);
        nightRoughness = vStyle > .5 && vStyle < 1.5 ? .3 : .65;
      }`});return new ws(fS(new tu(1,1,1),t.length,{iPlace:t.flatMap(e=>e.slice(0,4)),iSize:t.flatMap(e=>[...e.slice(4,7),0]),iMore:t.flatMap(e=>[e[7],0,0,0])}),n)}(o),`blocks`),mS(m,function(e,t,n,r){let i=[],a=[],o=[],{size:s,sprites:c}=e.atlas;for(let[n,r,l,u,d,f,p]of dS(e.paint,7)){let[e,m,h,g]=c[n],_=[Math.sin(d),Math.cos(d)],v=[_[1],-_[0]],y=t.centerline,b=0,x=1/0;y.forEach((e,t)=>{let n=(e.x-r)**2+(e.z-u)**2;n<x&&([x,b]=[n,t])});let S=e=>{let t=b-e/2,n=Math.floor(t),r=y[(n+y.length)%y.length],i=y[(n+1+y.length)%y.length];return r.y+(i.y-r.y)*(t-n)},C=e=>S(e*p/2)-S(0),w=(t,n)=>{i.push(r+v[0]*t*f/2+_[0]*n*p/2,l+.05+C(n),u+v[1]*t*f/2+_[1]*n*p/2),a.push((e+(t+1)/2*h)/s,1-(m+(n+1)/2*g)/s),o.push(0,1,0)},T=Math.ceil(p);for(let e=0;e<T;e++){let t=1-2*e/T,n=1-2*(e+1)/T;for(let[e,r]of[[-1,t],[1,t],[1,n],[-1,t],[1,n],[-1,n]])w(e,r)}}let l=new mo;return l.setAttribute(`position`,new Ea(i,3)),l.setAttribute(`uv`,new Ea(a,2)),l.setAttribute(`normal`,new Ea(o,3)),r.map=n,new ws(l,r)}(o,t,s,n),`paint`,!1);let v=e=>{let t=new Map;return e.traverse(e=>{e instanceof ws&&t.set(e.name,e.geometry)}),t},y=[],b=(e,t,n=!0)=>(y.push(e),mS(m,e.mesh,t,n),e.mesh),x=v(l.scene);if(p)for(let[e,t]of v(p.scene))x.set(e,t);let S=vS(),C=yS(),w={guardpipe:130,bollard:90,barricade:140,post:120,ac_unit:110,taxi:260,lamp:420,utility_pole:220,conduit:160,downpipe:160,nameplate:250},E=new Set([`taxi`,`barricade`,`signal_go`,`gantry`,`tube`,`hoarding`,`mast`,`barrier_orange`,`barrier_white`,`warning`,`subway`]);for(let[e,t]of Object.entries(o.props)){if(e===`skybeam`)continue;let n=dS(t,5).map(([e,t,n,r,i])=>({x:e,y:t,z:n,matrix:_S(e,t,n,r,i)}));if(b(new hS(x.get(e),e===`subway_glass`||e===`jet`?C:S,n,0,w[e]??420),e,E.has(e)&&!(a&&e===`warning`)),e===`tube`)for(let[e,n,r]of dS(t,5))_.push(e,n+4.4,r,0,0,0,70,74,76,1);if(e===`lamp`||e===`lamp_arm`)for(let[e,n,r,i]of dS(t,5))_.push(e+Math.sin(i)*2.2,n+8.6,r+Math.cos(i)*2.2,0,0,0,...a?[620,440,262]:[340,282,208],1)}for(let[e,[t,n,r,i]]of Object.entries({lamp:[1,1,.8,0],lamp_arm:[1,1,.8,0],signal_go:[1.1,1.1,.8,0],signal_stop:[1.1,1.1,.8,0],mast:[1.2,1.2,.8,0],nameplate:[.45,.45,.45,0],barrier_orange:[1.05,1,.85,0],barrier_white:[1.05,1,.85,0],stand:[.95,.9,.4,0],subway:[2.6,4.4,.6,-3.45]}))for(let[a,,s,c]of dS(o.props[e]??[],5))h.push(a+Math.sin(c)*i,s+Math.cos(c)*i,t,n,c,r);for(let[e,,t]of dS(o.people,6))h.push(e,t,.95,.95,0,.7);for(let[e,t]of[[o.trees,4.2],[o.ginkgos??[],2.7],[o.pines??[],3]])for(let[n,,r,i]of dS(e,4))h.push(n,r,1.5*i,1.5*i,0,.8,n,r,t*i,t*i,0,.45);let D=a?py(new cd({roughness:.7,side:2,alphaToCoverage:!0}),{key:`tree-seoul`,street:0,uniforms:{uBroad:{value:lS(`broad`)},uGinkgo:{value:lS(`ginkgo`)},uPine:{value:lS(`pine`)}},vertexHead:`attribute vec3 aPlate;
varying float vFacing;
varying vec2 vLeaf;
flat varying vec3 vRoot;
flat varying float vOpen;
float treeHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`,vertexMain:`
      vRoot = instanceMatrix[3].xyz;
      vOpen = floor(uv.y / 2.) / 7.;
      vLeaf = vec2(uv.x, uv.y - 2. * floor(uv.y / 2.));
      float one = treeHash(vRoot.xz), two = treeHash(vRoot.zx + 7.), turn = atan(position.z, position.x + 1e-4), high = smoothstep(2.5, 6., position.y);
      transformed.xz *= 1. + high * (.2 * sin(turn * 2. + one * 6.3) + .13 * sin(turn * 3. + position.y * .9 + two * 6.3) + .24 * (two - .5) * sin(position.y * .75 + one * 6.3));
      if (uv.x > -.5) {
        vLeaf.x = mod(uv.x, 2.) + 2. * floor(uv.x / 2.);
        transformed.y += high * .5 * (one - .5) * sin(turn + two * 6.3);
        if (treeHash(normal.xz * 91. + vRoot.xz) > mix(.72, 1.02, two)) transformed = vec3(0., 4., 0.);
        vFacing = abs(dot(normalize(mat3(instanceMatrix) * aPlate), normalize(cameraPosition - (instanceMatrix * vec4(transformed, 1.)).xyz)));
      }`,fragmentHead:`uniform sampler2D uBroad, uGinkgo, uPine;
varying float vFacing;
varying vec2 vLeaf;
flat varying vec3 vRoot;
flat varying float vOpen;`,surface:`
      nightNormal = normalize(vNightNormal);
      float open = 1., tree = hash12(vRoot.xz);
      if (vLeaf.x > -.5) {
        vec2 at = vec2(mod(vLeaf.x, 2.), vLeaf.y), dx = dFdx(at) * 2., dy = dFdy(at) * 2.;
        bool ginkgo = vLeaf.x > 1.5 && vLeaf.x < 3.5, pine = vLeaf.x > 3.5;
        vec2 leaf = pine ? textureGrad(uPine, at, dx, dy).rg : ginkgo ? textureGrad(uGinkgo, at, dx, dy).rg : textureGrad(uBroad, at, dx, dy).rg;
        // 옆으로 선 판은 선으로 보이므로 잎을 성기게 하다가 지운다. 덮임은 MSAA의 표본 넷에 맞춰 끊는다. 그 사이의 값은 GPU가 망점으로 흩뿌린다.
        float cut = mix(1.3, .36, smoothstep(.12, .42, vFacing) * smoothstep(.5, .46, length(at - .5)));
        float cover = floor(clamp((leaf.g - cut) / max(fwidth(leaf.g), .22) + .5, 0., 1.) * 4. + .5) * .25;
        if (cover < .1) discard;
        // 10월: 느티나무는 묵은 초록에 드문드문 갈색이 돌고, 은행나무 몇 그루는 노랗게 물들었다
        vec3 tint = pine ? vec3(.062, .098, .058) : ginkgo ? mix(vec3(.14, .165, .045), vec3(.46, .30, .04), smoothstep(.55, .85, tree)) : mix(vec3(.094, .118, .044), vec3(.19, .105, .04), smoothstep(.7, 1., tree) * .8);
        tint *= mix(.75, 1.2, fract(tree * 17.));
        diffuseColor = vec4(tint * (.25 + 1.5 * leaf.r * leaf.r), cover);
        open = mix(.10, 1., vOpen * vOpen);
      } else {
        // 껍질: 세로로 갈라진 골. 소나무는 위로 갈수록 붉고 아래는 검은 거북등이다. 넓은 나무 셋 가운데 하나는 얼룩진 플라타너스다
        float h = vNightPosition.y - vRoot.y, turn = dot(vNightPosition.xz - vRoot.xz, vec2(17., 13.));
        bool pine = vLeaf.x < -1.5, plane = !pine && fract(tree * 13.) < .33;
        float crack = noise(vec2(turn * (plane ? .45 : 1.), h * (pine ? 5. : 2.4))), fine = noise(vec2(turn * 3.1, h * 11.));
        vec3 wood = pine ? mix(vec3(.10, .076, .064), vec3(.27, .125, .07), smoothstep(1.5, 5.5, h)) : vec3(.15, .13, .108);
        float ridge = plane ? .8 : smoothstep(.2, .65, crack) * .8 + fine * .2;
        diffuseColor.rgb = plane ? mix(vec3(.16, .15, .115), mix(vec3(.36, .35, .27), vec3(.24, .25, .17), step(.5, fine)), smoothstep(.46, .54, crack)) : wood * mix(.28, 1.15, ridge) * mix(.8, 1.15, fine);
        // 골의 옆면은 빛을 비스듬히 받는다
        vec3 px = dFdx(vNightPosition), py = dFdy(vNightPosition), slope = (cross(py, nightNormal) * dFdx(ridge) + cross(nightNormal, px) * dFdy(ridge)) / max(abs(dot(px, cross(py, nightNormal))), 1e-6);
        nightNormal = normalize(nightNormal - clamp(slope * .012, -.6, .6));
        nightRoughness = .9;
        open = mix(.75, .3, smoothstep(2.5, 6., h));
      }`,light:`
      reflectedLight.indirectDiffuse *= open * 1.35;
      reflectedLight.indirectSpecular *= open * .35;
      {
        // 가로등은 8.6m에 있다. 그 둘레의 잎은 등을 향한 쪽이 밝고, 등진 쪽도 잎을 뚫고 온 빛으로 노르스름하다.
        vec2 here = (vNightPosition.xz - uLightRect.xy) * uLightRect.zw, aside = nightNormal.xz * 2.2 * uLightRect.zw;
        vec4 near_ = textureLod(uLightMap, here + aside, 0.);
        vec3 lamp = near_.rgb, through = textureLod(uLightMap, here - aside, 0.).rgb;
        float h = vNightPosition.y - near_.a, reach = exp(-max(h - 3.2, 0.) / 3.);
        lamp /= 1. + dot(lamp, vec3(.3, .5, .2)) * .22; through /= 1. + dot(through, vec3(.3, .5, .2)) * .22;
        float under = mix(1., .45, nightNormal.y * .5 + .5);
        reflectedLight.indirectDiffuse += material.diffuseColor * (lamp * under * .62 + through * vec3(1.05, 1., .5) * .34 * step(-.5, vLeaf.x)) * reach * mix(.45, 1., open);
      }
      // 하늘을 등진 수관의 가장자리는 잎이 하늘빛에 비친다
      if (vLeaf.x > -.5) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.9, 1.1, .5) * duskSky(normalize(vNightPosition - cameraPosition)) * .55 * vOpen * vOpen;
      // 광화문광장의 나무는 밑에서 투광등이 비춘다(tools/city/seoul/plaza.py).
      if (vRoot.x > -62. && vRoot.x < 6. && vRoot.z > -596. && vRoot.z < -60.) {
        float up = vNightPosition.y - vRoot.y;
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1., .74, .40) * 2.1 * step(.4, fract(tree * 7.)) * exp(-max(up - 1.2, 0.) / 2.3) * (.3 + .7 * saturate(.2 - nightNormal.y));
      }`}):py(new cd({roughness:.6,side:2,alphaToCoverage:!0}),{key:`tree`,uniforms:{uLeaf:{value:function(){let e=sS(7),t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`);n.fillStyle=`rgba(60,72,38,0)`,n.strokeStyle=`#4a4030`;for(let t=0;t<150;t++){let t=e()*Math.PI*2,r=Math.sqrt(e())*108,i=128+Math.cos(t)*r,a=128+Math.sin(t)*r,o=.55+e()*.6;n.save(),n.translate(i,a),n.rotate(e()*Math.PI*2),n.fillStyle=`rgb(${(74+e()*34)*o},${(96+e()*22)*o},${40*o})`,n.beginPath(),n.moveTo(-13,0),n.quadraticCurveTo(-2,-8,14,0),n.quadraticCurveTo(-2,8,-13,0),n.fill(),n.restore()}let r=new wl(t);return r.colorSpace=dt,r.anisotropy=4,r}()}},vertexHead:`varying vec2 vLeaf;`,vertexMain:`vLeaf = uv;`,fragmentHead:`uniform sampler2D uLeaf;
varying vec2 vLeaf;`,surface:`
      nightNormal = normalize(vNightNormal);
      if (vLeaf.x > -.5) {
        vec4 leaf = texture2D(uLeaf, vLeaf);
        float cover = clamp((leaf.a - .4) / max(fwidth(leaf.a), .001) + .5, 0., 1.);
        if (cover < .05) discard;
        diffuseColor = vec4(leaf.rgb / max(leaf.a, .05) * .85, cover);
        // 아래의 매장과 가로등 빛이 잎을 뚫고 올라온다.
        nightGlow = diffuseColor.rgb * streetIrradiance(vNightPosition, -nightNormal) * .1;
      } else diffuseColor.rgb = vec3(.075, .06, .05) * mix(.6, 1.2, noise(vNightPosition.xz * 9. + vNightPosition.y * 2.));`}),O=(e,t,n,r)=>{let i=t=>Math.abs(Math.sin(e*12.9898+n*78.233+t*37.7)*43758.5453)%1,a=r*(.86+.3*i(1)),o=new un().setFromEuler(new mr((i(2)-.5)*.13,i(0)*Math.PI*2,(i(3)-.5)*.13));return new J().compose(new K(e,t,n),o,new K(a*(.92+.16*i(4)),r*(.86+.26*i(5)),a))},k=(e,t,n,r)=>{let i=(e=>dS(e,4).map(([e,t,n,r])=>({x:e,y:t,z:n,matrix:a?O(e,t,n,r):_S(e,t,n,(e*12.9898+n*78.233)%1*Math.PI*2,r)})))(t);b(new hS(n,D,i,0,60),e,!1),b(new hS(r,D,i,0,60),`${e}_mirrored`).layers.set(1),b(new hS(r,D,i,60,450),`${e}_far`)};if(o.pines){let e=t.centerline,n=dS([...o.trees,...o.ginkgos],4).flatMap(([t,n,r,i])=>{let a=0;e.forEach((n,i)=>{Math.hypot(n.x-t,n.z-r)<Math.hypot(e[a].x-t,e[a].z-r)&&(a=i)});let o=e[a],s=e[(a+1)%e.length];return Math.hypot(o.x-t,o.z-r)-Math.max(o.widthLeft,o.widthRight)<3?[{x:t,y:n,z:r,scale:i,matrix:_S(t,n,r,Math.atan2(s.x-o.x,s.z-o.z),1)}]:[]});b(new hS(x.get(`grate`),S,n,0,70),`grates`,!1),b(new hS(x.get(`stakes`),S,n.filter(e=>e.scale<.86),0,110),`stakes`,!1),k(`broad`,o.trees,uS(`broad`,400,1.25),uS(`broad`,100,2.2)),k(`ginkgos`,o.ginkgos,uS(`ginkgo`,340,1.05),uS(`ginkgo`,90,1.8)),k(`pines`,o.pines,uS(`pine`,280,1.15),uS(`pine`,80,1.9))}else k(`trees`,o.trees,cS(270,1.4),cS(80,2.4)),k(`zelkovas`,o.zelkovas,cS(520,1.05,5),cS(130,1.9,5));let A=e===`shibuya`?yy(x.get(`train`),S):null;A&&m.add(A.mesh);let j=[];for(let[e,t,n,r,i,a]of dS(o.wires,6)){let o=o=>[e+(r-e)*o,t+(i-t)*o-Math.sin(Math.PI*o)*.45,n+(a-n)*o];for(let e=0;e<6;e++)j.push(...o(e/6),...o((e+1)/6))}mS(m,new ml(new mo().setAttribute(`position`,new Ea(j,3)),new nl({color:`#07080a`})),`wires`,!1);let ee=v(u.scene),M=[`man_jacket`,`man_coat`,`man_hood`,`woman_coat`,`woman_skirt`,`woman_jacket`].flatMap(e=>[`${e}_umbrella`,`${e}_idle`]),N=dS(o.people,6);if(a)for(let e of N)[3,7,9].includes(e[4])&&e[4]--;let te=py(new cd,{key:`person`,street:0,vertexHead:`attribute vec4 color;
attribute vec4 aTint;
attribute vec2 uv1;
${bS}`,vertexMain:`vPaint = color; vTint = aTint; vRest = vec4(uv, uv1);`,fragmentHead:xS,surface:SS,light:CS}),P=(e,t)=>Math.abs(Math.sin(e*91.7+t*47.3)*43758.5453)%1,F=e=>.93+P(e,4)*.13;M.forEach((e,t)=>{let n=N.filter(e=>e[4]===t).map(([e,t,n,r,,i])=>({x:e,y:t,z:n,matrix:_S(e,t,n,r,F(i)).multiply(new J().makeScale(.94+P(i,5)*.16,1,.94+P(i,6)*.2)),tint:[P(i,1),P(i,2),P(i,3),0]}));if(!n.length)return;let r=ee.get(`${e}_lod`);b(new hS(ee.get(e),te,n,0,24),e,!1),b(new hS(r,te,n,0,24),`${e}_mirrored`).layers.set(1),b(new hS(r,te,n,24,130),`${e}_far`)});let I=new Cu(1.1,.95).rotateX(-Math.PI/2).translate(0,.012,0),ne=py(new cd({color:`#000`,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{key:`footprint`,vertexHead:`varying vec2 vFoot;
varying float vHalo;`,fragmentHead:`varying vec2 vFoot;
varying float vHalo;`,vertexMain:`vFoot = uv * 2. - 1.; vHalo = step(1.5, instanceMatrix[1].y); if (vHalo > .5) transformed = transpose(mat3(viewMatrix)) * vec3(vFoot, 0.);`,surface:`float near = length(vFoot * vec2(1.25, 1.)); diffuseColor.a = .3 * smoothstep(1., .0, length(vFoot)) + .5 * smoothstep(.5, .1, near); if (vHalo > .5) { float ring = max(1. - length(vFoot), 0.); diffuseColor.a = .12 * ring * ring * ring; nightGlow = vec3(2.6, 2.05, 1.35); }
      #ifdef DUSK
        // 밝은 하늘 앞에서 탁한 원판이 되지 않도록 뒤를 거의 가리지 않고 빛만 더한다. 가운데만 밝고 곧 사라진다. 노면에 비칠 때(카메라가 노면 아래에 있다)는 등 자체의 밝기까지 대신한다.
        if (vHalo > .5) { float far = length(vFoot), ring = max(1. - far, 0.); diffuseColor.a = .02 * ring; nightGlow = vec3(1., .74, .43) * (110. * exp(-far * far * 105.) + 11. * exp(-far * 6.5)) * mix(1., 6., smoothstep(8.9, 10.2, vNightPosition.y - cameraPosition.y));; }
      #endif`,light:`reflectedLight.indirectDiffuse *= 0.; reflectedLight.indirectSpecular *= 0.;`});b(new hS(I,ne,N.map(([e,t,n,r])=>({x:e,y:t,z:n,matrix:_S(e,t,n,r)})),0,45),`shades`,!1);let L=py(new cd({color:`#dfe9ee`,roughness:.12,transparent:!0,side:2,depthWrite:!1}),{key:`vinyl`,vertexHead:`attribute float aSolid;
attribute vec4 color;
varying vec3 vRib;
varying vec3 vPaint;
flat varying float vCloth;`,vertexMain:`vRib = vec3(position.xz, aSolid); vPaint = color.rgb; vCloth = fract(length(instanceMatrix[0].xyz) * 97.);`,fragmentHead:`varying vec3 vRib;
varying vec3 vPaint;
flat varying float vCloth;`,surface:`
      if (vRib.z < .5) {
        // 옅은 우윳빛 비닐이 갓의 모양을 채우고 테두리와 비스듬한 면이 밝다. 살은 비닐보다 약하게 비친다.
        vec3 n = normalize(vNightNormal), eye = normalize(cameraPosition - vNightPosition);
        n *= sign(dot(n, eye));
        float edge = pow(1. - dot(n, eye), 3.), out_ = length(vRib.xy);
        float turn = atan(vRib.y, vRib.x) / .785398, rib = abs(turn - floor(turn + .5)) * .785398 * out_;
        float w = fwidth(out_) + fwidth(rib) * .5 + .001;
        float hem = smoothstep(.488 - w, .5, out_) * min(1., .03 / w), spoke = clamp((.007 + w * .6 - rib) / w, 0., 1.) * min(1., .02 / w);
        diffuseColor.rgb = mix(vec3(.62, .66, .69), vec3(.85, .88, .9), max(hem, edge));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.3, .32, .34), spoke * .6);
        diffuseColor.a = max(max(.4 + .35 * edge, hem * .85), spoke * .5);
        #ifdef DUSK
          // 열에 여섯은 검정, 남색, 회색 천 우산이다
          if (vCloth < .62) {
            diffuseColor.rgb = (vCloth < .28 ? vec3(.022, .023, .027) : vCloth < .44 ? vec3(.022, .035, .075) : vCloth < .54 ? vec3(.13, .135, .14) : vec3(.17, .025, .03)) * mix(1., .6, spoke) * mix(.9, 1.6, hem);
            diffuseColor.a = 1.;
            nightRoughness = .45;
          }
        #endif
        // 젖은 비닐에 비친 거리의 빛
        vec3 bounce = reflect(-eye, n);
        nightGlow = streetIrradiance(vNightPosition + vec3(bounce.x, 0., bounce.z) * 5., vec3(0., 1., 0.)) * (.025 + .06 * hem) * smoothstep(.25, .8, noise(vRib.xy * 7. + vNightPosition.xz)) * (1. + 3. * edge);
      } else diffuseColor.rgb = vPaint;`}),[re,ie]=[[-.204,1.42,.152],[-.232,1.36,.145]].map(([e,t,n])=>{let r=new un().setFromUnitVectors(gS,new K(-e,.86,.02-n).normalize());return new J().compose(new K(e,t,n),r,new K(1,1,1)).multiply(new J().makeTranslation(0,-.06,0))}),ae=N.filter(e=>e[4]%2==0).map(([e,t,n,r,i,a])=>({x:e,y:t,z:n,matrix:_S(e,t,n,r,F(a)).multiply(i<6?re:ie)})),oe=(...e)=>tx(e.map((e,t)=>{let n=x.get(e).clone();return n.setAttribute(`aSolid`,new Ca(new Float32Array(n.getAttribute(`position`).count).fill(+!!t),1))})),se=oe(`umbrella`,`umbrella_shaft`,`umbrella_ribs`),ce=oe(`umbrella`,`umbrella_shaft`);b(new hS(se,L,ae,0,40),`umbrellas`),b(new hS(ce,L,ae,40,130),`umbrellas_far`,!a);let le=dS(o.walkers,6);if(a)for(let e of le)P(e[4],7)<.65&&(e[5]=e[5]===0?1:2);let ue=Object.entries(d).map(([e,{vertices:t,indices:n,frames:r,offset:i}],a)=>{let o=new Uint8Array(f,i,t*4),s=Float32Array.from(new Int16Array(f,i+t*4,t*4),e=>e/1e3),c=new Uint16Array(f,i+t*12,n),l=i+t*12+Math.ceil(n*2/4)*4,u=new Float32Array(t*r*2*4);for(let e=0;e<r;e++){let n=new Int16Array(f,l,t*4);l+=t*8;let r=new Int8Array(f,l,t*4);l+=t*4;for(let i=0;i<t*4;i++)u[e*2*t*4+i]=n[i]/1e3,u[(e*2+1)*t*4+i]=r[i]/127}let d=new uc(u,t,r*2,T,g);d.needsUpdate=!0;let p=new mo;p.setAttribute(`position`,new Ca(new Float32Array(t*3),3)),p.setAttribute(`normal`,new Ca(new Float32Array(t*3),3)),p.setAttribute(`color`,new Ca(o,4,!0));let h=new ho(s,4);p.setAttribute(`uv`,new vo(h,2,0)),p.setAttribute(`uv1`,new vo(h,2,2)),p.setIndex(new Ca(c,1));let _=le.filter(e=>e[5]===a),v=new Sc(p,py(new cd,{key:`walker`,street:0,uniforms:{uClip:{value:d},uFrames:{value:r}},vertexHead:`
      attribute vec4 color;
      attribute vec4 aTint;
      attribute vec2 uv1;
      ${bS}
      uniform highp sampler2D uClip;
      uniform float uFrames;
      uniform float uTime;
      vec4 clip(float frame, int row) { return texelFetch(uClip, ivec2(gl_VertexID, int(mod(frame, uFrames)) * 2 + row), 0); }`,vertexNormal:`
      float step_ = (uTime * aTint.w * .72 + aTint.x * 7.) * uFrames;
      float whole = floor(step_), part = step_ - whole;
      // 법선이 0인 정점이 있다. 그대로 정규화하면 NaN이 화면에 번진다.
      objectNormal = normalize(mix(clip(whole, 1).xyz, clip(whole + 1., 1).xyz, part) + vec3(0., 1e-5, 0.));`,vertexMain:`transformed = mix(clip(whole, 0).xyz, clip(whole + 1., 0).xyz, part); vPaint = color; vTint = aTint; vRest = vec4(uv, uv1);`,fragmentHead:xS,surface:SS,light:CS}),Math.min(_.length,90)),y=new mc(new Float32Array(v.instanceMatrix.count*4),4);return p.setAttribute(`aTint`,y),mS(m,v,e,!1),{mesh:v,list:_,tint:y,grip:e===`walk_woman_coat`?ie:e===`walk_man_coat`?re:null}}),de=ue.reduce((e,t)=>e+t.mesh.instanceMatrix.count,0),fe=[se,ce].map(e=>new Sc(e,L,de));fe.forEach((e,t)=>mS(m,e,`walking_umbrellas${t}`,!a||t===0));let pe=dS([...o.props.lamp,...o.props.lamp_arm??[]],5),me=new Sc(I,ne,(a?0:pe.length)+de),he=a?new Sc(I,ne,pe.length):me;a&&mS(m,he,`halos`),pe.forEach(([e,t,n,r],i)=>he.setMatrixAt(i,new J().makeScale(2.4,2.4,2.4).setPosition(e+Math.sin(r)*2.2,t+8.6,n+Math.cos(r)*2.2))),mS(m,me,`walking_shades`,!1);let ge=new K,_e=new J,ve=new K(1/0,0,0),ye=le.map(([e,n,r])=>(wS(t,(e+n)/2,r,ge),{x:ge.x,z:ge.z})),be=new Map(le.map((e,t)=>[e,ye[t]]));return{root:m,lights:_,contacts:h,eaves:a?dS(o.shops,9).filter(e=>e[8]!==1).map(([e,t,n,r,i,a])=>[e,t+a,n,r,i]):[],update(e,n,r,i,o){A?.update(n);let s=r&&r.clone().setY(0).normalize(),c=Math.cos(Math.atan(Math.tan(ln.degToRad(o/2))*i)+.08);if(ve.distanceToSquared(e)>9){ve.copy(e);for(let t of y)t.gather(e)}for(let t of y)t.cull(e,s,c);let l=[0,0],u=a?0:pe.length;for(let{mesh:r,list:i,tint:a,grip:o}of ue){let d=0;for(let f of i){let{x:i,z:p}=be.get(f),m=i-e.x,h=p-e.z,g=Math.hypot(m,h);if(d>=r.instanceMatrix.count||g>95||s&&g>22&&m*s.x+h*s.z<g*c-26)continue;let[_,v,y,b,x]=f,S=v-_,C=(n*b+x*S*2)%(S*2),w=C<S,T=wS(t,_+(w?C:S*2-C),y,ge);if(_e.copy(_S(ge.x,ge.y,ge.z,w?T:T+Math.PI,.95+P(x,4)*.09)),r.setMatrixAt(d,_e),a.setXYZW(d,P(x,1),P(x,2),P(x,3),b),d++,me.setMatrixAt(u++,_e),!o)continue;let E=ge.distanceTo(e)<40?0:1;fe[E].setMatrixAt(l[E]++,_e.multiply(o))}r.count=d,r.instanceMatrix.needsUpdate=a.needsUpdate=!0}me.count=u,me.instanceMatrix.needsUpdate=!0,fe.forEach((e,t)=>{e.count=l[t],e.instanceMatrix.needsUpdate=!0})}}}async function ES(e,t,n,r,i){let a=t.centerline.map(e=>e.x),o=t.centerline.map(e=>e.z),c={x:Math.min(...a)-90,z:Math.min(...o)-90,w:Math.max(...a)-Math.min(...a)+180,h:Math.max(...o)-Math.min(...o)+180};uy.uLightRect.value.set(c.x,c.z,1/c.w,1/c.h);let l=2560/Math.max(c.w,c.h),u={type:_,depthBuffer:!0,generateMipmaps:!1},d=Math.round(c.w*l),f=Math.round(c.h*l),p=new nr(d,f,u),m=new nr(d,f,{...u,depthBuffer:!1}),h=new up;h.matrixWorldAutoUpdate=!1,h.projectionMatrix.set(2/c.w,0,0,-1-2*c.x/c.w,0,0,2/c.h,-1-2*c.z/c.h,0,-.0025,0,0,0,0,0,1),h.projectionMatrixInverse.copy(h.projectionMatrix).invert(),h.matrixWorldInverse.identity();let g=new gi;g.overrideMaterial=new od({side:2,vertexShader:`varying float vY; void main() { vec4 p = modelMatrix * vec4(position, 1.); vY = p.y; gl_Position = projectionMatrix * p; }`,fragmentShader:`varying float vY; void main() { gl_FragColor = vec4(0., 0., 0., vY); }`,blending:0});let v=n.map(e=>e.parent);g.add(...n),g.updateMatrixWorld(!0);for(let e of n)e.frustumCulled=!1;let y=e.getClearColor(new Y),b=e.getClearAlpha();e.setClearColor(0,0),e.setRenderTarget(p),e.clear(),e.render(g,h),n.forEach((e,t)=>{e.frustumCulled=!0,v[t].add(e)}),await my(e);let x=r.length/10,S=new Cu(2,2),C=[],w=[],T=[];for(let e=0;e<x;e++){let[t,n,i,a,o,s,c,l,u,d]=r.slice(e*10,e*10+10),f=d===1?26:ln.clamp(Math.sqrt(Math.max(c,l,u)/.012),5,70);C.push(t,n,i,f),w.push(a,o,s,d),T.push(c,l,u,0)}let E=new ws(fS(S,x,{iPlace:C,iFace:w,iColor:T}),new od({uniforms:{uHeights:{value:p.texture},uRect:{value:uy.uLightRect.value}},vertexShader:`
      attribute vec4 iPlace, iFace, iColor;
      flat varying vec4 vPlace, vFacing, vColor;
      varying vec2 vAt;
      uniform vec4 uRect;
      void main() {
        vPlace = iPlace; vFacing = iFace; vColor = iColor;
        vAt = iPlace.xz + position.xy * iPlace.w;
        gl_Position = vec4((vAt - uRect.xy) * uRect.zw * 2. - 1., 0., 1.);
      }`,fragmentShader:`
      flat varying vec4 vPlace, vFacing, vColor;
      varying vec2 vAt;
      uniform sampler2D uHeights;
      uniform vec4 uRect;
      void main() {
        float ground = texture2D(uHeights, (vAt - uRect.xy) * uRect.zw).a;
        vec3 l = vec3(vPlace.x - vAt.x, max(vPlace.y - ground, .6), vPlace.z - vAt.y);
        float d2 = dot(l, l), d = sqrt(d2);
        float area = dot(vColor.rgb, vec3(.33)) / 2.;
        float e;
        if (vFacing.w > .5) e = pow(l.y / d, ${cy.dusk?`4.`:`3.`}) * (l.y / d) / d2;
        else {
          float front = -(l.x * vFacing.x + l.z * vFacing.y) / d;
          front = vFacing.z > .5 ? abs(front) : max(front, 0.);
          // 간판 밑으로도 빛이 새어 나온다.
          e = (front * .85 + .15 * step(0., front)) * (l.y / d) / (d2 + area * .2 + .8);
        }
        float edge = smoothstep(1., .55, length(vAt - vPlace.xz) / vPlace.w);
        gl_FragColor = vec4(vColor.rgb * e * edge, 0.);
      }`,blending:5,blendSrc:201,blendDst:201,depthTest:!1,depthWrite:!1}));E.frustumCulled=!1;let D=new ws(S,new od({uniforms:{uHeights:{value:p.texture}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`varying vec2 vUv; uniform sampler2D uHeights; void main() { gl_FragColor = vec4(0., 0., 0., texture2D(uHeights, vUv).a); }`,blending:0,depthTest:!1,depthWrite:!1}));D.frustumCulled=!1,D.renderOrder=-1;let k=new gi;k.add(D,E),e.setRenderTarget(m),e.clear(),e.render(k,h),e.setRenderTarget(null),e.setClearColor(y,b),i&&(await my(e),function(e,t,n,r,i,a){let o=4096/Math.max(r.w,r.h),s={format:O,generateMipmaps:!1},[c,l]=[Math.round(r.w*o),Math.round(r.h*o)],u=new nr(c,l,s),d=new nr(c,l,{...s,depthBuffer:!1}),f={value:uy.uLightRect.value},p=new od({side:2,uniforms:{uHeights:{value:n.texture},uRect:f},vertexShader:`varying vec3 vAt; void main() { vec4 p = modelMatrix * vec4(position, 1.); vAt = p.xyz; gl_Position = projectionMatrix * p; }`,fragmentShader:`varying vec3 vAt; uniform sampler2D uHeights; uniform vec4 uRect; void main() { gl_FragColor = vec4(smoothstep(.3, 1.2, vAt.y - texture2D(uHeights, (vAt.xz - uRect.xy) * uRect.zw).a)); }`}),m=new gi;for(let e of i)e.traverse(e=>{if(!(e instanceof ws)||[`road`,`carriageway`,`sidewalk`,`ground`,`lawn`,`far_ground`,`far_wall`,`far_roof`,`barrier`].includes(e.material.name)||e.material.name.startsWith(`wet-`))return;let t=new ws(e.geometry,p);t.matrixAutoUpdate=t.frustumCulled=!1,t.matrix.copy(e.matrixWorld),m.add(t)});e.setRenderTarget(u),e.setClearColor(0,0),e.clear(),e.render(m,t);let h=new Cu(2,2),g=new ws(h,new od({uniforms:{uMask:{value:u.texture},uMetre:{value:new G(1/r.w,1/r.h)}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`
      varying vec2 vUv; uniform sampler2D uMask; uniform vec2 uMetre;
      void main() {
        float near = 0., wide = 0.;
        for (int i = 0; i < 40; i++) {
          float r = sqrt((float(i) + .5) / 40.), a = float(i) * 2.39996;
          vec2 at = vec2(cos(a), sin(a)) * r * uMetre;
          near += texture2D(uMask, vUv + at * 1.1).r / 40.; wide += texture2D(uMask, vUv + at * 5.).r / 40.;
        }
        gl_FragColor = vec4((1. - .55 * near) * (1. - .55 * wide));
      }`,blending:0,depthTest:!1,depthWrite:!1})),_=dS(a,6),v=new ws(fS(h,_.length,{iSpot:_.flatMap(([e,t,n,r])=>[e,t,n,r]),iTurn:_.flatMap(([,,,,e,t])=>[Math.sin(e),Math.cos(e),t,0])}),new od({uniforms:{uRect:f},vertexShader:`
      attribute vec4 iSpot, iTurn; uniform vec4 uRect; varying vec2 vAt; flat varying float vDark;
      void main() {
        vAt = position.xy; vDark = iTurn.z;
        vec2 p = position.xy * iSpot.zw, at = iSpot.xy + vec2(p.x * iTurn.y + p.y * iTurn.x, -p.x * iTurn.x + p.y * iTurn.y);
        gl_Position = vec4((at - uRect.xy) * uRect.zw * 2. - 1., 0., 1.);
      }`,fragmentShader:`varying vec2 vAt; flat varying float vDark; void main() { float r = max(1. - dot(vAt, vAt), 0.); gl_FragColor = vec4(1. - vDark * r * r); }`,blending:5,blendSrc:200,blendDst:202,depthTest:!1,depthWrite:!1}));v.renderOrder=1,g.frustumCulled=v.frustumCulled=!1;let y=new gi;y.add(g,v),e.setRenderTarget(d),e.render(y,t),e.setRenderTarget(null),u.dispose(),uy.uShadeMap.value=d.texture}(e,h,p,c,i.solid,i.contacts)),p.dispose(),m.texture.minFilter=m.texture.magFilter=s,uy.uLightMap.value=m.texture}var eC=`
        float d = gl_Position.w, near = d < 2400. ? d : 2990. - 590. * exp((2400. - d) / 1500.);
        gl_Position.z = (projectionMatrix[3][2] / max(near, 1.) - projectionMatrix[2][2]) * d;`;async function tC(e){let t=await(await sy(C2(e,`skyline.json`))).json(),n=[],r=[];t.forEach(([e,t,...i],a)=>{let o=0;for(let s=0;s<i.length;s+=2){let[c,l]=[i[s],i[s+1]],[u,d]=[i[(s+2)%i.length],i[(s+3)%i.length]],f=Math.hypot(u-c,d-l);for(let[i,s]of[[0,e],[1,e],[1,t],[0,e],[1,t],[0,t]])n.push(c+(u-c)*i,s,l+(d-l)*i),r.push(o+f*i,s-e,t-e,a);o+=f}});let i=new mo;i.setAttribute(`position`,new Ea(n,3)),i.setAttribute(`aWall`,new Ea(r,4));let a=new ws(i,new od({side:2,vertexShader:`
      attribute vec4 aWall;
      varying vec2 vAt;
      varying vec3 vRay;
      flat varying vec2 vTower;
      void main() {
        vRay = position - cameraPosition; vAt = aWall.xy; vTower = aWall.zw;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
${eC}
      }`,fragmentShader:`
      varying vec2 vAt;
      varying vec3 vRay;
      flat varying vec2 vTower;
      ${ly}
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        // 멀어서 창 하나는 화소보다 작다. 몇 층, 몇 칸씩 묶은 불빛으로 그린다.
        vec2 cell = vAt / vec2(7., 8.), id = floor(cell), f = fract(cell);
        vec2 fw = fwidth(cell);
        float lit = step(hash(id + vTower.y * 31.), .42) * (.35 + .65 * hash(id.yx + vTower.y * 17.));
        float shape = smoothstep(.0, .25, f.x) * smoothstep(1., .75, f.x) * smoothstep(.15, .35, f.y) * smoothstep(1., .8, f.y);
        float glow = mix(lit * shape, .16, clamp(max(fw.x, fw.y) * 1.3 - .35, 0., 1.));
        vec3 lamp = mix(vec3(1., .74, .45), vec3(.7, .84, 1.), step(.5, hash(vec2(vTower.y, 3.))));
        vec3 color = ${e===`gwanghwamun`?`mix(vec3(.02, .027, .04), duskHaze(vRay), duskFade(length(vRay)))`:`mix(vec3(.034, .033, .042), vec3(.085, .064, .068), .3)`} + lamp * glow * ${e===`gwanghwamun`?`.34 * (1. - .7 * duskFade(length(vRay)))`:`.34`};
        // 꼭대기 모서리의 붉은 항공 장애등
        float top = vTower.x - vAt.y;
        color += vec3(1.6, .08, .03) * step(top, 7.) * step(mod(vAt.x, 45.), 7.);
        gl_FragColor = vec4(color, 1.);
      }`}));return a.name=`skyline`,a}async function nC(e){let t=await(await sy(C2(e,`mountains.json`))).json(),n=[],r=[];for(let{x:e,z:i,dx:a,dz:o,columns:s,heights:c}of t){let t=n.length/3;c.forEach((t,r)=>n.push(e+r%s*a,t,i+Math.floor(r/s)*o));for(let e=0;e<c.length-s;e++){if(e%s===s-1)continue;let[n,i,a,o]=[e,e+1,e+s,e+s+1];c[n]&&c[i]&&c[a]&&c[o]&&r.push(t+n,t+a,t+i,t+i,t+a,t+o)}}let i=new mo;i.setAttribute(`position`,new Ea(n,3)),i.setIndex(r),i.computeVertexNormals();let a=new ws(i,new od({vertexShader:`
      varying vec3 vNormalAt, vAt;
      varying float vFar;
      void main() {
        vNormalAt = normal; vAt = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vFar = gl_Position.w;${eC}
      }`,fragmentShader:`
      varying vec3 vNormalAt, vAt;
      varying float vFar;
      ${ly}
      float cell(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float rough(vec2 p) {
        vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
        return mix(mix(cell(i), cell(i + vec2(1., 0.)), f.x), mix(cell(i + vec2(0., 1.)), cell(i + 1.), f.x), f.y);
      }
      void main() {
        // 도심(원점)을 향한 비탈이 조금 더 밝다.
        float toCity = max(dot(normalize(vNormalAt), normalize(vec3(-vAt.x, 260., -vAt.z))), 0.);
        vec3 forest = vec3(.004, .012, .015) * (.35 + 1.3 * toCity);
        // 봉우리의 가파른 곳에 드러난 화강암과, 나무숲의 얼룩
        float grain = rough(vec2(vAt.x + vAt.z, vAt.y * 1.6) / 34.) * .6 + rough(vec2(vAt.x - vAt.z, vAt.y * 2.) / 13.) * .4;
        // 북악산은 둥근 봉우리 둘레의 숲 사이에 작게, 인왕산(서쪽)은 능선에서 허리까지 큰 덩어리로 화강암이 드러난다
        float west = smoothstep(-700., -1000., vAt.x) * smoothstep(-2600., -2300., vAt.x), slab = rough(vec2(vAt.x + vAt.z, vAt.y * .8) / 95.);
        float bare = smoothstep(mix(150., 70., west), mix(270., 170., west), vAt.y) * smoothstep(.97, .80, normalize(vNormalAt).y) * smoothstep(mix(.55, .38, west), mix(.66, .54, west), mix(grain, slab, .65 * west));
        float crack = smoothstep(.30, .46, rough(vec2(vAt.x * .9 - vAt.z, vAt.y * .35) / 11.));
        forest = mix(forest * mix(.7, 1.3, grain), vec3(.030, .040, .052) * (.45 + toCity) * mix(.55, 1.1, crack), bare);
        // 하늘 아랫단의 빛에 거리만큼 묻힌다. 하늘보다는 늘 어둡다.
        gl_FragColor = vec4(mix(forest, duskHaze(vAt - cameraPosition) * vec3(.45, .62, .8), 1. - exp(-vFar / 11000.)), 1.);
      }`}));return a.name=`mountains`,a}var rC=55,iC=10,aC=class e{maps;blended;last=-1;quad;length;static async bake(t,n,r,i,a){let o=[],s=Math.round(r.length/rC),c=new lm(128,{type:_}),l=new yp(.5,900,c);l.layers.set(1);for(let e of l.children)e.layers.set(1);let u=new lh(t);t.setRenderTarget(c),u.compileCubemapShader();let d=t.compileAsync(n,l.children[0]);t.setRenderTarget(null),await d;for(let e of t.info.programs)e.getUniforms();let f=performance.now();for(let e=0;e<s;e++){let d=r.centerline[Math.round(e/s*r.centerline.length)];l.position.set(d.x,d.y+2,d.z),i(l.position),l.update(t,n),e===0&&await my(t),o.push(u.fromCubemap(c.texture)),performance.now()-f<iC||(a((e+1)/s),await my(t),f=performance.now())}let p=u.fromCubemap(c.texture);u.dispose(),c.dispose();let m=new e(o,p,r.length);return await my(t),m.update(t,0),m.last=-1,await my(t),m}constructor(e,t,n){this.maps=e,this.blended=t,this.length=n,this.quad=new _7(new od({uniforms:{uA:{value:null},uB:{value:null},uMix:{value:0},uFace:{value:0},uLod:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`
        varying vec2 vUv; uniform samplerCube uA, uB; uniform float uMix, uLod; uniform int uFace;
        void main() {
          vec2 q = vUv * 2. - 1.;
          vec3 d = uFace == 0 ? vec3(1., -q.y, -q.x) : uFace == 1 ? vec3(-1., -q.y, q.x) : uFace == 2 ? vec3(q.x, 1., q.y) : uFace == 3 ? vec3(q.x, -1., -q.y) : uFace == 4 ? vec3(q.x, -q.y, 1.) : vec3(-q.x, -q.y, -1.);
          gl_FragColor = mix(textureLod(uA, d, uLod), textureLod(uB, d, uLod), uMix);
        }`,depthTest:!1,depthWrite:!1}))}get texture(){return this.blended.texture}update(e,t){let n=this.maps.length,r=(t%this.length+this.length)%this.length/this.length*n;if(Math.abs(r-this.last)<.02)return;this.last=r;let{blended:i,quad:a}=this,{uniforms:o}=a.material;o.uA.value=this.maps[Math.floor(r)%n].texture,o.uB.value=this.maps[(Math.floor(r)+1)%n].texture,o.uMix.value=r%1;for(let t=0;t<i.texture.mipmaps.length;t++){o.uLod.value=t,i.viewport.set(0,0,i.width>>t,i.height>>t);for(let n=0;n<6;n++)o.uFace.value=n,e.setRenderTarget(i,n,t),a.render(e)}e.setRenderTarget(null)}dispose(){for(let e of this.maps)e.dispose();this.blended.dispose(),this.quad.material.dispose(),this.quad.dispose()}};function oC(e){return Promise.all([`c`,`n`,`m`].map(t=>gy(`${e}_${t}.webp`,{srgb:t===`c`,folder:`data/gwanghwamun`})))}function sC([e,t,n],r,i=0xffffff){let a=r.map(e=>new K(...e.at));return py(new cd({color:i,map:e,normalMap:t,aoMap:n,roughnessMap:n,metalnessMap:n,roughness:.78,metalness:1}),{key:`bronze`,street:.4,uniforms:{uLampAt:{value:a},uLampAim:{value:r.map((e,t)=>new K(...e.to).sub(a[t]).normalize())},uLampColor:{value:r.map(e=>new er(...e.color,e.cos))}},vertexHead:`attribute vec4 _seen;
varying vec4 vSeen;`,vertexMain:`vSeen = _seen;`,fragmentHead:`varying vec4 vSeen;
uniform vec3 uLampAt[4];
uniform vec3 uLampAim[4];
uniform vec4 uLampColor[4];
${_9}`,light:`
      reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * cityGlow(vNightPosition, nightNormal) * .4;
      float cavity = mix(1., texture2D(aoMap, vAoMapUv).r, .5);
      for (int i = 0; i < 4; i++) {
        vec3 toLamp = uLampAt[i] - vNightPosition;
        float far = dot(toLamp, toLamp);
        toLamp *= inversesqrt(far);
        float beam = smoothstep(uLampColor[i].w, mix(uLampColor[i].w, 1., .6), -dot(toLamp, uLampAim[i]));
        vec3 light = uLampColor[i].rgb * (beam * vSeen[i] * saturate(dot(nightNormal, toLamp)) / far);
        vec3 lampView = normalize((viewMatrix * vec4(toLamp, 0.)).xyz);
        reflectedLight.directDiffuse += light * cavity * BRDF_Lambert(material.diffuseColor);
        reflectedLight.directSpecular += light * cavity * BRDF_GGX(lampView, geometryViewDir, normal, material);
      }`})}async function cC(e){let[t,n,r,i]=await Promise.all([`admiral`,`king`,`plates`,`haetae`].map(oC));for(let t of[`haetae_west`,`haetae_east`]){let n=e.getObjectByName(t);n.material=sC(i,n.userData.lamps),n.layers.enable(1)}for(let[i,a]of Object.entries({admiral:t,king:n})){let t=i===`admiral`?0xb4c8d8:0xffeec8,[n,o,s]=[`near`,`far`,`plates`].map(t=>e.getObjectByName(`${i}_${t}`));n.material=o.material=sC(a,n.userData.lamps,t),s.material=sC(r,s.userData.lamps,t);for(let e of[n,o,s])e.layers.enable(1);let c=new es;c.position.copy(n.position),c.layers.enable(1),o.position.sub(n.position),n.position.set(0,0,0),e.add(c.addLevel(n).addLevel(o,70))}}async function lC(){let e=await sy(C2(`gwanghwamun`,`landmarks.glb`)),{scene:t}=await new ox().setMeshoptDecoder(ex).parseAsync(await e.arrayBuffer(),``),n=py(new cd,{key:`landmark`,uniforms:await p9(),vertexHead:`attribute vec4 color;
attribute vec3 _flood;
varying vec3 vPaint;
varying vec3 vFlood;
varying vec2 vAt;
flat varying float vKind;`,vertexMain:`vPaint = color.rgb * color.rgb; vKind = floor(color.a * 255. / 16. + .5); vFlood = _flood * _flood * 16.; vAt = uv / 40.;`,fragmentHead:`varying vec3 vPaint;
varying vec3 vFlood;
varying vec2 vAt;
flat varying float vKind;
${fy}
${_9}
${m9}
      /** 크기 size의 돌을 어긋나게 쌓은 줄눈. x = 줄눈이 아닌 비율, y = 돌마다의 난수. */
      vec2 masonry(vec2 p, vec2 size, float gap, vec2 fw) {
        vec2 q = p / size;
        q.x += .5 * mod(floor(q.y), 2.) + .23 * hash12(vec2(floor(q.y), 7.));
        vec2 f = fract(q) * size, w = fw;
        float open = band(f.x, gap, size.x - gap, w.x) * band(f.y, gap, size.y - gap, w.y);
        float seen = clamp(1.4 - max(w.x / size.x, w.y / size.y) * 1.6, 0., 1.);
        return vec2(mix(1. - 2. * gap / size.y, open, seen), mix(.5, hash12(floor(q)), seen));
      }`,surface:`
      vec2 fw = max(fwidth(vAt), 1e-4);
      vec3 paint = vPaint;
      float air = 1.; // 거리의 빛을 받는 비율. 지붕과 처마 밑은 투광으로만 드러난다
      float grain = noise(vNightPosition.xz * 2.3 + vNightPosition.y * 3.1) * .6 + noise(vNightPosition.xy * 9. + vNightPosition.z * 7.) * .4;
      nightRoughness = .8;
      if (vKind > 14.5) { // 단청과 문. v의 백 자리가 무늬를 고른다(landmarks.py의 MORICHO부터)
        float mode = floor(vAt.y / 100. + .05);
        vec2 q = vec2(vAt.x, vAt.y - mode * 100.);
        const vec3 GOLD = vec3(.44, .34, .13), VERMILION = vec3(.37, .055, .018), INK = vec3(.045, .06, .04), JADE = vec3(.10, .20, .11);
        air = .3;
        if (mode < .5) { // 머리초: 기둥에서 멀어지며 띠, 연꽃, 겹친 휘, 그리고 민 초록 바탕. 단위는 창방의 높이다
          float e = fw.x, seen = clamp(1.5 - max(fw.x, fw.y) * 3., 0., 1.), v = abs(q.y - .5), x = q.x;
          float r = length(vec2(x - .95, q.y - .5)), petal = .34 + .05 * cos(9. * atan(q.y - .5, x - .95 + 1e-5));
          vec3 lotus = r < .1 ? GOLD : r < .2 ? VERMILION : r < petal - .05 ? GOLD * vec3(1.05, .75, .7) : r < petal ? INK : JADE;
          float hem = fract((x - 1.5 - .45 * (.5 - v)) / .3);
          vec3 wave = hem < .2 ? GOLD : hem < .55 ? VERMILION : hem < .7 ? INK : JADE;
          float field = x - .45 * (.5 - v), r2 = length(vec2(x - 2.95, q.y - .5));
          vec3 lotus2 = r2 < .12 ? VERMILION : r2 < .26 ? GOLD : r2 < .33 ? INK : VERMILION * .8;
          vec3 art = x < .1 ? GOLD : x < .22 ? VERMILION : x < .3 ? INK : x < .4 ? GOLD : field < 1.35 ? lotus : field < 2.3 ? wave : field < 2.4 ? GOLD : field < 3.1 ? lotus2 : field < 3.3 ? VERMILION : paint;
          vec3 mean_ = field < 3.3 ? vec3(.24, .15, .06) : paint;
          art *= field < 3.3 ? mix(.55, 1.35, noise(q * vec2(17., 13.))) : 1.;
          paint = mix(mean_, art, seen) * mix(1., .35, smoothstep(.42 - fw.y, .42 + fw.y, v)) + GOLD * .5 * smoothstep(.025 + fw.y, .025, abs(v - .4)) * seen;
        } else if (mode < 1.5) { // 포벽: 공포 사이의 어두운 바탕에 금빛 화반
          vec2 p = vec2(fract(q.x) - .5, q.y);
          float r = length(p * vec2(2.1, 1.25) - vec2(0., .42)), seen = clamp(1.5 - fw.x * 4., 0., 1.);
          float leaf = smoothstep(.34 + fw.y, .34, r + .05 * cos(6. * atan(p.y - .42, p.x + 1e-5)));
          paint = mix(paint, mix(GOLD * 1.1, VERMILION, smoothstep(.16 + fw.y, .16, r)), leaf * mix(.6, 1., seen)) * mix(1., .35, smoothstep(.5, 1., q.y));
        } else if (mode < 2.5) { // 홍예의 문: 널마다의 이음, 가로로 줄지은 못, 가운데의 틈
          float seen = clamp(1.5 - fw.x * 9., 0., 1.), row = fract(q.y / .52) * .52 - .26, x = abs(q.x);
          vec2 stud = vec2(fract(x / .27) * .27 - .135, row);
          float nail = smoothstep(.055 + fw.x * .7, .055 - fw.x * .3, length(stud)), rail = band(row, -.1, .1, fw.y);
          paint *= mix(1., band(fract(x / .27 + .5) * .27, .008, .262, fw.x) * .3 + .7, seen) * (1. + .16 * rail) * mix(.9, 1.06, grain);
          paint = mix(paint, vec3(.16, .05, .03), nail * mix(.45, .85, seen));
          paint *= mix(1., .3, band(x, -.05, .035, fw.x)) * mix(.55, 1., smoothstep(0., .5, q.y));
          nightRoughness = .55;
        } else if (mode < 3.5) { // 창판: 붉은 틀 안의 연두색 판
          vec2 p = vec2(fract(q.x), q.y);
          float w = max(fw.x, .02), pane = band(p.x, .07, .93, fw.x) * band(p.y, .1, .9, fw.y), line = pane - band(p.x, .13, .87, fw.x) * band(p.y, .2, .8, fw.y);
          paint = mix(VERMILION, paint, pane) * mix(1., .55, line);
        } else { // 처마 밑: 둥근 서까래의 결. 바깥 끝은 부연, 그 안쪽에 금빛 평고대가 지난다
          float f = abs(fract(q.x) - .5) * 2., seen = clamp(1.6 - fw.x * 1.7, 0., 1.);
          float rib = sqrt(max(1. - f * f / .5, 0.));
          vec3 wood = q.y > 1. && q.y < 1.22 ? GOLD : q.y > 1.22 && q.y < 1.4 ? VERMILION * .5 : paint;
          paint = mix(paint * .62, mix(paint * vec3(.30, .20, .16), wood * (.45 + .62 * rib), smoothstep(0., .3, rib)), seen);
          paint = mix(paint, GOLD * .8, band(q.y, .84, .96, fw.y));
        }
      } else if (vKind > 13.5) { // 화강석: 희고 검은 잔 알갱이
        float speck = noise(vNightPosition.xy * 46. + vNightPosition.z * 53.), near = clamp(1.5 - length(fwidth(vNightPosition)) * 30., 0., 1.);
        paint *= mix(.86, 1.08, grain) * mix(1., mix(.62, 1.3, speck), near);
        nightRoughness = .62;
      } else if (vKind > 12.5) { // 산울타리와 화단의 잎과 꽃. 바탕색이 꽃의 색이다
        vec3 at = vNightPosition * 17.;
        float leaf = noise(at.xy + at.z * .7) * .55 + noise(at.zy * 2.3 + at.x) * .45, near = clamp(1.5 - length(fwidth(vNightPosition)) * 12., 0., 1.);
        vec3 bloom = paint, side = abs(nightNormal);
        paint = mix(vec3(.012, .022, .008), vec3(.09, .15, .045), smoothstep(.25, .8, leaf));
        if (bloom.r > bloom.g) {
          // 꽃송이: 칸마다 하나씩 자리와 크기가 다른 다섯 잎. 크기가 다른 두 겹을 겹친다
          vec2 bed = side.y > .5 ? vNightPosition.xz : side.x > side.z ? vNightPosition.zy : vNightPosition.xy;
          for (int i = 0; i < 2; i++) {
            float size = i == 0 ? .15 : .095;
            vec2 g = bed / size + float(i) * 7.3, id = floor(g);
            vec3 h = hash32(id + float(i) * 31.);
            vec2 d = fract(g) - .5 - (h.xy - .5) * .36;
            float w = fwidth(g.x) + fwidth(g.y), r = length(d), petal = mix(.20, .31, h.z) * (.80 + .20 * cos(5. * atan(d.y, d.x + 1e-5) + h.x * 6.));
            float seen = clamp(1.6 - w * 1.3, 0., 1.), there = step(h.y * .6 + h.z * .4, .56);
            float flower = mix(.13, there * smoothstep(petal + w * .5 + .02, petal - w * .5, r), seen);
            paint = mix(paint, mix(bloom * mix(.7, 1.35, h.x), vec3(.75, .5, .08), seen * smoothstep(.085, .05, r)), flower);
          }
        }
        nightNormal = normalize(nightNormal + (hash32(floor(vNightPosition.xz * 24. + vNightPosition.y * 31.)) - .5) * 1.1 * near);
        nightRoughness = .65;
      } else if (vKind < .5) {
        paint *= mix(.85, 1.08, grain);
        if (nightNormal.y > .95 && vPaint.b > vPaint.r * 1.9 && vPaint.b < .05) { // 물: 어두운 푸른 수평면
          vec2 at = vNightPosition.xz;
          nightNormal = normalize(vec3(noise(at * 2.6) - .5, 14., noise(at * 2.6 + 31.) - .5));
          nightRoughness = .07;
        }
      } else if (vKind < 1.5) { // 큰 돌을 쌓은 석축
        vec2 s = masonry(vAt, vec2(1.2, .55), .008, fw);
        paint *= mix(.6, 1., s.x) * mix(.9, 1.06, s.y) * mix(.9, 1.06, grain);
        paint = mix(paint, paint * vec3(1.03, .98, .95), hash12(vec2(s.y * 91., 3.)));
        air = .35;
      } else if (vKind < 2.5) { // 기와: 수키와의 줄과 겹친 마디
        float p = .34, f = fract(vAt.x / p), seen = clamp(1.5 - fw.x / p * 2., 0., 1.);
        float round_ = smoothstep(.12, .3, f) * smoothstep(.88, .7, f);
        float lap = mix(1., mix(.7, 1.05, smoothstep(0., .25, fract(vAt.y / .3))), clamp(1.4 - fw.y / .3 * 2., 0., 1.));
        paint *= mix(.8, mix(.35, 1.3, round_) * lap, seen) * mix(.75, 1.15, grain);
        nightNormal = normalize(nightNormal + normalize(vec3(nightNormal.z, 0., -nightNormal.x) + 1e-4) * (.5 - f) * .8 * round_ * seen);
        nightRoughness = .42;
        air = .18;
      } else if (vKind < 3.5) { // 널과 살이 있는 나무 문과 벽
        vec2 q = vAt / vec2(.62, 1.35), f = abs(fract(q) - .5), w = fw / vec2(.62, 1.35);
        float seen = clamp(1.5 - max(w.x, w.y) * 2.5, 0., 1.);
        float frame = max(smoothstep(.40 - w.x, .40 + w.x, f.x), smoothstep(.45 - w.y, .45 + w.y, f.y));
        paint *= mix(.85, mix(.66, 1.18, frame) * mix(1., .72, band(fract(vAt.x / .155) * .155, 0., .018, fw.x)), seen);
      } else if (vKind < 4.5) { // 청동: 볼록한 곳은 닳아 밝고 오목한 곳은 어둡다
        paint *= mix(.8, 1.12, grain);
        nightRoughness = .38;
      } else if (vKind < 5.5) { // 여장: 검은 전돌에 흰 줄눈과 꽃담 무늬
        vec2 s = masonry(vAt, vec2(.36, .12), .012, fw);
        air = .55;
        paint = mix(vec3(.045), paint, s.x) * mix(.8, 1.15, s.y);
        // 2.5m마다 박힌 흰 문양판. 네 장에 한 장은 살창, 나머지는 둥근 꽃이다
        float id = floor(vAt.x / 2.5 + .5);
        vec2 q = vec2(vAt.x - id * 2.5, vAt.y - .7), a = abs(q);
        float plate = band(q.x, -.56, .56, fw.x) * band(q.y, -.52, .52, fw.y), r = length(q);
        float petal = r - .33 - .05 * cos(8. * atan(q.y, q.x + 1e-5));
        float ink = mod(id, 4.) < .5 ? (1. - band(fract(q.x / .2) * .2, .04, .16, fw.x) * band(fract(q.y / .2) * .2, .04, .16, fw.y)) * step(max(a.x, a.y), .42) * .7
          : max(smoothstep(.05 + fw.x, .05, abs(petal)) * .6, smoothstep(.09 + fw.x, .09, r));
        paint = mix(paint, vec3(.42, .43, .47) * mix(1., .3, ink * clamp(1.5 - fw.x * 5., 0., 1.)), plate);
      } else if (vKind < 6.5) {
        nightGlow = paint * 3.6 * mix(1., .4, smoothstep(20., 110., distance(vNightPosition, cameraPosition))); // 멀어 화소보다 가늘어진 줄조명이 점선으로 끊겨 번쩍이지 않게 한다
      } else if (vKind < 7.5) { // 넓은 판석
        vec2 s = masonry(vAt, vec2(1.5, .95), .01, fw);
        paint *= mix(.35, 1., s.x) * mix(.82, 1.12, s.y) * mix(.85, 1.08, grain);
        nightRoughness = .5;
        air = .6;
      } else if (vKind < 8.5) { // 작은 돌과 새김
        vec2 s = masonry(vAt, vec2(.55, .32), .012, fw);
        paint *= mix(.5, 1., s.x) * mix(.82, 1.12, s.y) * mix(.8, 1.1, grain);
      } else if (vKind < 9.5) { // 단청: 초록 바탕에 되풀이되는 주홍과 금빛 머리초
        float f = fract(vAt.x / .9), e = fw.x / .9, seen = clamp(1.4 - e * 3., 0., 1.);
        vec3 band_ = f < .06 ? vec3(.42, .33, .14) : f < .2 ? vec3(.34, .07, .03) : f < .32 ? vec3(.07, .15, .1) : f < .37 ? vec3(.42, .33, .14) : paint;
        if (vAt.y > 40.) band_ = mix(vec3(.03, .035, .045), vec3(.12, .13, .15), smoothstep(.32, .22, abs(fract(vAt.x / .34) - .5))); // 막새
        paint = mix(paint * .9 + .015, band_, seen);
      } else if (vKind > 11.5 && vAt.x > 200.) { // 신청사의 유리. x가 200을 넘으면 물결 지붕, 400을 넘으면 불룩 나온 덩어리다
        // 유리 너머로 층마다의 천장과 안쪽 벽, 유리를 받치는 세모 트러스가 시선을 따라 보인다. 아래쪽은 여러 층을 튼 홀이다
        vec3 eye_ = normalize(vNightPosition - cameraPosition), away = reflect(eye_, normalize(nightNormal + (hash32(floor(vAt / vec2(1.33, 2.))) - .5) * .035));
        bool bulb = vAt.x > 400.;
        float soft = max(fw.x, fw.y), tall = vNightPosition.y < 27. ? 27. : 4.3, foot = tall > 9. ? 0. : 27. + floor((vNightPosition.y - 27.) / tall) * tall;
        float rise = eye_.y > 0. ? (foot + tall - vNightPosition.y) / max(eye_.y, .02) : (foot - vNightPosition.y) / min(eye_.y, -.02), back = 9. / max(-eye_.z, .05), t = min(rise, back);
        vec3 hit = vNightPosition + eye_ * t;
        float room = floor(hit.x / 8.), late = hash12(vec2(room, foot + 3.)), on = tall > 9. ? .55 : late < .55 ? .07 : mix(.22, .75, fract(late * 7.));
        vec3 lamp = mix(vec3(1., .80, .56), vec3(.92, .96, 1.), tall > 9. ? .15 : step(.45, fract(late * 13.)));
        vec3 inside;
        if (rise < back) {
          vec2 q = abs(fract(hit.xz / vec2(2.7, 2.4)) - .5);
          float tube = smoothstep(.09 + soft * .2, .05, q.x) * smoothstep(.40, .34, q.y), fine = clamp(1.5 - soft * 2.2, 0., 1.);
          inside = lamp * (eye_.y > 0. ? .15 + mix(.10, .85 * tube * step(.3, hash12(floor(hit.xz / vec2(2.7, 2.4)))), fine) : .08);
        } else {
          // 안쪽 벽: 흰 난간 띠와 창, 군데군데 심은 벽면 녹화
          float level = fract(hit.y / 4.3), green = smoothstep(.48, .62, noise(hit.xy * vec2(.16, .10) + 7.)) * step(tall, 28.) * step(9., tall);
          inside = lamp * mix(.10, .38, band(level, .0, .26, fwidth(hit.y / 4.3) + .01)) * mix(.8, 1.15, hash12(vec2(floor(hit.x / 2.2), floor(hit.y / 4.3))));
          inside = mix(inside, lamp * vec3(.05, .09, .03) * (.5 + noise(hit.xy * 3.)) * 1.8, green);
        }
        inside *= on * mix(1., .55, smoothstep(6., 27., vNightPosition.y) * step(9., tall));
        float facet = hash12(floor(nightNormal.xy * 37.) + floor(nightNormal.z * 41.));             // 세모 판마다 조금씩 다르게 비친다
        if (bulb) inside = lamp * (.035 + .13 * smoothstep(13., 1., vNightPosition.y)) * mix(.55, 1.3, facet);
        // 트러스: 유리에서 1.6m 안쪽의 관이 세모를 이룬다
        vec2 g = vAt + vec2(eye_.x, eye_.y) / max(-eye_.z, .25) * 1.2, c = g / vec2(4., 4.);
        float web = min(min(abs(fract(c.y) - .5), abs(fract(c.x + c.y * .5) - .5)), abs(fract(c.x - c.y * .5) - .5)) * 4., pipe = smoothstep(.11 + soft, .11 - soft, web) * clamp(1.4 - soft * 1.2, 0., 1.);
        inside = mix(inside, inside * .25 + lamp * .035, bulb ? 0. : pipe * .85);
        // 멀리언: 폭 1.33m, 높이 2m의 판. 멀어지면 옅어진다
        vec2 f = fract(vAt / vec2(1.33, 2.)) * vec2(1.33, 2.), seen = clamp(1.4 - fw / vec2(1.33, 2.) * 1.8, 0., 1.);
        float line = mix(.95, band(f.x, .035, 1.295, fw.x), seen.x) * mix(.95, band(f.y, .035, 1.965, fw.y), seen.y);
        if (bulb) line = 1.;
        float facing = saturate(-dot(eye_, nightNormal)), roof = smoothstep(.35, .7, nightNormal.y);
        float fresnel = .13 + .87 * pow(1. - facing, 4.);
        vec3 sky = mix(vec3(.030, .032, .038), duskSky(away), smoothstep(-.10, .25, away.y + (noise(away.xz * 9.) - .5) * .12));
        nightGlow = (inside * vec3(.80, 1., .92) * (1. - fresnel) * (1. - roof) * 1.05 + sky * vec3(.72, 1., .94) * fresnel * (bulb ? mix(.8, 2.6, facet) : 1.) + paint * .05) * line;
        paint = mix(vec3(.20, .23, .23), paint * .10, line);
        nightRoughness = .12;
      } else if (vKind > 11.5) { // 유리 커튼월: 층마다 다른 불빛과 가는 멀리언. y가 300을 넘으면 모두 불 켜진 전망층, 500을 넘으면 불 꺼진 유리다
        vec2 cell = floor(vAt / vec2(3., 4.)), q = fract(vAt / vec2(1.5, 2.)) * vec2(1.5, 2.);
        float line = band(q.x, .05, 1.45, fw.x) * band(q.y, .05, 1.95, fw.y);
        float seen = clamp(1.3 - max(fw.x / 3., fw.y / 4.), 0., 1.);
        float on = mix(.22, step(.66, hash12(vec2(cell.y, floor(cell.x / 6. + hash12(cell.yy) * 3.)))) * mix(.35, 1., hash12(cell)), seen);
        if (vAt.y > 300.) on = vAt.y > 500. ? mix(.03, step(.9, hash12(cell + 7.)) * mix(.12, .42, hash12(cell.yx)), seen) : .8; // 500을 넘으면 불이 거의 꺼진 유리다
        float slab = band(fract(vAt.y / 4.) * 4., .5, 3.95, fw.y);
        vec3 lamp = mix(vec3(1., .82, .6), vec3(.86, .94, 1.), hash12(cell.yy + 3.));
        nightGlow = lamp * (on * slab * mix(.5, 1.1, noise(vAt * vec2(.9, 1.7))) * .55 + .012) * line * vFlood.r + paint * vec3(.15, .17, .19) * line * mix(vAt.y > 500. ? .62 : .55, vAt.y > 500. ? 1.45 : 1.3, hash12(floor(vAt / vec2(1.5, 2.)))) * vFlood.r * .5;
        vec3 eye_ = normalize(vNightPosition - cameraPosition), away = reflect(eye_, normalize(nightNormal + (hash32(floor(vAt / vec2(1.5, 2.))) - .5) * .05));
        // 아래를 보는 유리에는 어두운 광장이, 위를 보는 유리에는 저녁 하늘이 비친다
        nightGlow += mix(vec3(.02, .022, .028), duskSky(away), smoothstep(-.05, .22, away.y)) * mix(vec3(.6, 1., .95), vec3(1.), .4) * (.14 + .86 * pow(1. - saturate(-dot(eye_, nightNormal)), 5.)) * line; // 꺼진 칸도 하늘을 받아 초록빛 유리로 읽힌다
        paint = mix(vec3(.22, .24, .25), paint * .12, line);
        nightRoughness = .12;
      } else if (vKind > 10.5) { // 돌벽에 세로로 긴 창이 줄지은 관청
        // 아래층은 거친 돌에 낮은 창, 그 위 세 층은 벽기둥 사이의 높은 창 하나로 이어지고 층마다 돌판이 가른다
        bool base = vAt.y < 4.8;
        float storey = 4.1, up = vAt.y - 5.4, row = base ? 0. : 1. + floor(up / storey);
        vec2 q = vec2(fract(vAt.x / 3.2) * 3.2 - 1.6, base ? vAt.y : fract(up / storey) * storey);
        float tall = base ? band(q.y, 1.5, 3.9, fw.y) : step(0., up) * step(up, storey * 3.) * band(q.y, .42, storey, fw.y);
        float hole = band(q.x, -.72, .72, fw.x) * tall;
        float spandrel = band(q.x, -.72, .72, fw.x) * step(0., up) * step(up, storey * 3.) * (1. - tall);
        // 유리는 벽에서 .35m 들어가 있다. 비스듬히 보면 옆벽과 윗벽의 돌이 보인다
        vec3 look = normalize(vNightPosition - cameraPosition), T = normalize(vec3(nightNormal.z, 0., -nightNormal.x) + 1e-5);
        float side = dFdx(vAt.x) * dot(dFdx(vNightPosition), T) + dFdy(vAt.x) * dot(dFdy(vNightPosition), T) < 0. ? -1. : 1., into = max(-dot(look, nightNormal), .12);
        vec2 deep = q + vec2(dot(look, T) * side, look.y) / into * .35;
        float low = base ? 1.5 : .42, high = base ? 3.9 : storey, near = clamp(1.6 - fw.x * 5., 0., 1.);
        float pane = mix(1., band(deep.x, -.70, .70, fw.x) * band(deep.y, low, high - .02, fw.y), near);
        q = mix(q, deep, near);
        // 창살: 가운데 기둥과 가로살 셋, 바깥 틀. 짙은 청동색이다
        float bars = band(abs(q.x), .045, .62, fw.x) * band(mod(q.y - low, (high - low) / 3.), .05, (high - low) / 3. - .02, fw.y);
        float pier = band(abs(q.x), 1.0, 1.6, fw.x) * (base ? 0. : 1.);
        vec3 pick = hash32(vec2(floor(vAt.x / 3.2), row + 5.));
        float on = pick.x < .45 ? mix(.02, .10, pick.y) : mix(.35, 1.25, pick.y);
        vec2 s = masonry(vAt, base ? vec2(1.4, .7) : vec2(1.1, .55), base ? .03 : .01, fw);
        paint *= mix(.72, 1., s.x) * mix(.9, 1.06, s.y) * mix(.88, 1.06, grain) * (1. + .22 * pier - .28 * spandrel);
        // 방: 위쪽 천장등이 밝고 아래로 책장이 어둡다. 몇 칸은 블라인드를 내렸다
        float up_ = (q.y - low) / (high - low), blind = step(1. - .55 * pick.z, up_) * step(.55, pick.z);
        vec3 room = mix(vec3(1., .74, .46), vec3(1., .90, .74), pick.z) * mix(mix(.10, .52, smoothstep(.15, .95, up_)) * mix(.7, 1.2, noise(vAt * vec2(2.3, 1.1) + pick.xy * 9.)), .24, blind);
        // 아래에서 비추는 조명: 층띠 위에 놓은 등이 벽기둥마다 위로 벌어지는 빛을 올린다
        float h = vAt.y - (base ? .2 : 4.9), beam = (1.6 - abs(fract(vAt.x / 3.2) * 3.2 - 1.6)) / (.42 + .10 * h);
        vec3 wash = vec3(1., .74, .46) * step(0., h) * exp(-h / (base ? 2.2 : 5.5)) * (.18 + exp(-beam * beam)) * (base ? .55 : 1.15);
        nightGlow = paint * wash * (1. - hole);
        nightGlow = mix(nightGlow, paint * (.10 + .35 * wash), hole * (1. - pane));                 // 창 둘레의 돌
        nightGlow += room * hole * pane * bars * on;
        paint = mix(paint, mix(vec3(.05, .042, .035), vec3(.02, .024, .03), bars), hole * pane);
        paint *= mix(1., .45, hole * (1. - pane));
        nightGlow += duskSky(reflect(look, nightNormal)) * hole * pane * bars * (.05 + .6 * pow(1. - into, 5.));
        nightRoughness = mix(.8, .15, hole * pane);
      } else { // 불 켜진 유리문
        vec2 q = vAt / vec2(1.4, 2.6);
        float line = band(fract(q.x) * 1.4, .05, 1.35, fw.x) * band(fract(q.y) * 2.6, .04, 2.56, fw.y);
        nightGlow = paint * vFlood.r * .45 * line * mix(.7, 1.15, noise(vAt * .7));
        paint = mix(vec3(.05), vec3(.02), line);
        nightRoughness = .1;
      }
      if ((vKind < 1.5 || vKind > 4.5 && vKind < 5.5 || vKind > 6.5 && vKind < 8.5 || vKind > 13.5 && vKind < 14.5) && nightRoughness > .1 && length(fwidth(vNightPosition)) < .12) {
        // 돌과 칠한 벽: 쪼아 낸 결과 알갱이. 선 면의 위쪽에서 빗물이 흘러내려 군데군데 젖어 있다
        vec3 n = nightNormal, side = abs(n), T = side.y > .7 ? vec3(1., 0., 0.) : normalize(vec3(n.z, 0., -n.x)), up = side.y > .7 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
        vec2 at = vec2(dot(vNightPosition, T), dot(vNightPosition, up)), tilt;
        vec4 skin = wallFinish(0., at, vec2(0.), vec2(1.), vec2(length(fwidth(vNightPosition)) * .7), tilt);
        float run = side.y > .7 ? 0. : wetRun(at, 9., 0.) * .7;
        paint *= skin.rgb * clamp(1. + tilt.x * .7 + tilt.y * 1.3, .4, 1.6) * (1. - .30 * run);
        nightRoughness = mix(nightRoughness, .24, run * .8);
        nightNormal = normalize(n + T * tilt.x + up * tilt.y);
      }
      diffuseColor.rgb = paint;`,light:`reflectedLight.indirectDiffuse += BRDF_Lambert(material.diffuseColor) * ((vKind > 9.5 && vKind < 12.5 && abs(vKind - 11.) > .5 ? vec3(0.) : vFlood) + cityGlow(vNightPosition, nightNormal) * air) * nightShade;`}),r=[],i=[];t.traverse(e=>{e instanceof ws&&!e.userData.lamps&&(e.material=n,e.name.startsWith(`stream`)?r.push(e):e.layers.enable(1),e.name.startsWith(`front_`)&&i.push(e))});for(let e of r){let n=new es;n.position.copy(e.position),e.position.set(0,0,0),t.add(n.addLevel(e).addLevel(new oi,330))}t.updateMatrixWorld();for(let e of i){e.geometry.computeBoundingSphere();let{center:n,radius:r}=e.geometry.boundingSphere.clone().applyMatrix4(e.matrixWorld),i=new es;i.position.copy(n),i.layers.enable(1),e.position.sub(n),t.add(i.addLevel(e).addLevel(new oi,r+300))}return await cC(t),t.name=`landmarks`,t}var uC={shibuya:`
        vec2 at = d.xz / (up + .16) * 1.5 + uTime * .004;
        float cloud = fbm(at + fbm(at * .7) * .8);
        vec3 zenith = vec3(.011, .013, .024), low = vec3(.085, .064, .068), lit = vec3(.07, .06, .074);
        vec3 color = mix(low, zenith, smoothstep(0., .62, up));
        color += lit * smoothstep(.38, .78, cloud) * mix(1., .28, smoothstep(.1, .8, up));`,gwanghwamun:`
        vec3 color = duskSky(d);
        vec2 at = d.xz / (up + .07);
        // 옆으로 길게 늘어진 층구름. 아랫면이 노을을 받고 위쪽은 하늘보다 조금 어둡다.
        float streak = fbm(vec2(at.x * .16 + at.y * .1, at.y * .5 - at.x * .28) + fbm(at * .12) * 1.4 + uTime * .001);
        float veil = smoothstep(.44, .70, streak) * smoothstep(.05, .16, up) * smoothstep(.6, .12, up), hem = veil * (1. - veil) * 4.;
        float west = pow(clamp(.5 - .5 * d.x / max(length(d.xz), 1e-4), 0., 1.), 2.);
        // 머리 위를 덮은 두꺼운 비구름. 아랫면이 울퉁불퉁하고, 지평선 쪽의 터진 틈에 가까울수록 노을을 받는다
        vec2 over = d.xz / (up + .22) * .9 + uTime * .003;
        float lump = fbm(over + fbm(over * .6 + 4.) * 1.1), cover = smoothstep(.10, .34, up + (lump - .5) * .22);
        vec3 belly = mix(vec3(.020, .036, .062), vec3(.105, .150, .215), smoothstep(.30, .72, lump)) + vec3(.16, .085, .06) * west * smoothstep(.55, .10, up) * smoothstep(.35, .75, lump);
        color = mix(color, belly, cover * .86);
        color = color * mix(vec3(1.), mix(vec3(.80, .82, .86), vec3(.62, .60, .68), west), veil) + mix(vec3(.008, .010, .014), vec3(.13, .062, .036), west) * hem * smoothstep(.45, .05, up);`},dC={shibuya:[`.022, .019, .02`,`.05, .036, .028`],gwanghwamun:[`.018, .019, .023`,`.045, .042, .043`]},fC=[`building_wall`,`bridge`],pC={key:`car-paint`,street:.16,vertexHead:`varying vec3 vBody;`,vertexMain:`vBody = mat3(modelMatrix) * transformed;`,fragmentHead:`
    varying vec3 vBody;
    const float STREET = 5.;
    vec3 getIBLRadiance(const in vec3 viewDir, const in vec3 normal, const in float roughness);
    /** 지평선 아래로는 젖은 노면이 되비춘 거리가 보인다. */
    vec3 streetGlow(vec3 d, float roughness) {
      float down = smoothstep(.05, -.08, d.y);
      vec3 v = normalize((viewMatrix * vec4(d.x, abs(d.y) * mix(1., .75, down) + .03 * down, d.z, 0.)).xyz);
      return getIBLRadiance(v, v, mix(roughness, max(roughness, .2), down)) * mix(1., .85 * smoothstep(-1., -.5, d.y), down);
    }`,surface:`
    vec3 film = vec3(noise(vec2(vBody.x + vBody.z, vBody.y * .35) * 11.), noise(vBody.yx * 5. + 9.), noise(vec2(vBody.z - vBody.x, vBody.y * .35) * 11. + 5.)) - .5;
    nightNormal = normalize(nightNormal + film * .035);
    metalnessFactor = .92; nightRoughness = .27;`,light:`
    {
      vec3 bounce = normalize(vBody * vec3(.6, 1., .6) - vec3(0., 1.9, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * STREET);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      // 이음새의 접힌 모서리는 한 화소보다 좁아, 간판을 그대로 비추면 흰 점으로 깜빡인다. 법선이 급히 꺾이는 곳은 흐리고 어둡게 한다.
      float fold = smoothstep(.08, .5, length(fwidth(vNightNormal)));
      vec3 base = mix(streetGlow(bounce, .36), streetGlow(bounce, .7), .5);
      // 바탕 반사는 도장 색으로 물든다. 거리의 빛깔이 도장 색을 덮지 않도록 밝기 위주로 받는다.
      float glow = dot(base, vec3(.3, .5, .2));
      base = mix(vec3(glow), base, .3) * mix(.95, 2., smoothstep(.02, .5, glow));
      // 금속 안료는 마주 보는 면이 밝고 비스듬한 면이 어둡다. 은색이 흰색으로 날아가지 않도록 밝은 무채색은 낮춘다.
      float pale = smoothstep(.3, .6, min(material.diffuseColor.r, min(material.diffuseColor.g, material.diffuseColor.b)));
      reflectedLight.indirectSpecular = (base + .06) * mix(1., 1.95, facing) * mix(1., .72, pale) * material.diffuseColor * nightShade * mix(1., .45, fold);
      #ifdef USE_CLEARCOAT
        // 색이 섞이지 않은 반사는 클리어코트만 낸다. 간판처럼 밝은 것만 비치고 나머지는 도장 색에 묻힌다.
        vec3 coat = streetGlow(bounce, mix(.06, .6, fold));
        clearcoatSpecularIndirect = coat * (.04 + .96 * pow(1. - facing, 5.)) * mix(1., 3., smoothstep(.15, 1.2, dot(coat, vec3(.3, .5, .2)))) * nightShade * mix(1., .3, fold);
      #endif
    }`},mC={...pC,key:`car-paint-seoul`,vertexHead:`varying vec3 vBody;
varying vec3 vShell;`,vertexMain:`vBody = mat3(modelMatrix) * transformed; vShell = transformed * length(modelMatrix[0].xyz);`,surface:`${pC.surface}
    float mist = smoothstep(.62, .18, vBody.y) * (.35 + .65 * noise(vec2(vBody.x + vBody.z, vBody.y * 2.) * 6.));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .070, .064), .40 * mist);
    nightRoughness = mix(nightRoughness, .6, mist);
    // 빗방울이 맺힌 윗면. 방울마다 둘레의 빛을 볼록하게 모은다. 화소보다 작아지면 사라진다
    float close = clamp(1.6 - length(fwidth(vShell)) * 34., 0., 1.) * uRain * smoothstep(.1, .6, nightNormal.y + .25);
    if (close > 0.) {
      vec3 side = abs(normalize(cross(dFdx(vShell), dFdy(vShell))));
      vec2 at = side.y > .6 ? vShell.xz : side.x > side.z ? vShell.zy : vShell.xy;
      for (int i = 0; i < 2; i++) {
        vec2 q = at / (i == 0 ? .031 : .019) + float(i) * 7.7, cell = floor(q);
        vec3 r = hash32(cell + float(i) * 13.);
        vec2 off = fract(q) - .5 - (r.xy - .5) * .5;
        float wide = .14 + .20 * r.z, rim = length(off) / wide;
        if (rim < 1. && r.x + r.y > .75) nightNormal = normalize(nightNormal + vec3(off.x, 0., off.y) / wide * close * .5);
      }
    }`,fragmentHead:`varying vec3 vShell;
`+pC.fragmentHead.replace(`return getIBLRadiance`,`float wide = .13 + .4 * roughness, rise = (abs(d.y) - .2) / wide;
      float lamps = pow(max(.5 + .5 * cos(atan(d.z, d.x + 1e-5) * 6. + (vNightPosition.x + vNightPosition.z) * .2244), 1e-4), mix(5., 1., min(roughness * 2., 1.)));
      vec3 row = vec3(1., .86, .68) * exp(-rise * rise) * (.08 + .2 * lamps) * mix(1., .55, down);
      return row + getIBLRadiance`),light:pC.light.replace(`mix(streetGlow(bounce, .36), streetGlow(bounce, .7), .5)`,`mix(streetGlow(bounce, .2), streetGlow(bounce, .6), .55)`).replace(`mix(vec3(glow), base, .3) * mix(.95, 2., smoothstep(.02, .5, glow))`,`mix(vec3(glow), base, .62) * mix(.95, 1.55, smoothstep(.03, .55, glow))`).replace(`(base + .06)`,`(base * 1.3 + .016)`).replace(`mix(.06, .6, fold)`,`mix(.06, .6, max(fold, mist))`).replace(`(.04 + .96 * pow(1. - facing, 5.)) * mix(1., 3., smoothstep(.15, 1.2`,`(.075 + .925 * pow(1. - facing, 4.)) * mix(1.15, 2.2, smoothstep(.15, 1.2`)},hC={...mC,key:`car-glass-seoul`,surface:`nightRoughness = .05;`,light:`
    {
      vec3 bounce = normalize(vBody * vec3(1.5, 1., 1.) - vec3(0., 1.6, 0.) + reflect(normalize(vNightPosition - cameraPosition), nightNormal) * 3.2);
      float facing = saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
      reflectedLight.indirectSpecular = streetGlow(bounce, .07) * (.13 + .87 * pow(1. - facing, 4.)) * nightShade;
    }`},gC={key:`car-tire`,vertexHead:`varying vec3 vAxle;
varying float vAcross;`,vertexMain:`vAxle = normalize(modelMatrix[0].xyz); vAcross = dot((modelMatrix * vec4(transformed, 1.)).xyz - modelMatrix[3].xyz, vAxle);`,fragmentHead:`varying vec3 vAxle;
varying float vAcross;
float tireEdge;`,surface:`
    float sideways = abs(dot(nightNormal, normalize(vAxle)));
    float tread = 1. - smoothstep(.35, .6, sideways);
    float groove = abs(fract(vAcross / .052) - .5) * .052, soft = fwidth(vAcross) * .7 + .001;
    tireEdge = tread * smoothstep(.005, .005 + soft, groove) * (1. - smoothstep(.009, .009 + soft, groove)) * .5
      + smoothstep(.3, .5, sideways) * (1. - smoothstep(.55, .8, sideways));
    diffuseColor.rgb *= 1. - .7 * tread * (1. - smoothstep(.005, .005 + soft, groove));
    nightRoughness = .75;`,light:`
    reflectedLight.indirectSpecular *= .35;
    reflectedLight.indirectDiffuse += (material.diffuseColor * .4 + .027 * tireEdge) * (vec3(.62, .58, .62) + streetIrradiance(vNightPosition, nightNormal) * .12);`},_C=function(e){let t=new URLSearchParams(e),n=(e,n)=>{let r=t.get(e);if(r===null)return null;let i=r.split(`,`).map(e=>e.trim()===``?NaN:Number(e));if(i.length!==n||!i.every(Number.isFinite))throw Error(`URL 매개변수 ${e}에는 숫자 ${n}개가 필요합니다: "${r}"`);return i},r=(e,n)=>{let r=t.get(e);if(r===null)return n;if(r!==`0`&&r!==`1`)throw Error(`URL 매개변수 ${e}은 0 또는 1이어야 합니다: "${r}"`);return r===`1`},i=n(`seed`,1)?.[0]??1;if(!Number.isSafeInteger(i)||i<0)throw Error(`URL 매개변수 seed는 0 이상의 정수여야 합니다: "${i}"`);let a=n(`time`,1)?.[0]??null;if(a!==null&&a<0)throw Error(`URL 매개변수 time은 0 이상이어야 합니다: "${a}"`);let o=t.get(`vehicle`)??`ioniq5n`;if(!Object.hasOwn(by,o))throw Error(`URL 매개변수 vehicle은 ${Object.keys(by).join(`, `)} 중 하나여야 합니다: "${o}"`);let s=t.get(`color`)??`c8ccd0`;if(!/^[0-9a-f]{6}$/.test(s))throw Error(`URL 매개변수 color는 # 없는 소문자 16진수 여섯 자리여야 합니다: "${s}"`);let c=r(`start`,!1),l=r(`hud`,!0),u=t.get(`course`)??(c||a!==null||!l?`shibuya`:null);if(u!==null&&!S2.includes(u))throw Error(`URL 매개변수 course는 ${S2.join(`, `)} 중 하나여야 합니다: "${u}"`);let d=n(`camera`,6);return{seed:i,time:a,camera:d&&{position:{x:d[0],y:d[1],z:d[2]},target:{x:d[3],y:d[4],z:d[5]}},start:c,autopilot:r(`autopilot`,!1),vehicle:o,color:`#${s}`,course:u,hud:l,qa:r(`qa`,!1)}}(location.search),vC=document.querySelector(`#ui`);vC.hidden=!_C.hud;var yC=e=>e instanceof Error?e.message:String(e),bC=({model:e,color:t})=>void p7.load(e,t).catch(()=>{}),xC=function(){let e=null,{muted:t,volume:n}=function(){try{let{muted:e,volume:t}=JSON.parse(sessionStorage.getItem(g2)??`{}`);return{muted:e===!0,volume:typeof t==`number`?Math.min(1,Math.max(0,t)):.8}}catch{return{muted:!1,volume:.8}}}(),r=null,i=null,a=null,o=!1,s;if(`setSinkId`in AudioContext.prototype){r=new AudioContext({sinkId:{type:`none`}});let e=r;e.setSinkId(``).catch(()=>{e.close(),clearInterval(s),r=null,i=null,a=null,navigator.userActivation.hasBeenActive&&p()})}let c=()=>i?.setLevel(t?0:n*n),l=()=>{c();try{sessionStorage.setItem(g2,JSON.stringify({muted:t,volume:n}))}catch{}},u=()=>document.hidden?null:a,d=()=>e&&(e.state.phase===`countdown`||e.state.phase===`racing`)?`race`:`menu`;function f(){!a&&i&&e&&o&&(a=h2(r,e.course,e.courseId,i))}function p(){if(r??=new AudioContext,!i){let e=i=Ev(r);c(),e.music.update(d()),s=setInterval(()=>e.music.update(d()),100)}f(),r.state!==`running`&&!document.hidden&&r.resume()}let m=()=>{(!navigator.userActivation||navigator.userActivation.isActive)&&p()};for(let e of[`pointerdown`,`pointerup`,`keydown`,`touchend`])addEventListener(e,m,{capture:!0});return document.addEventListener(`visibilitychange`,()=>{i&&r&&(document.hidden?r.suspend():r.resume())}),{get muted(){return t},get volume(){return n},setMuted(e){t=e,l()},setVolume(e){n=Math.min(1,Math.max(0,e)),l()},update(){e&&r?.state===`running`&&a?.frame(e.state)},attach(t){e=t;let{state:n,events:r}=t;r.on(`phase`,({phase:e})=>{(e===`menu`||e===`countdown`)&&a?.stopShots()}),r.on(`countdown`,({count:e})=>u()?.countdown(e)),r.on(`collision`,e=>u()?.collision(n,e)),r.on(`lap`,({vehicle:e,lap:t})=>{e===n.playerIndex&&t<n.totalLaps&&u()?.lap()}),r.on(`finish`,({vehicle:e})=>{e===n.playerIndex&&u()?.finish()}),r.on(`respawn`,({vehicle:e})=>{e===n.playerIndex&&u()?.respawn()});let i=()=>{if(!m2())return void setTimeout(i);o=!0,f()};setTimeout(i)}}}(),SC=_C.course??function(e,t){let n=e.querySelector(`.loading-route`),r=document.createElement(`main`);r.className=`chooser`,r.dataset.screen=`course`,r.innerHTML=`
    <header>
      <h1>OPUS RACE</h1>
      <p class="steps"><b aria-current="step">1 코스</b><span>2 차량</span></p>
    </header>
    <h2>코스를 고르세요</h2>
    <div class="cards">
      ${S2.map(e=>{let{shot:t,km:r,intro:i}=w8[e];return`<button type="button" class="card" data-id="${e}"><img src="${t}" alt="">
          <span><b>${n.dataset[e]}</b><em>${r}km</em><small>${i}</small></span></button>`}).join(``)}
    </div>`;let i=s8(t);r.querySelector(`header`).append(i.element),e.append(r),e.querySelector(`[data-screen="loading"]`).classList.add(`done`);let a=[...r.querySelectorAll(`.card`)];return a[0].focus({preventScroll:!0}),new Promise(e=>{let r=new AbortController;addEventListener(`keydown`,e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;e.code===`KeyM`&&!e.repeat&&(t.setMuted(!t.muted),i.update());let n={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.code];if(n===void 0)return;e.preventDefault();let r=a.indexOf(document.activeElement);a[r<0?0:Math.min(a.length-1,Math.max(0,r+n))].focus()},{signal:r.signal});for(let t of a)t.addEventListener(`click`,()=>{r.abort();let i=t.dataset.id;document.documentElement.dataset.course=i,document.documentElement.dataset.entry=`car`,n.textContent=n.dataset[i],t.setAttribute(`aria-busy`,`true`),new Image().src=d8(i,new URLSearchParams(location.search).get(`vehicle`)??`ioniq5n`),e(i)},{signal:r.signal})})}(vC,xC),CC=new nv({canvas:document.querySelector(`#view`),antialias:!1});CC.setAnimationLoop(()=>xC.update()),bC({model:_C.vehicle,color:_C.color});var wC=await SC,TC=await async function(e=`shibuya`){return(await sy(C2(e,`course.json`))).json()}(wC).catch(e=>{throw E8(vC,yC(e)),e}),EC=new e4(TC),ew=y4[wC],tw=new _2,nw=new _2,rw=new n8({course:TC,track:EC,seed:_C.seed,selection:{model:_C.vehicle,color:_C.color},events:tw,commands:nw,playerInput:_C.autopilot?null:function(e){let t=new Set;addEventListener(`keydown`,n=>{n.metaKey||n.ctrlKey||n.altKey||(n.code===`KeyR`&&!n.repeat&&e.emit(`respawn`),e3.has(n.code)&&(function(e,t){return e instanceof Element?t===`Space`?e.closest(`button, input, select, a`)!==null:t.startsWith(`Arrow`)&&e.closest(`input, select`)!==null:!1}(n.target,n.code)||(n.preventDefault(),t.add(n.code))))}),addEventListener(`keyup`,e=>t.delete(e.code)),addEventListener(`blur`,()=>t.clear());let n=T4;e.on(`touchInput`,e=>n=e);let r=()=>n=T4;return e.on(`setPaused`,r),e.on(`start`,r),e.on(`restart`,r),e.on(`exitToMenu`,r),{sample:()=>{var e=[function(e){let t=t=>+!!t.some(t=>e.has(t));return{throttle:t(E4.throttle),brake:t(E4.brake),steer:t(E4.left)-t(E4.right),handbrake:t(E4.handbrake)===1}}(t),function(e){let t=e.find(e=>e?.connected&&e.mapping===`standard`);if(!t)return T4;let n=t.axes[0],r=Q((Math.abs(n)-.12)/.88,0,1);return{throttle:t.buttons[7].value,brake:t.buttons[6].value,steer:-Math.sign(n)*r**1.6+t.buttons[14].value-t.buttons[15].value,handbrake:t.buttons[0].pressed}}(navigator.getGamepads()),n];return{throttle:Math.max(...e.map(e=>e.throttle)),brake:Math.max(...e.map(e=>e.brake)),steer:Q(e.reduce((e,t)=>e+t.steer,0),-1,1),handbrake:e.some(e=>e.handbrake)}}}}(nw),menuSlot:ew,ready:()=>Sw.ready}),{state:iw}=rw;iw.loadProgress=0;var aw=iw.vehicles[iw.playerIndex];nw.on(`changeCourse`,()=>{iw.phase===`menu`&&(location.search=w2(location.search,iw.selection))}),nw.on(`selectVehicle`,e=>{iw.loadProgress<1&&bC(e)});var ow={state:iw,courseId:wC,course:TC,events:tw,commands:nw};xC.attach(ow);var sw=function(e,t,n){let{state:r}=e,i=t.querySelector(`[data-screen="loading"]`),a=i.querySelector(`[role="progressbar"]`),o=a.querySelector(`i`),s=i.querySelector(`.loading-percent`);t.querySelector(`[data-screen="course"]`)?.remove();let c=document.documentElement.dataset.entry===`direct`,l=x8(e,t,n,c),u=function(e,t,n){let{state:r,course:i,courseId:a,events:o,commands:s}=e,c=document.createElement(`div`);c.className=`hud`,c.dataset.screen=`hud`,c.hidden=!0,c.innerHTML=`
  <div class="hud-place plate">
    <p><span class="label">순위</span> <b data-hud="rank"></b><small data-hud="cars"></small></p>
    <p><span class="label">랩</span> <b data-hud="lap"></b><small data-hud="laps"></small></p>
  </div>
  <canvas class="minimap plate" width="400" height="400" role="img" aria-label="코스 지도"></canvas>
  <p class="street"><b data-hud="street-ko"></b><span data-hud="street"></span></p>
  <div class="hud-time plate">
    <p><span class="label">현재 랩</span> <b data-hud="time"></b></p>
    <p><span class="label">최고 랩</span> <b data-hud="best"></b></p>
  </div>
  <div class="hud-tools">
    <button type="button" class="pause-button" aria-label="일시정지"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>
  </div>
  <p class="speed plate"><b data-hud="speed"></b><span>km/h</span></p>
  <div class="notices">
    <p class="wrong-way" role="alert" hidden>역주행! 돌아가세요</p>
    <p class="lap-notice" role="status" hidden></p>
  </div>
`;let l=document.createElement(`p`);l.className=`countdown`,l.dataset.screen=`countdown`,l.setAttribute(`role`,`status`),l.hidden=!0,t.append(c,l);let u=e=>c.querySelector(e),d=e=>u(`[data-hud="${e}"]`),f=u(`.street`);d(`street`).lang=a===`gwanghwamun`?`en`:`ja`;let p=u(`.wrong-way`),m=u(`.lap-notice`),h=u(`.hud-tools`),g=s8(n);h.prepend(g.element),u(`.pause-button`).addEventListener(`click`,()=>s.emit(`setPaused`,{paused:!0})),h.addEventListener(`click`,()=>document.activeElement?.blur()),h.addEventListener(`touchend`,e=>{if(!e.cancelable)return;let t=e.target.closest(`button`),{clientX:n,clientY:r}=e.changedTouches[0];e.preventDefault(),t&&t.contains(document.elementFromPoint(n,r))&&t.click()});let _=function(e,t){let n=document.createElement(`div`);n.className=`touch`,n.innerHTML=`
  <div class="touch-steer">
    <button type="button" data-touch="left" aria-label="왼쪽">◀</button>
    <button type="button" data-touch="right" aria-label="오른쪽">▶</button>
  </div>
  <div class="touch-pedals">
    <button type="button" data-touch="respawn">복귀</button>
    <button type="button" data-touch="handbrake">핸드<br>브레이크</button>
    <button type="button" data-touch="brake">제동</button>
    <button type="button" data-touch="throttle">가속</button>
  </div>
`,t.append(n);let r=new Map,i=``,a=({clientX:e,clientY:t})=>document.elementFromPoint(e,t)?.closest(`[data-touch]`)??null;function o(){let t=new Set([...r.values()].map(e=>e?.dataset.touch));for(let e of n.querySelectorAll(`[data-touch]`))e.classList.toggle(`down`,t.has(e.dataset.touch));let a={throttle:+!!t.has(`throttle`),brake:+!!t.has(`brake`),steer:+!!t.has(`left`)-!!t.has(`right`),handbrake:t.has(`handbrake`)},o=JSON.stringify(a);o!==i&&(i=o,e.emit(`touchInput`,a))}function s(){r.size!==0&&(r.clear(),o())}n.addEventListener(`pointerdown`,t=>{let n=a(t);if(n){if(t.preventDefault(),n.dataset.touch===`respawn`)return e.emit(`respawn`);r.set(t.pointerId,n),o()}}),n.addEventListener(`pointermove`,e=>{if(!r.has(e.pointerId))return;let t=a(e);r.set(e.pointerId,t?.dataset.touch===`respawn`?null:t),o()});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,e=>{r.delete(e.pointerId)&&o()});return addEventListener(`blur`,s),n.addEventListener(`contextmenu`,e=>e.preventDefault()),{update:e=>{e||s()}}}(s,c),v=matchMedia(`(prefers-reduced-motion: reduce)`),y=(e,t)=>{v.matches||e.animate([{transform:t,opacity:0},{transform:`none`,opacity:1}],{duration:280,easing:`ease-out`})},b=i.centerline.map(e=>e.x),x=i.centerline.map(e=>e.z),S=Math.min(...b),C=Math.min(...x),w=Math.max(...b)-S,T=Math.max(...x)-C,E=348/Math.max(w,T),D=e=>(400-w*E)/2+(e-S)*E,O=e=>(400-T*E)/2+(e-C)*E,k=document.createElement(`canvas`);k.width=k.height=400;let A=k.getContext(`2d`);A.lineJoin=`round`,A.strokeStyle=`#8b96a8`,A.lineWidth=16,A.beginPath();for(let e of i.centerline)A.lineTo(D(e.x),O(e.z));A.closePath(),A.stroke();let[j,ee]=i.centerline;A.translate(D(j.x),O(j.z)),A.rotate(Math.atan2(ee.z-j.z,ee.x-j.x)),A.fillStyle=`#fff`,A.fillRect(-4,-20,8,40);let M=u(`.minimap`).getContext(`2d`),N=3,te=``,P=-1,F=0;return o.on(`countdown`,e=>N=e.count),o.on(`phase`,({phase:e})=>{e===`countdown`&&(F=0,P=-1)}),o.on(`lap`,({vehicle:e,lap:t,lapTime:n})=>{e!==r.playerIndex||t>=r.totalLaps||(m.textContent=[`${t}랩 완료`,a8(n),t===r.totalLaps-1&&`마지막 랩`].filter(Boolean).join(` · `),F=r.time+3.5,y(m,`translateY(-12px)`))}),()=>{let e=r.phase===`countdown`||r.phase===`racing`;c.hidden=!e||r.paused;let t=r.phase===`countdown`?String(N):r.phase===`racing`&&r.raceTime<1?`출발`:``;if(l.hidden=!t||r.paused,t!==te&&(te=t,l.textContent=t,l.classList.toggle(`go`,t===`출발`),t&&y(l,`scale(1.5)`)),_.update(!c.hidden),c.hidden)return;g.update();let n=r.vehicles[r.playerIndex];o8(d(`rank`),String(n.rank)),o8(d(`cars`),`/${r.vehicles.length}`),o8(d(`lap`),String(Math.min(Math.max(n.lap,1),r.totalLaps))),o8(d(`laps`),`/${r.totalLaps}`),o8(d(`time`),a8(r.phase===`racing`?r.raceTime-n.lapStart:0)),o8(d(`best`),n.bestLap===null?`-:--.--`:a8(n.bestLap)),o8(d(`speed`),String(Math.round(Math.abs(n.speed)*3.6)));let a=(n.progress%i.length+i.length)%i.length,o=i.streets.findLastIndex(e=>e.s<=a);o<0&&(o=i.streets.length-1);let{name:s,nameKo:u}=i.streets[o];if((P<0||i.streets[P].name!==s)&&(o8(d(`street-ko`),u),o8(d(`street`),s===u?``:s),!v.matches)){let e={transform:`scale(${getComputedStyle(f).getPropertyValue(`--pop`)||1.4})`};f.animate([{transform:`none`},{...e,offset:.1},{...e,offset:.8},{transform:`none`}],2400)}P=o,p.hidden=!n.wrongWay,m.hidden=r.time>=F||n.wrongWay,function(){M.clearRect(0,0,400,400),M.drawImage(k,0,0),M.lineWidth=6;for(let e of r.vehicles)e.index!==r.playerIndex&&(M.beginPath(),M.arc(D(e.position.x),O(e.position.z),13,0,Math.PI*2),M.fillStyle=e.color,M.strokeStyle=`#fff`,M.fill(),M.stroke());let e=r.vehicles[r.playerIndex],t=e.orientation,n=Math.atan2(2*(t.x*t.z+t.w*t.y),1-2*(t.x*t.x+t.y*t.y));M.save(),M.translate(D(e.position.x),O(e.position.z)),M.rotate(-n),M.beginPath(),M.moveTo(0,-32),M.lineTo(22,22),M.lineTo(0,11),M.lineTo(-22,22),M.closePath(),M.fillStyle=`#ffcb1f`,M.strokeStyle=`#05070c`,M.lineWidth=7,M.stroke(),M.fill(),M.restore()}()}}(e,t,n),d=C8(e,t,n);T8(e,n);let f=-1,p=!1;return()=>{if(r.loadError!==null)E8(t,r.loadError);else{let e=Math.floor(r.loadProgress*100);e!==f&&(f=e,o.style.transform=`scaleX(${r.loadProgress})`,s.textContent=`${e}%`,a.setAttribute(`aria-valuenow`,String(e)));let t=r.loadProgress===1;p=r.phase===`menu`&&(c&&!t||r.startPending&&(!t||p)),i.classList.toggle(`done`,!p),p&&delete document.documentElement.dataset.entry}l(p),u(),d(),document.activeElement?.closest(`[data-screen][hidden]`)&&document.activeElement.blur()}}(ow,vC,xC),cw=()=>{sw(),xC.update()};CC.setAnimationLoop(cw);var lw=new ap(60,1,.1,3e3);_C.camera&&(lw.position.copy(_C.camera.position),lw.lookAt(_C.camera.target.x,_C.camera.target.y,_C.camera.target.z));var uw=()=>{},dw=e=>{};if(_C.qa){let e={ready:new Promise((e,t)=>{uw=e,dw=t}),read:()=>structuredClone(iw),viewAt:async function(e){if(iw.loadProgress<1||iw.phase!==`menu`)throw Error(`viewAt은 다 읽은 뒤 메뉴에서만 쓸 수 있습니다`);await Sw.whenReady(),CC.setAnimationLoop(null);let t=EC.directionAt(e),n={position:EC.pointAt(e),yaw:Math.atan2(-t.x,-t.z)};Object.assign(aw,r8(TC,EC,{model:aw.model,color:aw.color},aw.index,n)),iw.time=0,sT=!1,Cw=new u4(aw,EC),Tw=Ew=ww(),cT(1),pw.render(0)}};window.__qa=e}var fw=e=>{iw.loadError=yC(e),dw(e)},pw=await async function({renderer:e,camera:t,courseId:n,course:r,state:i,onProgress:a}){e.toneMapping=0,e.info.autoReset=!1,cy.dusk=n===`gwanghwamun`;let o=new gi;(function(e,t){iy=0,ay=ny[e],oy=t})(n,e=>a(e*.8));let[s,c,l,u]=await Promise.all([m7(n),s9(n),tC(n),n===`gwanghwamun`?Promise.all([nC(n),lC()]):null]),d=await oS(n,s,r),f=await TS(n,r,c.lettering,d);a(.82),await my(e);let p=[];s.root.traverse(e=>{if(!(e instanceof ws))return;let t=e.material.name;t in c&&(e.material=c[t]),fC.includes(t)&&e.layers.enable(1),t===`barrier`&&(e.visible=!1),[`road`,`carriageway`,`sidewalk`,`ground`,`lawn`,`far_ground`].includes(t)&&p.push(e)}),o.fog=new hi(u?`#7f8ea0`:`#1a151f`,.0011),o.background=null,o.add(s.root,f.root,function(e){let[t,n]=dC[e],r=new od({side:1,depthWrite:!1,fog:!1,uniforms:{uTime:uy.uTime},vertexShader:`varying vec3 vDirection;
      void main() { vDirection = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,fragmentShader:`
      varying vec3 vDirection;
      uniform float uTime;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      ${ly}
      float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
      void main() {
        vec3 d = normalize(vDirection);
        float up = max(d.y, 0.);
        ${uC[e]}
        // 지평선 아래는 환경맵에만 보인다. 젖은 노면의 어두운 빛이다.
        color = mix(color, vec3(${t}) + vec3(${n}) * exp(d.y * 5.), smoothstep(0., -.03, d.y));
        gl_FragColor = vec4(color, 1.);
      }`}),i=new ws(new wu(1,48,24),r);return i.name=`sky`,i.frustumCulled=!1,i.renderOrder=-10,i.layers.enable(1),i}(n),l),u&&o.add(...u),o.updateMatrixWorld(!0),await ES(e,r,p,f.lights,u&&{solid:[s.root,u[1]],contacts:f.contacts}),e.setClearColor(u?`#081424`:`#0c0a14`,1);for(let[t,n]of hy.entries())e.initTexture(n),a(.82+.06*(t+1)/hy.length),await my(e);if(u){let n=new nr(1,1),r=new ws(void 0,new os),i=new Set;u[1].traverse(e=>{e instanceof ws&&i.add(e.geometry)}),r.frustumCulled=!1;for(let a of i)r.geometry=a,e.setRenderTarget(n),e.render(r,t),await my(e);e.setRenderTarget(null),n.dispose(),r.material.dispose()}let m=await aC.bake(e,o,r,e=>f.update(e,0,null,1,90),e=>a(.88+.12*e));o.environment=m.texture,o.environmentIntensity=1;let h=new l9(r),g=new S7;u&&await g.prepare(e,()=>my(e));let _=function(){let e=py(new cd({transparent:!0,depthWrite:!1,roughness:1}),{key:`spray`,vertexHead:`attribute float aAlpha;
varying float vAlpha;
varying vec2 vPuff;`,vertexMain:`vAlpha = aAlpha; vPuff = uv - .5;`,fragmentHead:`varying float vAlpha;
varying vec2 vPuff;`,surface:`nightNormal = vec3(0., 1., 0.); diffuseColor = vec4(vec3(.34, .36, .39), vAlpha * smoothstep(.5, .0, length(vPuff)) * smoothstep(.1, .9, noise(vPuff * 7. + vNightPosition.xz * 3.)));`}),t=new Cu(1,1),n=new mc(new Float32Array(900),1);t.setAttribute(`aAlpha`,n);let r=new Sc(t,e,900);r.name=`spray`,r.frustumCulled=!1,r.renderOrder=5;let i=(e,t)=>Math.abs(Math.sin(e*12.9898+t*78.233)*43758.5453)%1,a=new K,o=new K,s=new un,c=new J;return{mesh:r,update(e,t,l){let u=Math.hypot(e.velocity.x,e.velocity.z),d=ln.smoothstep(u,6,32)+e.slip*.4;if(r.visible=d>.02,!r.visible)return;let f=by[e.model];s.copy(e.orientation);for(let p=0;p<900;p++){let m=t/.75+p/900,h=m%1*.75,g=Math.floor(m)%64,_=e=>i(p+g*900,e);a.set((p%2?.5:-.5)*f.trackWidth+(_(1)-.5)*.3,.05,f.wheelbase/2+.25).applyQuaternion(s);let v=1-Math.exp(-h*2.2),y=.45+_(2)*.35;a.x+=e.position.x-e.velocity.x*(h-v/2.2*y)+(_(3)-.5)*h*(1.2+u*.06),a.z+=e.position.z-e.velocity.z*(h-v/2.2*y)+(_(4)-.5)*h*(1.2+u*.06),a.y+=e.position.y+(1+_(5)*2)*d*h-2.4*h*h;let b=(.1+h*(1.6+_(6)*1.4))*(.6+d*.5);r.setMatrixAt(p,c.compose(a,l.quaternion,o.setScalar(b))),n.setX(p,(cy.dusk?.075:.048)*Math.min(d,1.2)*(1-h/.75)*Math.min(1,h*14)*ln.smoothstep(a.distanceTo(l.position),1.5,5))}r.instanceMatrix.needsUpdate=n.needsUpdate=!0}}}();o.add(_.mesh);let v=u&&function(e){let t=(e,t)=>Math.abs(Math.sin(e*12.9898+t*78.233)*43758.5453)%1,n=[],r=[],i=[],a=(e,a,o=0,s=0,c=0)=>{let l=n.length/4;n.push(t(l,1),t(l,2),t(l,3),t(l,4)),r.push(e,a),i.push(o,s,c)};u9.forEach(([e,t])=>{for(let n=0;n<t;n++)a(0,e)});for(let e=0;e<1500;e++)a(1,30);e.forEach(([e,n,r,i,o],s)=>{for(let c=0;c<3;c++){let l=(t(s*3+c,5)-.5)*o;a(2,0,e+Math.sin(i)*.32+Math.cos(i)*l,n,r+Math.cos(i)*.32-Math.sin(i)*l)}});let o=new Cu(1,1),s=new mp;s.index=o.index,s.setAttribute(`position`,o.getAttribute(`position`)),s.setAttribute(`aSeed`,new mc(new Float32Array(n),4)),s.setAttribute(`aKind`,new mc(new Float32Array(r),2)),s.setAttribute(`aPlace`,new mc(new Float32Array(i),3)),s.instanceCount=n.length/4;let c={...uy,uEye:{value:new K},uLook:{value:new K},uVelocity:{value:new K},uPixel:{value:.001}},l=new ws(s,new od({uniforms:c,vertexShader:`
      attribute vec4 aSeed;
      attribute vec2 aKind;
      attribute vec3 aPlace;
      uniform sampler2D uLightMap;
      uniform vec4 uLightRect, uCarPosition[6], uCarForward[6];
      uniform float uTime, uRain, uPixel;
      uniform vec3 uEye, uLook, uVelocity;
      varying vec2 vAt;
      varying vec3 vLight;
      flat varying float vSplash;
      vec4 street(vec2 xz) { return textureLod(uLightMap, (xz - uLightRect.xy) * uLightRect.zw, 0.); }
      vec3 hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yzz) * p.zyx); }
      void main() {
        vAt = position.xy * 2.;
        vSplash = aKind.x > .5 && aKind.x < 1.5 ? 1. : 0.;
        gl_Position = vec4(0., 0., -2., 1.);
        vLight = vec3(0.);
        vec3 p, run;
        float width = .0036, dim = 1., size = aKind.y;
        if (aKind.x < .5) {
          vec3 fall = vec3(1.3, -8.4 - aSeed.w * 1.6, .8), middle = uEye + uLook * size * .42;
          p = mod(aSeed.xyz * size + fall * uTime - middle, size) - size * .5 + middle;
          run = (fall - uVelocity * .75) * .017;                         // 셔터가 열린 동안 카메라에서 본 길이와 기울기
          vec3 rim = abs(p - middle) / size;
          dim = smoothstep(.5, .38, max(rim.x, max(rim.y, rim.z))) * pow(.16 / length(run), 1.25);   // 길어진 만큼 옅다
        } else if (aKind.x < 1.5) {
          float turn = uTime / .20 + aSeed.w * 7., age = fract(turn);
          vec3 h = hash(vec3(aSeed.xy * 97., floor(turn)));
          vec2 middle = uEye.xz + uLook.xz * size * .42;
          p.xz = mod(h.xy * size + aSeed.zx * size - middle, size) - size * .5 + middle;
          p.y = street(p.xz).a + .015;
          float reach = .025 + .055 * age;
          run = vec3(0., reach, 0.);
          p.y += reach * .5;
          width = reach * 1.7;
          dim = (1. - age) * .8 * smoothstep(.5, .3, length((p.xz - middle) / size));
        } else {
          float turn = uTime / (1.2 + aSeed.x * 1.6) + aSeed.y, age = fract(turn) * (1.2 + aSeed.x * 1.6);
          p = aPlace; p.y -= 4.9 * age * age;
          run = vec3(0., -9.8 * age * .020 - .012, 0.) - uVelocity * .020;
          width = .006; dim = 1.6;
        }
        vec3 to = p - uEye;
        float far = length(to);
        vec4 lit = street(p.xz);
        float high = p.y - lit.a;
        if (uRain <= 0. || high < 0. || far > 60.) return;
        vec3 ray = to / far, light = lit.rgb * exp(-max(high - 5.5, 0.) / 1.6) + vec3(.05, .065, .09);
        for (int i = 0; i < 6; i++) {
          vec3 r = p - uCarPosition[i].xyz, f = uCarForward[i].xyz;
          if (dot(r, r) > 1600.) continue;
          float ahead = dot(r, f), side = dot(r, normalize(vec3(-f.z, 0., f.x))), up = r.y - ahead * f.y - .68;
          if (ahead > 2.2) {
            float d = ahead - 1.6, yaw = side / d, pitch = up / d;
            light += vec3(1., .95, .86) * 420. * exp(-yaw * yaw * 8. - max(pitch - .03, 0.) * 22.) / (d * d + 18.) * (.5 + 3. * pow(max(-dot(ray, f), 0.), 4.));
          } else if (ahead < -2.) light += vec3(1., .045, .02) * uCarForward[i].w * 1.6 * pow(max(-ahead, 0.) / length(r), 4.) / (side * side + up * up + (ahead + 2.2) * (ahead + 2.2) + .8);
        }
        // 화소보다 가는 줄은 한 화소로 그리되 그만큼 옅게 한다
        float shown = max(width, uPixel * far * 1.15);
        dim *= min(width / shown, 1.) * smoothstep(.5, 1.6, far) * uRain;
        vec3 aside = normalize(cross(run, ray) + 1e-6);
        vLight = light * dim * (vSplash > .5 ? .075 : .20);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + run * position.y + aside * shown * position.x * (vSplash > .5 ? 1. : 1.6), 1.);
      }`,fragmentShader:`
      varying vec2 vAt;
      varying vec3 vLight;
      flat varying float vSplash;
      void main() {
        // 빗줄기는 가운데가 밝고 양 끝이 풀린다. 튄 물은 바닥의 납작한 물거품과 그 위로 튀어 오른 물알 셋이다
        float line = (1. - abs(vAt.x)) * (1. - vAt.y * vAt.y);
        vec2 foam = vec2(vAt.x, (vAt.y + .7) * 3.4), a = vAt - vec2(-.55, .15), b = vAt - vec2(.1, .6), c = vAt - vec2(.62, -.05);
        float crown = .7 * exp(-dot(foam, foam) * 3.) + exp(-dot(a, a) * 40.) + exp(-dot(b, b) * 40.) + exp(-dot(c, c) * 40.);
        gl_FragColor = vec4(vLight * (vSplash > .5 ? crown : line), 0.);
      }`,blending:5,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,transparent:!0,depthWrite:!1,side:2}));return l.name=`rain`,l.frustumCulled=!1,l.renderOrder=6,{mesh:l,update(e,t,n){l.visible=uy.uRain.value>0,c.uEye.value.copy(e.position),e.getWorldDirection(c.uLook.value),c.uVelocity.value.set(t.x,t.y,t.z),c.uPixel.value=2*Math.tan(ln.degToRad(e.fov/2))/n}}}(f.eaves);v&&o.add(v.mesh);let y=new Set(o.children),b=new Set,x=new K,S=new K,C=new un;return{scene:o,render(){(function(){for(let e of o.children)y.has(e)||(y.add(e),e.traverse(e=>{if(e.layers.enable(1),!(e instanceof ws))return;let t=e.material;b.has(t)||(b.add(t),t instanceof cd&&(t.name===`badge`&&(t.alphaTest=0,t.transparent=!0,t.depthWrite=!1),t.name===`paint`?py(t,n===`gwanghwamun`?mC:pC):t.name===`glass`&&n===`gwanghwamun`?py(t,hC):t.name===`tire`?py(t,gC):py(t,{key:t.name===`badge`?`car-badge`:t.name===`taillight`&&u?`car-taillight`:`car`,street:.3,surface:t.name===`badge`?`diffuseColor.a = min(diffuseColor.a * 2., 1.);`:t.name===`taillight`&&u?`nightGlow = totalEmissiveRadiance * 3.;`:``,light:`reflectedLight.indirectSpecular *= 2.2;
            {
              vec3 around = streetIrradiance(vNightPosition + nightNormal * 2., nightNormal) * .6 + vec3(.5, .47, .5);
              float turned = 1. - saturate(dot(nightNormal, normalize(cameraPosition - vNightPosition)));
              reflectedLight.indirectDiffuse += (material.diffuseColor * .5 + .012 + .03 * turned * turned) * around * (.55 + .45 * abs(nightNormal.y)) * mix(.5, 1., nightShade);
            }`})))}))})(),e.info.reset();let r=i.vehicles[i.playerIndex];uy.uTime.value=i.time,function(){for(let e=0;e<6;e++){let t=i.vehicles[e],n=uy.uCarPosition.value[e];if(!t){n.y=-1e4;continue}n.set(t.position.x,t.position.y,t.position.z,1),x.set(0,0,-1).applyQuaternion(C.copy(t.orientation)),uy.uCarForward.value[e].set(x.x,x.y,x.z,t.brake>.01?6:1.4);let{wheelbase:r,trackWidth:a,length:o,width:s}=by[t.model];uy.uCarBody.value[e].set(r/2,a/2,o/2,s/2)}}(),f.update(t.position,i.time,t.getWorldDirection(S),t.aspect,t.fov),_.update(r,i.time,t),v&&v.update(t,r.velocity,e.domElement.height),m.update(e,r.progress),h.render(e,o,t),e.setRenderTarget(g.scene),e.clear(),e.render(o,t),g.render(e,t)},resize(n,r){let i=Math.min(devicePixelRatio,2,Math.sqrt(29e5/(n*r)));e.setPixelRatio(i),e.setSize(n,r,!1),g.setSize(Math.round(n*i),Math.round(r*i)),t.aspect=n/r,t.updateProjectionMatrix()},dispose(){s.dispose(),m.dispose(),h.dispose(),g.dispose()}}}({renderer:CC,camera:lw,courseId:wC,course:TC,state:iw,onProgress:e=>iw.loadProgress=e*.99}).catch(e=>{throw fw(e),e}),mw=()=>pw.resize(innerWidth,innerHeight);addEventListener(`resize`,mw),mw();var hw=()=>new Promise(requestAnimationFrame),gw=new nr(1,1,{type:_,samples:4});async function _w(e){CC.setRenderTarget(gw);let t=CC.compileAsync(e,lw,pw.scene);CC.setRenderTarget(null),await t;for(let e of CC.info.programs)e.getUniforms()}var vw=new Set,yw=CC.getContext();function bw({object:e}){e.userData.coverage=1,e.traverse(t=>{t.onBeforeRender=(t,n,r)=>{e.userData.coverage!==1&&r===lw&&(yw.enable(yw.SAMPLE_COVERAGE),yw.sampleCoverage(e.userData.coverage,!1))},t.onAfterRender=()=>yw.disable(yw.SAMPLE_COVERAGE)})}var xw=_C.start||_C.time!==null,Sw=new v4({cars:iw.vehicles,load:async function(e){let t=await p7.load(e,iw.selection.color);bw(t),t.object.visible=!1,pw.scene.add(t.object),await hw(),await hw();let n=new Set;t.object.traverse(e=>{if(e instanceof ws)for(let t of Object.values(e.material))t instanceof En&&n.add(t)});for(let e of n)vw.has(e)||(vw.add(e),CC.initTexture(e),await hw());return await _w(t.object),pw.scene.remove(t.object),t.object.visible=!0,t},show:({object:e})=>pw.scene.add(e),hide:({object:e})=>pw.scene.remove(e),fail:fw});await _w(pw.scene);var Cw=new u4(aw,EC),ww=()=>({cars:iw.vehicles.map(({position:e,orientation:t})=>({position:{...e},orientation:t})),camera:Cw.pose}),Tw=ww(),Ew=Tw,eT=2,tT=new b2(()=>{rw.step();let e=e=>{let t=Ew.cars[e].position,n=iw.vehicles[e].position;return Math.hypot(n.x-t.x,n.z-t.z)},t=iw.vehicles.some(t=>e(t.index)>eT);e(aw.index)>eT?Cw=new u4(aw,EC):iw.paused||Cw.update(aw,EC),Tw=Ew,Ew=ww(),t&&(Tw=Ew)});tw.on(`phase`,({phase:e})=>{(e===`menu`||e===`countdown`)&&(Cw=new u4(aw,EC),Tw=Ew=ww())});var nT=new K,rT=new K,iT=new un,aT=new un,oT=matchMedia(`(prefers-reduced-motion: reduce)`),sT=!0;function cT(e){for(let t of iw.vehicles){let n=Tw.cars[t.index],r=Ew.cars[t.index];Sw.shown[t.index]?.body.update({...t,position:nT.copy(n.position).lerp(rT.copy(r.position),e),orientation:iT.copy(n.orientation).slerp(aT.copy(r.orientation),e)})}if(_C.camera)return;if(sT&&iw.phase===`menu`){let e=function(e,t,n,r){let i=n>=1?x4:S4,a=n>=1?t.distance.landscape:t.distance.portrait,{length:o,width:s,height:c}=by[e.model],l=t.view+C4*Math.sin(r/w4*2*Math.PI),u={x:e.position.x+Math.sin(l)*a,y:e.position.y+b4,z:e.position.z+Math.cos(l)*a},d=Math.hypot(o,s)/2/i.size/a,f=d/n,p=(i.x*2-1)*d,m=(1-i.y*2)*f,h=Math.hypot(p,m,1),g=(c/2-b4)/Math.hypot(a,c/2-b4),_=Math.asin(g*h/Math.hypot(m,1))-Math.atan2(m,1),v=l+Math.atan2(p,Math.cos(_)-m*Math.sin(_));return{position:u,target:{x:u.x-Math.sin(v)*Math.cos(_)*a,y:u.y+Math.sin(_)*a,z:u.z-Math.cos(v)*Math.cos(_)*a},fov:Math.atan(f)*360/Math.PI}}({...aw,model:Sw.shown[aw.index]?.model??aw.model},ew,lw.aspect,oT.matches?0:iw.time);lw.position.copy(e.position),lw.lookAt(nT.copy(e.target)),lw.fov=e.fov}else lw.position.copy(Tw.camera.position).lerp(rT.copy(Ew.camera.position),e),lw.lookAt(nT.copy(Tw.camera.target).lerp(rT.copy(Ew.camera.target),e)),lw.fov=ln.lerp(Tw.camera.fov,Ew.camera.fov,e);lw.updateProjectionMatrix();let t=Sw.shown[aw.index]?.body.object.position;for(let{index:e,model:n,orientation:r}of iw.vehicles){let i=Sw.shown[e]?.body.object;if(!t||!i)continue;let a=e===aw.index?0:d4(lw.position,t,{model:n,orientation:r,position:i.position});i.userData.coverage=1-.75*a}}cT(1),CC.setRenderTarget(gw),CC.render(pw.scene,lw),CC.setRenderTarget(null),await my(CC);var lT=new xp;CC.setAnimationLoop(e=>{lT.update(e);let t=_C.time===null&&iw.loadProgress===1?Math.max(0,lT.getDelta()):0;cT(_C.time===null?tT.advance(t):1),cw(),pw.render(t)}),nw.on(`selectVehicle`,()=>Sw.refresh()),tw.on(`phase`,()=>Sw.refresh()),Sw.refresh(),await Sw.whenReady(aw.index+1),(xw||iw.startPending)&&await Sw.whenReady(),iw.loadProgress=1,_C.start&&nw.emit(`start`),_C.time!==null&&tT.runTo(_C.time),Sw.whenReady().then(uw);