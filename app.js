(function(){
'use strict';
var errBox=document.getElementById('errBox');
function showErr(m){errBox.style.display='block';errBox.textContent='出错了：'+m;}
window.addEventListener('error',function(e){showErr(e.message||'未知错误');});

/* ================= state ================= */
var DEFAULTS={
  style:'pleat', pleatType:'knife', lengthCm:48, spread:52, pleatCount:18, pleatDepth:100,
  pattern:'plaid', patternSize:100, baseColor:'#26365a', patternColor:'#7e96bd', accentColor:'#c94f5e',
  fabric:'crisp', playing:true, windStrength:35, windSpeed:100, windDir:35,
  bg:'light', shadow:true, grid:false, autoRotate:false, pngTransparent:false,
  brightness:100, lightAngle:35
};
var S=Object.assign({},DEFAULTS);
var uploadedCanvas=null, uploadedName='';

var STYLES=[
  {id:'pleat', name:'百褶', icon:'M9 3h16l2.5 5H6.5zM7 8l-3.5 23h27L27 8M12 8l-1.6 23M17 8v23M22 8l1.6 23'},
  {id:'flare', name:'喇叭 A字', icon:'M10 3h14l1.5 5h-17zM8.5 8C7 16 4.5 23 2.5 29.5c9.5 2.6 19.5 2.6 29 0C29.5 23 27 16 25.5 8'},
  {id:'gather', name:'抽褶', icon:'M9 3h16l1.5 5h-19zM7.5 8c-1 6-2.6 13-4.5 20.5 9 3 19 3 28 0C29.1 21 27.5 14 26.5 8M12 8c-.8 7-1.6 14-2.4 21M17 8v22M22 8c.8 7 1.6 14 2.4 21'},
  {id:'tight', name:'紧身包臀', icon:'M9 3h16l1 5H8zM8 8c-1.2 6-1 10 .2 14l1 9h15.6l1-9c1.2-4 1.4-8 .2-14'}
];
var PLEAT_TYPES=[
  {id:'knife',name:'刀褶',note:'同方向倒伏，宽面与窄谷交替，学院风百褶裙的经典褶型。'},
  {id:'box',name:'箱褶',note:'褶面平展成箱形，轮廓更挺、更规整。'},
  {id:'accordion',name:'风琴褶',note:'等距 V 形折叠，褶线均匀细密。'}
];
var PATTERNS=[
  {id:'solid',name:'纯色'},{id:'plaid',name:'格纹'},{id:'hound',name:'千鸟格'},{id:'stripe',name:'条纹'},
  {id:'dots',name:'波点'},{id:'floral',name:'小花'},{id:'hstripe',name:'横条'},{id:'argyle',name:'菱形格'},
  {id:'upload',name:'上传'}
];
var PALETTES=[
  {name:'藏青学院',base:'#26365a',pat:'#7e96bd',acc:'#c94f5e'},
  {name:'樱粉',base:'#f3c6d3',pat:'#ffffff',acc:'#d96a8b'},
  {name:'抹茶',base:'#7d9b76',pat:'#eef3e4',acc:'#49603f'},
  {name:'酒红',base:'#6e2434',pat:'#d8a7ae',acc:'#e8c87a'},
  {name:'奶咖',base:'#cbb59a',pat:'#8a6f52',acc:'#5d4630'},
  {name:'黑白',base:'#26282e',pat:'#e8e9ec',acc:'#9aa0ad'}
];
var FABRICS=[
  {id:'soft',name:'柔软',amp:1.2,rough:0.82,note:'垂感好，摆动幅度大、波纹细碎，像雪纺或薄棉。'},
  {id:'crisp',name:'挺括',amp:0.72,rough:0.62,note:'褶型保持清晰，摆动利落，像制服呢料。'},
  {id:'heavy',name:'厚重',amp:0.42,rough:0.94,note:'摆动缓慢沉稳，表面哑光，像毛呢或厚帆布。'}
];
function fabric(){return FABRICS.filter(function(f){return f.id===S.fabric;})[0]||FABRICS[1];}

/* ================= pattern texture (canvas) ================= */
function hexRgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function rgba(h,a){var c=hexRgb(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
function shade(h,f){var c=hexRgb(h);function m(v){return Math.max(0,Math.min(255,Math.round(f<1?v*f:v+(255-v)*(f-1))));}
  return '#'+[m(c[0]),m(c[1]),m(c[2])].map(function(v){return v.toString(16).padStart(2,'0');}).join('');}

function drawPattern(ctx,size,pattern,base,pat,acc){
  var u=size/8; // base unit, tile = 8 units
  ctx.fillStyle=base;ctx.fillRect(0,0,size,size);
  function wrap(draw){for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){ctx.save();ctx.translate(i*size,j*size);draw();ctx.restore();}}
  if(pattern==='plaid'){
    // wide soft bands
    ctx.fillStyle=rgba(pat,0.20);
    [0.5,4.5].forEach(function(k){ctx.fillRect(k*u,0,2.2*u,size);ctx.fillRect(0,k*u,size,2.2*u);});
    ctx.fillStyle=rgba(shade(base,0.6),0.62);
    [3.1,7.1].forEach(function(k){ctx.fillRect(k*u,0,0.85*u,size);ctx.fillRect(0,k*u,size,0.85*u);});
    // thin light lines
    ctx.fillStyle=rgba('#ffffff',0.34);
    [1.15,5.15].forEach(function(k){ctx.fillRect(k*u,0,0.13*u,size);ctx.fillRect(0,k*u,size,0.13*u);});
    ctx.fillStyle=rgba(pat,0.65);
    [2.35,6.35].forEach(function(k){ctx.fillRect(k*u,0,0.2*u,size);ctx.fillRect(0,k*u,size,0.2*u);});
    // accent pinstripes
    ctx.fillStyle=rgba(acc,0.85);
    [3.85,7.85].forEach(function(k){ctx.fillRect((k%8)*u,0,0.1*u,size);ctx.fillRect(0,(k%8)*u,size,0.1*u);});
  }else if(pattern==='hound'){
    // 2/2 twill weave, 4 dark / 4 light colour order -> houndstooth
    var n=16,cell=size/n;
    for(var j=0;j<n;j++)for(var i=0;i<n;i++){
      var warpDark=(i%8)<4, weftDark=(j%8)<4, showWarp=((i+j)%4)<2;
      var dark=showWarp?warpDark:weftDark;
      ctx.fillStyle=dark?pat:base;
      ctx.fillRect(i*cell,j*cell,cell+1,cell+1);
    }
  }else if(pattern==='stripe'){
    ctx.fillStyle=pat;ctx.fillRect(0,0,1.5*u,size);ctx.fillRect(4*u,0,1.5*u,size);
    ctx.fillStyle=acc;ctx.fillRect(1.9*u,0,0.32*u,size);ctx.fillRect(5.9*u,0,0.32*u,size);
    ctx.fillStyle=rgba('#ffffff',0.65);ctx.fillRect(2.5*u,0,0.14*u,size);ctx.fillRect(6.5*u,0,0.14*u,size);
  }else if(pattern==='hstripe'){
    var bands=[[0,2.2,pat],[2.2,0.5,acc],[2.7,1.3,shade(base,1.35)],[4,2.2,pat],[6.2,0.5,acc],[6.7,1.3,shade(base,1.35)]];
    bands.forEach(function(b){ctx.fillStyle=b[2];ctx.fillRect(0,b[0]*u,size,b[1]*u);});
  }else if(pattern==='dots'){
    ctx.fillStyle=pat;
    wrap(function(){
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){
        var x=(c*2+(r%2?1:0))*u, y=r*2*u+u;
        ctx.beginPath();ctx.arc(x,y,0.52*u,0,7);ctx.fill();
      }
    });
    ctx.fillStyle=acc;
    wrap(function(){
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){
        var x=(c*2+(r%2?0:1))*u, y=r*2*u;
        ctx.beginPath();ctx.arc(x,y,0.2*u,0,7);ctx.fill();
      }
    });
  }else if(pattern==='floral'){
    function flower(x,y,r,petal,center){
      ctx.fillStyle=petal;
      for(var k=0;k<5;k++){var a=k/5*Math.PI*2-Math.PI/2;
        ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*0.62,y+Math.sin(a)*r*0.62,r*0.55,r*0.4,a,0,7);ctx.fill();}
      ctx.fillStyle=center;ctx.beginPath();ctx.arc(x,y,r*0.34,0,7);ctx.fill();
    }
    function leaf(x,y,r,a){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=rgba(acc,0.75);
      ctx.beginPath();ctx.ellipse(r*0.5,0,r*0.62,r*0.26,0,0,7);ctx.fill();ctx.restore();
    }
    wrap(function(){
      var pts=[[1.2,1.4],[5.2,0.8],[3.2,3.4],[7.1,3.9],[0.7,5.6],[4.6,6.1],[6.8,7.2],[2.4,7.5]];
      pts.forEach(function(p,i){
        leaf(p[0]*u+0.55*u,p[1]*u+0.3*u,0.5*u,0.7+i);
        flower(p[0]*u,p[1]*u,(i%2?0.52:0.66)*u,i%3?pat:shade(pat,1.25),acc);
      });
      ctx.fillStyle=rgba(acc,0.85);
      [[2.6,1.9],[6.4,2.2],[1.8,4.4],[5.9,5.2],[3.7,7.0]].forEach(function(p){
        ctx.beginPath();ctx.arc(p[0]*u,p[1]*u,0.13*u,0,7);ctx.fill();});
    });
  }else if(pattern==='argyle'){
    var dw=2*u,dh=2.6667*u;
    function diamond(cx,cy,w,h,fill){
      ctx.fillStyle=fill;ctx.beginPath();
      ctx.moveTo(cx,cy-h/2);ctx.lineTo(cx+w/2,cy);ctx.lineTo(cx,cy+h/2);ctx.lineTo(cx-w/2,cy);
      ctx.closePath();ctx.fill();
    }
    wrap(function(){
      for(var r=-1;r<4;r++)for(var c=-1;c<5;c++){
        var cx=c*dw+(r%2?dw/2:0), cy=r*dh;
        diamond(cx,cy,dw,dh,((r+c)%2===0)?rgba(pat,0.75):rgba(acc,0.5));
      }
      ctx.strokeStyle=rgba('#ffffff',0.8);ctx.lineWidth=Math.max(1.5,size/256);ctx.setLineDash([size/64,size/96]);
      for(var k=-4;k<8;k++){
        ctx.beginPath();ctx.moveTo(k*u,-size*0.2);ctx.lineTo(k*u+size*0.75,size*1.2);ctx.stroke();
        ctx.beginPath();ctx.moveTo(k*u+size*0.75,-size*0.2);ctx.lineTo(k*u,size*1.2);ctx.stroke();
      }
      ctx.setLineDash([]);
    });
  }
  // subtle woven grain
  ctx.fillStyle='rgba(255,255,255,0.045)';
  for(var y=0;y<size;y+=4)ctx.fillRect(0,y,size,1);
  ctx.fillStyle='rgba(0,0,0,0.05)';
  for(var x=2;x<size;x+=4)ctx.fillRect(x,0,1,size);
}

var texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=1024;
function refreshTextureCanvas(){
  var ctx=texCanvas.getContext('2d');
  if(S.pattern==='upload'&&uploadedCanvas){
    ctx.fillStyle=S.baseColor;ctx.fillRect(0,0,1024,1024);
    ctx.drawImage(uploadedCanvas,0,0,1024,1024);
  }else{
    drawPattern(ctx,1024,S.pattern==='upload'?'solid':S.pattern,S.baseColor,S.patternColor,S.accentColor);
  }
}

/* ================= skirt geometry ================= */
var WAIST_RX=0.128, WAIST_RZ=0.092;
function pleatWave(type,u){ // u in [0,1) -> [-1,1]
  if(type==='accordion'){
    var s=Math.sin(u*Math.PI*2);
    return Math.asin(Math.max(-1,Math.min(1,s)))*2/Math.PI;
  }
  if(type==='box'){
    if(u<0.38)return 1;
    if(u<0.52)return 1-(u-0.38)/0.14*2;
    if(u<0.88)return -1;
    return -1+(u-0.88)/0.12*2;
  }
  // knife: broad face sloping in, sharp fold back out
  if(u<0.76)return 1-(u/0.76)*1.55;
  return -0.55+((u-0.76)/0.24)*1.55;
}
function smoothstep(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}

