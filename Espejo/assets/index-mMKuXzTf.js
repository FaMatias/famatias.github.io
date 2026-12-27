var qe=Object.defineProperty;var je=(o,e,t)=>e in o?qe(o,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):o[e]=t;var J=(o,e,t)=>je(o,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const n of r.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&a(n)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function a(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const H=globalThis,te=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ae=Symbol(),se=new WeakMap;let $e=class{constructor(e,t,a){if(this._$cssResult$=!0,a!==ae)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(te&&e===void 0){const a=t!==void 0&&t.length===1;a&&(e=se.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),a&&se.set(t,e))}return e}toString(){return this.cssText}};const Pe=o=>new $e(typeof o=="string"?o:o+"",void 0,ae),Re=(o,...e)=>{const t=o.length===1?o[0]:e.reduce((a,i,r)=>a+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[r+1],o[0]);return new $e(t,o,ae)},Oe=(o,e)=>{if(te)o.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const t of e){const a=document.createElement("style"),i=H.litNonce;i!==void 0&&a.setAttribute("nonce",i),a.textContent=t.cssText,o.appendChild(a)}},oe=te?o=>o:o=>o instanceof CSSStyleSheet?(e=>{let t="";for(const a of e.cssRules)t+=a.cssText;return Pe(t)})(o):o;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:ze,defineProperty:Te,getOwnPropertyDescriptor:Ne,getOwnPropertyNames:Me,getOwnPropertySymbols:Ue,getPrototypeOf:Ie}=Object,k=globalThis,re=k.trustedTypes,Le=re?re.emptyScript:"",Q=k.reactiveElementPolyfillSupport,O=(o,e)=>o,Y={toAttribute(o,e){switch(e){case Boolean:o=o?Le:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,e){let t=o;switch(e){case Boolean:t=o!==null;break;case Number:t=o===null?null:Number(o);break;case Object:case Array:try{t=JSON.parse(o)}catch{t=null}}return t}},ye=(o,e)=>!ze(o,e),ne={attribute:!0,type:String,converter:Y,reflect:!1,useDefault:!1,hasChanged:ye};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),k.litPropertyMetadata??(k.litPropertyMetadata=new WeakMap);let C=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??(this.l=[])).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ne){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const a=Symbol(),i=this.getPropertyDescriptor(e,a,t);i!==void 0&&Te(this.prototype,e,i)}}static getPropertyDescriptor(e,t,a){const{get:i,set:r}=Ne(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:i,set(n){const l=i==null?void 0:i.call(this);r==null||r.call(this,n),this.requestUpdate(e,l,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ne}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;const e=Ie(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){const t=this.properties,a=[...Me(t),...Ue(t)];for(const i of a)this.createProperty(i,t[i])}const e=this[Symbol.metadata];if(e!==null){const t=litPropertyMetadata.get(e);if(t!==void 0)for(const[a,i]of t)this.elementProperties.set(a,i)}this._$Eh=new Map;for(const[t,a]of this.elementProperties){const i=this._$Eu(t,a);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const a=new Set(e.flat(1/0).reverse());for(const i of a)t.unshift(oe(i))}else e!==void 0&&t.push(oe(e));return t}static _$Eu(e,t){const a=t.attribute;return a===!1?void 0:typeof a=="string"?a:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){var e;this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),(e=this.constructor.l)==null||e.forEach(t=>t(this))}addController(e){var t;(this._$EO??(this._$EO=new Set)).add(e),this.renderRoot!==void 0&&this.isConnected&&((t=e.hostConnected)==null||t.call(e))}removeController(e){var t;(t=this._$EO)==null||t.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const a of t.keys())this.hasOwnProperty(a)&&(e.set(a,this[a]),delete this[a]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Oe(e,this.constructor.elementStyles),e}connectedCallback(){var e;this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),(e=this._$EO)==null||e.forEach(t=>{var a;return(a=t.hostConnected)==null?void 0:a.call(t)})}enableUpdating(e){}disconnectedCallback(){var e;(e=this._$EO)==null||e.forEach(t=>{var a;return(a=t.hostDisconnected)==null?void 0:a.call(t)})}attributeChangedCallback(e,t,a){this._$AK(e,a)}_$ET(e,t){var r;const a=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,a);if(i!==void 0&&a.reflect===!0){const n=(((r=a.converter)==null?void 0:r.toAttribute)!==void 0?a.converter:Y).toAttribute(t,a.type);this._$Em=e,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(e,t){var r,n;const a=this.constructor,i=a._$Eh.get(e);if(i!==void 0&&this._$Em!==i){const l=a.getPropertyOptions(i),s=typeof l.converter=="function"?{fromAttribute:l.converter}:((r=l.converter)==null?void 0:r.fromAttribute)!==void 0?l.converter:Y;this._$Em=i;const c=s.fromAttribute(t,l.type);this[i]=c??((n=this._$Ej)==null?void 0:n.get(i))??c,this._$Em=null}}requestUpdate(e,t,a,i=!1,r){var n;if(e!==void 0){const l=this.constructor;if(i===!1&&(r=this[e]),a??(a=l.getPropertyOptions(e)),!((a.hasChanged??ye)(r,t)||a.useDefault&&a.reflect&&r===((n=this._$Ej)==null?void 0:n.get(e))&&!this.hasAttribute(l._$Eu(e,a))))return;this.C(e,t,a)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:a,reflect:i,wrapped:r},n){a&&!(this._$Ej??(this._$Ej=new Map)).has(e)&&(this._$Ej.set(e,n??t??this[e]),r!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||a||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??(this._$Eq=new Set)).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var a;if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(const[r,n]of this._$Ep)this[r]=n;this._$Ep=void 0}const i=this.constructor.elementProperties;if(i.size>0)for(const[r,n]of i){const{wrapped:l}=n,s=this[r];l!==!0||this._$AL.has(r)||s===void 0||this.C(r,void 0,n,s)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),(a=this._$EO)==null||a.forEach(i=>{var r;return(r=i.hostUpdate)==null?void 0:r.call(i)}),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){var t;(t=this._$EO)==null||t.forEach(a=>{var i;return(i=a.hostUpdated)==null?void 0:i.call(a)}),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&(this._$Eq=this._$Eq.forEach(t=>this._$ET(t,this[t]))),this._$EM()}updated(e){}firstUpdated(e){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[O("elementProperties")]=new Map,C[O("finalized")]=new Map,Q==null||Q({ReactiveElement:C}),(k.reactiveElementVersions??(k.reactiveElementVersions=[])).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const z=globalThis,le=o=>o,G=z.trustedTypes,ce=G?G.createPolicy("lit-html",{createHTML:o=>o}):void 0,xe="$lit$",x=`lit$${Math.random().toFixed(9).slice(2)}$`,we="?"+x,He=`<${we}>`,S=document,N=()=>S.createComment(""),M=o=>o===null||typeof o!="object"&&typeof o!="function",ie=Array.isArray,Be=o=>ie(o)||typeof(o==null?void 0:o[Symbol.iterator])=="function",W=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,de=/-->/g,pe=/>/g,E=RegExp(`>|${W}(?:([^\\s"'>=/]+)(${W}*=${W}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ue=/'/g,he=/"/g,ke=/^(?:script|style|textarea|title)$/i,Ge=o=>(e,...t)=>({_$litType$:o,strings:e,values:t}),d=Ge(1),D=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),me=new WeakMap,_=S.createTreeWalker(S,129);function Ee(o,e){if(!ie(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return ce!==void 0?ce.createHTML(e):e}const Ve=(o,e)=>{const t=o.length-1,a=[];let i,r=e===2?"<svg>":e===3?"<math>":"",n=P;for(let l=0;l<t;l++){const s=o[l];let c,u,p=-1,v=0;for(;v<s.length&&(n.lastIndex=v,u=n.exec(s),u!==null);)v=n.lastIndex,n===P?u[1]==="!--"?n=de:u[1]!==void 0?n=pe:u[2]!==void 0?(ke.test(u[2])&&(i=RegExp("</"+u[2],"g")),n=E):u[3]!==void 0&&(n=E):n===E?u[0]===">"?(n=i??P,p=-1):u[1]===void 0?p=-2:(p=n.lastIndex-u[2].length,c=u[1],n=u[3]===void 0?E:u[3]==='"'?he:ue):n===he||n===ue?n=E:n===de||n===pe?n=P:(n=E,i=void 0);const f=n===E&&o[l+1].startsWith("/>")?" ":"";r+=n===P?s+He:p>=0?(a.push(c),s.slice(0,p)+xe+s.slice(p)+x+f):s+x+(p===-2?l:f)}return[Ee(o,r+(o[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),a]};class U{constructor({strings:e,_$litType$:t},a){let i;this.parts=[];let r=0,n=0;const l=e.length-1,s=this.parts,[c,u]=Ve(e,t);if(this.el=U.createElement(c,a),_.currentNode=this.el.content,t===2||t===3){const p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(i=_.nextNode())!==null&&s.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(const p of i.getAttributeNames())if(p.endsWith(xe)){const v=u[n++],f=i.getAttribute(p).split(x),h=/([.?@])?(.*)/.exec(v);s.push({type:1,index:r,name:h[2],strings:f,ctor:h[1]==="."?Qe:h[1]==="?"?We:h[1]==="@"?Fe:V}),i.removeAttribute(p)}else p.startsWith(x)&&(s.push({type:6,index:r}),i.removeAttribute(p));if(ke.test(i.tagName)){const p=i.textContent.split(x),v=p.length-1;if(v>0){i.textContent=G?G.emptyScript:"";for(let f=0;f<v;f++)i.append(p[f],N()),_.nextNode(),s.push({type:2,index:++r});i.append(p[v],N())}}}else if(i.nodeType===8)if(i.data===we)s.push({type:2,index:r});else{let p=-1;for(;(p=i.data.indexOf(x,p+1))!==-1;)s.push({type:7,index:r}),p+=x.length-1}r++}}static createElement(e,t){const a=S.createElement("template");return a.innerHTML=e,a}}function q(o,e,t=o,a){var n,l;if(e===D)return e;let i=a!==void 0?(n=t._$Co)==null?void 0:n[a]:t._$Cl;const r=M(e)?void 0:e._$litDirective$;return(i==null?void 0:i.constructor)!==r&&((l=i==null?void 0:i._$AO)==null||l.call(i,!1),r===void 0?i=void 0:(i=new r(o),i._$AT(o,t,a)),a!==void 0?(t._$Co??(t._$Co=[]))[a]=i:t._$Cl=i),i!==void 0&&(e=q(o,i._$AS(o,e.values),i,a)),e}class Je{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:a}=this._$AD,i=((e==null?void 0:e.creationScope)??S).importNode(t,!0);_.currentNode=i;let r=_.nextNode(),n=0,l=0,s=a[0];for(;s!==void 0;){if(n===s.index){let c;s.type===2?c=new I(r,r.nextSibling,this,e):s.type===1?c=new s.ctor(r,s.name,s.strings,this,e):s.type===6&&(c=new Ke(r,this,e)),this._$AV.push(c),s=a[++l]}n!==(s==null?void 0:s.index)&&(r=_.nextNode(),n++)}return _.currentNode=S,i}p(e){let t=0;for(const a of this._$AV)a!==void 0&&(a.strings!==void 0?(a._$AI(e,a,t),t+=a.strings.length-2):a._$AI(e[t])),t++}}class I{get _$AU(){var e;return((e=this._$AM)==null?void 0:e._$AU)??this._$Cv}constructor(e,t,a,i){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=a,this.options=i,this._$Cv=(i==null?void 0:i.isConnected)??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return t!==void 0&&(e==null?void 0:e.nodeType)===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=q(this,e,t),M(e)?e===m||e==null||e===""?(this._$AH!==m&&this._$AR(),this._$AH=m):e!==this._$AH&&e!==D&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Be(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==m&&M(this._$AH)?this._$AA.nextSibling.data=e:this.T(S.createTextNode(e)),this._$AH=e}$(e){var r;const{values:t,_$litType$:a}=e,i=typeof a=="number"?this._$AC(e):(a.el===void 0&&(a.el=U.createElement(Ee(a.h,a.h[0]),this.options)),a);if(((r=this._$AH)==null?void 0:r._$AD)===i)this._$AH.p(t);else{const n=new Je(i,this),l=n.u(this.options);n.p(t),this.T(l),this._$AH=n}}_$AC(e){let t=me.get(e.strings);return t===void 0&&me.set(e.strings,t=new U(e)),t}k(e){ie(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let a,i=0;for(const r of e)i===t.length?t.push(a=new I(this.O(N()),this.O(N()),this,this.options)):a=t[i],a._$AI(r),i++;i<t.length&&(this._$AR(a&&a._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){var a;for((a=this._$AP)==null?void 0:a.call(this,!1,!0,t);e!==this._$AB;){const i=le(e).nextSibling;le(e).remove(),e=i}}setConnected(e){var t;this._$AM===void 0&&(this._$Cv=e,(t=this._$AP)==null||t.call(this,e))}}class V{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,a,i,r){this.type=1,this._$AH=m,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,a.length>2||a[0]!==""||a[1]!==""?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=m}_$AI(e,t=this,a,i){const r=this.strings;let n=!1;if(r===void 0)e=q(this,e,t,0),n=!M(e)||e!==this._$AH&&e!==D,n&&(this._$AH=e);else{const l=e;let s,c;for(e=r[0],s=0;s<r.length-1;s++)c=q(this,l[a+s],t,s),c===D&&(c=this._$AH[s]),n||(n=!M(c)||c!==this._$AH[s]),c===m?e=m:e!==m&&(e+=(c??"")+r[s+1]),this._$AH[s]=c}n&&!i&&this.j(e)}j(e){e===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Qe extends V{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===m?void 0:e}}class We extends V{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==m)}}class Fe extends V{constructor(e,t,a,i,r){super(e,t,a,i,r),this.type=5}_$AI(e,t=this){if((e=q(this,e,t,0)??m)===D)return;const a=this._$AH,i=e===m&&a!==m||e.capture!==a.capture||e.once!==a.once||e.passive!==a.passive,r=e!==m&&(a===m||i);i&&this.element.removeEventListener(this.name,this,a),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){var t;typeof this._$AH=="function"?this._$AH.call(((t=this.options)==null?void 0:t.host)??this.element,e):this._$AH.handleEvent(e)}}class Ke{constructor(e,t,a){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(e){q(this,e)}}const F=z.litHtmlPolyfillSupport;F==null||F(U,I),(z.litHtmlVersions??(z.litHtmlVersions=[])).push("3.3.3");const Ze=(o,e,t)=>{const a=(t==null?void 0:t.renderBefore)??e;let i=a._$litPart$;if(i===void 0){const r=(t==null?void 0:t.renderBefore)??null;a._$litPart$=i=new I(e.insertBefore(N(),r),r,void 0,t??{})}return i._$AI(o),i};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const A=globalThis;class T extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var t;const e=super.createRenderRoot();return(t=this.renderOptions).renderBefore??(t.renderBefore=e.firstChild),e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ze(t,this.renderRoot,this.renderOptions)}connectedCallback(){var e;super.connectedCallback(),(e=this._$Do)==null||e.setConnected(!0)}disconnectedCallback(){var e;super.disconnectedCallback(),(e=this._$Do)==null||e.setConnected(!1)}render(){return D}}var be;T._$litElement$=!0,T.finalized=!0,(be=A.litElementHydrateSupport)==null||be.call(A,{LitElement:T});const K=A.litElementPolyfillSupport;K==null||K({LitElement:T});(A.litElementVersions??(A.litElementVersions=[])).push("4.2.2");const Ye=["Familia","Salud","Libertad","Estabilidad","Aprendizaje","Creatividad","Amistad","Pareja","Trabajo con sentido","Dinero","Tiempo libre","Naturaleza","Honestidad","Justicia","Aventura","Tranquilidad","Reconocimiento","Autonomía","Comunidad","Espiritualidad","Humor","Disciplina","Generosidad","Seguridad","Curiosidad","Orgullo propio"],_e=[{key:"confirmacion",name:"Sesgo de confirmación",hint:"¿Buscaste solo datos que confirman lo que ya querías?"},{key:"coste-hundido",name:"Coste hundido",hint:"¿Seguís por lo ya invertido, aunque hoy no lo elegirías de cero?"},{key:"miedo",name:"Miedo disfrazado de prudencia",hint:"¿La opción «segura» es segura, o solo es la que menos miedo da?"},{key:"urgencia",name:"Urgencia falsa",hint:"¿Hay un plazo real, o te lo estás inventando para salir de la duda?"},{key:"aprobacion",name:"Aprobación ajena",hint:"¿Elegirías lo mismo si nadie se enterara nunca?"},{key:"reciente",name:"Lo último que pasó",hint:"¿Un hecho reciente y vistoso está pesando más que tu historia completa?"},{key:"optimismo",name:"Optimismo sin plan B",hint:"¿Tu escenario principal asume que todo sale bien a la primera?"},{key:"identidad",name:"Identidad",hint:"¿Estás defendiendo una idea de quién sos, en vez de mirar qué te conviene?"}],g=()=>{var o;return(o=globalThis.crypto)!=null&&o.randomUUID?globalThis.crypto.randomUUID():`id-${Date.now()}-${Math.random().toString(36).slice(2,9)}`},b=(o,e,t)=>Math.min(t,Math.max(e,Number(o)||0));function B(){return{version:1,isExample:!1,values:[],energy:[],decisions:[]}}function w(o){return b(o.importance,0,10)-b(o.coherence,0,10)}function ge(o){return w(o)*b(o.importance,0,10)}function Z(o=[]){if(!o.length)return null;const e=[...o].sort((r,n)=>ge(n)-ge(r)),t=o.reduce((r,n)=>r+b(n.importance,0,10),0),a=t?o.reduce((r,n)=>r+b(n.coherence,0,10)*b(n.importance,0,10),0)/t:0,i=o.filter(r=>Math.abs(w(r))<=1).length;return{count:o.length,weightedCoherence:Ce(a),biggestGap:e[0],mostAligned:[...o].sort((r,n)=>Math.abs(w(r))-Math.abs(w(n)))[0],aligned:i,sortedByGap:e}}function L(o=[],{sinceDays:e=null,now:t=new Date}={}){let a=o;if(e!=null){const n=new Date(t);n.setDate(n.getDate()-e),a=o.filter(l=>new Date(`${l.date}T12:00:00`)>=n)}const i=a.filter(n=>n.delta>0).reduce((n,l)=>n+l.delta,0),r=a.filter(n=>n.delta<0).reduce((n,l)=>n+l.delta,0);return{count:a.length,positive:i,negative:r,net:i+r}}function ve(o=[]){const e=new Map;for(const t of o){const a=(t.activity||"").trim().toLowerCase();if(!a)continue;const i=e.get(a)||{activity:t.activity.trim(),total:0,count:0};i.total+=b(t.delta,-5,5),i.count+=1,e.set(a,i)}return[...e.values()].map(t=>({...t,average:Ce(t.total/t.count)})).sort((t,a)=>a.total-t.total)}function Ae(o,e={}){const t=o.criteria||[],a=r=>Math.max(0,e[r.id]??b(r.weight,0,10)),i=t.reduce((r,n)=>r+a(n),0);return(o.options||[]).map(r=>{let n=0;const l=t.map(s=>{var p,v;const c=b(((v=(p=o.scores)==null?void 0:p[r.id])==null?void 0:v[s.id])??0,0,10),u=i?c*a(s)/i:0;return n+=u,{criterionId:s.id,score:c,weight:a(s),contribution:X(u)}});return{optionId:r.id,name:r.name,total:X(n),detail:l}}).sort((r,n)=>n.total-r.total)}function Xe(o){const e=Ae(o);if(e.length<2)return{ranking:e,winner:e[0]||null,margin:0,tie:!1};const t=X(e[0].total-e[1].total);return{ranking:e,winner:e[0],margin:t,tie:t<.25}}function et(o){const e=o.criteria||[];if(!e.length||(o.options||[]).length<2)return null;const t=[...e].sort((n,l)=>l.weight-n.weight)[0],a=[{label:`Sin «${t.name}»`,factor:0},{label:`«${t.name}» a la mitad`,factor:.5},{label:"Como está ahora",factor:1},{label:`«${t.name}» el doble`,factor:2},{label:`«${t.name}» el triple`,factor:3}].map(n=>{var s,c;const l=Ae(o,{[t.id]:b(t.weight,0,10)*n.factor});return{...n,winner:((s=l[0])==null?void 0:s.name)||"—",winnerTotal:((c=l[0])==null?void 0:c.total)??0,ranking:l}}),i=a[2].winner,r=a.every(n=>n.winner===i);return{mainCriterion:t,scenarios:a,robust:r,baseWinner:i}}function fe(o=[],e=new Date){const t=o.filter(h=>h.chosen),a=o.filter(h=>h.outcomeRating),i=e.toISOString().slice(0,10),r=t.filter(h=>!h.outcomeRating&&h.reviewDate&&h.reviewDate<=i),n=a.filter(h=>h.outcomeRating==="mejor").length,l=a.filter(h=>h.outcomeRating==="igual").length,s=a.filter(h=>h.outcomeRating==="peor").length,c=a.filter(h=>h.confidence!=null&&h.confidence!==""),u=c.length?Math.round(c.reduce((h,$)=>h+b($.confidence,0,100),0)/c.length):null,p=a.length?Math.round((n+l)/a.length*100):null,v={};for(const h of o)for(const[$,y]of Object.entries(h.biases||{}))y&&(v[$]=(v[$]||0)+1);const f=Object.entries(v).map(([h,$])=>{var y;return{key:h,count:$,name:((y=_e.find(j=>j.key===h))==null?void 0:y.name)||h}}).sort((h,$)=>$.count-h.count);return{total:o.length,open:o.length-t.length,decided:t.length,reviewed:a.length,pendingReview:r.length,better:n,asExpected:l,worse:s,avgConfidence:u,okRate:p,topBiases:f}}function Se(o){if(!o||typeof o!="object")return{ok:!1,error:"El archivo no contiene un objeto válido."};for(const e of["values","energy","decisions"])if(!Array.isArray(o[e]))return{ok:!1,error:`Falta la lista «${e}» o no es una lista.`};return{ok:!0,state:{version:1,isExample:!!o.isExample,values:o.values,energy:o.energy,decisions:o.decisions}}}const R=o=>{const e=new Date;return e.setDate(e.getDate()-o),e.toISOString().slice(0,10)},tt=o=>R(-60);function at(){const o=(h,$,y,j="")=>({id:g(),name:h,importance:$,coherence:y,note:j}),e=(h,$,y,j)=>({id:g(),activity:h,delta:$,date:R(y),category:j,note:""}),t={id:g(),name:"Quedarme y renegociar"},a={id:g(),name:"Cambiar de trabajo"},i={id:g(),name:"Probar 3 meses y revisar"},r={id:g(),name:"Ingresos",weight:8},n={id:g(),name:"Tiempo con la familia",weight:9},l={id:g(),name:"Aprendizaje",weight:6},s={id:g(),name:"Tranquilidad",weight:7},c={id:g(),name:"Comprar usado"},u={id:g(),name:"Seguir sin coche"},p={id:g(),name:"Coste total",weight:9},v={id:g(),name:"Comodidad",weight:6},f={id:g(),name:"Preocupaciones",weight:5};return{version:1,isExample:!0,values:[o("Familia",10,6,"Ejemplo: quiero estar más presente entre semana."),o("Salud",9,5,"Ejemplo: duermo poco cuando hay turnos largos."),o("Aprendizaje",8,7),o("Estabilidad",8,8),o("Tiempo libre",7,4),o("Honestidad",9,9)],energy:[e("Caminar sin el teléfono",4,1,"Cuerpo"),e("Reuniones sin agenda",-3,1,"Trabajo"),e("Cocinar en casa",3,2,"Casa"),e("Redes antes de dormir",-4,2,"Pantallas"),e("Estudiar algo nuevo",4,3,"Mente"),e("Tráfico y prisas",-3,4,"Calle"),e("Charla larga con un amigo",5,5,"Vínculos"),e("Reuniones sin agenda",-2,6,"Trabajo"),e("Caminar sin el teléfono",3,7,"Cuerpo"),e("Redes antes de dormir",-3,8,"Pantallas")],decisions:[{id:g(),title:"Ejemplo: ¿cambio de trabajo este año?",context:"Ejemplo ficticio para ver cómo funciona la matriz. Borralo cuando quieras.",created:R(6),reviewDate:tt(),options:[t,a,i],criteria:[r,n,l,s],scores:{[t.id]:{[r.id]:7,[n.id]:5,[l.id]:4,[s.id]:8},[a.id]:{[r.id]:8,[n.id]:7,[l.id]:9,[s.id]:4},[i.id]:{[r.id]:7,[n.id]:6,[l.id]:7,[s.id]:6}},premortem:"Ejemplo: salió mal porque el nuevo horario era peor de lo prometido y no lo dejé por escrito.",t10:{m10:"Ejemplo: en 10 minutos me da vértigo.",m10mo:"Ejemplo: en 10 meses, si aprendí algo nuevo, habrá valido la pena.",y10:"Ejemplo: en 10 años esto será una anécdota, elija lo que elija."},biases:{miedo:!0,"coste-hundido":!0},chosen:"",expectation:"",confidence:"",outcome:"",outcomeRating:"",lessons:""},{id:g(),title:"Ejemplo: coche usado o seguir sin coche",context:"Ejemplo ficticio ya decidido y revisado, para ver el diario.",created:R(120),reviewDate:R(10),options:[c,u],criteria:[p,v,f],scores:{[c.id]:{[p.id]:4,[v.id]:9,[f.id]:5},[u.id]:{[p.id]:9,[v.id]:4,[f.id]:8}},premortem:"Ejemplo: salió mal porque las reparaciones se comieron el ahorro.",t10:{m10:"",m10mo:"Ejemplo: en 10 meses quiero no pensar en el transporte.",y10:""},biases:{optimismo:!0},chosen:c.id,expectation:"Ejemplo: espero gastar menos de lo que gastaba en taxis y ganar fines de semana.",confidence:70,outcome:"Ejemplo: gasté algo más en reparaciones, pero los fines de semana cambiaron.",outcomeRating:"igual",lessons:"Ejemplo: pedir presupuesto de mantenimiento antes de comprar, no después."}]}}const Ce=o=>Math.round(o*10)/10,X=o=>Math.round(o*100)/100,De="espejo-v1",it=[["inicio","Inicio"],["valores","Valores"],["energia","Energía"],["decisiones","Decisiones"],["patrones","Patrones"],["datos","Tus datos"]];function st(){try{const o=localStorage.getItem(De);if(!o)return B();const e=Se(JSON.parse(o));return e.ok?e.state:B()}catch{return B()}}class ee extends T{constructor(){super(),this.tab="inicio",this.state=st(),this.selectedDecisionId=null,this.message="",this.energyDelta=3}save(){try{localStorage.setItem(De,JSON.stringify(this.state))}catch{}}mutate(e){e(this.state),this.state={...this.state},this.save(),this.requestUpdate()}say(e){this.message=e}go(e){this.tab=e,this.message="",window.scrollTo({top:0})}field(e){var t,a;return((a=(t=this.shadowRoot.getElementById(e))==null?void 0:t.value)==null?void 0:a.trim())??""}get hasData(){return this.state.values.length||this.state.energy.length||this.state.decisions.length}get selectedDecision(){return this.state.decisions.find(e=>e.id===this.selectedDecisionId)||null}loadExample(){this.hasData&&!confirm("Esto reemplaza tus datos actuales por los de ejemplo. ¿Seguís?")||(this.state=at(),this.save(),this.selectedDecisionId=null,this.say("Datos de ejemplo cargados. Son ficticios: explorá tranquilo y borralos desde «Tus datos» cuando quieras."),this.requestUpdate())}clearAll(){confirm("¿Borrar TODOS tus datos de Espejo en este navegador? No hay copia en ningún servidor.")&&confirm("Última confirmación: se borran valores, energía y decisiones. ¿Borrar?")&&(this.state=B(),this.save(),this.selectedDecisionId=null,this.say("Todo borrado. El espejo quedó en blanco."),this.requestUpdate())}exportJson(){const e=new Blob([JSON.stringify(this.state,null,2)],{type:"application/json"}),t=document.createElement("a");t.href=URL.createObjectURL(e),t.download=`espejo-${new Date().toISOString().slice(0,10)}.json`,t.click(),URL.revokeObjectURL(t.href),this.say("Copia exportada. Guardala donde quieras: es tu único respaldo.")}async importJson(e){var a;const t=(a=e.target.files)==null?void 0:a[0];if(e.target.value="",!!t)try{const i=Se(JSON.parse(await t.text()));if(!i.ok){this.say(`No se pudo importar: ${i.error}`);return}if(this.hasData&&!confirm("Importar reemplaza tus datos actuales. ¿Seguís?"))return;this.state=i.state,this.save(),this.selectedDecisionId=null,this.say("Datos importados correctamente."),this.requestUpdate()}catch{this.say("No se pudo importar: el archivo no es un JSON válido.")}}renderHome(){const e=Z(this.state.values),t=fe(this.state.decisions),a=L(this.state.energy,{sinceDays:7});return d`
      <p class="kicker">Autoconocimiento y decisión</p>
      <h2 class="page">Mirate antes<br>de decidir.</h2>
      <p class="lede">Espejo junta tres cosas que solemos mirar por separado: qué valores decís
      que te importan, qué actividades te dan o te quitan energía, y cómo decidís cuando la
      decisión es importante. Sin cuenta y sin servidor: todo queda en este navegador.</p>

      <div class="notice" role="note">
        <strong>Esto no es terapia ni un diagnóstico psicológico.</strong> Es una herramienta de
        reflexión personal. No interpreta tu mente ni te dice quién sos: solo ordena lo que vos
        mismo cargás, para que lo veas con más claridad. Si estás pasando un momento difícil,
        hablar con un profesional es otra cosa, y vale la pena.
      </div>

      ${this.hasData?d`
        <div class="stats">
          <div class="stat"><b>${e?`${e.weightedCoherence}`:"—"}</b><span>coherencia con tus valores (0–10, ponderada)</span></div>
          <div class="stat"><b>${a.count?a.net>0?`+${a.net}`:a.net:"—"}</b><span>balance de energía, últimos 7 días</span></div>
          <div class="stat"><b>${t.open}</b><span>decisiones abiertas</span></div>
          <div class="stat"><b>${t.pendingReview}</b><span>decisiones esperando revisión</span></div>
        </div>
        ${e!=null&&e.biggestGap&&w(e.biggestGap)>=2?d`
          <p class="lede">Tu brecha más grande hoy: <strong>${e.biggestGap.name}</strong>
          (importancia ${e.biggestGap.importance}, coherencia ${e.biggestGap.coherence}).
          No es un reproche; es el primer lugar donde mirar.</p>`:m}
        ${t.pendingReview?d`
          <p class="lede">Tenés ${t.pendingReview} decisión(es) con fecha de revisión cumplida.
          <button class="btn small" @click=${()=>this.go("decisiones")}>Revisarlas</button></p>`:m}
      `:d`
        <div class="empty">
          <span class="serif">El espejo está en blanco.</span>
          <p>Todavía no cargaste nada, y así tiene que ser: acá no hay datos de nadie más.
          Empezá por tus valores, o mirá primero cómo funciona con datos ficticios.</p>
          <div class="row" style="justify-content:center">
            <button class="btn" @click=${()=>this.go("valores")}>Empezar por mis valores</button>
            <button class="btn ghost" @click=${this.loadExample}>Cargar datos de ejemplo</button>
          </div>
        </div>`}

      <section class="block">
        <h3>Cómo se usa, en orden</h3>
        <p class="hint"><strong>1. Valores.</strong> Elegí los tuyos y puntuá cuánto importan contra
        cuánto los estás viviendo. La brecha entre las dos cifras es la conversación.</p>
        <p class="hint"><strong>2. Energía.</strong> Registrá en diez segundos qué te cargó y qué te
        descargó. En dos semanas el patrón se ve solo.</p>
        <p class="hint"><strong>3. Decisiones.</strong> Para lo importante: opciones, criterios con
        peso, matriz, premortem, regla 10/10/10 y checklist de sesgos. Después, diario: qué
        esperabas y qué pasó en realidad.</p>
        <p class="hint"><strong>4. Patrones.</strong> Estadísticas simples de tu propio diario.
        Describen; no diagnostican.</p>
      </section>
    `}toggleCatalogValue(e){const t=this.state.values.find(a=>a.name===e);this.mutate(a=>{t?a.values=a.values.filter(i=>i.id!==t.id):a.values=[...a.values,{id:g(),name:e,importance:8,coherence:5,note:""}]})}addCustomValue(){const e=this.field("custom-value");if(e){if(this.state.values.some(t=>t.name.toLowerCase()===e.toLowerCase())){this.say("Ese valor ya está en tu lista.");return}this.mutate(t=>{t.values=[...t.values,{id:g(),name:e,importance:8,coherence:5,note:""}]}),this.shadowRoot.getElementById("custom-value").value=""}}moveValue(e,t){this.mutate(a=>{const i=a.values.findIndex(n=>n.id===e),r=i+t;i<0||r<0||r>=a.values.length||([a.values[i],a.values[r]]=[a.values[r],a.values[i]])})}renderValues(){const e=Z(this.state.values),t=new Set(this.state.values.map(a=>a.name));return d`
      <p class="kicker">Paso 1</p>
      <h2 class="page">Tus valores,<br>sin maquillaje.</h2>
      <p class="lede">Elegí entre 5 y 8. Para cada uno, dos cifras honestas: cuánto te importa
      y cuánto lo estás viviendo hoy. Nadie ve esto salvo vos.</p>

      <div class="chips" role="group" aria-label="Valores para elegir">
        ${Ye.map(a=>d`
          <button class="chip" aria-pressed=${t.has(a)} @click=${()=>this.toggleCatalogValue(a)}>${a}</button>`)}
      </div>
      <div class="row">
        <div style="flex:1; min-width:220px">
          <label for="custom-value">¿Falta el tuyo? Agregalo con tus palabras</label>
          <input id="custom-value" type="text" maxlength="40" placeholder="Ej.: cuidar a mi vieja"
            @keydown=${a=>{a.key==="Enter"&&this.addCustomValue()}}>
        </div>
        <button class="btn ghost" @click=${this.addCustomValue}>Agregar valor</button>
      </div>

      ${this.state.values.length?d`
        ${e?d`<div class="stats">
          <div class="stat"><b>${e.weightedCoherence}</b><span>coherencia ponderada (0–10)</span></div>
          <div class="stat"><b>${e.aligned}/${e.count}</b><span>valores alineados (brecha ≤ 1)</span></div>
          <div class="stat"><b>${e.biggestGap.name}</b><span>mayor brecha: ${w(e.biggestGap)>0?"+":""}${w(e.biggestGap)}</span></div>
        </div>`:m}
        <p class="hint">El orden también dice algo: subí los que van primero en tu vida hoy,
        no en la que te gustaría contar.</p>
        ${this.state.values.map((a,i)=>{const r=w(a);return d`
          <div class="value-row">
            <div class="rank" aria-hidden="true">${i+1}</div>
            <div>
              <div class="value-head">
                <h4>${a.name}</h4>
                <span class="gap-tag ${Math.abs(r)<=1?"ok":"bad"}">
                  ${r>1?`brecha de ${r}`:r<-1?`lo vivís más de lo que lo puntuás (${r})`:"alineado"}
                </span>
              </div>
              <div class="bar-track" aria-hidden="true">
                <div class="bar-fill ${Math.abs(r)<=1?"sage":""}" style="width:${a.coherence*10}%"></div>
              </div>
              <div class="sliders">
                <div>
                  <label for="imp-${a.id}">Importancia: <output>${a.importance}</output>/10</label>
                  <input id="imp-${a.id}" type="range" min="0" max="10" step="1" .value=${String(a.importance)}
                    @input=${n=>this.mutate(l=>{l.values.find(s=>s.id===a.id).importance=Number(n.target.value)})}>
                </div>
                <div>
                  <label for="coh-${a.id}">Coherencia hoy: <output>${a.coherence}</output>/10</label>
                  <input id="coh-${a.id}" type="range" min="0" max="10" step="1" .value=${String(a.coherence)}
                    @input=${n=>this.mutate(l=>{l.values.find(s=>s.id===a.id).coherence=Number(n.target.value)})}>
                </div>
              </div>
              <label for="note-${a.id}">¿Qué se ve cuando este valor está vivo? <small>Una frase concreta, no un eslogan.</small></label>
              <input id="note-${a.id}" type="text" maxlength="160" .value=${a.note||""}
                placeholder="Ej.: ceno en casa cuatro noches por semana"
                @change=${n=>this.mutate(l=>{l.values.find(s=>s.id===a.id).note=n.target.value})}>
              <div class="row" style="margin-top:.6rem">
                <button class="icon-btn" aria-label="Subir ${a.name}" @click=${()=>this.moveValue(a.id,-1)}>↑</button>
                <button class="icon-btn" aria-label="Bajar ${a.name}" @click=${()=>this.moveValue(a.id,1)}>↓</button>
                <button class="icon-btn" @click=${()=>this.mutate(n=>{n.values=n.values.filter(l=>l.id!==a.id)})}>Quitar</button>
              </div>
            </div>
          </div>`})}
      `:d`
        <div class="empty"><span class="serif">Todavía no elegiste valores.</span>
        Tocá los que te representen arriba. Si dudás entre dos, elegí el que defenderías
        cuando cuesta algo.</div>`}
    `}addEnergy(){const e=this.field("energy-activity");if(!e){this.say("Escribí qué actividad fue.");return}const t=this.field("energy-date")||new Date().toISOString().slice(0,10),a=this.field("energy-category");this.mutate(i=>{i.energy=[{id:g(),activity:e,delta:this.energyDelta,date:t,category:a,note:""},...i.energy]}),this.shadowRoot.getElementById("energy-activity").value="",this.say(`Registrado: ${e} (${this.energyDelta>0?"+":""}${this.energyDelta}).`)}renderEnergy(){const e=L(this.state.energy),t=L(this.state.energy,{sinceDays:7}),a=L(this.state.energy,{sinceDays:30}),i=ve(this.state.energy),r=Math.max(5,...i.map(l=>Math.abs(l.total))),n=new Date().toISOString().slice(0,10);return d`
      <p class="kicker">Paso 2</p>
      <h2 class="page">¿Qué te carga<br>y qué te descarga?</h2>
      <p class="lede">Registro rápido, sin diario íntimo: actividad y un número entre −5 y +5.
      La gracia no está en un día suelto, está en lo que se repite.</p>

      <section class="block">
        <h3>Registrar ahora</h3>
        <div class="grid2">
          <div>
            <label for="energy-activity">Actividad</label>
            <input id="energy-activity" type="text" maxlength="60" placeholder="Ej.: caminar sin el teléfono"
              @keydown=${l=>{l.key==="Enter"&&this.addEnergy()}}>
          </div>
          <div>
            <label for="energy-category">Categoría <small>Opcional: trabajo, casa, cuerpo…</small></label>
            <input id="energy-category" type="text" maxlength="30" placeholder="Ej.: cuerpo">
          </div>
        </div>
        <div class="grid2">
          <div>
            <label for="energy-delta">Energía: <output>${this.energyDelta>0?"+":""}${this.energyDelta}</output>
              <small>−5 te dejó vacío · 0 neutro · +5 te dejó encendido</small></label>
            <input id="energy-delta" type="range" min="-5" max="5" step="1" .value=${String(this.energyDelta)}
              @input=${l=>{this.energyDelta=Number(l.target.value)}}>
          </div>
          <div>
            <label for="energy-date">Fecha</label>
            <input id="energy-date" type="date" .value=${n}>
          </div>
        </div>
        <p><button class="btn" @click=${this.addEnergy}>Registrar</button></p>
      </section>

      ${this.state.energy.length?d`
        <div class="stats">
          <div class="stat"><b>${t.net>0?"+":""}${t.net}</b><span>balance 7 días (${t.count} registros)</span></div>
          <div class="stat"><b>${a.net>0?"+":""}${a.net}</b><span>balance 30 días (${a.count} registros)</span></div>
          <div class="stat"><b>+${e.positive} / ${e.negative}</b><span>total que suma / total que resta</span></div>
        </div>

        <section class="block">
          <h3>Por actividad</h3>
          <p class="hint">Suma histórica de cada actividad. Lo de la derecha te carga; lo de la
          izquierda te descarga. Mirá sobre todo lo que se repite muchas veces.</p>
          ${i.map(l=>{const s=Math.abs(l.total)/r*50,c=l.total>=0;return d`<div class="diverging">
              <span>${l.activity} <small>(${l.count}×, prom. ${l.average>0?"+":""}${l.average})</small></span>
              <div class="track" aria-hidden="true">
                <div class="fill" style="${c?`left:50%;width:${s}%;background:var(--sage)`:`right:50%;width:${s}%;background:var(--terra)`}"></div>
              </div>
              <span class="${c?"energy-pos":"energy-neg"}">${l.total>0?"+":""}${l.total}</span>
            </div>`})}
        </section>

        <section class="block">
          <h3>Últimos registros</h3>
          <div class="scroll-x"><table>
            <thead><tr><th>Fecha</th><th>Actividad</th><th>Categoría</th><th>Energía</th><th><span class="sr-only">Acciones</span></th></tr></thead>
            <tbody>
              ${[...this.state.energy].sort((l,s)=>s.date.localeCompare(l.date)).slice(0,30).map(l=>d`
                <tr>
                  <td>${l.date}</td><td>${l.activity}</td><td>${l.category||"—"}</td>
                  <td class="${l.delta>=0?"energy-pos":"energy-neg"}">${l.delta>0?"+":""}${l.delta}</td>
                  <td><button class="icon-btn" aria-label="Borrar registro ${l.activity}"
                    @click=${()=>this.mutate(s=>{s.energy=s.energy.filter(c=>c.id!==l.id)})}>Borrar</button></td>
                </tr>`)}
            </tbody>
          </table></div>
        </section>
      `:d`
        <div class="empty"><span class="serif">Sin registros todavía.</span>
        Cargá tres cosas de hoy: una que te dio energía, una que te la quitó y una neutra.
        Con eso ya hay espejo.</div>`}
    `}newDecision(){const e=this.field("new-decision-title")||"Decisión sin título",t={id:g(),title:e,context:"",created:new Date().toISOString().slice(0,10),reviewDate:"",options:[{id:g(),name:"Opción A"},{id:g(),name:"Opción B"}],criteria:[{id:g(),name:"Lo que más me importa",weight:8}],scores:{},premortem:"",t10:{m10:"",m10mo:"",y10:""},biases:{},chosen:"",expectation:"",confidence:"",outcome:"",outcomeRating:"",lessons:""};this.mutate(a=>{a.decisions=[t,...a.decisions]}),this.selectedDecisionId=t.id}updateDecision(e,t){this.mutate(a=>{const i=a.decisions.find(r=>r.id===e);i&&t(i)})}decisionStatus(e){return e.outcomeRating?["revisada","done"]:e.chosen?["decidida · diario abierto","done"]:["abierta","open"]}renderDecisions(){const e=this.selectedDecision;return d`
      <p class="kicker">Paso 3</p>
      <h2 class="page">Decidir con<br>los ojos abiertos.</h2>
      <p class="lede">La matriz no decide por vos: obliga a declarar qué pesa y cuánto.
      Después vienen el premortem, el 10/10/10 y los sesgos, que es donde la decisión
      se vuelve honesta.</p>

      <div class="row" style="margin-top:1.4rem">
        <div style="flex:1; min-width:240px">
          <label for="new-decision-title">Nueva decisión importante</label>
          <input id="new-decision-title" type="text" maxlength="90" placeholder="Ej.: ¿acepto la oferta o me quedo?"
            @keydown=${t=>{t.key==="Enter"&&this.newDecision()}}>
        </div>
        <button class="btn" @click=${this.newDecision}>Crear decisión</button>
      </div>

      ${this.state.decisions.length?d`
        <ul class="decision-list">
          ${this.state.decisions.map(t=>{const[a,i]=this.decisionStatus(t);return d`<li><button @click=${()=>{this.selectedDecisionId=t.id,this.message=""}}
              aria-current=${this.selectedDecisionId===t.id?"true":"false"}>
              <span class="t">${t.title}</span>
              <span class="pill ${i}">${a}${t.reviewDate&&!t.outcomeRating?` · revisar ${t.reviewDate}`:""}</span>
            </button></li>`})}
        </ul>
      `:d`
        <div class="empty"><span class="serif">Ninguna decisión cargada.</span>
        Traé una real, de las que te dan vueltas en la cabeza a las 3 de la mañana.
        Para las chicas no hace falta espejo.</div>`}
      ${e?this.renderDecisionEditor(e):m}
    `}renderDecisionEditor(e){var r,n,l;const t=Xe(e),a=et(e),i=s=>this.updateDecision(e.id,s);return d`
      <hr class="rule">
      <label for="d-title">Título</label>
      <input id="d-title" type="text" maxlength="90" .value=${e.title}
        @change=${s=>i(c=>{c.title=s.target.value})}>
      <label for="d-context">Contexto <small>Los hechos, sin adjetivos. ¿Qué sabés seguro y qué estás suponiendo?</small></label>
      <textarea id="d-context" .value=${e.context||""}
        @change=${s=>i(c=>{c.context=s.target.value})}></textarea>

      <section class="block">
        <h3>Opciones y criterios</h3>
        <p class="hint">Criterios con peso de 0 a 10: cuánto debería importar cada uno
        <em>para vos</em>, no cuánto importa en general. Puntuá cada opción de 0 a 10
        en cada criterio. La matriz normaliza los pesos sola.</p>
        <div class="grid2">
          <div>
            <h4 class="serif">Opciones</h4>
            ${e.options.map(s=>d`<div class="row" style="margin-bottom:.5rem">
              <input type="text" maxlength="60" .value=${s.name} aria-label="Nombre de la opción"
                style="flex:1" @change=${c=>i(u=>{u.options.find(p=>p.id===s.id).name=c.target.value})}>
              <button class="icon-btn" aria-label="Quitar opción ${s.name}"
                @click=${()=>i(c=>{c.options=c.options.filter(u=>u.id!==s.id),delete c.scores[s.id]})}>Quitar</button>
            </div>`)}
            <button class="btn ghost small" @click=${()=>i(s=>{s.options=[...s.options,{id:g(),name:`Opción ${String.fromCharCode(65+s.options.length)}`}]})}>+ Agregar opción</button>
          </div>
          <div>
            <h4 class="serif">Criterios (peso 0–10)</h4>
            ${e.criteria.map(s=>d`<div class="row" style="margin-bottom:.5rem">
              <input type="text" maxlength="50" .value=${s.name} aria-label="Nombre del criterio"
                style="flex:1" @change=${c=>i(u=>{u.criteria.find(p=>p.id===s.id).name=c.target.value})}>
              <input type="number" min="0" max="10" step="1" .value=${String(s.weight)} aria-label="Peso de ${s.name}"
                style="width:4.6rem" @change=${c=>i(u=>{u.criteria.find(p=>p.id===s.id).weight=b(c.target.value,0,10)})}>
              <button class="icon-btn" aria-label="Quitar criterio ${s.name}"
                @click=${()=>i(c=>{c.criteria=c.criteria.filter(u=>u.id!==s.id)})}>Quitar</button>
            </div>`)}
            <button class="btn ghost small" @click=${()=>i(s=>{s.criteria=[...s.criteria,{id:g(),name:"Nuevo criterio",weight:5}]})}>+ Agregar criterio</button>
          </div>
        </div>

        ${e.options.length&&e.criteria.length?d`
        <div class="scroll-x"><table aria-label="Matriz de puntuación">
          <thead><tr><th>Opción \\ criterio</th>${e.criteria.map(s=>d`<th>${s.name} <small>(peso ${s.weight})</small></th>`)}</tr></thead>
          <tbody>
            ${e.options.map(s=>d`<tr>
              <td><strong>${s.name}</strong></td>
              ${e.criteria.map(c=>{var u,p;return d`<td>
                <input type="number" min="0" max="10" step="0.5"
                  .value=${String(((p=(u=e.scores)==null?void 0:u[s.id])==null?void 0:p[c.id])??0)}
                  aria-label="${s.name} en ${c.name}, de 0 a 10"
                  @change=${v=>i(f=>{f.scores[s.id]=f.scores[s.id]||{},f.scores[s.id][c.id]=b(v.target.value,0,10)})}>
              </td>`})}
            </tr>`)}
          </tbody>
        </table></div>`:m}
      </section>

      ${t.winner&&e.options.length>=2?d`
        <div class="verdict" aria-live="polite">
          <p class="kicker">Según tus propios pesos</p>
          <p class="winner">${t.winner.name}</p>
          <p>${t.tie?"Empate técnico: la matriz no separa. La decisión está en otro lado; mirá el premortem y el 10/10/10.":`Gana por ${t.margin} puntos sobre la segunda. Un margen chico pide más conversación; uno grande, menos.`}</p>
        </div>
        ${t.ranking.map(s=>d`
          <div class="rank-row">
            <span>${s.name}</span>
            <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${s.total*10}%"></div></div>
            <span class="score">${s.total}</span>
          </div>`)}
      `:d`<p class="hint">Cargá al menos dos opciones para ver el resultado ponderado.</p>`}

      ${a?d`
      <section class="block">
        <h3>Sensibilidad: ¿y si tu criterio principal pesa distinto?</h3>
        <p class="hint">Tu criterio con más peso es <strong>«${a.mainCriterion.name}»</strong>.
        ${a.robust?"El ganador no cambia aunque ese criterio desaparezca o se triplique: decisión robusta, al menos sobre el papel.":"El ganador cambia según cuánto pese ese criterio. Ahí está la verdadera discusión: no es qué opción, es cuánto te importa eso."}</p>
        <div class="scroll-x"><table>
          <thead><tr><th>Escenario</th><th>Ganaría</th><th>Puntaje</th></tr></thead>
          <tbody>${a.scenarios.map(s=>d`
            <tr><td>${s.label}</td><td><strong>${s.winner}</strong></td><td>${s.winnerTotal}</td></tr>`)}
          </tbody>
        </table></div>
      </section>`:m}

      <section class="block">
        <h3>Premortem</h3>
        <label for="d-premortem">Imaginá que ya pasó un año y salió mal. ¿Por qué salió mal?
          <small>Escribilo en pasado, como si ya hubiera pasado. Ahí aparecen los riesgos que el optimismo esconde.</small></label>
        <textarea id="d-premortem" .value=${e.premortem||""}
          @change=${s=>i(c=>{c.premortem=s.target.value})}></textarea>
      </section>

      <section class="block">
        <h3>Regla 10 / 10 / 10</h3>
        <p class="hint">La misma decisión, tres distancias. Lo que en 10 minutos es un drama,
        en 10 años suele ser una nota al pie.</p>
        <div class="grid3">
          <div><label for="d-t10m">En 10 minutos…</label>
            <textarea id="d-t10m" .value=${((r=e.t10)==null?void 0:r.m10)||""} @change=${s=>i(c=>{c.t10.m10=s.target.value})}></textarea></div>
          <div><label for="d-t10mo">En 10 meses…</label>
            <textarea id="d-t10mo" .value=${((n=e.t10)==null?void 0:n.m10mo)||""} @change=${s=>i(c=>{c.t10.m10mo=s.target.value})}></textarea></div>
          <div><label for="d-t10y">En 10 años…</label>
            <textarea id="d-t10y" .value=${((l=e.t10)==null?void 0:l.y10)||""} @change=${s=>i(c=>{c.t10.y10=s.target.value})}></textarea></div>
        </div>
      </section>

      <section class="block">
        <h3>Checklist de sesgos</h3>
        <p class="hint">Marcá los que reconozcas en vos <em>en esta</em> decisión. No es un examen:
        reconocer uno ya cambia la conversación.</p>
        ${_e.map(s=>{var c;return d`
          <div class="bias">
            <input type="checkbox" id="bias-${e.id}-${s.key}" .checked=${!!((c=e.biases)!=null&&c[s.key])}
              @change=${u=>i(p=>{p.biases[s.key]=u.target.checked})}>
            <label for="bias-${e.id}-${s.key}">${s.name}<small>${s.hint}</small></label>
          </div>`})}
      </section>

      <section class="block">
        <h3>Diario de decisión</h3>
        <p class="hint">Lo que escribas hoy es lo que tu yo de dentro de unos meses va a poder
        contrastar. Sin esto, la memoria reescribe la historia a su favor.</p>
        <div class="grid2">
          <div>
            <label for="d-chosen">¿Qué elegís?</label>
            <select id="d-chosen" .value=${e.chosen||""}
              @change=${s=>i(c=>{c.chosen=s.target.value})}>
              <option value="">Todavía no decidí</option>
              ${e.options.map(s=>d`<option value=${s.id}>${s.name}</option>`)}
            </select>
          </div>
          <div>
            <label for="d-review">Fecha de revisión</label>
            <input id="d-review" type="date" .value=${e.reviewDate||""}
              @change=${s=>i(c=>{c.reviewDate=s.target.value})}>
          </div>
        </div>
        <label for="d-expectation">¿Qué esperás que pase?
          <small>Concreto y comprobable: «en tres meses…». Si no se puede comprobar, no es una expectativa, es un deseo.</small></label>
        <textarea id="d-expectation" .value=${e.expectation||""}
          @change=${s=>i(c=>{c.expectation=s.target.value})}></textarea>
        <label for="d-confidence">¿Cuánta confianza tenés? (0–100 %)</label>
        <input id="d-confidence" type="number" min="0" max="100" step="5"
          .value=${e.confidence===""||e.confidence==null?"":String(e.confidence)}
          style="max-width:9rem"
          @change=${s=>i(c=>{c.confidence=s.target.value===""?"":b(s.target.value,0,100)})}>

        <hr class="rule">
        <h4 class="serif" style="font-size:1.2rem">Al revisar: ¿qué pasó en realidad?</h4>
        <label for="d-outcome">Lo que pasó</label>
        <textarea id="d-outcome" .value=${e.outcome||""}
          @change=${s=>i(c=>{c.outcome=s.target.value})}></textarea>
        <div class="grid2">
          <div>
            <label for="d-rating">Contra lo que esperabas, salió…</label>
            <select id="d-rating" .value=${e.outcomeRating||""}
              @change=${s=>i(c=>{c.outcomeRating=s.target.value})}>
              <option value="">Todavía no revisé</option>
              <option value="mejor">Mejor de lo esperado</option>
              <option value="igual">Más o menos como esperaba</option>
              <option value="peor">Peor de lo esperado</option>
            </select>
          </div>
          <div>
            <label for="d-lessons">¿Qué aprendés para la próxima?</label>
            <input id="d-lessons" type="text" maxlength="220" .value=${e.lessons||""}
              @change=${s=>i(c=>{c.lessons=s.target.value})}>
          </div>
        </div>
      </section>

      <p style="margin-top:2rem">
        <button class="btn danger small" @click=${()=>{confirm(`¿Borrar la decisión «${e.title}» y su diario?`)&&(this.mutate(s=>{s.decisions=s.decisions.filter(c=>c.id!==e.id)}),this.selectedDecisionId=null)}}>Borrar esta decisión</button>
      </p>
    `}renderPatterns(){const e=fe(this.state.decisions),t=Z(this.state.values),a=ve(this.state.energy),i=a[0],r=a[a.length-1];return this.hasData?d`
      <p class="kicker">Paso 4</p>
      <h2 class="page">Lo que tu diario<br>ya sabe de vos.</h2>
      <p class="lede">Estadísticas simples y descriptivas de lo que vos cargaste.
      Con pocos datos, tomalas como pistas, no como verdades. Nada de esto es un diagnóstico.</p>

      <div class="stats">
        <div class="stat"><b>${e.total}</b><span>decisiones registradas</span></div>
        <div class="stat"><b>${e.reviewed}</b><span>decisiones revisadas</span></div>
        <div class="stat"><b>${e.okRate==null?"—":`${e.okRate}%`}</b>
          <span>salieron igual o mejor de lo esperado (n=${e.reviewed})</span></div>
        <div class="stat"><b>${e.avgConfidence==null?"—":`${e.avgConfidence}%`}</b>
          <span>confianza media que declaraste al decidir</span></div>
      </div>

      ${e.reviewed>=3&&e.avgConfidence!=null&&e.okRate!=null?d`
        <p class="lede">${e.avgConfidence-e.okRate>=20?`Declarás en promedio ${e.avgConfidence}% de confianza y las cosas salen igual o mejor el ${e.okRate}% de las veces. Hay una brecha de optimismo para mirar, sin drama.`:e.okRate-e.avgConfidence>=20?`Las cosas salen igual o mejor el ${e.okRate}% de las veces, más de lo que tu confianza media (${e.avgConfidence}%) anticipaba. Quizá te subestimás.`:`Tu confianza media (${e.avgConfidence}%) y tus resultados (${e.okRate}% igual o mejor) van bastante de la mano. Buena calibración.`}</p>`:d`<p class="hint">Cuando revises al menos 3 decisiones con confianza declarada,
          acá aparece tu calibración: si tu confianza anticipa bien tus resultados.</p>`}

      <section class="block">
        <h3>Sesgos que más reconocés</h3>
        ${e.topBiases.length?d`
          <div class="scroll-x"><table>
            <thead><tr><th>Sesgo</th><th>Veces marcado</th></tr></thead>
            <tbody>${e.topBiases.map(n=>d`<tr><td>${n.name}</td><td>${n.count}</td></tr>`)}</tbody>
          </table></div>
          <p class="hint">Reconocerlos es el trabajo. El que más se repite es el que conviene
          tener a mano la próxima vez que decidas algo grande.</p>`:d`<p class="hint">Todavía no marcaste sesgos en ninguna decisión.</p>`}
      </section>

      <section class="block">
        <h3>Valores y energía, en una frase</h3>
        ${t?d`<p class="hint">Coherencia ponderada con tus valores: <strong>${t.weightedCoherence}/10</strong>.
          Mayor brecha: <strong>${t.biggestGap.name}</strong> (importancia ${t.biggestGap.importance},
          coherencia ${t.biggestGap.coherence}). Valor más alineado: <strong>${t.mostAligned.name}</strong>.</p>`:d`<p class="hint">Sin valores cargados todavía.</p>`}
        ${a.length?d`<p class="hint">Lo que más te carga: <strong>${i.activity}</strong>
          (${i.total>0?"+":""}${i.total} en ${i.count} registros).
          ${r&&r.total<0?d`Lo que más te descarga: <strong>${r.activity}</strong>
          (${r.total} en ${r.count} registros).`:m}</p>`:d`<p class="hint">Sin registros de energía todavía.</p>`}
      </section>
    `:d`
      <p class="kicker">Paso 4</p>
      <h2 class="page">Patrones,<br>cuando haya datos.</h2>
      <div class="empty"><span class="serif">Todavía no hay nada que contar.</span>
      Los patrones salen de tu propio diario: valores, energía y decisiones revisadas.
      Sin datos, cualquier «patrón» sería inventado, y acá no inventamos.</div>`}renderData(){return d`
      <p class="kicker">Privacidad</p>
      <h2 class="page">Tus datos son tuyos.<br>Literalmente.</h2>
      <p class="lede">Espejo no tiene cuenta, ni servidor, ni rastreadores, ni claves.
      Todo lo que cargás vive en el almacenamiento local de este navegador
      (<code>localStorage</code>). Si cambiás de navegador o borrás los datos del sitio,
      se va. Por eso existe la exportación.</p>

      <section class="block">
        <h3>Copia de seguridad</h3>
        <div class="row">
          <button class="btn" @click=${this.exportJson}>Exportar JSON</button>
          <label class="btn ghost" for="import-file" style="margin:0; cursor:pointer">Importar JSON</label>
          <input id="import-file" type="file" accept="application/json,.json" class="sr-only"
            @change=${this.importJson}>
        </div>
        <p class="hint">Importar reemplaza los datos actuales (te pide confirmación antes).</p>
      </section>

      <section class="block">
        <h3>Datos de ejemplo</h3>
        <p class="hint">Ficticios y marcados como ejemplo, para explorar sin cargar nada tuyo.
        Cargarlos reemplaza lo que haya.</p>
        <button class="btn ghost" @click=${this.loadExample}>Cargar datos de ejemplo</button>
      </section>

      <section class="block">
        <h3>Borrar todo</h3>
        <p class="hint">Borra valores, energía y decisiones de este navegador. No hay papelera
        ni copia en ningún servidor: si no exportaste, no vuelve.</p>
        <button class="btn danger" @click=${this.clearAll}>Borrar todos mis datos</button>
      </section>

      <div class="notice" role="note">
        <strong>Recordatorio honesto:</strong> Espejo es una herramienta de reflexión, no terapia
        ni diagnóstico psicológico. Ordena lo que vos cargás; interpretarlo es trabajo tuyo,
        y si hace falta, de un profesional.
      </div>
    `}render(){const e={inicio:()=>this.renderHome(),valores:()=>this.renderValues(),energia:()=>this.renderEnergy(),decisiones:()=>this.renderDecisions(),patrones:()=>this.renderPatterns(),datos:()=>this.renderData()};return d`
      <div class="layout">
        <aside>
          <div class="brand">
            <div class="arch" aria-hidden="true"><span>✳</span></div>
            <h1>Espejo</h1>
            <p>mirate antes de decidir</p>
          </div>
          <nav aria-label="Secciones">
            ${it.map(([t,a])=>d`
              <button aria-current=${this.tab===t?"page":"false"}
                @click=${()=>this.go(t)}>${a}</button>`)}
          </nav>
          <p class="aside-note">Sin cuenta, sin servidor, sin rastreadores.
          Tus datos quedan en este navegador.</p>
        </aside>
        <main>
          ${this.state.isExample&&this.hasData?d`
            <div class="message" role="status">Estás viendo <strong>datos de ejemplo ficticios</strong>.
              <button class="btn ghost small" @click=${this.clearAll}>Borrarlos</button></div>`:m}
          ${this.message?d`<div class="message" role="status" aria-live="polite">${this.message}</div>`:m}
          ${e[this.tab]()}
          <footer>
            Espejo · Herramienta de reflexión personal, no terapia ni diagnóstico.
            Hecha con Lit (Web Components). Tus datos nunca salen de tu navegador.
          </footer>
        </main>
      </div>
    `}}J(ee,"properties",{tab:{state:!0},state:{state:!0},selectedDecisionId:{state:!0},message:{state:!0},energyDelta:{state:!0}}),J(ee,"styles",Re`
    :host {
      --paper: #f4ead9; --paper-2: #efe1c9; --ink: #2c2118; --ink-soft: #5d4c3a;
      --terra: #b4552d; --terra-dark: #8f3f1f; --sage: #5f7355; --gold: #c08a2d;
      --line: #d8c6a6; --mirror: linear-gradient(160deg, #fdf8ee 0%, #f0e2c8 45%, #e6d3ae 70%, #f7eeda 100%);
      display: block; min-height: 100vh; background:
        radial-gradient(900px 500px at 85% -10%, #e9d5b0 0%, transparent 60%),
        radial-gradient(700px 500px at -10% 30%, #e7dcc0 0%, transparent 55%),
        var(--paper);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55;
    }
    * { box-sizing: border-box; }
    h1, h2, h3, .serif { font-family: Georgia, "Iowan Old Style", "Times New Roman", serif; font-weight: 600; }
    button, input, select, textarea { font: inherit; color: inherit; }
    :focus-visible { outline: 3px solid var(--terra); outline-offset: 2px; border-radius: 4px; }

    .layout { display: grid; grid-template-columns: 240px 1fr; max-width: 1240px; margin: 0 auto; min-height: 100vh; }
    aside {
      padding: 2rem 1.4rem; border-right: 1px solid var(--line);
      position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; gap: 1.6rem;
    }
    .brand { text-align: center; }
    .arch {
      width: 92px; height: 132px; margin: 0 auto .7rem; border: 3px solid var(--terra-dark);
      border-radius: 999px 999px 10px 10px; background: var(--mirror);
      position: relative; overflow: hidden;
    }
    .arch::after {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.75) 45%, transparent 60%);
    }
    .arch span {
      position: absolute; inset: auto 0 14px; font-family: Georgia, serif;
      font-size: 1.5rem; color: var(--terra-dark); z-index: 1;
    }
    .brand h1 { margin: 0; font-size: 2rem; letter-spacing: .04em; }
    .brand p { margin: .2rem 0 0; color: var(--ink-soft); font-style: italic; font-family: Georgia, serif; }
    nav { display: flex; flex-direction: column; gap: .25rem; }
    nav button {
      text-align: left; background: none; border: 0; border-left: 3px solid transparent;
      padding: .55rem .8rem; cursor: pointer; font-size: 1.02rem; color: var(--ink-soft);
    }
    nav button:hover { color: var(--ink); }
    nav button[aria-current="page"] { border-left-color: var(--terra); color: var(--ink); font-weight: 700; background: rgba(180,85,45,.08); }
    .aside-note { margin-top: auto; font-size: .82rem; color: var(--ink-soft); border-top: 1px solid var(--line); padding-top: .9rem; }

    main { padding: 2.4rem clamp(1.1rem, 4vw, 3.4rem) 4rem; min-width: 0; }
    .kicker { text-transform: uppercase; letter-spacing: .22em; font-size: .72rem; color: var(--terra-dark); font-weight: 700; }
    h2.page { font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.08; margin: .3rem 0 .6rem; }
    .lede { font-size: 1.12rem; color: var(--ink-soft); max-width: 62ch; }
    .reflect { transform: scaleY(-1); opacity: .16; pointer-events: none; user-select: none; margin-top: -.4rem; }
    section.block { margin-top: 2.6rem; }
    section.block > h3 { font-size: 1.45rem; margin: 0 0 .4rem; }
    .hint { color: var(--ink-soft); max-width: 68ch; }
    .rule { border: 0; border-top: 1px solid var(--line); margin: 2.4rem 0; }

    .btn {
      display: inline-block; background: var(--terra); color: #fff8ee; border: 1px solid var(--terra-dark);
      padding: .6rem 1.15rem; border-radius: 999px; cursor: pointer; font-weight: 650;
    }
    .btn:hover { background: var(--terra-dark); }
    .btn.ghost { background: transparent; color: var(--terra-dark); }
    .btn.ghost:hover { background: rgba(180,85,45,.1); }
    .btn.small { padding: .3rem .8rem; font-size: .9rem; }
    .btn.danger { background: transparent; color: #93321f; border-color: #93321f; }
    .btn.danger:hover { background: rgba(147,50,31,.1); }
    .row { display: flex; gap: .7rem; flex-wrap: wrap; align-items: center; }
    .message { background: #eef0e2; border: 1px solid var(--sage); border-radius: 10px; padding: .7rem 1rem; margin: 1rem 0; }

    .notice {
      border-left: 4px solid var(--gold); background: rgba(192,138,45,.1);
      padding: .9rem 1.1rem; max-width: 72ch; margin: 1.4rem 0;
    }
    .empty {
      border: 1.5px dashed var(--line); border-radius: 18px; padding: 2rem 1.6rem;
      text-align: center; color: var(--ink-soft); max-width: 640px; margin: 1.6rem auto;
      background: rgba(255,251,242,.5);
    }
    .empty .serif { font-size: 1.35rem; color: var(--ink); display: block; margin-bottom: .4rem; }

    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0; border-top: 2px solid var(--ink); margin: 1.6rem 0; }
    .stat { padding: 1rem 1.1rem 1rem 0; border-bottom: 1px solid var(--line); }
    .stat b { display: block; font-family: Georgia, serif; font-size: 2.3rem; line-height: 1; font-weight: 600; }
    .stat span { color: var(--ink-soft); font-size: .9rem; }

    label { display: block; font-weight: 650; margin: .9rem 0 .3rem; }
    label small { font-weight: 400; color: var(--ink-soft); display: block; }
    input[type="text"], input[type="date"], input[type="number"], select, textarea {
      width: 100%; padding: .55rem .7rem; border: 1px solid var(--line); border-radius: 8px;
      background: #fffbf2;
    }
    textarea { min-height: 4.2rem; resize: vertical; }
    input[type="range"] { width: 100%; accent-color: var(--terra); }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; }

    .chips { display: flex; flex-wrap: wrap; gap: .45rem; margin: 1rem 0; }
    .chip {
      border: 1px solid var(--line); background: #fffbf2; border-radius: 999px;
      padding: .35rem .85rem; cursor: pointer;
    }
    .chip[aria-pressed="true"] { background: var(--terra); color: #fff8ee; border-color: var(--terra-dark); font-weight: 650; }

    .value-row { display: grid; grid-template-columns: 34px 1fr; gap: .9rem; padding: 1.1rem 0; border-bottom: 1px solid var(--line); }
    .value-row .rank { font-family: Georgia, serif; font-size: 1.6rem; color: var(--terra); text-align: center; }
    .value-head { display: flex; justify-content: space-between; gap: 1rem; align-items: baseline; flex-wrap: wrap; }
    .value-head h4 { margin: 0; font-family: Georgia, serif; font-size: 1.25rem; }
    .gap-tag { font-weight: 700; }
    .gap-tag.bad { color: var(--terra-dark); } .gap-tag.ok { color: var(--sage); }
    .sliders { display: grid; grid-template-columns: 1fr 1fr; gap: 1.4rem; }
    .sliders output { font-weight: 700; }
    .bar-track { height: 10px; background: var(--paper-2); border-radius: 999px; overflow: hidden; margin: .45rem 0; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, var(--gold), var(--terra)); border-radius: 999px; }
    .bar-fill.sage { background: var(--sage); }
    .icon-btn { background: none; border: 1px solid var(--line); border-radius: 8px; cursor: pointer; padding: .15rem .55rem; }
    .icon-btn:hover { border-color: var(--terra); }

    table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
    th, td { padding: .55rem .6rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: middle; }
    th { font-size: .85rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-soft); }
    td input[type="number"] { width: 4.6rem; }
    .scroll-x { overflow-x: auto; }

    .decision-list { list-style: none; padding: 0; margin: 1rem 0; }
    .decision-list li { border-bottom: 1px solid var(--line); }
    .decision-list button {
      width: 100%; text-align: left; background: none; border: 0; cursor: pointer;
      padding: .9rem .4rem; display: flex; justify-content: space-between; gap: 1rem; align-items: baseline;
    }
    .decision-list button:hover { background: rgba(180,85,45,.06); }
    .decision-list .t { font-family: Georgia, serif; font-size: 1.15rem; }
    .pill { font-size: .78rem; font-weight: 700; border: 1px solid var(--line); border-radius: 999px; padding: .12rem .6rem; white-space: nowrap; }
    .pill.open { color: var(--terra-dark); border-color: var(--terra); }
    .pill.done { color: var(--sage); border-color: var(--sage); }

    .verdict {
      background: var(--mirror); border: 1px solid var(--line);
      border-radius: 130px 130px 16px 16px; padding: 2.6rem clamp(1.2rem, 5vw, 3rem) 1.8rem;
      text-align: center; margin: 1.8rem 0;
    }
    .verdict .winner { font-family: Georgia, serif; font-size: clamp(1.6rem, 4vw, 2.4rem); margin: .2rem 0; }
    .rank-row { display: grid; grid-template-columns: minmax(120px, 1fr) 2fr 3.4rem; gap: .9rem; align-items: center; padding: .35rem 0; }
    .rank-row .score { font-family: Georgia, serif; font-size: 1.25rem; text-align: right; }

    .bias { display: flex; gap: .7rem; padding: .65rem 0; border-bottom: 1px solid var(--line); align-items: flex-start; }
    .bias input { width: 1.15rem; height: 1.15rem; margin-top: .25rem; accent-color: var(--terra); flex: none; }
    .bias label { margin: 0; }
    .energy-pos { color: var(--sage); font-weight: 700; }
    .energy-neg { color: var(--terra-dark); font-weight: 700; }
    .diverging { display: grid; grid-template-columns: minmax(130px,1fr) 2fr 3rem; gap: .9rem; align-items: center; padding: .3rem 0; }
    .diverging .track { position: relative; height: 14px; background: var(--paper-2); border-radius: 999px; }
    .diverging .track::before { content: ""; position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1px; background: var(--ink-soft); }
    .diverging .fill { position: absolute; top: 0; height: 100%; border-radius: 999px; }

    footer { margin-top: 4rem; border-top: 1px solid var(--line); padding-top: 1.2rem; color: var(--ink-soft); font-size: .92rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

    @media (max-width: 820px) {
      .layout { grid-template-columns: 1fr; }
      aside { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--line); padding: 1.2rem 1rem .8rem; gap: .8rem; }
      .arch { width: 54px; height: 76px; }
      .arch span { font-size: 1rem; bottom: 8px; }
      .brand h1 { font-size: 1.5rem; }
      nav { flex-direction: row; flex-wrap: wrap; }
      nav button { border-left: 0; border-bottom: 3px solid transparent; padding: .4rem .6rem; }
      nav button[aria-current="page"] { border-bottom-color: var(--terra); }
      .aside-note { display: none; }
      .grid2, .grid3, .sliders { grid-template-columns: 1fr; }
      main { padding-top: 1.4rem; }
    }
  `);customElements.define("espejo-app",ee);
