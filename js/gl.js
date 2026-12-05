/* =========================================================
   ZEST — escena 3D del hero (Three.js r128)
   Cristal cromado que respira + halo + estrellas cromadas en órbita
   + anillos + partículas.
   Si no hay WebGL o Three.js no cargó, la página sigue igual.
   ========================================================= */
(() => {
  "use strict";
  const canvas = document.getElementById("gl");
  if (!canvas || !window.THREE) return;
  const THREE = window.THREE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.innerWidth < 820;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
  } catch (_) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  document.documentElement.classList.add("has-gl");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 8;

  const group = new THREE.Group();
  scene.add(group);

  /* ---- Ruido simplex 3D (Ashima / Stefan Gustavson, MIT) ---- */
  const noise = `
  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
  vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
    return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }`;

  /* ---- Cristal cromado ---- */
  const uniforms = { uTime: { value: 0 }, uPulse: { value: 0 } };
  const blobMat = new THREE.ShaderMaterial({
    uniforms,
    extensions: { derivatives: true },
    vertexShader: noise + `
      uniform float uTime; uniform float uPulse;
      varying vec3 vPos; varying float vD;
      void main(){
        vec3 p = position;
        float n = snoise(p*0.9 + uTime*0.22)*(0.38+uPulse*0.25) + snoise(p*2.4 - uTime*0.35)*0.07;
        p += normal * n; vD = n;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        vPos = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; varying vec3 vPos; varying float vD;
      void main(){
        vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
        vec3 v = normalize(-vPos);
        float fres = pow(1.0 - max(dot(n, v), 0.0), 2.2);
        vec3 r = reflect(-v, n);
        float band = 0.5 + 0.5*sin(r.y*7.0 + r.x*2.0 + uTime*0.5);
        float band2 = smoothstep(0.92, 1.0, 0.5 + 0.5*sin(r.y*19.0 - uTime*0.8));
        vec3 dark = vec3(0.02,0.02,0.035);
        vec3 chrome = vec3(0.86,0.88,0.94);
        vec3 ice = vec3(0.66,0.76,1.0);
        vec3 red = vec3(1.0,0.23,0.23);
        vec3 col = mix(dark, chrome*0.85, smoothstep(0.5, 1.0, band));
        col += chrome * band2 * 0.6;
        col = mix(col, ice, fres*0.85);
        col += red * pow(fres, 5.0) * (0.55 + 0.45*sin(uTime*0.7 + vD*6.0));
        col += ice * smoothstep(0.25, 0.45, vD) * 0.15;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, mobile ? 14 : 22), blobMat);
  group.add(blob);

  /* ---- Jaula wireframe ---- */
  const cage = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.05, 1)),
    new THREE.LineBasicMaterial({ color: 0xa9c1ff, transparent: true, opacity: 0.16 })
  );
  group.add(cage);

  /* ---- Anillos ---- */
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.008, 6, 200), new THREE.MeshBasicMaterial({ color: 0xa9c1ff, transparent: true, opacity: 0.7 }));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.005, 6, 200), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.55 }));
  ringA.rotation.set(1.25, 0.2, 0);
  ringB.rotation.set(1.1, -0.35, 0.3);
  group.add(ringA, ringB);

  // satélite que orbita el anillo
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  ringA.add(moon);

  /* ---- Halo: esfera trasera con brillo aditivo ---- */
  const glowU = { uTime: uniforms.uTime, uPulse: uniforms.uPulse };
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(2.25, 48, 48),
    new THREE.ShaderMaterial({
      uniforms: glowU, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      transparent: true, depthWrite: false,
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uTime; uniform float uPulse; varying vec3 vN; varying vec3 vV;
        void main(){
          float k = max(-dot(vN, vV), 0.0);
          float i = pow(k, 2.6) * (0.55 + uPulse*0.5);
          vec3 ice = vec3(0.55,0.68,1.0), red = vec3(1.0,0.25,0.3);
          vec3 col = mix(ice, red, 0.5 + 0.5*sin(uTime*0.6 + vN.y*3.0));
          gl_FragColor = vec4(col * i, i);
        }`,
    })
  );
  group.add(glow);

  /* ---- Estrellas cromadas extruidas que orbitan ---- */
  const starShape = new THREE.Shape();
  starShape.moveTo(0, 1);
  starShape.bezierCurveTo(0.075, 0.333, 0.333, 0.075, 1, 0);
  starShape.bezierCurveTo(0.333, -0.075, 0.075, -0.333, 0, -1);
  starShape.bezierCurveTo(-0.075, -0.333, -0.333, -0.075, -1, 0);
  starShape.bezierCurveTo(-0.333, 0.075, -0.075, 0.333, 0, 1);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 3, curveSegments: mobile ? 8 : 14,
  });
  starGeo.center();
  const chromeVS = `
    varying vec3 vN; varying vec3 vP;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vN = normalize(normalMatrix * normal); vP = mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`;
  const chromeFS = `
    uniform float uTime; uniform vec3 uTint; varying vec3 vN; varying vec3 vP;
    void main(){
      vec3 n = normalize(vN); vec3 v = normalize(-vP);
      vec3 r = reflect(-v, n);
      float band = smoothstep(-0.15, 0.25, r.y + 0.12*sin(r.x*6.0 + uTime));
      vec3 col = mix(vec3(0.05,0.05,0.08), vec3(0.95,0.97,1.0), band);
      col += vec3(1.0) * smoothstep(0.96, 1.0, 0.5 + 0.5*sin(r.y*16.0 - uTime*1.2)) * 0.7;
      float fres = pow(1.0 - max(dot(n, v), 0.0), 2.0);
      col = mix(col, uTint, fres*0.8);
      gl_FragColor = vec4(col, 1.0);
    }`;
  const mkChrome = (tint) => new THREE.ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uTint: { value: new THREE.Color(tint) } },
    vertexShader: chromeVS, fragmentShader: chromeFS,
  });
  const iceMat = mkChrome(0xa9c1ff), redMat = mkChrome(0xff3b3b);
  const orbiters = [
    { r: 2.9, s: 0.34, sp: 0.32, ph: 0.0, tx: 0.35, tz: 0.2, m: iceMat },
    { r: 3.4, s: 0.2, sp: -0.22, ph: 2.1, tx: -0.5, tz: -0.3, m: redMat },
    { r: 2.6, s: 0.14, sp: 0.5, ph: 4.0, tx: 1.1, tz: 0.6, m: iceMat },
    { r: 3.8, s: 0.26, sp: 0.16, ph: 5.2, tx: 0.15, tz: -0.9, m: iceMat },
    { r: 3.1, s: 0.11, sp: -0.42, ph: 1.0, tx: -1.0, tz: 0.4, m: redMat },
  ].slice(0, mobile ? 3 : 5).map((o) => {
    const pivot = new THREE.Object3D();
    pivot.rotation.set(o.tx, 0, o.tz);
    const mesh = new THREE.Mesh(starGeo, o.m);
    mesh.scale.setScalar(o.s);
    pivot.add(mesh);
    group.add(pivot);
    return Object.assign(o, { mesh });
  });

  /* ---- Partículas ---- */
  const count = mobile ? 380 : 800;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 3.2 + Math.random() * 7;
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph) - 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xc9d6ff, size: mobile ? 0.03 : 0.025, transparent: true, opacity: 0.7, sizeAttenuation: true }));
  scene.add(stars);

  /* ---- Layout / resize ---- */
  let viewW = 1, viewH = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    viewW = viewH * camera.aspect;
    const narrow = w < 820;
    group.userData.baseX = narrow ? -viewW * 0.06 : viewW * 0.16;
    group.userData.baseY = narrow ? viewH * 0.05 : viewH * 0.06;
    const s = narrow ? Math.min(1, viewW / 6.2) : 1;
    group.scale.setScalar(s);
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---- Interacción ---- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, vel: 0 };
  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1, ny = (e.clientY / window.innerHeight) * 2 - 1;
    mouse.vel = Math.min(mouse.vel + Math.hypot(nx - mouse.tx, ny - mouse.ty) * 0.6, 1);
    mouse.tx = nx; mouse.ty = ny;
  }, { passive: true });

  // celu (Android): inclinar el teléfono mueve el cristal. En iPhone haría falta pedir permiso, así que no.
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function" &&
      window.matchMedia("(pointer: coarse)").matches) {
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null || e.beta == null) return;
      mouse.tx = Math.max(-1, Math.min(1, e.gamma / 28));
      mouse.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
      mouse.vel = Math.min(mouse.vel + 0.004, 1);
    }, { passive: true });
  }

  let pulseT = 0;
  canvas.parentElement.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, .win")) return;
    pulseT = 1;
  });

  let visible = true;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) requestAnimationFrame(loop);
  }).observe(canvas);

  /* ---- Loop ---- */
  const clock = new THREE.Clock();
  let t = 0;
  function loop() {
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    t += reduce ? dt * 0.15 : dt;
    uniforms.uTime.value = t;
    pulseT *= 0.94;
    mouse.vel *= 0.92;
    uniforms.uPulse.value = Math.min(pulseT + mouse.vel * 0.8, 1.4);

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    const scrollP = Math.min(window.scrollY / window.innerHeight, 1.2);
    group.position.x = group.userData.baseX + mouse.x * 0.35;
    group.position.y = group.userData.baseY - mouse.y * 0.25 + scrollP * 1.6;
    group.position.z = -scrollP * 2.5;

    blob.rotation.y = t * 0.15 + mouse.x * 0.6;
    blob.rotation.x = t * 0.08 + mouse.y * 0.4;
    cage.rotation.y = -t * 0.1;
    cage.rotation.z = t * 0.05;
    ringA.rotation.z = t * 0.25;
    ringB.rotation.z = -t * 0.18;
    const a = t * 0.9;
    moon.position.set(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0);
    orbiters.forEach((o) => {
      const a = o.ph + t * o.sp;
      o.mesh.position.set(Math.cos(a) * o.r, Math.sin(a * 2.0) * 0.25, Math.sin(a) * o.r);
      o.mesh.rotation.set(t * 0.4 + o.ph, t * (0.9 + o.s) + o.ph, Math.sin(t * 0.5 + o.ph) * 0.4);
    });
    glow.scale.setScalar(1 + Math.sin(t * 1.3) * 0.02 + uniforms.uPulse.value * 0.06);
    stars.rotation.y = t * 0.02 + mouse.x * 0.08;
    stars.rotation.x = mouse.y * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