function profileAt(t){
  // returns {scale, roundness(0=waist ellipse,1=round), foldAmp(m), foldCount, foldKind}
  var f=S.spread/100;
  if(S.style==='pleat'){
    var hem=1.22+f*1.6;
    var scale=1+(hem-1)*Math.pow(t,1.18);
    var depth=0.02*(S.pleatDepth/100)*Math.sqrt(18/Math.max(6,S.pleatCount));
    return {scale:scale,round:t*0.75,foldAmp:depth*(0.03+0.97*smoothstep(0.05,0.55,t)),foldCount:S.pleatCount,kind:'pleat'};
  }
  if(S.style==='flare'){
    var hem2=1.12+f*1.75;
    var scale2=1+(hem2-1)*Math.pow(t,1.55);
    return {scale:scale2,round:t*0.85,foldAmp:0.016*t*t*(0.5+f),foldCount:9,kind:'wave'};
  }
  if(S.style==='gather'){
    var hem3=1.28+f*1.45;
    var grow=(1-Math.exp(-3.2*t))/(1-Math.exp(-3.2));
    var scale3=1.04+(hem3-1.04)*grow;
    return {scale:scale3,round:0.25+t*0.6,foldAmp:0.013*(0.22+0.78*t),foldCount:44,kind:'gather'};
  }
  // tight
  var hip=0.34*Math.exp(-Math.pow((t-0.34)/0.20,2));
  var hem4=0.94+f*0.38;
  var scale4=1+hip+(hem4-1-0.10)*smoothstep(0.35,1,t);
  return {scale:scale4,round:0.08,foldAmp:0.0016,foldCount:24,kind:'wave'};
}

var skirtMeta=null; // {base:Float32Array, tArr, thArr}
function buildSkirtGeometry(){
  var L=S.lengthCm/100;
  var radial,rows=44;
  if(S.style==='pleat')radial=Math.round(S.pleatCount)*16;
  else if(S.style==='gather')radial=384;
  else if(S.style==='flare')radial=288;
  else{radial=192;rows=48;}
  var cols=radial+1;
  var pos=new Float32Array(cols*(rows+1)*3);
  var uv=new Float32Array(cols*(rows+1)*2);
  var tArr=new Float32Array(cols*(rows+1));
  var thArr=new Float32Array(cols*(rows+1));
  // pattern repeats: integer around for a clean seam
  var repX=Math.max(3,Math.min(36,Math.round(8*100/S.patternSize)));
  if(S.pattern==='solid')repX=1;
  var avgCirc=2*Math.PI*WAIST_RX*1.55;
  var tile=avgCirc/repX;
  var repY=S.pattern==='solid'?1:Math.max(0.4,L/tile);
  var idx=[];
  for(var r=0;r<=rows;r++){
    var t=r/rows;
    var p=profileAt(t);
    var rx=WAIST_RX*p.scale;
    var rz=WAIST_RZ*p.scale*(1+p.round*0.32);
    var y=L/2-t*L;
    for(var c=0;c<cols;c++){
      var th=c/radial*Math.PI*2;
      var fold=0;
      if(p.kind==='pleat'){
        var u=((th/(Math.PI*2))*p.foldCount)%1;
        fold=pleatWave(S.pleatType,u)*p.foldAmp;
      }else if(p.kind==='gather'){
        fold=(Math.sin(th*p.foldCount+Math.sin(th*7)*1.4)*0.75+Math.sin(th*13+1.7)*0.25)*p.foldAmp;
      }else{
        fold=Math.sin(th*p.foldCount+0.6)*p.foldAmp;
      }
      var rr=1+fold/Math.max(rx,0.05);
      var x=Math.sin(th)*rx*rr;
      var z=Math.cos(th)*rz*rr;
      var yy=y;
      if(S.style==='flare'||S.style==='gather')yy+=Math.sin(th*p.foldCount+0.6)*0.006*t*t;
      if(S.style==='pleat')yy+=pleatWave(S.pleatType,((th/(Math.PI*2))*p.foldCount)%1)*0.004*t*t;
      var vi=r*cols+c;
      pos[vi*3]=x;pos[vi*3+1]=yy;pos[vi*3+2]=z;
      uv[vi*2]=c/radial*repX;uv[vi*2+1]=t*repY;
      tArr[vi]=t;thArr[vi]=th;
    }
  }
  for(var r2=0;r2<rows;r2++)for(var c2=0;c2<radial;c2++){
    var a=r2*cols+c2,b=a+1,d=a+cols,e=d+1;
    idx.push(a,d,b,b,d,e);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(idx);
  g.computeVertexNormals();
  skirtMeta={base:pos.slice(),tArr:tArr,thArr:thArr};
  return g;
}

function buildWaistbandGeometry(){
  var L=S.lengthCm/100, radial=160, rows=5, cols=radial+1;
  var h=0.038, topY=L/2+0.004;
  var pos=new Float32Array(cols*(rows+1)*3), uv=new Float32Array(cols*(rows+1)*2), idx=[];
  for(var r=0;r<=rows;r++){
    var t=r/rows;
    var bulge=1+Math.sin(t*Math.PI)*0.012;
    var rx=WAIST_RX*1.04*bulge*(1-t*0.012), rz=WAIST_RZ*1.065*bulge*(1-t*0.012);
    var y=topY-h*t;
    for(var c=0;c<cols;c++){
      var th=c/radial*Math.PI*2, vi=r*cols+c;
      pos[vi*3]=Math.sin(th)*rx;pos[vi*3+1]=y;pos[vi*3+2]=Math.cos(th)*rz;
      uv[vi*2]=c/radial*8;uv[vi*2+1]=t;
    }
  }
  for(var r2=0;r2<rows;r2++)for(var c2=0;c2<radial;c2++){
    var a=r2*cols+c2,b=a+1,d=a+cols,e=d+1;idx.push(a,d,b,b,d,e);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

/* ================= three.js scene ================= */
var stage=document.getElementById('stage'), glBox=document.getElementById('gl');
var renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.setClearColor(0x000000,0);
glBox.appendChild(renderer.domElement);

var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(38,1,0.05,30);
var controls=new THREE.OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=0.08;
controls.minDistance=0.45;controls.maxDistance=4.5;
controls.autoRotateSpeed=1.8;
controls.target.set(0,-0.01,0);


var hemi=new THREE.HemisphereLight(0xffffff,0x8fa2c0,0.85);scene.add(hemi);
var key=new THREE.DirectionalLight(0xffffff,2.4);
key.castShadow=true;
key.shadow.mapSize.set(1024,1024);
key.shadow.camera.left=-0.7;key.shadow.camera.right=0.7;
key.shadow.camera.top=0.7;key.shadow.camera.bottom=-0.7;
key.shadow.camera.near=0.2;key.shadow.camera.far=6;
key.shadow.radius=7;
key.shadow.bias=-0.0004;key.shadow.normalBias=0.015;
scene.add(key);scene.add(key.target);
var fill=new THREE.DirectionalLight(0xdfe9ff,0.75);fill.position.set(-1.6,0.6,-1.2);scene.add(fill);
var rim=new THREE.DirectionalLight(0xffffff,0.7);rim.position.set(0.4,1.2,-2);scene.add(rim);

refreshTextureCanvas();
var skirtTex=new THREE.CanvasTexture(texCanvas);
skirtTex.wrapS=skirtTex.wrapT=THREE.RepeatWrapping;
skirtTex.colorSpace=THREE.SRGBColorSpace;
skirtTex.flipY=false;
skirtTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());

var skirtMat=new THREE.MeshStandardMaterial({map:skirtTex,roughness:0.62,metalness:0,side:THREE.DoubleSide});
var waistMat=new THREE.MeshStandardMaterial({color:0x22304f,roughness:0.58,metalness:0,side:THREE.DoubleSide});
var buttonMat=new THREE.MeshStandardMaterial({color:0xc9a24d,roughness:0.32,metalness:0.6});

var skirtMesh=new THREE.Mesh(buildSkirtGeometry(),skirtMat);
skirtMesh.castShadow=true;skirtMesh.name='Skirt';
var waistMesh=new THREE.Mesh(buildWaistbandGeometry(),waistMat);
waistMesh.castShadow=true;waistMesh.name='Waistband';
var buttonMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.0095,0.0095,0.0045,28),buttonMat);
buttonMesh.name='Button';
scene.add(skirtMesh);scene.add(waistMesh);scene.add(buttonMesh);

