/* Stack map: the four-stage story, embedded as a section of the page.
   Derived from the main portfolio hero. Original header: the four-stage story (Business, Thinking, Architecture, Outcome) in Three.js r128.
   Content comes from data.js. */
function startStack3D() {
  'use strict';

  // ------------------------------------------------------------------
  // 1. CONTENT — every technology in the CV, grouped by the layer it lives in
  // ------------------------------------------------------------------
  var GROUPS = window.PORTFOLIO.GROUPS;
  var LINKS = window.PORTFOLIO.LINKS;

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en';
  var T = function (g, key) { return (LANG === 'pt' && g[key + '_pt']) || g[key]; };

  var STAGES_PT = [
    { title:'Complexidade de negócio.',
      text:'Dezessete anos de tecnologias, contextos e decisões. Sozinhas, são só palavras espalhadas.' },
    { title:'Ligar os pontos.',
      text:'Entender começa pelas relações: interfaces chamam APIs, serviços publicam eventos, dados alimentam decisões.' },
    { title:'Agrupar por propósito.',
      text:'As peças relacionadas se juntam em domínios: experiência, aplicação, integração, nuvem e entrega, dados, observabilidade e liderança.' },
    { title:'Uma solução em movimento.',
      text:'Cada peça na sua camada, cada ligação com um motivo. Foi assim que a abertura de contas do Private Banking caiu de 2 dias para 5 minutos.' }
  ];
  var STAGES = [
    { key:'BUSINESS', title:'Business complexity.',
      text:'Seventeen years of technologies, contexts and decisions. On their own, they are just scattered words.' },
    { key:'THINKING', title:'Connect the dots.',
      text:'Understanding starts with relationships: interfaces call APIs, services publish events, data feeds decisions.' },
    { key:'ARCHITECTURE', title:'Group by purpose.',
      text:'Related pieces gather into domains: experience, application, integration, cloud and delivery, data, observability and leadership.' },
    { key:'OUTCOME', title:'A solution in motion.',
      text:'Every piece in its layer, every connection with a reason. That is how a Private Banking onboarding went from 2 days to 5 minutes.' }
  ];
  if (LANG === 'pt') STAGES = STAGES_PT;

  // ------------------------------------------------------------------
  // 2. HELPERS
  // ------------------------------------------------------------------
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rand = mulberry32(1987);
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(a, b, v) { var x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); }
  function ease(x) { x = clamp01(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  var canvas = document.getElementById('stack-canvas');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return false; };  // the panel always uses the wide layout; the camera distance follows the panel shape

  // ------------------------------------------------------------------
  // 3. SCENE
  // ------------------------------------------------------------------
  var renderer = new THREE.WebGLRenderer({ canvas:canvas, antialias:true, alpha:false, powerPreference:'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x070A0D, 1);
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x070A0D, 3200, 8000);
  var camera = new THREE.PerspectiveCamera(38, 1, 1, 12000);

  var NEUTRAL = new THREE.Color('#B9C6D0');
  var ACCENT = new THREE.Color('#5CC8FF');
  var WHITE = new THREE.Color('#FFFFFF');
  var EDGE_LIGHT = new THREE.Color('#8C98A3');

  // ---- themes (light / dark), switched live by the toggle in the navigation
  var LIGHT_COLORS = { lead:'#A16207', fe:'#BE185D', be:'#0369A1', int:'#6D28D9', cloud:'#C2410C', data:'#047857', obs:'#B91C1C' };
  var THEMES = {
    dark:  { bg:0x0D1216, labelBg:'#0A0F14', labelText:'#FFFFFF', labelEdge:'rgba(255,255,255,.55)', neutral:'#B9C6D0',
             side:0x111921, top:0x18232D, groupText:'#F2F5F7', accent:'#5CC8FF', tintAmt:.25, additive:true },
    light: { bg:0xF1F3F0, labelBg:'#FFFFFF', labelText:'#0E151B', labelEdge:'rgba(14,21,27,.5)', neutral:'#E3E8EC',
             side:0xD5DCE2, top:0xEBEFF2, groupText:'#0E151B', accent:'#0369A1', tintAmt:.74, additive:false }
  };
  var TH = THEMES.dark;
  function setThemeVars(name) {
    TH = THEMES[name] || THEMES.dark;
    NEUTRAL.set(TH.neutral); ACCENT.set(TH.accent);
    GROUPS.forEach(function (g) { g.color = name === 'light' ? LIGHT_COLORS[g.id] : g.darkColor; g.col.set(g.color); });
    renderer.setClearColor(TH.bg, 1); scene.fog.color.setHex(TH.bg);
  }
  function slabColor(g) { return TH.additive ? g.col.clone().multiplyScalar(.16) : WHITE.clone().lerp(g.col, .12); }

  var nodes = [];        // {id,label,group,mesh,...}
  var byId = {};
  var groupMap = {};
  GROUPS.forEach(function (g, gi) { g.index = gi; g.darkColor = g.darkColor || g.color; g.col = new THREE.Color(g.color); groupMap[g.id] = g; });
  setThemeVars(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  // ---- textures
  function makeLabelTexture(label) {
    var h = 128, font = 64, pad = 30;
    var c = document.createElement('canvas');
    var ctx = c.getContext('2d');
    ctx.font = '700 ' + font + 'px "Space Grotesk", "Segoe UI", Arial, sans-serif';
    var tw = ctx.measureText(label).width;
    var maxW = 560;
    if (tw > maxW) { font = Math.floor(font * maxW / tw); ctx.font = '700 ' + font + 'px "Space Grotesk", "Segoe UI", Arial, sans-serif'; tw = ctx.measureText(label).width; }
    c.width = Math.ceil(Math.max(tw + pad * 2, 150));
    c.height = h;
    ctx = c.getContext('2d');
    ctx.fillStyle = TH.labelBg; ctx.fillRect(0, 0, c.width, h);
    if (TH.additive) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, h);
    }
    ctx.fillStyle = TH.labelText; ctx.fillRect(0, 0, 8, h);           // colour bar (tinted per group)
    ctx.strokeStyle = TH.labelEdge; ctx.lineWidth = 4; ctx.strokeRect(2, 2, c.width - 4, h - 4);
    ctx.font = '700 ' + font + 'px "Space Grotesk", "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = TH.labelText;
    ctx.fillText(label, c.width / 2 + 4, h / 2 + 3);
    var tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return { tex:tex, aspect:c.width / h };
  }

  function makeGroupTexture(g) {
    // layer name only: one strong line reads better than name + subtitle at this size
    var c = document.createElement('canvas'); c.width = 720; c.height = 100;
    var ctx = c.getContext('2d');
    ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(20, 50, 12, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 54px "Space Grotesk", "Segoe UI", Arial, sans-serif'; ctx.fillStyle = TH.groupText; ctx.textBaseline = 'middle';
    ctx.fillText(T(g, 'name'), 46, 53);
    var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    return tex;
  }

  function makeGlowTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.8)');
    g.addColorStop(.6, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  var glowTex = makeGlowTexture();

  // ---- nodes (boxes)
  var BOX_H = 44, BOX_D = 26;
  var sideMatBase = new THREE.MeshBasicMaterial({ color:TH.side });
  var topMatBase = new THREE.MeshBasicMaterial({ color:TH.top });

  GROUPS.forEach(function (g) {
    g.nodes = [];
    g.items.forEach(function (it) {
      var text = (LANG === 'pt' && it[2]) || it[1];
      var lt = makeLabelTexture(text);
      var w = BOX_H * lt.aspect;
      var geo = new THREE.BoxGeometry(w, BOX_H, BOX_D);
      var face = new THREE.MeshBasicMaterial({ map:lt.tex, color:NEUTRAL.clone(), transparent:true });
      var side = sideMatBase.clone(); side.transparent = true;
      var top = topMatBase.clone(); top.transparent = true;
      var mesh = new THREE.Mesh(geo, [side, side, top, side, face, face]);
      var edgeMat = new THREE.LineBasicMaterial({ color:NEUTRAL.clone(), transparent:true, opacity:.3 });
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));
      scene.add(mesh);
      var n = { id:it[0], label:text, group:g, mesh:mesh, w:w, face:face, side:side, top:top, edgeMat:edgeMat,
                seed:rand() * 100, links:[], hover:1 };
      mesh.userData.node = n;
      nodes.push(n); byId[n.id] = n; g.nodes.push(n);
    });
  });

  // ---- links
  var links = [];
  LINKS.forEach(function (l, i) {
    var a = byId[l[0]], b = byId[l[1]];
    if (!a || !b) { console.warn('Unknown link', l); return; }
    var link = { a:a, b:b, intra:a.group === b.group, order:rand() * .75 + (i / LINKS.length) * .25, reveal:0, sign:(i % 2 ? 1 : -1) };
    links.push(link); a.links.push(link); b.links.push(link);
  });
  var statTech = document.getElementById('map-tech'); if (statTech) statTech.textContent = nodes.length;

  var SEG = 14;
  var linkPos = new Float32Array(links.length * SEG * 2 * 3);
  var linkCol = new Float32Array(links.length * SEG * 2 * 3);
  var linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  linkGeo.setAttribute('color', new THREE.BufferAttribute(linkCol, 3));
  var linkMesh = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({
    vertexColors:true, transparent:true, blending:TH.additive ? THREE.AdditiveBlending : THREE.MultiplyBlending, depthWrite:false, fog:false
  }));
  linkMesh.frustumCulled = false;
  linkMesh.renderOrder = 1;
  scene.add(linkMesh);

  // ---- packets travelling on cross-layer links (Outcome)
  var packets = [];
  links.forEach(function (l, i) {
    if (l.intra) return;
    var mat = new THREE.SpriteMaterial({ map:glowTex, color:l.a.group.col.clone().lerp(WHITE, TH.additive ? .35 : 0), transparent:true,
                                         blending:TH.additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite:false, opacity:0, fog:false });
    var s = new THREE.Sprite(mat); s.scale.set(26, 26, 1); s.visible = false; scene.add(s);
    packets.push({ sprite:s, link:l, t:rand(), speed:.18 + rand() * .14, dir:(i % 3 === 0 ? -1 : 1) });
  });

  // ---- layer slabs + group labels
  var slabs = [];
  var groupLabels = [];
  GROUPS.forEach(function (g) {
    var lab = new THREE.Sprite(new THREE.SpriteMaterial({ map:makeGroupTexture(g), transparent:true, depthWrite:false, depthTest:false, opacity:0 }));
    lab.material.fog = false; lab.scale.set(324, 45, 1); lab.renderOrder = 3; scene.add(lab);
    groupLabels.push({ g:g, sprite:lab });
  });

  // ------------------------------------------------------------------
  // 4. LAYOUTS — chaos, thinking, clusters, layers
  // ------------------------------------------------------------------
  var finalCenter = new THREE.Vector3();
  function computeLayouts() {
    var mobile = isMobile();
    // 4a. chaos: uniform inside an ellipsoid
    nodes.forEach(function (n) {
      var r = Math.cbrt(rand()), th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1);
      n.chaos = new THREE.Vector3(
        r * Math.sin(ph) * Math.cos(th) * (mobile ? 560 : 820),
        r * Math.sin(ph) * Math.sin(th) * (mobile ? 640 : 560),
        r * Math.cos(ph) * 650);
      n.chaosRot = new THREE.Euler((rand() - .5) * 1.3, (rand() - .5) * 1.6, (rand() - .5) * .9);
      n.delay = rand() * .35;
    });

    // 4b. clusters: each group is a small constellation
    var count = GROUPS.length;
    // hand-placed constellation (lead, fe, be, int, cloud, data, obs)
    var CLUSTER_POS = [[0,330,-150],[-250,0,260],[420,-120,140],[-110,-300,0],[-640,320,-80],[-660,-200,40],[520,290,-220]];
    GROUPS.forEach(function (g, gi) {
      var ang = gi / count * Math.PI * 2 - Math.PI / 2;
      var c = mobile
        ? new THREE.Vector3(Math.cos(ang) * 330, (gi - (count - 1) / 2) * -150, Math.sin(ang) * 260)
        : new THREE.Vector3(CLUSTER_POS[gi][0], CLUSTER_POS[gi][1], CLUSTER_POS[gi][2]);
      g.center = c;
      var k = g.nodes.length, radius = 64 + k * 8;
      g.radius = radius;
      g.nodes.forEach(function (n, i) {
        var phi = Math.acos(1 - 2 * (i + .5) / k), theta = Math.PI * (1 + Math.sqrt(5)) * (i + .5);
        n.cluster = new THREE.Vector3(
          c.x + Math.sin(phi) * Math.cos(theta) * radius * 1.25,
          c.y + Math.cos(phi) * radius * .7,
          c.z + Math.sin(phi) * Math.sin(theta) * radius * .9);
      });
      g.clusterLabel = new THREE.Vector3(c.x, c.y + radius * .7 + 70, c.z);
    });

    // thinking: mostly where they were, slightly pulled towards their future group
    nodes.forEach(function (n) { n.think = n.chaos.clone().lerp(n.cluster, .18); });

    // 4c. layers: each group is a block of rows stacked on top of each other (newest row on top),
    // sitting on its own slab; observability is a column on the side.
    var GAP = 22, ROW_H = 58, LAYER_GAP = 52, MAX_ROW_W = 1250;
    var stack = GROUPS.filter(function (g) { return !g.side; });
    var maxHalf = 0;
    stack.forEach(function (g) {
      var widthAll = g.nodes.reduce(function (s, n) { return s + n.w + GAP; }, 0);
      var rowCount = Math.max(1, Math.ceil(widthAll / MAX_ROW_W));
      var perRow = Math.ceil(g.nodes.length / rowCount);
      g.rows = [];
      for (var i = 0; i < g.nodes.length; i += perRow) g.rows.push(g.nodes.slice(i, i + perRow));
      g.rows.forEach(function (row) {
        var total = row.reduce(function (s, n) { return s + n.w; }, 0) + GAP * (row.length - 1);
        row.total = total;
        maxHalf = Math.max(maxHalf, total / 2 + 60);
      });
    });
    var totalH = stack.reduce(function (s, g) { return s + g.rows.length * ROW_H + 16; }, 0) + LAYER_GAP * (stack.length - 1);
    var cursor = totalH / 2;                       // top of the stack
    stack.forEach(function (g) {
      var top = cursor - BOX_H / 2;
      g.rows.forEach(function (row, ri) {
        var y = top - ri * ROW_H, x = -row.total / 2;
        row.forEach(function (n) {
          n.layer = new THREE.Vector3(x + n.w / 2, y, 0);
          x += n.w + GAP;
        });
      });
      var bottomY = top - (g.rows.length - 1) * ROW_H;
      g.layerY = bottomY - BOX_H / 2 - 10;          // slab under the lowest row
      g.midY = (top + bottomY) / 2;
      g.slabD = 120;
      cursor = g.layerY - LAYER_GAP + 2;
    });
    stack.forEach(function (g) { g.slabW = maxHalf * 2; });
    var side = GROUPS.filter(function (g) { return g.side; })[0];
    var sideX = maxHalf + 190;
    var sideH = totalH - 80;
    side.nodes.forEach(function (n, i) {
      n.layer = new THREE.Vector3(sideX, sideH / 2 - i * (sideH / (side.nodes.length - 1)), 0);
    });
    side.sideX = sideX; side.sideH = sideH;
    GROUPS.forEach(function (g) {
      g.layerLabel = g.side
        ? new THREE.Vector3(sideX, sideH / 2 + 100, 0)
        : new THREE.Vector3(-maxHalf - 120, g.midY, 0);
    });
    finalCenter.set(sideX / 2 - 60, 0, 0);
  }
  computeLayouts();

  function buildSlabs() {
    slabs.forEach(function (s) { scene.remove(s.mesh); });
    slabs = [];
    GROUPS.forEach(function (g) {
      var geo = g.side ? new THREE.BoxGeometry(230, g.sideH + 120, 10) : new THREE.BoxGeometry(g.slabW, 8, g.slabD);
      var mat = new THREE.MeshBasicMaterial({ color:slabColor(g), transparent:true, opacity:0, depthWrite:false });
      var mesh = new THREE.Mesh(geo, mat);
      var em = new THREE.LineBasicMaterial({ color:g.col.clone(), transparent:true, opacity:0 });
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), em));
      if (g.side) mesh.position.set(g.sideX, 0, -BOX_D);
      else mesh.position.set(0, g.layerY, 0);
      mesh.renderOrder = 0;
      scene.add(mesh);
      slabs.push({ mesh:mesh, mat:mat, edge:em, g:g });
    });
  }
  buildSlabs();

  // ------------------------------------------------------------------
  // 5. STORY STATE
  // ------------------------------------------------------------------
  var progress = 0, target = 0;   // 0..3 (Business, Thinking, Architecture, Outcome)
  var grow = 0;                   // link growth timer used in "Thinking"
  var hovered = null;

  var titleEl = document.getElementById('map-title');
  var descEl = document.getElementById('map-desc');
      var legendEl = document.getElementById('map-legend');
  var statLinks = document.getElementById('map-links');
  var stageButtons = [].slice.call(document.querySelectorAll('.map-stages button'));

  GROUPS.forEach(function (g) {
    var s = document.createElement('span');
    s.innerHTML = '<i style="background:' + g.color + '"></i>' + T(g, 'title');
    g.legendDot = s.firstChild;
    legendEl.appendChild(s);
  });

  var currentStage = -1;
  function setStage(n) {
    n = Math.max(0, Math.min(3, n));
    if (n === currentStage) return;
    currentStage = n; target = n;
    stageButtons.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    legendEl.classList.toggle('show', n >= 2);
    titleEl.classList.add('swap'); descEl.classList.add('swap');
    setTimeout(function () {
      titleEl.innerHTML = STAGES[n].title;
      descEl.textContent = STAGES[n].text;
      titleEl.classList.remove('swap'); descEl.classList.remove('swap');
    }, 260);
  }

  // autoplay: tells the whole story once, then rests on Outcome
  var autoTimers = [];
  function stopAuto() { autoTimers.forEach(clearTimeout); autoTimers = []; }
  function playStory() {
    stopAuto();
    setStage(0);
    if (reduceMotion) { setStage(3); return; }
    autoTimers.push(setTimeout(function () { setStage(1); }, 3200));
    autoTimers.push(setTimeout(function () { setStage(2); }, 8200));
    autoTimers.push(setTimeout(function () { setStage(3); }, 13200));
  }

  stageButtons.forEach(function (b) {
    b.addEventListener('click', function () { stopAuto(); setStage(Number(b.dataset.stage)); });
  });
  document.getElementById('map-replay').addEventListener('click', function () {
    currentStage = -1; grow = 0; playStory();
  });

  // drag to orbit + swipe to change stage on touch
  var drag = { on:false, x:0, y:0, moved:0 }, orbit = { yaw:0, pitch:0, tYaw:0, tPitch:0 };
  canvas.addEventListener('pointerdown', function (e) { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; });
  window.addEventListener('pointerup', function () { drag.on = false; });
  window.addEventListener('pointermove', function (e) {
    var rc = canvas.getBoundingClientRect();
    var inside = e.clientX >= rc.left && e.clientX <= rc.right && e.clientY >= rc.top && e.clientY <= rc.bottom;
    mouse.x = inside ? ((e.clientX - rc.left) / rc.width) * 2 - 1 : -9;
    mouse.y = inside ? -((e.clientY - rc.top) / rc.height) * 2 + 1 : -9;
    mouse.cx = e.clientX; mouse.cy = e.clientY;
    if (!drag.on || e.pointerType === 'touch') return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    orbit.tYaw -= dx * .004;
    orbit.tPitch = Math.max(-.5, Math.min(.6, orbit.tPitch + dy * .003));
  });
  // ------------------------------------------------------------------
  // 6. HOVER
  // ------------------------------------------------------------------
  var raycaster = new THREE.Raycaster();
  var mouse = { x:-9, y:-9, cx:0, cy:0 };
  var tooltip = document.getElementById('map-tooltip');
  var meshes = nodes.map(function (n) { return n.mesh; });
  function updateHover() {
    if (isMobile()) { hovered = null; return; }
    raycaster.setFromCamera(mouse, camera);
    var hit = raycaster.intersectObjects(meshes, false)[0];
    var n = hit ? hit.object.userData.node : null;
    if (n !== hovered) {
      hovered = n;
      if (n) {
        var others = n.links.map(function (l) { return (l.a === n ? l.b : l.a).label; });
        document.getElementById('map-t-layer').textContent = T(n.group, 'title');
        document.getElementById('map-t-layer').style.color = n.group.color;
        document.getElementById('map-t-name').textContent = n.label;
        document.getElementById('map-t-links').textContent = others.length ? (LANG === 'pt' ? 'Conecta-se a ' : 'Connects to ') + others.join(', ') : '';
      }
      tooltip.classList.toggle('show', !!n);
      canvas.style.cursor = n ? 'pointer' : '';
    }
    if (n) { tooltip.style.left = mouse.cx + 'px'; tooltip.style.top = mouse.cy + 'px'; }
  }

  // ------------------------------------------------------------------
  // 7. FRAME
  // ------------------------------------------------------------------
  var tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpM = new THREE.Vector3(), tmpP = new THREE.Vector3();
  var tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
  var camTarget = new THREE.Vector3();

  function mixC(c, k, add) { return add ? c * k : 1 - (1 - c) * Math.min(1, k * 1.2); }

  function applyTheme(name) {
    setThemeVars(name);
    nodes.forEach(function (n) {
      var lt = makeLabelTexture(n.label);
      if (n.face.map) n.face.map.dispose();
      n.face.map = lt.tex; n.face.needsUpdate = true;
      n.side.color.setHex(TH.side); n.top.color.setHex(TH.top);
    });
    groupLabels.forEach(function (gl) {
      if (gl.sprite.material.map) gl.sprite.material.map.dispose();
      gl.sprite.material.map = makeGroupTexture(gl.g); gl.sprite.material.needsUpdate = true;
    });
    linkMesh.material.blending = TH.additive ? THREE.AdditiveBlending : THREE.MultiplyBlending;
    linkMesh.material.needsUpdate = true;
    packets.forEach(function (p) {
      p.sprite.material.blending = TH.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
      p.sprite.material.color.copy(p.link.a.group.col).lerp(WHITE, TH.additive ? .35 : 0);
      p.sprite.material.needsUpdate = true;
    });
    slabs.forEach(function (s) { s.mat.color.copy(slabColor(s.g)); s.edge.color.copy(s.g.col); });
    GROUPS.forEach(function (g) { if (g.legendDot) g.legendDot.style.background = g.color; });
  }
  document.addEventListener('themechange', function (e) { applyTheme(e.detail); });

  function bezier(a, m, b, t, out) {
    var u = 1 - t;
    out.set(u * u * a.x + 2 * u * t * m.x + t * t * b.x,
            u * u * a.y + 2 * u * t * m.y + t * t * b.y,
            u * u * a.z + 2 * u * t * m.z + t * t * b.z);
    return out;
  }
  function controlPoint(l, bulge, out) {
    out.addVectors(l.a.mesh.position, l.b.mesh.position).multiplyScalar(.5);
    if (bulge > 0) {
      if (l.intra) out.y += 26 * bulge;
      else out.z += 90 * bulge * l.sign;
    }
    return out;
  }

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    lastOffset = -1;
    applyOffset(0);
  }
  var lastOffset = -1;
  function applyOffset(fl) {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    // keep the copy on the left readable: push the scene to the right (a bit more on Outcome)
    var o = Math.round((isMobile() ? 0 : .085 * fl) * 1000) / 1000;
    if (o === lastOffset) return;
    lastOffset = o;
    if (!isMobile()) camera.setViewOffset(w, h, -w * o, 0, w, h);
    else camera.setViewOffset(w, h, 0, -h * .06, w, h);
    camera.updateProjectionMatrix();
  }
  var lastMobile = isMobile();
  if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(canvas);
  window.addEventListener('resize', function () {
    if (isMobile() !== lastMobile) { lastMobile = isMobile(); computeLayouts(); buildSlabs(); }
    resize();
  });
  resize();

  var clock = new THREE.Clock();
  var shownLinks = 0;

  var onScreen = false, looping = false;
  function loop() { if (!onScreen) { looping = false; return; } requestAnimationFrame(loop); frame(); }
  function frame() {
    var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;

    // progress follows target with an ease that never overshoots
    var k = 1 - Math.exp(-dt * (reduceMotion ? 20 : 1.35));
    progress += (target - progress) * k;
    if (Math.abs(target - progress) < .0005) progress = target;

    // link growth runs on time while we are at/after Thinking, rewinds before it
    if (target >= 1) grow = Math.min(1, grow + dt / (reduceMotion ? .01 : 3.4));
    else grow = Math.max(0, grow - dt / .8);

    var fThink = smooth(0, 1, progress);
    var fClusterG = smooth(1, 2, progress);
    var fLayerG = smooth(2, 3, progress);
    var drift = reduceMotion ? 0 : 1;

    // ---- nodes
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], m = n.mesh;
      var fc = ease((progress - 1 - n.delay * .6) / .7);
      var fl = ease((progress - 2 - n.delay * .6) / .7);
      tmpP.copy(n.chaos).lerp(n.think, fThink);
      tmpP.lerp(n.cluster, fc);
      tmpP.lerp(n.layer, fl);
      var amp = (34 * (1 - fc) + 8 * (1 - fl) + 2) * drift;
      tmpP.x += Math.sin(t * .35 + n.seed) * amp;
      tmpP.y += Math.cos(t * .42 + n.seed * 1.3) * amp * .8;
      tmpP.z += Math.sin(t * .28 + n.seed * .7) * amp;
      m.position.copy(tmpP);

      var rotK = 1 - fc;
      m.rotation.set(
        n.chaosRot.x * rotK + Math.sin(t * .3 + n.seed) * .12 * rotK * drift,
        n.chaosRot.y * rotK + Math.sin(t * .22 + n.seed) * .25 * rotK * drift,
        n.chaosRot.z * rotK);

      // colour: neutral words → group colours once they are grouped
      var isNb = hovered && hovered !== n && hovered.links.some(function (l) { return l.a === n || l.b === n; });
      var hl = !hovered ? 1 : (hovered === n ? 1 : isNb ? .85 : .22);
      n.hover += (hl - n.hover) * Math.min(1, dt * 10);
      tmpC.copy(NEUTRAL).lerp(tmpC2.copy(n.group.col).lerp(WHITE, TH.tintAmt), (hovered === n || isNb) ? 1 : fClusterG);
      n.face.color.copy(tmpC);
      n.face.opacity = n.side.opacity = n.top.opacity = n.hover;
      if (TH.additive) n.edgeMat.color.copy(tmpC);
      else n.edgeMat.color.copy(EDGE_LIGHT).lerp(n.group.col, Math.max(fClusterG, hovered === n ? 1 : 0));
      n.edgeMat.opacity = (.22 + .5 * fClusterG) * n.hover + (hovered === n ? .5 : 0);
      var s = hovered === n ? 1.14 : 1;
      m.scale.x += (s - m.scale.x) * Math.min(1, dt * 12); m.scale.y = m.scale.z = m.scale.x;
    }

    // ---- links
    var bulge = fLayerG;
    var visibleCount = 0;
    var idx = 0;
    for (var li = 0; li < links.length; li++) {
      var l = links[li];
      var reveal = clamp01((grow - l.order * .8) / .2);
      if (reveal > .5) visibleCount++;
      var a;
      if (l.intra) a = .5 + .25 * fClusterG - .2 * fLayerG;
      else a = .5 - .32 * fClusterG + .4 * fLayerG;
      a *= reveal;
      if (hovered) a = (l.a === hovered || l.b === hovered) ? Math.max(a, .95) : a * .12;
      controlPoint(l, bulge, tmpM);
      var pa = l.a.mesh.position, pb = l.b.mesh.position;
      var ca = tmpC.copy(ACCENT).lerp(l.a.group.col, fClusterG);
      var cbR = ACCENT.r + (l.b.group.col.r - ACCENT.r) * fClusterG;
      var cbG = ACCENT.g + (l.b.group.col.g - ACCENT.g) * fClusterG;
      var cbB = ACCENT.b + (l.b.group.col.b - ACCENT.b) * fClusterG;
      for (var sgi = 0; sgi < SEG; sgi++) {
        var t0 = sgi / SEG, t1 = (sgi + 1) / SEG;
        bezier(pa, tmpM, pb, t0, tmpA); bezier(pa, tmpM, pb, t1, tmpB);
        var on = t1 <= reveal ? 1 : (t0 < reveal ? (reveal - t0) * SEG : 0);
        var k0 = a * on, k1 = a * on;
        var add = TH.additive;
        var o = idx * 3;
        linkPos[o] = tmpA.x; linkPos[o + 1] = tmpA.y; linkPos[o + 2] = tmpA.z;
        linkPos[o + 3] = tmpB.x; linkPos[o + 4] = tmpB.y; linkPos[o + 5] = tmpB.z;
        // additive (dark): colour × alpha; multiply (light): white where hidden, colour where shown
        linkCol[o]     = mixC(ca.r + (cbR - ca.r) * t0, k0, add); linkCol[o + 1] = mixC(ca.g + (cbG - ca.g) * t0, k0, add); linkCol[o + 2] = mixC(ca.b + (cbB - ca.b) * t0, k0, add);
        linkCol[o + 3] = mixC(ca.r + (cbR - ca.r) * t1, k1, add); linkCol[o + 4] = mixC(ca.g + (cbG - ca.g) * t1, k1, add); linkCol[o + 5] = mixC(ca.b + (cbB - ca.b) * t1, k1, add);
        idx += 2;
      }
    }
    linkGeo.attributes.position.needsUpdate = true;
    linkGeo.attributes.color.needsUpdate = true;
    if (visibleCount !== shownLinks) { shownLinks = visibleCount; if (statLinks) statLinks.textContent = visibleCount; }

    // ---- packets (Outcome)
    var pk = smooth(2.55, 3, progress);
    for (var pi = 0; pi < packets.length; pi++) {
      var p = packets[pi];
      p.sprite.visible = pk > .01;
      if (!p.sprite.visible) continue;
      p.t += dt * p.speed * (reduceMotion ? 0 : 1);
      if (p.t > 1) p.t -= 1;
      controlPoint(p.link, bulge, tmpM);
      var tt = p.dir > 0 ? p.t : 1 - p.t;
      bezier(p.link.a.mesh.position, tmpM, p.link.b.mesh.position, tt, tmpP);
      p.sprite.position.copy(tmpP);
      var fade = Math.sin(p.t * Math.PI);
      var hv = hovered ? ((p.link.a === hovered || p.link.b === hovered) ? 1 : .15) : 1;
      p.sprite.material.opacity = pk * fade * hv;
      var sc = 22 + 10 * fade; p.sprite.scale.set(sc, sc, 1);
    }

    // ---- slabs & group labels
    var slabK = smooth(2.3, 3, progress);
    slabs.forEach(function (s) {
      s.mesh.visible = slabK > .01;
      s.mat.opacity = slabK * .55; s.edge.opacity = slabK * .35;
    });
    groupLabels.forEach(function (gl) {
      var g = gl.g;
      tmpP.copy(g.clusterLabel).lerp(g.layerLabel, fLayerG);
      gl.sprite.position.copy(tmpP);
      var sc = 1 + .38 * fLayerG;
      gl.sprite.scale.set(324 * sc, 45 * sc, 1);
      var op = smooth(1.35, 2, progress);
      if (hovered) op *= hovered.group === g ? 1 : .3;
      gl.sprite.material.opacity = op;
      gl.sprite.visible = op > .01;
    });

    // ---- camera
    var mobile = isMobile();
    orbit.yaw += (orbit.tYaw - orbit.yaw) * Math.min(1, dt * 4);
    orbit.pitch += (orbit.tPitch - orbit.pitch) * Math.min(1, dt * 4);
    if (!drag.on) { orbit.tYaw *= .995; orbit.tPitch *= .995; }
    var sway = reduceMotion ? 0 : Math.sin(t * .12) * (.5 - .3 * fLayerG);
    var yaw = .25 + sway + orbit.yaw - .3 * fLayerG;
    var pitch = .12 + .05 * fLayerG + orbit.pitch + Math.sin(t * .09) * .04;
    var radius = (mobile ? 3900 : 2700) - 150 * fClusterG + (mobile ? 1600 : 520) * fLayerG;
    var asp = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    radius *= Math.min(1.25, Math.max(.7, .7 * 1.86 / asp));
    camTarget.set(0, 0, 0).lerp(finalCenter, fLayerG);
  if (mobile) camTarget.x += 60 * fLayerG;
    camera.position.set(
      camTarget.x + radius * Math.cos(pitch) * Math.sin(yaw),
      camTarget.y + radius * Math.sin(pitch),
      camTarget.z + radius * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(camTarget);

    applyOffset(fLayerG);
    updateHover();
    renderer.render(scene, camera);
  }

  setStage(0);
  descEl.textContent = STAGES[0].text;
  frame();
  var started = false;
  new IntersectionObserver(function (es) {
    var e = es[0];
    onScreen = e.isIntersecting;
    if (onScreen && !looping) { looping = true; clock.getDelta(); requestAnimationFrame(loop); }
    if (e.intersectionRatio >= .3 && !started) { started = true; setTimeout(playStory, 300); }
  }, { threshold:[0, .15, .3, .45, .6, .75, .9, 1] }).observe(canvas);
}

window.startStack3D = startStack3D;
