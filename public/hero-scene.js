// Generated from src/. Rebuild with npm run build:hero. Three.js MIT license: assets/three-LICENSE.txt.
import{B as T,Ba as gn,E as Mt,F as Tt,G as Ce,Ha as yn,I as ce,J as le,K as pn,Ka as Yt,L as ht,La as wn,N as De,Na as xn,O as de,Qa as Vt,R as lt,Ra as Gt,S as Pe,Ta as En,W as fe,f as fn,g as un,ia as hn,ja as mn,la as vn,na as Oe,oa as ue,w as Be,y as et,z as kt}from"./chunks/chunk-HIY22MOU.js";Vt.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new kt},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Gt.line={uniforms:Oe.merge([Vt.common,Vt.fog,Vt.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var _t=class extends ue{constructor(t){super({type:"LineMaterial",uniforms:Oe.clone(Gt.line.uniforms),vertexShader:Gt.line.vertexShader,fragmentShader:Gt.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(t){t===!0!==this.worldUnits&&(this.needsUpdate=!0),t===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(t){this.uniforms.dashScale.value=t}get dashSize(){return this.uniforms.dashSize.value}set dashSize(t){this.uniforms.dashSize.value=t}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(t){this.uniforms.dashOffset.value=t}get gapSize(){return this.uniforms.gapSize.value}set gapSize(t){this.uniforms.gapSize.value=t}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get resolution(){return this.uniforms.resolution.value}set resolution(t){this.uniforms.resolution.value.copy(t)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(t){this.defines&&(t===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),t===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var bn=new ht,pe=new T,At=class extends yn{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let t=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],o=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],c=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(c),this.setAttribute("position",new De(t,3)),this.setAttribute("uv",new De(o,2))}applyMatrix4(t){let o=this.attributes.instanceStart,c=this.attributes.instanceEnd;return o!==void 0&&(o.applyMatrix4(t),c.applyMatrix4(t),o.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(t){let o;t instanceof Float32Array?o=t:Array.isArray(t)&&(o=new Float32Array(t));let c=new Yt(o,6,1);return this.setAttribute("instanceStart",new lt(c,3,0)),this.setAttribute("instanceEnd",new lt(c,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(t){let o;t instanceof Float32Array?o=t:Array.isArray(t)&&(o=new Float32Array(t));let c=new Yt(o,6,1);return this.setAttribute("instanceColorStart",new lt(c,3,0)),this.setAttribute("instanceColorEnd",new lt(c,3,3)),this}fromWireframeGeometry(t){return this.setPositions(t.attributes.position.array),this}fromEdgesGeometry(t){return this.setPositions(t.attributes.position.array),this}fromMesh(t){return this.fromWireframeGeometry(new vn(t.geometry)),this}fromLineSegments(t){let o=t.geometry;return this.setPositions(o.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ht);let t=this.attributes.instanceStart,o=this.attributes.instanceEnd;t!==void 0&&o!==void 0&&(this.boundingBox.setFromBufferAttribute(t),bn.setFromBufferAttribute(o),this.boundingBox.union(bn))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new de),this.boundingBox===null&&this.computeBoundingBox();let t=this.attributes.instanceStart,o=this.attributes.instanceEnd;if(t!==void 0&&o!==void 0){let c=this.boundingSphere.center;this.boundingBox.getCenter(c);let i=0;for(let f=0,r=t.count;f<r;f++)pe.fromBufferAttribute(t,f),i=Math.max(i,c.distanceToSquared(pe)),pe.fromBufferAttribute(o,f),i=Math.max(i,c.distanceToSquared(pe));this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};var Ie=new Mt,Sn=new T,Mn=new T,U=new Mt,H=new Mt,K=new Mt,We=new T,Fe=new Tt,B=new xn,Tn=new T,he=new ht,me=new de,Z=new Mt,Q,mt;function _n(a,t,o){return Z.set(0,0,-t,1).applyMatrix4(a.projectionMatrix),Z.multiplyScalar(1/Z.w),Z.x=mt/o.width,Z.y=mt/o.height,Z.applyMatrix4(a.projectionMatrixInverse),Z.multiplyScalar(1/Z.w),Math.abs(Math.max(Z.x,Z.y))}function Fn(a,t){let o=a.matrixWorld,c=a.geometry,i=c.attributes.instanceStart,f=c.attributes.instanceEnd,r=Math.min(c.instanceCount,i.count);for(let l=0,h=r;l<h;l++){B.start.fromBufferAttribute(i,l),B.end.fromBufferAttribute(f,l),B.applyMatrix4(o);let x=new T,p=new T;Q.distanceSqToSegment(B.start,B.end,p,x),p.distanceTo(x)<mt*.5&&t.push({point:p,pointOnLine:x,distance:Q.origin.distanceTo(p),object:a,face:null,faceIndex:l,uv:null,uv1:null})}}function Nn(a,t,o){let c=t.projectionMatrix,f=a.material.resolution,r=a.matrixWorld,l=a.geometry,h=l.attributes.instanceStart,x=l.attributes.instanceEnd,p=Math.min(l.instanceCount,h.count),E=-t.near;Q.at(1,K),K.w=1,K.applyMatrix4(t.matrixWorldInverse),K.applyMatrix4(c),K.multiplyScalar(1/K.w),K.x*=f.x/2,K.y*=f.y/2,K.z=0,We.copy(K),Fe.multiplyMatrices(t.matrixWorldInverse,r);for(let v=0,I=p;v<I;v++){if(U.fromBufferAttribute(h,v),H.fromBufferAttribute(x,v),U.w=1,H.w=1,U.applyMatrix4(Fe),H.applyMatrix4(Fe),U.z>E&&H.z>E)continue;if(U.z>E){let O=U.z-H.z,F=(U.z-E)/O;U.lerp(H,F)}else if(H.z>E){let O=H.z-U.z,F=(H.z-E)/O;H.lerp(U,F)}U.applyMatrix4(c),H.applyMatrix4(c),U.multiplyScalar(1/U.w),H.multiplyScalar(1/H.w),U.x*=f.x/2,U.y*=f.y/2,H.x*=f.x/2,H.y*=f.y/2,B.start.copy(U),B.start.z=0,B.end.copy(H),B.end.z=0;let Ut=B.closestPointToPointParameter(We,!0);B.at(Ut,Tn);let it=et.lerp(U.z,H.z,Ut),Ht=it>=-1&&it<=1,dt=We.distanceTo(Tn)<mt*.5;if(Ht&&dt){B.start.fromBufferAttribute(h,v),B.end.fromBufferAttribute(x,v),B.start.applyMatrix4(r),B.end.applyMatrix4(r);let O=new T,F=new T;Q.distanceSqToSegment(B.start,B.end,F,O),o.push({point:F,pointOnLine:O,distance:Q.origin.distanceTo(F),object:a,face:null,faceIndex:v,uv:null,uv1:null})}}}var ve=class extends fe{constructor(t=new At,o=new _t({color:Math.random()*16777215})){super(t,o),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let t=this.geometry,o=t.attributes.instanceStart,c=t.attributes.instanceEnd,i=new Float32Array(2*o.count);for(let r=0,l=0,h=o.count;r<h;r++,l+=2)Sn.fromBufferAttribute(o,r),Mn.fromBufferAttribute(c,r),i[l]=l===0?0:i[l-1],i[l+1]=i[l]+Sn.distanceTo(Mn);let f=new Yt(i,2,1);return t.setAttribute("instanceDistanceStart",new lt(f,1,0)),t.setAttribute("instanceDistanceEnd",new lt(f,1,1)),this}raycast(t,o){let c=this.material.worldUnits,i=t.camera;if(i===null&&!c&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),c===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let f=t.params.Line2!==void 0&&t.params.Line2.threshold||0;Q=t.ray;let r=this.matrixWorld,l=this.geometry,h=this.material;mt=h.linewidth+f,l.boundingSphere===null&&l.computeBoundingSphere(),me.copy(l.boundingSphere).applyMatrix4(r);let x;if(c)x=mt*.5;else{let E=Math.max(i.near,me.distanceToPoint(Q.origin));x=_n(i,E,h.resolution)}if(me.radius+=x,Q.intersectsSphere(me)===!1)return;l.boundingBox===null&&l.computeBoundingBox(),he.copy(l.boundingBox).applyMatrix4(r);let p;if(c)p=mt*.5;else{let E=Math.max(i.near,he.distanceToPoint(Q.origin));p=_n(i,E,h.resolution)}he.expandByScalar(p),Q.intersectsBox(he)!==!1&&(c?Fn(this,o):Nn(this,i,o))}onBeforeRender(t){let o=this.material.uniforms;o&&o.resolution&&(t.getViewport(Ie),this.material.uniforms.resolution.value.set(Ie.z,Ie.w))}};var jn="#0b0c0e",An="#f4f2ec",kn="#8a8e94",zt=[{face:"#4aafff",bright:"#a9d9ff"},{face:"#b1ed45",bright:"#daff98"},{face:"#ff9549",bright:"#ffd0a9"}],Xt=Math.PI*2,nt=1e4,ye=.74,Rn=40,ge=[.16,-.5,-.035],G={draw:1.05,drawStarts:[.1,.22,.4,.16],marks:[.7,1.5],lift:[1.35,2.45],form:[2.3,3.35],end:3.6},Rt={travel:1.7,lag:.45},Ne={stiffness:120,damping:7.7,bounce:.28},$=et.clamp,Lt=(a,t,o)=>$((a-t)/(o-t),0,1),qt=a=>a*a*(3-2*a),we=([a,t])=>[(a-650)/190,(570-t)/190];function Yn(a,t,o,c){let i=[t[0]-a[0],t[1]-a[1]],f=[c[0]-o[0],c[1]-o[1]],r=((o[0]-a[0])*f[1]-(o[1]-a[1])*f[0])/(i[0]*f[1]-i[1]*f[0]);return[a[0]+i[0]*r,a[1]+i[1]*r]}var xe=[601,687],je=Yn([1180,225],xe,[695,609],[1005,913]),Vn=[we(xe),we(je)],Gn=[{accent:!1,layer:0,push:[-.62,.42,-.66],lean:[-.16,-.2,.05],path:[[155,830],[309,481],[552,347],[442,565]]},{accent:!1,layer:0,push:[0,-.75,-.45],lean:[.18,-.14,-.04],path:[[117,914],{q:[240,735],to:[445,611]},[744,912],[580,912],[411,739]]},{accent:!0,layer:.05,jointed:!0,push:[.42,-.6,.68],lean:[.14,.16,.03],path:[xe,je,[1005,913],[820,913]]},{accent:!0,layer:.05,jointed:!0,push:[.8,.47,.37],lean:[-.05,.1,-.02],path:[[155,830],{q:[570,438],to:[1180,225]},je,xe,[540,626],[820,430],{q:[450,603],to:[155,830]}]}];function Xn(a){let t=$(a,0,1);if(t===0||t===1)return t;let o=0,c=1,i=t;for(let f=0;f<13;f+=1){let r=1-i;3*r*r*i*.77+3*r*i*i*.175+i*i*i<t?o=i:c=i,i=(o+c)*.5}return i*i*(3-2*i)}function Jt(a,t){let o=(i,f)=>parseInt(i.slice(1+f*2,3+f*2),16)/255,c=i=>o(a,i)+(o(jn,i)-o(a,i))*t;return new le().setRGB(c(0),c(1),c(2),Be)}var zn=(a,t)=>[Jt(a,0),Jt(a,.3),Jt(a,.56),Jt(a,.78),Jt(t,0)];function qn(a){let t=new hn,o=[],c=[];a.path.forEach((f,r)=>{let l=we(f.to||f);if(r===0)t.moveTo(...l);else if(f.q){let h=we(f.q);c.push([o[o.length-1],h,l]),t.quadraticCurveTo(...h,...l)}else t.lineTo(...l);o.push(l)}),t.closePath();let i=t.getPoints(Rn);return i[i.length-1].equals(i[0])&&i.pop(),{shape:t,corners:o,curves:c,outline:i}}function Jn(a,t,o){let c=new mn(a,{depth:ye,steps:1,bevelEnabled:!1,curveSegments:Rn});c.translate(0,0,t-ye/2),c.deleteAttribute("uv"),c.clearGroups();let i=c.getAttribute("position"),f=c.getAttribute("normal"),r=p=>Vn.some(([E,v])=>Math.abs(i.getX(p)-E)<1e-5&&Math.abs(i.getY(p)-v)<1e-5),l=[],h=[];for(let p=0;p<i.count;p+=3){let E=Math.abs(f.getZ(p))<.5;(o&&E&&r(p)&&r(p+1)&&r(p+2)?h:l).push(p,p+1,p+2)}let x=l.concat(h);for(let p of[i,f]){let E=p.array.slice();x.forEach((v,I)=>{for(let P=0;P<3;P+=1)p.array[I*3+P]=E[v*3+P]}),p.needsUpdate=!0}return c.userData.shell=l.length,c}function Kn(a,t,o,c){let i=[],f=[];return a.forEach((r,l)=>{let h=a[(l+1)%a.length],x=Math.max(1,Math.ceil(r.distanceTo(h)/.07));for(let p=0;p<x;p+=1){let E=p/x,v=(p+1)/x;i.push(r.x+(h.x-r.x)*E,r.y+(h.y-r.y)*E,o,r.x+(h.x-r.x)*v,r.y+(h.y-r.y)*v,o)}f.push(r.x,r.y,c,h.x,h.y,c),t.some(([p,E])=>Math.abs(r.x-p)<1e-9&&Math.abs(r.y-E)<1e-9)&&f.push(r.x,r.y,o,r.x,r.y,c)}),{face:i,rest:f}}var Zn=`
  varying vec3 vNormal;
  varying float vAcross;
  varying float vCap;
  void main() {
    vNormal = normalMatrix * normal;
    vAcross = position.x;
    vCap = normal.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Qn=`
  uniform vec2 uBand;
  uniform vec3 uLight;
  uniform vec3 uNow[5];
  uniform vec3 uWas[5];
  varying vec3 vNormal;
  varying float vAcross;
  varying float vCap;
  void main() {
    if (vAcross > uBand.x && vAcross < uBand.y) discard;
    int tone = 4;
    if (gl_FrontFacing) {
      if (vCap > 0.5) tone = 0;
      else if (vCap < -0.5) tone = 1;
      else {
        float lit = dot(normalize(vNormal), uLight);
        tone = lit > 0.4 ? 1 : lit > -0.15 ? 2 : 3;
      }
    }
    gl_FragColor = vec4(mix(uNow[tone], uWas[tone], step(uBand.y, vAcross)), 1.0);
    #include <colorspace_fragment>
  }
`;function Bi(a,{hero:t=a?.parentElement,onHit:o,onLatch:c}={}){if(!a||!t)return null;let i,f,r=!1,l=!1,h=!1,x=0,p=null,E=0,v=0,I=0,P=0,Ut=0,it=0,Ht=!1,dt=0,O=null,F=G.end+5,Ee=G.end+9.5,Kt=!1,be=!1,Se=0,ke=!1,g=null,Me=()=>{},b={x:0,y:0,vx:0,vy:0,targetX:0,targetY:0,clientX:0,clientY:0,inside:!1},y={yaw:0,pitch:0,vYaw:0,vPitch:0},ot={z:0,v:0},Ln=window.matchMedia("(hover: hover) and (pointer: fine)"),vt=new Set;try{let It=function(e,n){for(let s=0;s<5;s+=1)Ge.uniforms[e].value[s].copy(Bt[n][s]),Ve.uniforms[e].value[s].copy(s<4?Hn[s]:Bt[n][4])},tn=function(e){Je.color.copy(Bt[e][0]),Ke.color.copy(Bt[e][0]),Ze.color.copy(Bt[e][4])},Ft=function(e){if(!e||!e.offsetWidth||!e.offsetHeight)return null;let n=0,s=0;for(let u=e;u&&u!==t;u=u.offsetParent)n+=u.offsetLeft,s+=u.offsetTop;return{left:n,top:s,right:n+e.offsetWidth,bottom:s+e.offsetHeight}},nn=function(){let e=2*N.position.z*Math.tan(et.degToRad(N.fov/2)),n=e*N.aspect,s=P/e*N.position.z,u=Math.max(14,I*.028),L=Ft(t.querySelector(".hero-top")),d=document.querySelector(".site-header")?.getBoundingClientRect(),S=Ft(t.querySelector(".hero-bottom")),M={left:u,right:I-u,top:(L?L.bottom:d?.height||60)+12,bottom:(S?S.top:P)-12},w=[];for(let z of t.querySelectorAll("h1 > span")){let m=Ft(z);if(!m)continue;en.selectNodeContents(z);let V=en.getBoundingClientRect().width,R=m.bottom-m.top;w.push({left:m.left-16,right:m.left+V+16,top:m.top+R*.04,bottom:m.bottom+R*.02})}for(let z of[".hero-description",".hero-actions"]){let m=Ft(t.querySelector(z));m&&w.push({left:m.left-14,right:m.right+14,top:m.top-14,bottom:m.bottom+14})}let _=I>=760&&I/P>=.82,rt=_?n*.22:0,at=_?e*.05:e*.2,X=gt.length,ct=new Float32Array(X),xt=new Float32Array(X),W=new Float32Array(X),Et=n/96,bt=z=>{for(let R=0;R<X;R+=1){let q=gt[R];ct[R]=s/(N.position.z-q.z*z),xt[R]=I/2+q.x*z*ct[R],W[R]=P/2-q.y*z*ct[R]}let m=null,V=1/0;for(let R=-e/2;R<=e/2;R+=Et)for(let q=-n/2;q<=n/2;q+=Et){let ie=(q-rt)**2+(R-at)**2;if(ie>=V)continue;let oe=!0;for(let St=0;oe&&St<X;St+=1){let se=xt[St]+q*ct[St],re=W[St]-R*ct[St];if(se<M.left||se>M.right||re<M.top||re>M.bottom)oe=!1;else for(let ae of w)if(se>ae.left&&se<ae.right&&re>ae.top&&re<ae.bottom){oe=!1;break}}oe&&(m={x:q,y:R},V=ie)}return m},C=.08,D=Math.min(1.35,n*(_?.58:.82)/(k.max.x-k.min.x)),Y=null,A=bt(D);if(A)Y={...A,scale:D};else for(let z=0;z<11;z+=1){let m=(C+D)/2,V=bt(m);V?(Y={...V,scale:m},C=m):D=m}Y?Object.assign(Wt,Y):Object.assign(Wt,{x:rt,y:at,scale:.3})},yt=function(e=!1){let n=a.getBoundingClientRect(),s=Math.max(1,Math.round(n.width)),u=Math.max(1,Math.round(n.height));!e&&s===I&&u===P||(I=s,P=u,i.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),i.setSize(I,P,!1),N.aspect=I/P,N.updateProjectionMatrix(),nn())},on=function(e,n){for(let s of st){let u=e?1/(1+s.centre.distanceTo(e)*.8):.4;s.v+=n*(6.5+7*u)}},sn=function(){O=v,It("uWas",dt),dt=(dt+1)%zt.length,It("uNow",dt),tn(dt)},rn=function(){v=Math.max(v,G.end),O!==null&&(O=null,Ee=v+13),F=Math.max(F,v+5);for(let e of st)e.s=0,e.v=0;Object.assign(y,{yaw:0,pitch:0,vYaw:0,vPitch:0}),Object.assign(ot,{z:0,v:0}),Object.assign(b,{x:0,y:0,vx:0,vy:0,targetX:0,targetY:0}),Kt=!1,g=null,wt(!1),t.classList.remove("mark-grab")},ut=function(e){if(e>0){if(v+=e,v>G.end){if(v>=F){F=v+13,st[3].v+=8;for(let M of st.slice(0,3))M.v+=1.6}O===null&&v>=Ee&&(Ee=v+13,sn())}let d=Math.max(1,Math.ceil(e/(1/120))),S=e/d;for(let M=0;M<d;M+=1){b.vx+=((b.targetX-b.x)*100-b.vx*20)*S,b.vy+=((b.targetY-b.y)*100-b.vy*20)*S,b.x+=b.vx*S,b.y+=b.vy*S;for(let w of st){if(w.s===0&&w.v===0||(w.v+=(-Ne.stiffness*w.s-Ne.damping*w.v)*S,w.s+=w.v*S,w.s>0))continue;let _=-w.v;w.s=0,w.v=_>.9?_*Ne.bounce:0,Kt&&_>2&&(Kt=!1,c?.())}ot.v+=(-150*ot.z-15*ot.v)*S,ot.z+=ot.v*S,g?.dragging||(y.vYaw+=(-16*Math.sin(y.yaw)-4.6*y.vYaw)*S,y.yaw+=y.vYaw*S,y.vPitch+=(-26*y.pitch-7.5*y.vPitch)*S,y.pitch+=y.vPitch*S)}!g?.dragging&&Math.abs(y.yaw)>Math.PI&&(y.yaw-=Math.sign(y.yaw)*Xt),it=et.damp(it,Ut,4,e)}let n=Xn(Lt(v,...G.lift)),s=Math.sin(E*Xt/12);if(J.position.set(Wt.x+b.x*.07,Wt.y+s*.03*n-it*.22,ot.z),J.rotation.set(ge[0]*n+b.y*.09+Math.sin(E*Xt/18)*.02*n+y.pitch,ge[1]*n+b.x*.15+Math.sin(E*Xt/16)*.06*n+it*.13+y.yaw,ge[2]*n+Math.sin(E*Xt/18)*.012*n),J.scale.setScalar(Wt.scale*(1-it*.035)),Te.scale.z=Math.max(n,.002),v<G.end){let d=Lt(v,...G.form);d>=1?j.set(nt,nt):j.set(ft+($t-ft)*qt(d),nt)}else if(O!==null){let d=v-O;d>=Rt.travel+Rt.lag?(O=null,j.set(nt,nt)):j.set(ft+($t-ft)*qt(Lt(d,Rt.lag,Rt.lag+Rt.travel)),ft+($t-ft)*qt(Lt(d,0,Rt.travel)))}else j.set(nt,nt);let u=j.x<j.y,L=st[2].s>0||st[3].s>0;st.forEach((d,S)=>{d.s===0?d.group.matrix.identity():(an.set(d.lean.x*d.s,d.lean.y*d.s,d.lean.z*d.s),te.copy(d.centre).addScaledVector(d.push,d.s),d.group.matrix.makeTranslation(te).multiply(Wn.makeRotationFromEuler(an)).multiply(In.makeTranslation(-d.centre.x,-d.centre.y,-d.centre.z))),d.mesh.geometry.setDrawRange(0,d.jointed&&!L?d.mesh.geometry.userData.shell:d.mesh.userData.total);let M=qt(Lt(v,G.drawStarts[S],G.drawStarts[S]+G.draw));d.contour.geometry.instanceCount=Math.ceil(d.contour.userData.count*M),d.contour.visible=u&&M>0,d.depth.visible=u&&n>.02;let w=qt(Lt(v,...G.marks));for(let _ of d.marks)_.geometry.instanceCount=Math.ceil(_.userData.count*w),_.visible=u&&w>0}),J.updateMatrixWorld(!0),Xe.set(te.set(1,0,0),-j.x).applyMatrix4(J.matrixWorld),qe.set(te.set(-1,0,0),j.y).applyMatrix4(J.matrixWorld),Dn.forEach((d,S)=>{let M=S?j.y:j.x;if(d.visible=M>ft+.02&&M<$t-.02,!d.visible)return;let w=et.clamp((M-k.min.x)/$e*Ot,0,Ot),_=tt[Math.floor(w)],rt=tt[Math.ceil(w)],at=et.lerp(_[0],rt[0],w%1)-.12,X=et.lerp(_[1],rt[1],w%1)+.12;d.position.set(M,(X+at)/2,0),d.scale.y=X-at})},pt=function(){r||l||(i.render(Zt,N),Ht||(Ht=!0,t.classList.remove("scene-failed"),t.classList.add("scene-ready")))},ee=function(e,n){let s=a.getBoundingClientRect();return ln.set((e-s.left)/s.width*2-1,-((n-s.top)/s.height*2-1)),cn.setFromCamera(ln,N),cn.intersectObjects(Qe,!1)[0]||null},wt=function(e){e!==ke&&(ke=e,t.classList.toggle("mark-hover",e))},Nt=function(e){if(x=0,h||r||l)return;let n=p===null?0:Math.min((e-p)/1e3,.25);p=e,E+=n,ut(n),pt(),Se+=n,b.inside&&!g&&(be||Se>.25)&&(be=!1,Se=0,wt(!!ee(b.clientX,b.clientY))),x=window.requestAnimationFrame(Nt)},_e=function(e){if(h||r||l)return;if(g&&e.pointerId===g.id){let s=e.clientX-g.lastX,u=e.clientY-g.lastY;if(g.travel=Math.max(g.travel,Math.hypot(e.clientX-g.startX,e.clientY-g.startY)),!g.dragging&&g.mouse&&g.travel>5&&(g.dragging=!0,t.classList.add("mark-grab")),g.dragging){let L=performance.now(),d=Math.max((L-g.lastTime)/1e3,1/240),S=s*.0085,M=$(y.pitch+u*.006,-1,1)-y.pitch;y.yaw+=S,y.pitch+=M,y.vYaw=$(y.vYaw*.5+S/d*.5,-14,14),y.vPitch=$(y.vPitch*.5+M/d*.5,-8,8),g.lastTime=L}g.lastX=e.clientX,g.lastY=e.clientY;return}if(!Ln.matches||e.pointerType==="touch")return;let n=t.getBoundingClientRect();b.targetX=$((e.clientX-n.left)/n.width*2-1,-1,1),b.targetY=$((e.clientY-n.top)/n.height*2-1,-1,1),b.clientX=e.clientX,b.clientY=e.clientY,b.inside=!dn(e.target),b.inside||wt(!1),be=!0},Ae=function(){b.inside=!1,wt(!1),!h&&(b.targetX=0,b.targetY=0)},ze=function(e){if(h||r||l||g||!e.isPrimary||e.button!==0||dn(e.target)||v<G.form[0]||!ee(e.clientX,e.clientY))return;let n=e.pointerType!=="touch";if(g={id:e.pointerId,mouse:n,dragging:!1,travel:0,time:performance.now(),lastTime:performance.now(),startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY},!!n){e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch{}y.vYaw=0,y.vPitch=0}},Re=function(e){if(!g||e.pointerId!==g.id)return;let n=g;if(g=null,t.classList.remove("mark-grab"),h||r||l)return;if(n.dragging){performance.now()-n.lastTime>90&&(y.vYaw=0,y.vPitch=0);return}if(n.travel>10||performance.now()-n.time>600)return;let s=ee(e.clientX,e.clientY);if(!s)return;let u=J.worldToLocal(s.point.clone());on(u,1),y.vYaw-=$(u.x/2.8,-1,1)*2.6,y.vPitch+=$(u.y/1.8,-1,1)*1.8,ot.v-=2.4,Kt=!0,o?.()},Le=function(e){!g||e.pointerId!==g.id||(g=null,t.classList.remove("mark-grab"))},jt=function(){if(h||r)return;let e=t.getBoundingClientRect();Ut=$(-e.top/Math.max(e.height,1),0,1)},ne=function(){r||l||(yt(),ut(0),h&&pt())},Ue=function(e){e.preventDefault(),l=!0,p=null,window.cancelAnimationFrame(x),x=0,Ht=!1,t.classList.remove("scene-ready"),t.classList.add("scene-failed")},He=function(){if(!r){l=!1;try{yt(!0),ut(0),pt(),h||(x=window.requestAnimationFrame(Nt))}catch{l=!0,t.classList.remove("scene-ready"),t.classList.add("scene-failed")}}};var $n=It,ti=tn,ei=Ft,ni=nn,ii=yt,oi=on,si=sn,ri=rn,ai=ut,ci=pt,li=ee,di=wt,fi=Nt,ui=_e,pi=Ae,hi=ze,mi=Re,vi=Le,gi=jt,yi=ne,wi=Ue,xi=He;i=new En({canvas:a,alpha:!0,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1}),i.setClearColor(0,0),i.outputColorSpace=Be,i.toneMapping=un,i.localClippingEnabled=!0;let Zt=new pn,N=new gn(34,1,.1,60);N.position.set(0,0,11.2);let J=new ce,Te=new ce;J.add(Te),Zt.add(J);let j=new kt(nt,nt),Un=new T(-.45,.8,.4).normalize(),Hn=zn(An,zt[0].bright),Bt=zt.map(e=>zn(e.face,e.bright)),Ye=()=>{let e=new ue({side:fn,uniforms:{uBand:{value:j},uLight:{value:Un},uNow:{value:Array.from({length:5},()=>new le)},uWas:{value:Array.from({length:5},()=>new le)}},vertexShader:Zn,fragmentShader:Qn});return vt.add(e),e},Ve=Ye(),Ge=Ye(),Xe=new Pe,qe=new Pe,Ct=(e,n,s={})=>{let u=new _t({color:e,linewidth:n,alphaToCoverage:!0,...s});return vt.add(u),u},Qt={clippingPlanes:[Xe,qe]},Bn=Ct(An,1.6,Qt),Cn=Ct(kn,1.1,Qt),Je=Ct(zt[0].face,1.1,{...Qt,dashed:!0,dashSize:.075,gapSize:.055}),Ke=Ct(zt[0].face,1.4,Qt),Ze=Ct(zt[0].bright,1.2),Dt=(e,n)=>{let s=new At;s.setPositions(e),vt.add(s);let u=new ve(s,n);return n.dashed&&u.computeLineDistances(),u.userData.count=e.length/6,u},Pt=[],Qe=[],st=Gn.map(e=>{let{shape:n,corners:s,curves:u,outline:L}=qn(e),d=e.layer+ye/2,S=e.layer-ye/2,M=Jn(n,e.layer,e.jointed);vt.add(M);let w=new ce;w.matrixAutoUpdate=!1;let _=new fe(M,e.accent?Ge:Ve);_.userData.total=M.getAttribute("position").count,w.add(_),Qe.push(_);let rt=Kn(L,s,d,S),at=Dt(rt.face,Bn),X=Dt(rt.rest,Cn);w.add(at,X);let ct=[],xt=[],W=d+.004;for(let[C,D,Y]of u){ct.push(C[0],C[1],W,D[0],D[1],W,D[0],D[1],W,Y[0],Y[1],W);let A=.05,z=[[-A,-A],[A,-A],[A,A],[-A,A]];z.forEach(([m,V],R)=>{let[q,ie]=z[(R+1)%4];xt.push(D[0]+m,D[1]+V,W,D[0]+q,D[1]+ie,W)});for(let m of[C,Y])xt.push(m[0]-A,m[1],W,m[0]+A,m[1],W,m[0],m[1]-A,W,m[0],m[1]+A,W)}let Et=u.length?[Dt(ct,Je),Dt(xt,Ke)]:[];Et.length&&w.add(...Et),Te.add(w);let bt=new T;for(let C of L)bt.add(new T(C.x,C.y,0));return bt.divideScalar(L.length).setZ(e.layer),L.forEach((C,D)=>{let Y=L[(D+1)%L.length],A=Math.max(1,Math.ceil(C.distanceTo(Y)/.1));for(let z=0;z<A;z+=1){let m=C.x+(Y.x-C.x)*z/A,V=C.y+(Y.y-C.y)*z/A;Pt.push(new T(m,V,d),new T(m,V,S))}}),{group:w,mesh:_,contour:at,depth:X,marks:Et,centre:bt,jointed:!!e.jointed,push:new T(...e.push).normalize(),lean:new T(...e.lean),s:0,v:0}}),k=new ht().setFromPoints(Pt),ft=k.min.x-.35,$t=k.max.x+.35,Ot=48,$e=k.max.x-k.min.x,tt=Array.from({length:Ot+1},()=>[1/0,-1/0]);for(let e of Pt){let n=(e.x-k.min.x)/$e*Ot;for(let s=Math.max(0,Math.floor(n)-1);s<=Math.min(Ot,Math.ceil(n)+1);s+=1)tt[s][0]=Math.min(tt[s][0],e.y),tt[s][1]=Math.max(tt[s][1],e.y)}tt.forEach((e,n)=>{e[0]>e[1]&&(tt[n]=tt[n-1]??[k.min.y,k.max.y])});let Dn=[0,1].map(()=>{let s=k.min.z-.12,u=k.max.z+.12,L=Dt([0,-.5,s,0,.5,s,0,.5,s,0,.5,u,0,.5,u,0,-.5,u,0,-.5,u,0,-.5,s],Ze);return L.visible=!1,J.add(L),L});It("uNow",0),It("uWas",0);let Wt={x:0,y:0,scale:1},Pn=new Ce(...ge),On=new Tt().makeRotationFromEuler(Pn),gt=Pt.map(e=>e.clone().applyMatrix4(On)).concat(Pt.filter((e,n)=>n%2===0).map(e=>new T(e.x,e.y,0)));for(let e of[(n,s)=>n.x<s.x,(n,s)=>n.x>s.x,(n,s)=>n.y<s.y,(n,s)=>n.y>s.y]){let n=gt.reduce((s,u)=>e(u,s)?u:s);gt.splice(gt.indexOf(n),1),gt.unshift(n)}let en=document.createRange(),In=new Tt,Wn=new Tt,te=new T,an=new Ce,cn=new wn,ln=new kt,dn=e=>!!e?.closest?.('a, button, input, select, textarea, label, summary, [role="button"]');return t.addEventListener("pointermove",_e,{passive:!0}),t.addEventListener("pointerleave",Ae,{passive:!0}),t.addEventListener("pointerdown",ze),t.addEventListener("pointerup",Re),t.addEventListener("pointercancel",Le),window.addEventListener("scroll",jt,{passive:!0}),window.addEventListener("resize",ne,{passive:!0}),a.addEventListener("webglcontextlost",Ue),a.addEventListener("webglcontextrestored",He),Me=()=>{t.removeEventListener("pointermove",_e),t.removeEventListener("pointerleave",Ae),t.removeEventListener("pointerdown",ze),t.removeEventListener("pointerup",Re),t.removeEventListener("pointercancel",Le),window.removeEventListener("scroll",jt),window.removeEventListener("resize",ne),a.removeEventListener("webglcontextlost",Ue),a.removeEventListener("webglcontextrestored",He)},"ResizeObserver"in window&&(f=new ResizeObserver(ne),f.observe(a)),yt(),jt(),ut(0),pt(),x=window.requestAnimationFrame(Nt),document.fonts?.ready.then(()=>{r||l||(yt(!0),ut(0),h&&pt())}),{setPaused(e,{settle:n=!1}={}){if(r)return;let s=!!e;s&&n&&!l&&(rn(),ut(0),pt()),s!==h&&(h=s,p=null,h?(window.cancelAnimationFrame(x),x=0,g=null,wt(!1),t.classList.remove("mark-grab")):l||(yt(),jt(),x=window.requestAnimationFrame(Nt)))},destroy(){if(!r){r=!0,window.cancelAnimationFrame(x),f?.disconnect(),Me(),t.classList.remove("scene-ready","mark-hover","mark-grab");for(let e of vt)e.dispose();i.dispose()}}}}catch(Zt){window.cancelAnimationFrame(x),f?.disconnect(),Me();for(let N of vt)N.dispose();return i?.dispose(),t.classList.remove("scene-ready","mark-hover","mark-grab"),console.warn("The hero uses its static brand fallback because WebGL is unavailable.",Zt),null}}export{Bi as createHeroScene};