var groundY=-0.44;
var ground=new THREE.Mesh(new THREE.CircleGeometry(1.5,48),new THREE.ShadowMaterial({opacity:0.08}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
var grid=new THREE.GridHelper(2,20,0x8fa3c4,0xc3cfe2);
grid.material.transparent=true;grid.material.opacity=0.4;grid.visible=false;scene.add(grid);

function placeButton(){
  var L=S.lengthCm/100, th=0.62;
  var x=Math.sin(th)*WAIST_RX*1.02, z=Math.cos(th)*WAIST_RZ*1.04;
  var n=new THREE.Vector3(Math.sin(th)/WAIST_RX,0,Math.cos(th)/WAIST_RZ).normalize();
  buttonMesh.position.set(x+n.x*0.003,L/2-0.015,z+n.z*0.003);
  buttonMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);
}
function updateGround(){
  var L=S.lengthCm/100;
  groundY=-Math.max(0.47,L/2+0.20);
  ground.position.y=groundY;grid.position.y=groundY+0.001;
}
function updateWaistColor(){
  waistMat.color.set(shade(S.baseColor,0.92));
}
function updateLight(){
  var a=S.lightAngle*Math.PI/180, b=S.brightness/100;
  key.position.set(Math.sin(a)*2.2,1.9,Math.cos(a)*2.2);
  key.intensity=2.4*b;hemi.intensity=0.85*b;fill.intensity=0.75*b;rim.intensity=0.8*b;
  renderer.toneMappingExposure=0.90+0.14*b;
}
function updateFabric(){
  var f=fabric();
  skirtMat.roughness=f.rough;
  skirtMat.flatShading=(S.style==='pleat');
  skirtMat.needsUpdate=true;
}
function rebuildSkirt(){
  var old=skirtMesh.geometry;
  skirtMesh.geometry=buildSkirtGeometry();
  old.dispose();
  var oldW=waistMesh.geometry;
  waistMesh.geometry=buildWaistbandGeometry();
  oldW.dispose();
  placeButton();updateGround();updateFabric();
  applySway(animTime,true);
}
function refreshPattern(){
  refreshTextureCanvas();
  skirtTex.needsUpdate=true;
  updateWaistColor();
  drawThumbs();
}

/* ================= sway animation ================= */
var animTime=0, lastNow=performance.now(), frameCount=0;
function applySway(time,force){
  if(!skirtMeta)return;
  var amp=(S.windStrength/100)*0.085*fabric().amp;
  var posAttr=skirtMesh.geometry.getAttribute('position');
  var pos=posAttr.array, base=skirtMeta.base, tArr=skirtMeta.tArr, thArr=skirtMeta.thArr;
  if(amp<0.0004){
    if(force||applySway.wasMoving){pos.set(base);posAttr.needsUpdate=true;skirtMesh.geometry.computeVertexNormals();}
    applySway.wasMoving=false;return;
  }
  applySway.wasMoving=true;
  var wd=S.windDir*Math.PI/180;
  var wx=Math.sin(wd), wz=Math.cos(wd);
  var swing=0.55+0.45*Math.sin(time*1.35);
  var gust=0.8+0.35*Math.sin(time*0.47+1.3)*Math.sin(time*0.23);
  for(var i=0;i<tArr.length;i++){
    var t=tArr[i], th=thArr[i];
    var k=Math.pow(t,1.9);
    var facing=0.55+0.45*Math.cos(th-wd); // windward side lifts more
    var ripple=Math.sin(th*6-time*3.4-t*5.2)*0.34+Math.sin(th*11-time*5.1-t*8)*0.16;
    var dx=wx*amp*k*swing*gust + Math.sin(th)*amp*ripple*k*0.55;
    var dz=wz*amp*k*swing*gust + Math.cos(th)*amp*ripple*k*0.55;
    var dy=amp*k*facing*(0.34+0.26*Math.sin(time*1.35-0.7)) + Math.sin(th*7-time*4.2)*amp*0.20*k;
    pos[i*3]=base[i*3]+dx;
    pos[i*3+1]=base[i*3+1]+dy;
    pos[i*3+2]=base[i*3+2]+dz;
  }
  posAttr.needsUpdate=true;
  frameCount++;
  if(force||frameCount%2===0)skirtMesh.geometry.computeVertexNormals();
}

/* ================= camera ================= */
function fitDistance(){
  var L=S.lengthCm/100;
  var aspect=stage.clientWidth/Math.max(1,stage.clientHeight);
  var d=0.98+L*0.9;
  if(aspect<1)d*=Math.min(1.55,1/Math.max(0.45,aspect)*0.78);
  return d;
}
var camAnim=null;
function setCamera(dir,distScale){
  var d=fitDistance()*(distScale||1);
  var v=new THREE.Vector3(dir[0],dir[1],dir[2]).normalize().multiplyScalar(d);
  v.y+=controls.target.y;
  camAnim={from:camera.position.clone(),to:v,t0:performance.now(),dur:620};
}
var CAMS=[
  {id:'front',name:'正面',dir:[0,0.10,1]},
  {id:'diag',name:'斜面',dir:[0.58,0.20,1]},
  {id:'side',name:'侧面',dir:[1,0.10,0.02]},
  {id:'back',name:'背面',dir:[0.12,0.14,-1]},
  {id:'top',name:'俯瞰',dir:[0.35,1.15,0.62]},
  {id:'low',name:'仰视',dir:[0.30,-0.62,1]}
];
function resize(){
  var w=stage.clientWidth,h=stage.clientHeight;
  if(w<2||h<2)return;
  renderer.setSize(w,h);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
window.addEventListener('orientationchange',function(){setTimeout(resize,120);});

function loop(now){
  requestAnimationFrame(loop);
  var dt=Math.min(0.05,(now-lastNow)/1000);lastNow=now;
  if(S.playing){
    animTime+=dt*(S.windSpeed/100);
    applySway(animTime,false);
  }
  if(camAnim){
    var k=Math.min(1,(now-camAnim.t0)/camAnim.dur);
    var e=1-Math.pow(1-k,3);
    camera.position.lerpVectors(camAnim.from,camAnim.to,e);
    if(k>=1)camAnim=null;
  }
  controls.update();
  renderer.render(scene,camera);
}

/* ================= toast / download ================= */
var toastTimer=null;
function toast(msg){
  var el=document.getElementById('toast');
  el.textContent=msg;el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){el.classList.remove('show');},3200);
}
function stamp(){
  var d=new Date(),p=function(n){return String(n).padStart(2,'0');};
  return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());
}
function downloadBlob(blob,name){
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},6000);
}
function fmtSize(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.round(n/1024)+' KB';}

