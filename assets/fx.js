/* Minesource 3D hero: dotted globe with India locations linked to Kolkata HQ. Falls back to the SVG scene without WebGL. */
{
  const cv = document.getElementById('globe');
  const hero = cv && cv.closest('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ok = false;
  try { ok = !!(window.THREE && cv && (cv.getContext('webgl2') || cv.getContext('webgl'))); } catch (e) {}
  if (ok) {
    const T = THREE;
    const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    cam.position.set(0, 0, 6);
    const world = new T.Group(); scene.add(world);
    const globe = new T.Group(); world.add(globe);
    const deg = Math.PI / 180;
    const vec = (lat, lon, r = 1) => new T.Vector3(r * Math.cos(lat * deg) * Math.sin(lon * deg), r * Math.sin(lat * deg), r * Math.cos(lat * deg) * Math.cos(lon * deg));

    // dotted sphere
    const N = 5200, pos = new Float32Array(N * 3), gold = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = gold * i; pos.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3));
    globe.add(new T.Points(dg, new T.PointsMaterial({color: 0x3b8fd9, size: 0.016, transparent: true, opacity: 0.9})));
    globe.add(new T.Mesh(new T.SphereGeometry(0.985, 64, 64), new T.MeshBasicMaterial({color: 0x0b1521})));
    world.add(new T.Mesh(new T.SphereGeometry(1.14, 64, 64), new T.MeshBasicMaterial({color: 0x1f6fb5, transparent: true, opacity: 0.09, side: T.BackSide})));
    world.add(new T.Mesh(new T.SphereGeometry(1.06, 64, 64), new T.MeshBasicMaterial({color: 0x2d86d6, transparent: true, opacity: 0.06, side: T.BackSide})));
    // latitude rings for depth
    for (const lat of [-60, -30, 0, 30, 60]) {
      const c = new T.EllipseCurve(0, 0, Math.cos(lat * deg), Math.cos(lat * deg)), pts = c.getPoints(120).map(p => new T.Vector3(p.x, Math.sin(lat * deg), p.y));
      globe.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: 0x1f6fb5, transparent: true, opacity: 0.18})));
    }

    // locations: Kolkata HQ + branches
    const C = [[22.57, 88.36], [23.68, 86.98], [23.80, 86.43], [23.34, 85.31], [25.59, 85.14], [26.14, 91.74], [20.30, 85.82], [21.25, 81.63], [24.20, 82.67], [21.15, 79.09], [17.39, 78.49], [12.97, 77.59], [28.61, 77.21]];
    const hq = vec(C[0][0], C[0][1], 1.005);
    const yellow = 0xffc629, packets = [], rings = [];
    C.forEach(([la, lo], i) => {
      const p = vec(la, lo, 1.005);
      const m = new T.Mesh(new T.SphereGeometry(i ? 0.008 : 0.014, 16, 16), new T.MeshBasicMaterial({color: i ? 0x7cc4ff : yellow}));
      m.position.copy(p); globe.add(m);
      const ring = new T.Mesh(new T.RingGeometry(0.011, 0.014, 32), new T.MeshBasicMaterial({color: yellow, transparent: true, side: T.DoubleSide}));
      ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); globe.add(ring); rings.push([ring, i * 0.37]);
      if (!i) return;
      const mid = hq.clone().add(p).multiplyScalar(0.5); const lift = 1 + hq.distanceTo(p) * 0.9; mid.normalize().multiplyScalar(lift);
      const curve = new T.QuadraticBezierCurve3(hq, mid, p);
      globe.add(new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(48)), new T.LineBasicMaterial({color: yellow, transparent: true, opacity: 0.55})));
      const pk = new T.Mesh(new T.SphereGeometry(0.005, 8, 8), new T.MeshBasicMaterial({color: 0xffffff}));
      globe.add(pk); packets.push([pk, curve, Math.random()]);
    });

    // stars
    const S = 700, sp = new Float32Array(S * 3);
    for (let i = 0; i < S; i++) { const v = new T.Vector3().randomDirection ? new T.Vector3().randomDirection() : new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); v.multiplyScalar(12 + Math.random() * 10); sp.set([v.x, v.y, v.z], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({color: 0xffffff, size: 0.04, transparent: true, opacity: 0.5})));

    // face India toward the camera
    const lat0 = 22, lon0 = 84;
    globe.rotation.order = 'XYZ';
    const baseY = -lon0 * deg, baseX = lat0 * deg;
    globe.rotation.set(baseX, baseY, 0);

    let mx = 0, my = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, {passive: true});

    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      const wide = w / h > 1.05, halfH = 6 * Math.tan(17.5 * deg), halfW = halfH * w / h;
      const sc = wide ? 2.1 : 1.6, k = (6 - sc) / 6;
      world.position.set(wide ? halfW * 0.4 * k : 0, wide ? -0.02 : -halfH * 0.05 * k, 0);
      world.scale.setScalar(sc);
      cv.style.opacity = wide ? 1 : 0.5;
    };
    new ResizeObserver(size).observe(cv); size();

    let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
    const clock = new T.Clock();
    const frame = () => {
      requestAnimationFrame(frame);
      if (!visible) return;
      const t = clock.getElapsedTime();
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      const sway = reduce ? 0 : Math.sin(t * 0.18) * 0.12;
      globe.rotation.y = baseY + sway + mx * 0.25;
      globe.rotation.x = baseX + my * 0.12;
      if (!reduce) {
        packets.forEach(pk => { pk[2] = (pk[2] + 0.004) % 1; pk[0].position.copy(pk[1].getPoint(pk[2])); });
        rings.forEach(([r, off]) => { const k = ((t * 0.6 + off) % 1); r.scale.setScalar(1 + k * 1.6); r.material.opacity = 0.9 * (1 - k); });
      }
      R.render(scene, cam);
    };
    hero.classList.add('has3d');
    frame();
  }
}

/* 3D tilt on cards (mouse devices only) */
{
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine) document.querySelectorAll('.r, .path, .grp, .cards > *, .chap').forEach(el => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(14px)`;
      el.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%'); el.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}