/* ================= export: GLB ================= */
function srgbToLinear(hex){
  return hexRgb(hex).map(function(v){var c=v/255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);});
}
function meshData(mesh){
  mesh.updateMatrixWorld(true);
  var g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  var pos=g.getAttribute('position').array;
  var nor=g.getAttribute('normal').array;
  var uv=g.getAttribute('uv')?g.getAttribute('uv').array:new Float32Array(pos.length/3*2);
  var idx=g.getIndex().array;
  return {name:mesh.name,pos:pos,nor:nor,uv:uv,idx:idx};
}
function buildGLB(pngBytes){
  var meshes=[meshData(skirtMesh),meshData(waistMesh),meshData(buttonMesh)];
  var chunks=[],offset=0,bufferViews=[],accessors=[];
  function addView(bytes,target){
    var pad=(4-(bytes.byteLength%4))%4;
    var view={buffer:0,byteOffset:offset,byteLength:bytes.byteLength};
    if(target)view.target=target;
    bufferViews.push(view);
    chunks.push(bytes);if(pad)chunks.push(new Uint8Array(pad));
    offset+=bytes.byteLength+pad;
    return bufferViews.length-1;
  }
  function addAccessor(view,compType,count,type,minMax){
    var a={bufferView:view,componentType:compType,count:count,type:type};
    if(minMax){a.min=minMax[0];a.max=minMax[1];}
    accessors.push(a);return accessors.length-1;
  }
  var gltfMeshes=meshes.map(function(m,mi){
    var posBytes=new Uint8Array(m.pos.buffer,m.pos.byteOffset,m.pos.byteLength).slice();
    var norBytes=new Uint8Array(m.nor.buffer,m.nor.byteOffset,m.nor.byteLength).slice();
    var uvBytes=new Uint8Array(m.uv.buffer,m.uv.byteOffset,m.uv.byteLength).slice();
    var idx32=new Uint32Array(m.idx);
    var idxBytes=new Uint8Array(idx32.buffer).slice();
    var min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
    for(var i=0;i<m.pos.length;i+=3)for(var k=0;k<3;k++){
      if(m.pos[i+k]<min[k])min[k]=m.pos[i+k];
      if(m.pos[i+k]>max[k])max[k]=m.pos[i+k];
    }
    var attrs={
      POSITION:addAccessor(addView(posBytes,34962),5126,m.pos.length/3,'VEC3',[min,max]),
      NORMAL:addAccessor(addView(norBytes,34962),5126,m.nor.length/3,'VEC3'),
      TEXCOORD_0:addAccessor(addView(uvBytes,34962),5126,m.uv.length/2,'VEC2')
    };
    var idxAcc=addAccessor(addView(idxBytes,34963),5125,idx32.length,'SCALAR');
    return {name:m.name,primitives:[{attributes:attrs,indices:idxAcc,material:mi}]};
  });
  var imgView=addView(pngBytes,null);
  var waistLin=srgbToLinear(shade(S.baseColor,0.92));
  var goldLin=srgbToLinear('#c9a24d');
  var gltf={
    asset:{version:'2.0',generator:'裙子 3D 工具'},
    scene:0,
    scenes:[{name:'Skirt',nodes:[0,1,2]}],
    nodes:[{name:'Skirt',mesh:0},{name:'Waistband',mesh:1},{name:'Button',mesh:2}],
    meshes:gltfMeshes,
    materials:[
      {name:'SkirtFabric',doubleSided:true,
       pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:fabric().rough}},
      {name:'Waistband',doubleSided:true,
       pbrMetallicRoughness:{baseColorFactor:[waistLin[0],waistLin[1],waistLin[2],1],metallicFactor:0,roughnessFactor:0.58}},
      {name:'Button',doubleSided:false,
       pbrMetallicRoughness:{baseColorFactor:[goldLin[0],goldLin[1],goldLin[2],1],metallicFactor:0.9,roughnessFactor:0.32}}
    ],
    textures:[{sampler:0,source:0}],
    images:[{name:'skirt-pattern',mimeType:'image/png',bufferView:imgView}],
    samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}],
    bufferViews:bufferViews,accessors:accessors,
    buffers:[{byteLength:offset}]
  };
  var jsonStr=JSON.stringify(gltf);
  var jsonBytes=new TextEncoder().encode(jsonStr);
  var jsonPad=(4-(jsonBytes.byteLength%4))%4;
  var total=12+8+jsonBytes.byteLength+jsonPad+8+offset;
  var out=new Uint8Array(total),dv=new DataView(out.buffer),p=0;
  dv.setUint32(p,0x46546C67,true);p+=4;      // 'glTF'
  dv.setUint32(p,2,true);p+=4;               // version
  dv.setUint32(p,total,true);p+=4;
  dv.setUint32(p,jsonBytes.byteLength+jsonPad,true);p+=4;
  dv.setUint32(p,0x4E4F534A,true);p+=4;      // 'JSON'
  out.set(jsonBytes,p);p+=jsonBytes.byteLength;
  for(var i=0;i<jsonPad;i++)out[p++]=0x20;
  dv.setUint32(p,offset,true);p+=4;
  dv.setUint32(p,0x004E4942,true);p+=4;      // 'BIN\0'
  chunks.forEach(function(c){out.set(c,p);p+=c.byteLength;});
  return new Blob([out],{type:'model/gltf-binary'});
}
function exportGLB(){
  try{
    applySway(animTime,true);
    texCanvas.toBlob(function(pngBlob){
      if(!pngBlob){toast('贴图生成失败，请重试');return;}
      pngBlob.arrayBuffer().then(function(buf){
        var blob=buildGLB(new Uint8Array(buf));
        var name='skirt-'+stamp()+'.glb';
        downloadBlob(blob,name);
        toast('已导出 '+name+'（'+fmtSize(blob.size)+'，含贴图）');
      }).catch(function(e){toast('导出失败：'+e.message);});
    },'image/png');
  }catch(e){toast('导出失败：'+e.message);}
}

/* ================= export: OBJ / PNG ================= */
function exportOBJ(){
  try{
    applySway(animTime,true);
    var lines=['# 裙子 3D 工具导出，单位：米，Y 轴向上','# 花纹贴图请使用 GLB 导出（OBJ 不含贴图）',''];
    var vOff=0;
    [skirtMesh,waistMesh,buttonMesh].forEach(function(mesh){
      var m=meshData(mesh),i;
      lines.push('o '+m.name);
      for(i=0;i<m.pos.length;i+=3)lines.push('v '+m.pos[i].toFixed(6)+' '+m.pos[i+1].toFixed(6)+' '+m.pos[i+2].toFixed(6));
      for(i=0;i<m.uv.length;i+=2)lines.push('vt '+m.uv[i].toFixed(6)+' '+(1-m.uv[i+1]).toFixed(6));
      for(i=0;i<m.nor.length;i+=3)lines.push('vn '+m.nor[i].toFixed(6)+' '+m.nor[i+1].toFixed(6)+' '+m.nor[i+2].toFixed(6));
      for(i=0;i<m.idx.length;i+=3){
        var a=m.idx[i]+1+vOff,b=m.idx[i+1]+1+vOff,c=m.idx[i+2]+1+vOff;
        lines.push('f '+a+'/'+a+'/'+a+' '+b+'/'+b+'/'+b+' '+c+'/'+c+'/'+c);
      }
      vOff+=m.pos.length/3;
      lines.push('');
    });
    var blob=new Blob([lines.join('\n')],{type:'text/plain'});
    var name='skirt-'+stamp()+'.obj';
    downloadBlob(blob,name);
    toast('已导出 '+name+'（'+fmtSize(blob.size)+'）');
  }catch(e){toast('导出失败：'+e.message);}
}
function exportPNG(){
  try{
    var transparent=S.pngTransparent||S.bg==='transparent';
    var gridWas=grid.visible, groundWas=ground.visible;
    if(transparent){grid.visible=false;ground.visible=false;}
    renderer.render(scene,camera);
    var src=renderer.domElement;
    var finish=function(blob){
      grid.visible=gridWas;ground.visible=groundWas;
      if(!blob){toast('图片生成失败，请重试');return;}
      var name='skirt-'+stamp()+'.png';
      downloadBlob(blob,name);
      toast('已保存 '+name+(transparent?'（透明背景）':''));
    };
    if(transparent){
      src.toBlob(finish,'image/png');
    }else{
      var c=document.createElement('canvas');c.width=src.width;c.height=src.height;
      var ctx=c.getContext('2d');
      var cols={light:['#f7fafd','#d5dfea'],white:['#ffffff','#e8ecf1'],dark:['#4a5468','#232a38']}[S.bg]||['#f7fafd','#d5dfea'];
      var grad=ctx.createRadialGradient(c.width/2,c.height*0.32,10,c.width/2,c.height*0.4,Math.max(c.width,c.height)*0.85);
      grad.addColorStop(0,cols[0]);grad.addColorStop(1,cols[1]);
      ctx.fillStyle=grad;ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(src,0,0);
      c.toBlob(finish,'image/png');
    }
  }catch(e){toast('保存失败：'+e.message);}
}

/* ================= UI builders ================= */
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
var sliderUpdaters=[];
function makeSlider(parent,opt){
  var row=el('div','sliderRow');
  var lab=el('div','lab','<span>'+opt.label+'</span><span class="val"></span>');
  var input=document.createElement('input');
  input.type='range';input.min=opt.min;input.max=opt.max;input.step=opt.step||1;
  input.setAttribute('aria-label',opt.label);
  row.appendChild(lab);row.appendChild(input);parent.appendChild(row);
  var valEl=lab.querySelector('.val');
  function sync(){
    input.value=S[opt.key];
    var pct=(S[opt.key]-opt.min)/(opt.max-opt.min)*100;
    input.style.setProperty('--fill',pct+'%');
    valEl.textContent=opt.fmt?opt.fmt(S[opt.key]):S[opt.key];
    if(opt.visible)row.classList.toggle('hidden',!opt.visible());
  }
  input.addEventListener('input',function(){
    S[opt.key]=parseFloat(input.value);
    sync();
    if(opt.onChange)opt.onChange();
    sliderUpdaters.forEach(function(f){if(f!==sync)f();});
  });
  sliderUpdaters.push(sync);sync();
  return row;
}
function segButtons(parent,items,get,set){
  var btns=items.map(function(it){
    var b=el('button',null,it.name);
    b.setAttribute('aria-pressed',get()===it.id?'true':'false');
    b.addEventListener('click',function(){set(it.id);refreshSegs();});
    parent.appendChild(b);return {b:b,id:it.id};
  });
  function refreshSegs(){btns.forEach(function(x){x.b.setAttribute('aria-pressed',get()===x.id?'true':'false');});}
  segButtons.all.push(refreshSegs);
  return refreshSegs;
}
segButtons.all=[];
var switchUpdaters=[];
function makeSwitch(parent,label,key,onChange){
  var row=el('div','switchRow','<span>'+label+'</span>');
  var sw=el('button','switch');
  sw.setAttribute('role','switch');sw.setAttribute('aria-label',label);
  function sync(){sw.setAttribute('aria-checked',S[key]?'true':'false');}
  sw.addEventListener('click',function(){S[key]=!S[key];sync();if(onChange)onChange();});
  row.appendChild(sw);parent.appendChild(row);
  switchUpdaters.push(sync);sync();
}

/* tabs */
document.querySelectorAll('.tab').forEach(function(tab){
  tab.addEventListener('click',function(){
    document.querySelectorAll('.tab').forEach(function(t){t.setAttribute('aria-selected',t===tab?'true':'false');});
    document.querySelectorAll('.tabpage').forEach(function(p){p.classList.toggle('on',p.id==='page-'+tab.dataset.tab);});
    document.getElementById('app').classList.remove('panel-collapsed');
  });
});
document.getElementById('collapseBtn').addEventListener('click',function(){
  document.getElementById('app').classList.toggle('panel-collapsed');
  setTimeout(resize,300);
});

/* style picker */
var styleGrid=document.getElementById('styleGrid');
STYLES.forEach(function(st){
  var b=el('button','styleBtn',
    '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+st.icon+'"/></svg><span>'+st.name+'</span>');
  b.dataset.style=st.id;
  b.setAttribute('aria-pressed',S.style===st.id?'true':'false');
  b.addEventListener('click',function(){
    S.style=st.id;
    styleGrid.querySelectorAll('.styleBtn').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.style===st.id?'true':'false');});
    document.getElementById('pleatTypeGroup').classList.toggle('hidden',st.id!=='pleat');
    sliderUpdaters.forEach(function(f){f();});
    rebuildSkirt();
  });
  styleGrid.appendChild(b);
});
segButtons(document.getElementById('pleatTypeSeg'),PLEAT_TYPES,
  function(){return S.pleatType;},
  function(id){S.pleatType=id;syncPleatNote();rebuildSkirt();});
function syncPleatNote(){
  var p=PLEAT_TYPES.filter(function(x){return x.id===S.pleatType;})[0];
  document.getElementById('pleatNote').textContent=p?p.note:'';
}
syncPleatNote();

var styleSliders=document.getElementById('styleSliders');
makeSlider(styleSliders,{key:'lengthCm',label:'裙长',min:28,max:90,fmt:function(v){return v+' cm';},onChange:rebuildSkirt});
makeSlider(styleSliders,{key:'spread',label:'裙摆张开',min:0,max:100,fmt:function(v){return v+'%';},onChange:rebuildSkirt});
makeSlider(styleSliders,{key:'pleatCount',label:'褶数',min:8,max:36,fmt:function(v){return v+' 褶';},
  visible:function(){return S.style==='pleat';},onChange:rebuildSkirt});
makeSlider(styleSliders,{key:'pleatDepth',label:'褶深',min:0,max:150,fmt:function(v){return v+'%';},
  visible:function(){return S.style==='pleat';},onChange:rebuildSkirt});

/* pattern picker */
var patGrid=document.getElementById('patGrid'), patThumbs={};
PATTERNS.forEach(function(p){
  var b=el('button','patBtn');
  b.dataset.pattern=p.id;
  b.setAttribute('aria-pressed',S.pattern===p.id?'true':'false');
  var cv=document.createElement('canvas');cv.width=cv.height=96;
  b.appendChild(cv);
  b.appendChild(el('span',null,p.name));
  patThumbs[p.id]=cv;
  b.addEventListener('click',function(){
    if(p.id==='upload'&&!uploadedCanvas){
      document.getElementById('uploadInput').click();return;
    }
    selectPattern(p.id);
  });
  patGrid.appendChild(b);
});
function selectPattern(id){
  S.pattern=id;
  patGrid.querySelectorAll('.patBtn').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.pattern===id?'true':'false');});
  var p=PATTERNS.filter(function(x){return x.id===id;})[0];
  document.getElementById('patternName').textContent=id==='upload'&&uploadedName?uploadedName:(p?p.name:'');
  refreshPattern();rebuildSkirt();
}
function drawThumbs(){
  PATTERNS.forEach(function(p){
    var cv=patThumbs[p.id];if(!cv)return;
    var ctx=cv.getContext('2d');
    if(p.id==='upload'){
      if(uploadedCanvas){ctx.drawImage(uploadedCanvas,0,0,96,96);}
      else{
        ctx.fillStyle='#eef2f8';ctx.fillRect(0,0,96,96);
        ctx.strokeStyle='#8fa3c4';ctx.lineWidth=3;ctx.setLineDash([7,6]);
        ctx.strokeRect(9,9,78,78);ctx.setLineDash([]);
        ctx.fillStyle='#27436e';ctx.font='bold 34px sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+',48,50);
      }
    }else{
      drawPattern(ctx,96,p.id,S.baseColor,S.patternColor,S.accentColor);
    }
  });
}
document.getElementById('uploadInput').addEventListener('change',function(e){
  var file=e.target.files&&e.target.files[0];
  e.target.value='';
  if(!file)return;
  var url=URL.createObjectURL(file);
  var img=new Image();
  img.onload=function(){
    var c=document.createElement('canvas');
    var scale=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight));
    c.width=Math.max(2,Math.round(img.naturalWidth*scale));
    c.height=Math.max(2,Math.round(img.naturalHeight*scale));
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    // pad to square tile (cover) so repeats stay even
    var sq=document.createElement('canvas');sq.width=sq.height=1024;
    var sctx=sq.getContext('2d');
    var s=Math.max(1024/c.width,1024/c.height);
    sctx.drawImage(c,(1024-c.width*s)/2,(1024-c.height*s)/2,c.width*s,c.height*s);
    uploadedCanvas=sq;uploadedName=file.name.replace(/\.[^.]+$/,'').slice(0,14);
    URL.revokeObjectURL(url);
    selectPattern('upload');
    toast('已应用上传花纹，长按「上传」可更换');
  };
  img.onerror=function(){URL.revokeObjectURL(url);toast('图片读取失败，换一张试试');};
  img.src=url;
});
/* long-press upload tile to replace image */
(function(){
  var btn=patGrid.querySelector('[data-pattern="upload"]'),timer=null;
  btn.addEventListener('pointerdown',function(){
    if(!uploadedCanvas)return;
    timer=setTimeout(function(){document.getElementById('uploadInput').click();},650);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
    btn.addEventListener(ev,function(){clearTimeout(timer);});
  });
})();

makeSlider(document.getElementById('patSliders'),{key:'patternSize',label:'花纹大小',min:35,max:220,
  fmt:function(v){return v+'%';},onChange:rebuildSkirt});

/* colors */
var colorDefs=[
  {key:'baseColor',label:'底色'},{key:'patternColor',label:'花纹色'},{key:'accentColor',label:'点缀色'}
];
var colorRow=document.getElementById('colorRow'), colorSyncs=[];
colorDefs.forEach(function(cd){
  var lab=el('label','colorPick');
  var sw=el('span','sw');
  var input=document.createElement('input');
  input.type='color';input.setAttribute('aria-label',cd.label);
  sw.appendChild(input);
  lab.appendChild(sw);
  lab.appendChild(el('span',null,cd.label));
  var hex=el('span','hex');lab.appendChild(hex);
  colorRow.appendChild(lab);
  function sync(){input.value=S[cd.key];sw.style.background=S[cd.key];hex.textContent=S[cd.key];}
  input.addEventListener('input',function(){S[cd.key]=input.value;sync();refreshPattern();});
  colorSyncs.push(sync);sync();
});
var palBox=document.getElementById('palettes');
PALETTES.forEach(function(p){
  var b=el('button','palBtn',
    '<span class="dots"><i style="background:'+p.base+'"></i><i style="background:'+p.pat+'"></i><i style="background:'+p.acc+'"></i></span><span>'+p.name+'</span>');
  b.addEventListener('click',function(){
    S.baseColor=p.base;S.patternColor=p.pat;S.accentColor=p.acc;
    colorSyncs.forEach(function(f){f();});
    refreshPattern();
    toast('已应用配色「'+p.name+'」');
  });
  palBox.appendChild(b);
});

/* cloth & wind */
segButtons(document.getElementById('fabricSeg'),FABRICS,
  function(){return S.fabric;},
  function(id){S.fabric=id;syncFabricNote();updateFabric();});
function syncFabricNote(){document.getElementById('fabricNote').textContent=fabric().note;}
syncFabricNote();
var windSliders=document.getElementById('windSliders');
makeSlider(windSliders,{key:'windStrength',label:'摆动强度',min:0,max:100,fmt:function(v){return v+'%';}});
makeSlider(windSliders,{key:'windSpeed',label:'摆动速度',min:10,max:220,fmt:function(v){return v+'%';}});
makeSlider(windSliders,{key:'windDir',label:'风向',min:-180,max:180,fmt:function(v){return v+'°';}});

/* view & light */
segButtons(document.getElementById('bgSeg'),
  [{id:'light',name:'浅灰'},{id:'white',name:'白'},{id:'dark',name:'深灰'},{id:'transparent',name:'透明'}],
  function(){return S.bg;},
  function(id){S.bg=id;applyBg();});
function applyBg(){
  stage.className=S.bg==='light'?'':'bg-'+S.bg;
  stage.id='stage';
}
var viewSwitches=document.getElementById('viewSwitches');
makeSwitch(viewSwitches,'地面阴影','shadow',function(){ground.visible=S.shadow;});
makeSwitch(viewSwitches,'地面网格','grid',function(){grid.visible=S.grid;});
makeSwitch(viewSwitches,'自动旋转','autoRotate',function(){syncRotate();});
makeSwitch(viewSwitches,'PNG 透明背景','pngTransparent',null);
var lightSliders=document.getElementById('lightSliders');
makeSlider(lightSliders,{key:'brightness',label:'亮度',min:40,max:160,fmt:function(v){return v+'%';},onChange:updateLight});
makeSlider(lightSliders,{key:'lightAngle',label:'光照角度',min:-180,max:180,fmt:function(v){return v+'°';},onChange:updateLight});

/* camera presets */
var camBox=document.getElementById('camPresets');
CAMS.forEach(function(c){
  var b=el('button',null,c.name);
  b.dataset.cam=c.id;
  b.setAttribute('aria-pressed',c.id==='diag'?'true':'false');
  b.addEventListener('click',function(){
    camBox.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    setCamera(c.dir);
  });
  camBox.appendChild(b);
});
renderer.domElement.addEventListener('pointerdown',function(){
  camAnim=null;
  camBox.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');});
});
function dolly(factor){
  var dir=camera.position.clone().sub(controls.target);
  var len=Math.max(controls.minDistance,Math.min(controls.maxDistance,dir.length()*factor));
  camera.position.copy(controls.target).add(dir.normalize().multiplyScalar(len));
}
document.getElementById('zoomIn').addEventListener('click',function(){dolly(0.82);});
document.getElementById('zoomOut').addEventListener('click',function(){dolly(1.22);});
document.getElementById('zoomFit').addEventListener('click',function(){
  camBox.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.cam==='diag'?'true':'false');});
  controls.target.set(0,-0.01,0);
  setCamera(CAMS[1].dir);
});

/* play / rotate */
function syncPlay(){
  document.getElementById('playBtn').setAttribute('aria-pressed',S.playing?'true':'false');
  document.getElementById('playLabel').textContent=S.playing?'暂停':'播放';
  document.getElementById('playIcon').innerHTML=S.playing
    ?'<rect x="2" y="1.5" width="3.4" height="11" rx="1" fill="currentColor"/><rect x="8.6" y="1.5" width="3.4" height="11" rx="1" fill="currentColor"/>'
    :'<path d="M3.5 1.8v10.4c0 .8.9 1.3 1.6.9l8-5.2c.6-.4.6-1.4 0-1.8l-8-5.2c-.7-.4-1.6.1-1.6.9z" fill="currentColor"/>';
  document.getElementById('playBtn2').textContent=S.playing?'暂停摆动':'播放摆动';
}
function togglePlay(){S.playing=!S.playing;syncPlay();if(!S.playing)applySway(animTime,true);}
document.getElementById('playBtn').addEventListener('click',togglePlay);
document.getElementById('playBtn2').addEventListener('click',togglePlay);
function syncRotate(){
  controls.autoRotate=S.autoRotate;
  document.getElementById('rotateBtn').setAttribute('aria-pressed',S.autoRotate?'true':'false');
  switchUpdaters.forEach(function(f){f();});
}
document.getElementById('rotateBtn').addEventListener('click',function(){S.autoRotate=!S.autoRotate;syncRotate();});

/* export buttons */
document.getElementById('exportGLB').addEventListener('click',exportGLB);
document.getElementById('exportTopBtn').addEventListener('click',exportGLB);
document.getElementById('exportOBJ').addEventListener('click',exportOBJ);
document.getElementById('exportPNG').addEventListener('click',exportPNG);

/* reset */
document.getElementById('resetBtn').addEventListener('click',function(){
  var keepUpload=uploadedCanvas;
  S=Object.assign({},DEFAULTS);
  uploadedCanvas=keepUpload;
  styleGrid.querySelectorAll('.styleBtn').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.style===S.style?'true':'false');});
  document.getElementById('pleatTypeGroup').classList.remove('hidden');
  segButtons.all.forEach(function(f){f();});
  sliderUpdaters.forEach(function(f){f();});
  switchUpdaters.forEach(function(f){f();});
  colorSyncs.forEach(function(f){f();});
  syncPleatNote();syncFabricNote();syncPlay();syncRotate();applyBg();
  ground.visible=S.shadow;grid.visible=S.grid;
  selectPattern(S.pattern);
  updateLight();rebuildSkirt();
  controls.target.set(0,-0.01,0);setCamera(CAMS[1].dir);
  toast('已恢复默认设置');
});

/* ================= init ================= */
if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  S.playing=false;S.windStrength=12;
  sliderUpdaters.forEach(function(f){f();});
}
applyBg();updateLight();updateWaistColor();drawThumbs();
document.getElementById('patternName').textContent='格纹';
placeButton();updateGround();updateFabric();syncPlay();syncRotate();
resize();
camera.position.set(0.62,0.24,1.25);
requestAnimationFrame(function(){
  resize();
  setCamera(CAMS[1].dir);
  camAnim.t0=performance.now()-10000; // start already framed
  camAnim=null;
  var d=fitDistance(),v=new THREE.Vector3(0.58,0.20,1).normalize().multiplyScalar(d);
  camera.position.set(v.x,v.y-0.01,v.z);
});
requestAnimationFrame(loop);
})();
