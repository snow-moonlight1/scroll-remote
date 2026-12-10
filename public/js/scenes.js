// XX校区老教室智慧改造方案 · 手机遥控滚动式交互演示（15 场景：15 页（13 页与 PPT 逐页对应 + 2 页核价与案例出处核查） + 2 页核价与案例出处核查）
// A scene = { title, steps[], setup(group, ctx)?, update(p, env)?, cam(p)?, draw(d, p, env)? }
import {clamp, lerp, ease, ramp, W, H} from './engine.js';

const GOLD = '#F2C14E';
const TEAL = '#2DD4BF';
const BLUE = '#60A5FA';
const CORAL = '#F87171';
const PURPLE = '#A78BFA';
const INK = '#F1F5F9';
const DIM = '#94A3B8';
const CARD = 'rgba(15,23,42,0.88)';
const LINE = 'rgba(148,163,184,0.22)';

const mat = (THREE, c, o = {}) => new THREE.MeshPhysicalMaterial({
  color: c, roughness: 0.32, metalness: 0.08, clearcoat: 0.6, clearcoatRoughness: 0.2, ...o,
});

function rbox(g, x, y, w, h, r, fill, stroke, lw = 2, alpha = 1) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha = clamp(alpha);
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  g.restore();
}

function pill(d, s, x, y, bg, fg = '#05080D', a = 1, sz = 24) {
  if (a <= 0) return;
  const w = d.width(s, 700, sz) + 32;
  rbox(d.g, x - w / 2, y - sz * 0.78, w, sz * 1.56, sz * 0.78, bg, null, 0, a);
  d.text(s, x, y + 1, {s: sz, w: 700, c: fg, a: 'center', alpha: a});
}

function pageHeader(d, num, title, sub, a = 1) {
  const g = d.g;
  d.text(`${num} / 15`, 96, 84, {s: 24, w: 800, c: TEAL, alpha: a});
  d.text(title, 206, 84, {s: 44, w: 800, c: INK, alpha: a});
  if (sub) d.text(sub, 206, 136, {s: 23, w: 500, c: DIM, alpha: a});
  g.save();
  g.globalAlpha = clamp(a) * 0.35;
  g.strokeStyle = LINE;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(96, 166);
  g.lineTo(W - 96, 166);
  g.stroke();
  g.restore();
}

// ================================================================ 01. 封面与开场
const s01Cover = {
  title: {zh: '01 封面与开场', en: '01 Overview'},
  steps: [
    {
      zh: '各位老师上午好。今天我们汇报的，是一间老教室的改造方案：预算 15.95 万，守住 16 万上限；暑假 45 天干完；先建好 1 间样板间，再复制到全校。',
      en: 'Good morning. We are upgrading one old classroom within ¥159.5k (¥160k cap) in 45 summer days, building a template the whole campus can copy.',
    },
    {
      zh: '课上柳玉甜老师讲过一个反例：有学校花 120 万建智慧校园、装了三百多个传感器，结果半年就彻底闲置了——不是东西买差了，是没人管、老师不敢用、坏了只能等原厂。下面只讲清楚三件事：改了什么、怎么防烂尾、这笔账划不划算。',
      en: 'We address the ¥1.2M smart-campus case abandoned in 6 months—caused by no owner, teacher friction, and vendor lock-in. We cover three things: what changes, how we prevent failure, and whether the math works.',
    },
  ],
  setup(g, {THREE}) {
    const root = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 2.4), mat(THREE, 0x1e293b));
    base.position.y = -0.6;
    root.add(base);
    const walls = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 1.4, 2.4)),
      new THREE.LineBasicMaterial({color: 0x38bdf8, transparent: true, opacity: 0.45})
    );
    walls.position.y = 0.1;
    root.add(walls);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.72, 0.06),
      new THREE.MeshStandardMaterial({color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.9, roughness: 0.2})
    );
    screen.position.set(0, 0.22, -1.12);
    root.add(screen);
    const podium = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.35), mat(THREE, 0x475569));
    podium.position.set(0, -0.36, -0.65);
    root.add(podium);
    this.rings = [];
    for (const [rx, rz] of [[0, -0.7], [-0.7, 0.2], [0.7, 0.2], [0, 0.75]]) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.14, 0.19, 32),
        new THREE.MeshBasicMaterial({color: 0xf2c14e, side: THREE.DoubleSide, transparent: true, opacity: 0.75})
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(rx, 0.74, rz);
      root.add(ring);
      this.rings.push(ring);
    }
    const seatMat = mat(THREE, 0x334155, {roughness: 0.6});
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), seatMat);
        seat.position.set(-1.05 + c * 0.42 + (c >= 3 ? 0.18 : 0), -0.47, -0.1 + r * 0.34);
        root.add(seat);
      }
    }
    g.add(root);
    this.root = root;
  },
  update(p, {clock}) {
    this.root.rotation.y = -0.35 + Math.sin(clock * 0.35) * 0.18 + p * 0.3;
    this.rings.forEach((r, i) => {
      const s = 0.85 + 0.32 * Math.sin(clock * 2.2 + i * 1.1);
      r.scale.set(s, s, 1);
      r.material.opacity = 0.35 + 0.45 * (1 - (s - 0.85) / 0.32);
    });
  },
  cam: () => ({az: 0.48, el: 0.38, d: 5.8, shift: 0.22}),
  draw(d, p) {
    const g = d.g;
    const gr = g.createLinearGradient(0, 0, 1180, 0);
    gr.addColorStop(0, 'rgba(5,8,13,0.95)');
    gr.addColorStop(0.75, 'rgba(5,8,13,0.78)');
    gr.addColorStop(1, 'rgba(5,8,13,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);

    d.text({zh: '物联网工程项目管理与管理经济 · 课程汇报  |  任课教师：柳玉甜', en: 'IoT Project Management & Economics'}, 110, 175, {s: 25, w: 700, c: TEAL});
    d.text({zh: '把一间老教室', en: 'Upgrading an Old Classroom'}, 110, 295, {s: 76, w: 800, c: INK});
    d.text({zh: '改得省心、省电、好维护', en: 'Simple, Efficient, Easy to Maintain'}, 110, 395, {s: 72, w: 800, c: GOLD});
    d.text({zh: '上课不断课 · 下课自动省电 · 坏了自己报修 · 全校能照着抄', en: 'Zero class disruption · Auto energy saving · Auto alerts · Replicable'}, 110, 495, {s: 28, w: 500, c: DIM});

    const kpis = [
      ['15.95 万', {zh: '总预算（上限 16.00 万）', en: 'Budget (cap ¥160k)'}, TEAL],
      ['45 天', {zh: '暑期窗口按期干完', en: '45-day summer window'}, BLUE],
      ['1 → N', {zh: '9 间打平 · 20 间稳赚', en: 'Break-even 9 · Profit 20'}, GOLD],
    ];
    kpis.forEach(([num, lbl, col], i) => {
      const a = ease(ramp(p, 0.02 + i * 0.08, 0.2 + i * 0.08));
      const x = 110 + i * 320;
      rbox(g, x, 585, 295, 165, 16, CARD, col, 2, a);
      d.text(num, x + 26, 648, {s: 52, w: 800, c: col, alpha: a});
      d.text(lbl, x + 26, 712, {s: 22, w: 500, c: DIM, alpha: a});
    });

    const a2 = ease(ramp(p, 0.45, 0.65));
    rbox(g, 110, 810, 935, 112, 14, 'rgba(248,113,113,0.12)', CORAL, 2, a2);
    d.text({zh: '直击反例：破除“花 120 万建智慧校园，上线半年就彻底闲置”困局', en: 'Lesson learned: ¥1.2M smart campus abandoned in 6 months'}, 142, 852, {s: 26, w: 700, c: CORAL, alpha: a2});
    d.text({zh: '下面只讲三件事：改了什么 · 怎么防烂尾 · 这笔账划不划算', en: 'Three topics: What changes · How we prevent failure · Economics'}, 142, 892, {s: 22, w: 500, c: INK, alpha: a2});
  },
};

// ---- 3D→2D 引线标注辅助（跟随 3D 模型旋转缩放） ----
function drawCallout(d, worldPt, lx, ly, label, col, alpha = 1, align = 'left') {
  if (alpha <= 0.02) return;
  const g = d.g;
  const [sx, sy] = d.toScreen(worldPt);
  const txt = d.T(label);
  const sz = 20;
  const tw = d.width(txt, 700, sz);
  const padX = 18;
  const bw = tw + padX * 2;
  const bh = 38;
  const bx = align === 'right' ? lx - bw : align === 'center' ? lx - bw / 2 : lx;
  const by = ly - bh / 2;
  const anchorX = align === 'right' ? lx : align === 'center' ? lx : lx;
  const elbowX = align === 'right' ? lx + 18 : align === 'center' ? (sx + lx) * 0.5 : lx - 18;

  g.save();
  g.globalAlpha = clamp(alpha);
  // Leader line (anchor dot -> elbow -> badge edge)
  g.strokeStyle = col;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(sx, sy);
  g.lineTo(elbowX, ly);
  g.lineTo(anchorX, ly);
  g.stroke();
  // Anchor dot on 3D object
  g.fillStyle = col;
  g.beginPath();
  g.arc(sx, sy, 6, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#05080D';
  g.lineWidth = 2;
  g.stroke();
  g.restore();

  // Badge pill
  rbox(g, bx, by, bw, bh, 10, 'rgba(9,14,26,0.92)', col, 2, alpha);
  d.text(txt, bx + padX, ly + 1, {s: sz, w: 700, c: INK, a: 'left', alpha});
}

function makeKeycapTexture(THREE, num, title, sub, col) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#151E2E';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = col;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);
  // Top LED bar
  ctx.fillStyle = col;
  ctx.fillRect(48, 28, 160, 14);
  // Number
  ctx.fillStyle = col;
  ctx.font = '800 38px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num, 128, 86);
  // Key title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 44px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(title, 128, 152);
  // Sub hint
  if (sub) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 24px system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(sub, 128, 206);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ================================================================ 02. 3D 智慧教室防干扰点位模型
const s02Classroom3D = {
  title: {zh: '02 到底改了什么：3D 教室点位', en: '02 3D Classroom Layout'},
  steps: [
    {
      zh: '看这间 60 到 80 座老教室的 3D 模型（手机上能直接拖动旋转）：第一处，换顺手“教学三大件”——反光投影换成 86 寸防眩光 4K 大屏，装前后双机位跟踪录播，配充电座无线麦和吸顶拾音麦；还能用的旧空调、功放和光纤全留着省钱。',
      en: 'Drag the 3D classroom to orbit. First, upgrade the teaching trio: 86" anti-glare 4K display, dual-camera tracking, and wireless + ceiling mics, while keeping working AC, amp, and fiber.',
    },
    {
      zh: '第二处，让灯和空调按课表自己开关：天花板装 4 个毫米波雷达，只感人、不拍脸；走廊内墙 1.5 米高装 2 个四合一传感器，专门避开右边黄色西晒区和红色空调出风口 1.5 米范围，防止测不准。全连到左上角设备柜里的边缘网关。',
      en: 'Second, schedule-driven lighting and AC: 4 ceiling mmWave radars (no faces) + 2 wall sensors placed clear of the sunlit window zone and 1.5m AC airflow domes, wired to the front-left edge gateway.',
    },
    {
      zh: '第三处，聚焦讲台：嵌一块 4 键物理面板——①上课、②板书护眼、③讨论、④一键下课（长按 3 秒防误触）。平时全自动，断网或网关死机时硬线直连配电箱照常开灯。所有点位在水电施工前签字定案。',
      en: 'Third, zooming into the podium: a 4-key physical panel (Class / Board / Discuss / End Class 3s hold) with hardwired lighting bypass for 100% uptime even offline.',
    },
  ],
  setup(g, {THREE}) {
    const room = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.1, 3.6), mat(THREE, 0x111827, {roughness: 0.75}));
    floor.position.y = -0.05;
    room.add(floor);
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(4.8, 1.48, 3.6)),
      new THREE.LineBasicMaterial({color: 0x475569, transparent: true, opacity: 0.55})
    );
    frame.position.y = 0.74;
    room.add(frame);

    // Base seats & blackboards (always present as classroom context)
    const sMat = mat(THREE, 0x1e293b, {roughness: 0.75});
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.2), sMat);
        seat.position.set(-1.62 + c * 0.44 + (c >= 4 ? 0.22 : 0), 0.075, -0.45 + r * 0.38);
        room.add(seat);
      }
    }
    for (const bx of [-1.42, 1.42]) {
      const bb = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.04), mat(THREE, 0x1e293b));
      bb.position.set(bx, 0.72, -1.76);
      room.add(bb);
    }
    // Base podium desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.46, 0.48), mat(THREE, 0x334155, {roughness: 0.55}));
    desk.position.set(0, 0.23, -1.15);
    room.add(desk);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.03, 0.52), mat(THREE, 0x475569, {roughness: 0.4}));
    deskTop.position.set(0, 0.47, -1.15);
    room.add(deskTop);

    // Base AC units on right wall (neutral gray in Step 1 so we can point out reuse)
    const acUnits = [];
    for (const az of [-1.42, 1.42]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.48), mat(THREE, 0x475569));
      ac.position.set(2.22, 1.18, az);
      room.add(ac);
      acUnits.push(ac);
    }
    this.acUnits = acUnits;

    // Anchor helper (invisible Object3D attached inside room so worldPos tracks rotation)
    const mkAnchor = (parent, x, y, z) => {
      const o = new THREE.Object3D();
      o.position.set(x, y, z);
      parent.add(o);
      return o;
    };
    this.anchors = {};

    // ---------------- STEP 1 LAYER: 教学三大件（独享显示，切到 Step 2/3 隐藏） ----------------
    const trio = new THREE.Group();
    // 86" Anti-glare 4K Screen with bezel
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.94, 0.06), mat(THREE, 0x0f172a));
    bezel.position.set(0, 0.74, -1.75);
    trio.add(bezel);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.84, 0.07),
      new THREE.MeshStandardMaterial({color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9})
    );
    screen.position.set(0, 0.74, -1.735);
    trio.add(screen);
    this.anchors.screen = mkAnchor(trio, 0, 1.12, -1.73);

    // Detailed PTZ 4K Tracking Camera builder
    const buildPTZCam = (x, y, z, yaw) => {
      const cg = new THREE.Group();
      cg.position.set(x, y, z);
      cg.rotation.y = yaw;
      // Ceiling/wall mount stem
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.16, 12), mat(THREE, 0x94a3b8));
      stem.position.y = 0.09;
      cg.add(stem);
      // Camera body
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.22), mat(THREE, 0x1e293b, {metalness: 0.3}));
      cg.add(body);
      // Lens barrel pointing +Z
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.12, 18), mat(THREE, 0x0f172a, {metalness: 0.5}));
      barrel.rotation.x = Math.PI / 2;
      barrel.position.z = 0.14;
      cg.add(barrel);
      // Glowing lens ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.052, 0.011, 10, 24),
        new THREE.MeshStandardMaterial({color: 0x60a5fa, emissive: 0x3b82f6, emissiveIntensity: 1.4})
      );
      ring.position.z = 0.20;
      cg.add(ring);
      // Subtle FOV frustum cone pointing +Z
      const fov = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.82, 4, 1, true),
        new THREE.MeshBasicMaterial({color: 0x60a5fa, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false})
      );
      fov.rotation.x = -Math.PI / 2;
      fov.rotation.y = Math.PI / 4;
      fov.position.z = 0.62;
      cg.add(fov);
      return cg;
    };
    // Rear camera (tracks teacher at podium, facing -Z)
    const camRear = buildPTZCam(0, 1.32, 1.62, Math.PI);
    trio.add(camRear);
    this.anchors.camRear = mkAnchor(trio, 0, 1.32, 1.62);
    // Front camera (tracks students, facing +Z)
    const camFront = buildPTZCam(1.55, 1.32, -1.58, -0.35);
    trio.add(camFront);
    this.anchors.camFront = mkAnchor(trio, 1.55, 1.32, -1.58);

    // Detailed Ceiling Pickup Mic Array ×2
    const buildCeilingMic = (x, z) => {
      const mg = new THREE.Group();
      mg.position.set(x, 1.36, z);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), mat(THREE, 0x94a3b8));
      rod.position.y = 0.08;
      mg.add(rod);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.032, 24), mat(THREE, 0x0f172a));
      mg.add(disc);
      const led = new THREE.Mesh(
        new THREE.TorusGeometry(0.105, 0.014, 10, 28),
        new THREE.MeshStandardMaterial({color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 1.3})
      );
      led.rotation.x = Math.PI / 2;
      mg.add(led);
      return mg;
    };
    trio.add(buildCeilingMic(-0.98, 0.12));
    trio.add(buildCeilingMic(0.98, 0.12));
    this.anchors.mic = mkAnchor(trio, -0.98, 1.36, 0.12);

    // Desktop Rechargeable Wireless Mic Dock on podium right
    const dockG = new THREE.Group();
    dockG.position.set(0.38, 0.50, -1.14);
    const dockBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.10), mat(THREE, 0x1e293b));
    dockG.add(dockBase);
    for (const dx of [-0.045, 0.045]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.14, 12), mat(THREE, 0x475569));
      stem.position.set(dx, 0.08, 0);
      dockG.add(stem);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 12, 12),
        new THREE.MeshStandardMaterial({color: 0xf2c14e, emissive: 0xd97706, emissiveIntensity: 0.7})
      );
      head.position.set(dx, 0.16, 0);
      dockG.add(head);
    }
    trio.add(dockG);
    this.anchors.wireless = mkAnchor(trio, 0.38, 0.62, -1.14);
    this.anchors.reuseAC = mkAnchor(room, 2.22, 1.18, 1.42);

    room.add(trio);
    this.trio = trio;

    // ---------------- STEP 2 LAYER: 感知雷达 + 防干扰避让区 + 边缘网关（独享显示） ----------------
    const sens = new THREE.Group();
    const sunZone = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.44, 3.48),
      new THREE.MeshBasicMaterial({color: 0xf59e0b, transparent: true, opacity: 0.22, depthWrite: false})
    );
    sunZone.position.set(2.16, 0.72, 0);
    sens.add(sunZone);
    this.anchors.sunZone = mkAnchor(sens, 2.16, 0.52, 0.1);

    for (const az of [-1.42, 1.42]) {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 24, 16),
        new THREE.MeshBasicMaterial({color: 0xef4444, transparent: true, opacity: 0.22, wireframe: true})
      );
      dome.position.set(2.10, 0.94, az);
      sens.add(dome);
    }
    this.anchors.acDome = mkAnchor(sens, 2.0, 1.05, 1.42);

    this.cones = [];
    const radarPts = [[0, -1.15], [-0.95, 0.35], [0.95, 0.35], [0, 1.15]];
    for (const [rx, rz] of radarPts) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 0.96, 24, 1, true),
        new THREE.MeshBasicMaterial({color: 0xf2c14e, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false})
      );
      cone.position.set(rx, 0.92, rz);
      sens.add(cone);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), mat(THREE, 0x1e293b));
      disc.position.set(rx, 1.43, rz);
      sens.add(disc);
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.035, 18),
        new THREE.MeshStandardMaterial({color: 0xf2c14e, emissive: 0xd97706, emissiveIntensity: 1.0})
      );
      lens.position.set(rx, 1.42, rz);
      sens.add(lens);
      this.cones.push(cone);
    }
    this.anchors.radar = mkAnchor(sens, 0, 1.43, -1.15);

    const s4Mat = new THREE.MeshStandardMaterial({color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.95});
    for (const sz of [-0.35, 0.55]) {
      const s4 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.20, 0.18), s4Mat);
      s4.position.set(-2.36, 0.68, sz);
      sens.add(s4);
    }
    this.anchors.wallSens = mkAnchor(sens, -2.36, 0.68, 0.55);

    // Detailed Front-Left Equipment Rack (Edge Gateway + PoE Switch)
    const rackG = new THREE.Group();
    rackG.position.set(-2.12, 0.38, -1.42);
    const rackBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.76, 0.44), mat(THREE, 0x1e3a8a));
    rackG.add(rackBox);
    for (let li = 0; li < 3; li++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.035, 0.02),
        new THREE.MeshStandardMaterial({color: li === 0 ? 0x2dd4bf : 0x60a5fa, emissive: li === 0 ? 0x0d9488 : 0x2563eb, emissiveIntensity: 1.4})
      );
      led.position.set(0, 0.22 - li * 0.14, 0.225);
      rackG.add(led);
    }
    sens.add(rackG);
    this.anchors.rack = mkAnchor(sens, -2.12, 0.72, -1.42);

    room.add(sens);
    this.sens = sens;

    // ---------------- STEP 3 LAYER: 讲台 4 键实体面板详图（聚焦特写） ----------------
    const panelGroup = new THREE.Group();
    panelGroup.position.set(-0.08, 0.505, -1.14);
    panelGroup.rotation.x = 0.22; // tilted slightly toward viewer for clear legibility

    // Brushed metallic 86-box faceplate
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.036, 0.24),
      mat(THREE, 0x0f172a, {metalness: 0.45, roughness: 0.25})
    );
    panelGroup.add(plate);
    const trim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.73, 0.04, 0.25)),
      new THREE.LineBasicMaterial({color: 0x94a3b8, transparent: true, opacity: 0.85})
    );
    panelGroup.add(trim);

    const keySpecs = [
      {id: 'k1', num: '01', title: '上课', sub: '开屏+开灯', col: TEAL, hex: 0x2dd4bf, x: -0.24},
      {id: 'k2', num: '02', title: '板书', sub: '护眼防反光', col: BLUE, hex: 0x60a5fa, x: -0.08},
      {id: 'k3', num: '03', title: '讨论', sub: '全亮+互动', col: GOLD, hex: 0xf2c14e, x: 0.08},
      {id: 'k4', num: '04', title: '下课', sub: '长按3秒', col: CORAL, hex: 0xf87171, x: 0.24},
    ];
    this.keyMeshes = [];
    keySpecs.forEach(ks => {
      const tex = makeKeycapTexture(THREE, ks.num, ks.title, ks.sub, ks.col);
      const sideMat = mat(THREE, 0x1e293b, {metalness: 0.2});
      const topMat = new THREE.MeshBasicMaterial({map: tex});
      const keyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.138, 0.028, 0.168),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
      );
      keyMesh.position.set(ks.x, 0.028, 0);
      panelGroup.add(keyMesh);
      this.keyMeshes.push(keyMesh);
      this.anchors[ks.id] = mkAnchor(panelGroup, ks.x, 0.045, 0);
    });
    room.add(panelGroup);
    this.panelGroup = panelGroup;

    // Hardwire bypass conduit highlight (visible only on Step 3)
    const bypass = new THREE.Group();
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.08, 0.48, -1.14),
          new THREE.Vector3(-0.52, 0.36, -1.14),
          new THREE.Vector3(-0.62, 0.06, -1.14),
          new THREE.Vector3(-0.92, 0.04, -1.14),
        ]),
        24, 0.016, 10, false
      ),
      new THREE.MeshStandardMaterial({color: 0xf87171, emissive: 0xef4444, emissiveIntensity: 1.2})
    );
    bypass.add(wire);
    room.add(bypass);
    this.bypass = bypass;

    this.room = room;
    g.add(room);
  },
  update(p, {clock}) {
    const k2 = ease(ramp(p, 0.31, 0.38));
    const k3 = ease(ramp(p, 0.65, 0.74));
    // Strict layer isolation: Step 1 -> trio only; Step 2 -> sens only; Step 3 -> podium 4-key panel focus
    this.trio.visible = p < 0.35;
    this.sens.visible = p >= 0.31 && p < 0.69;
    this.bypass.visible = p >= 0.65;
    // Highlight AC units red only during Step 2 (avoidance zone), neutral slate otherwise
    this.acUnits.forEach(ac => {
      ac.material.color.setHex(this.sens.visible ? 0xf87171 : 0x475569);
    });
    if (this.sens.visible) {
      this.cones.forEach((c, i) => {
        c.material.opacity = 0.13 + 0.09 * Math.sin(clock * 2.5 + i);
      });
    }
    // Gentle active key highlight pulse on Step 3
    if (k3 > 0.1) {
      const activeIdx = Math.floor(clock * 0.9) % 4;
      this.keyMeshes.forEach((km, i) => {
        km.position.y = i === activeIdx ? 0.036 : 0.026;
      });
    }
    // Stop gentle idle sway when zoomed closely onto the podium in Step 3
    this.room.rotation.y = Math.sin(clock * 0.22) * 0.07 * (1 - k3);
    this.room.updateMatrixWorld(true);
  },
  cam: p => {
    const k2 = ease(ramp(p, 0.31, 0.45));
    const k3 = ease(ramp(p, 0.65, 0.80));
    const az12 = lerp(0.42, -0.28, k2);
    const el12 = lerp(0.48, 0.76, k2);
    const d12 = lerp(7.3, 7.6, k2);
    return {
      az: lerp(az12, 0.08, k3),
      el: lerp(el12, 0.86, k3),
      d: lerp(d12, 1.48, k3),
      target: [lerp(0, -0.08, k3), lerp(0.50, 0.50, k3), lerp(0, -1.14, k3)],
      shift: -0.17,
    };
  },
  draw(d, p) {
    pageHeader(d, '02', {zh: '到底改了什么？60–80 座老教室只动三处', en: 'What Changes? Just 3 Focused Upgrades'},
      {zh: '手机上拖动即可旋转 3D 模型；三步分层展示，互不遮挡', en: 'Drag on phone to orbit 3D model; each step isolates its own layer'});

    const v = new (this.room.position.constructor)();
    const wp = a => { a.getWorldPosition(v); return v; };

    // Step 1 leader-line callouts (teaching trio)
    const a1 = 1 - ease(ramp(p, 0.30, 0.36));
    if (a1 > 0.02) {
      drawCallout(d, wp(this.anchors.screen), 430, 214, {zh: '86 寸防眩光 4K 大屏', en: '86" Anti-Glare 4K Display'}, BLUE, a1, 'left');
      drawCallout(d, wp(this.anchors.mic), 108, 294, {zh: '吸顶拾音麦 ×2', en: 'Ceiling Mic Array ×2'}, TEAL, a1, 'left');
      drawCallout(d, wp(this.anchors.camFront), 1200, 270, {zh: '学生跟踪摄像机（前置）', en: 'Front Student PTZ Cam'}, BLUE, a1, 'right');
      drawCallout(d, wp(this.anchors.wireless), 108, 420, {zh: '桌面充电无线麦', en: 'Wireless Mic Dock'}, GOLD, a1, 'left');
      drawCallout(d, wp(this.anchors.camRear), 108, 868, {zh: '教师跟踪摄像机（后置）', en: 'Rear Teacher PTZ Cam'}, BLUE, a1, 'left');
      drawCallout(d, wp(this.anchors.reuseAC), 1200, 868, {zh: '旧空调 / 功放（利旧保留）', en: 'Existing AC & Amp (Kept)'}, DIM, a1, 'right');
    }

    // Step 2 leader-line callouts (sensors, gateway, avoidance zones)
    const a2 = ease(ramp(p, 0.32, 0.40)) * (1 - ease(ramp(p, 0.64, 0.70)));
    if (a2 > 0.02) {
      drawCallout(d, wp(this.anchors.rack), 108, 250, {zh: '设备柜：边缘网关 + PoE', en: 'Rack: Edge Gateway + PoE'}, BLUE, a2, 'left');
      drawCallout(d, wp(this.anchors.wallSens), 108, 490, {zh: '内墙四合一传感（1.5m 避干扰）', en: 'Wall 4-in-1 Sensor (1.5m)'}, TEAL, a2, 'left');
      drawCallout(d, wp(this.anchors.radar), 510, 212, {zh: '吸顶毫米波雷达 ×4（只感人不拍脸）', en: 'Ceiling mmWave Radars ×4 (No Faces)'}, GOLD, a2, 'left');
      drawCallout(d, wp(this.anchors.sunZone), 1210, 480, {zh: '窗边西晒禁装区', en: 'Sunlit Window Exclusion'}, GOLD, a2, 'right');
      drawCallout(d, wp(this.anchors.acDome), 1210, 830, {zh: '空调出风口 1.5m 避让区', en: '1.5m AC Vent Exclusion'}, CORAL, a2, 'right');
    }

    // Step 3 leader-line callouts (zoomed podium 4-key physical panel)
    const a3 = ease(ramp(p, 0.67, 0.77));
    if (a3 > 0.02) {
      drawCallout(d, wp(this.anchors.k1), 108, 258, {zh: '① 上课｜开屏 + 开灯 + 启录播', en: '① Class｜Screen + Lights + Rec'}, TEAL, a3, 'left');
      drawCallout(d, wp(this.anchors.k2), 1210, 258, {zh: '② 板书护眼｜压暗前排灯防反光', en: '② Board｜Dim Front Row Glare'}, BLUE, a3, 'right');
      drawCallout(d, wp(this.anchors.k3), 108, 822, {zh: '③ 讨论｜全亮照明 + 互动音频', en: '③ Discuss｜Full Light + Mics'}, GOLD, a3, 'left');
      drawCallout(d, wp(this.anchors.k4), 1210, 822, {zh: '④ 一键下课｜长按 3 秒防误触', en: '④ End Class｜Hold 3s Safe Off'}, CORAL, a3, 'right');

      rbox(d.g, 108, 910, 1102, 62, 12, 'rgba(248,113,113,0.14)', CORAL, 2, a3);
      d.text({
        zh: '照明硬线旁路直连配电箱：断网或网关死机时，这 4 个实体键照常开灯，绝不断课',
        en: 'Hardwired lighting bypass: physical keys keep lights working even if network or gateway fails',
      }, 659, 941, {s: 21, w: 700, c: INK, a: 'center', alpha: a3});
    }

    // Right-side step cards (fit cleanly inside 1920px width with generous margin)
    const cards = [
      {
        n: '01', col: BLUE, t: {zh: '换顺手“教学三大件”', en: 'Core Teaching Trio'},
        b: {zh: '86 寸防眩光大屏 + 前后双机位录播\n无线/吸顶麦；旧空调功放全留着', en: '86" 4K display + dual-cam recording\nMics upgraded; working AC & amp kept'},
        on: p < 0.35 ? 1 : 0.42,
      },
      {
        n: '02', col: TEAL, t: {zh: '按课表自动管灯和空调', en: 'Schedule-Driven Automation'},
        b: {zh: '4 个吸顶雷达（只感人不拍脸）+ 内墙传感\n严格避开西晒窗和空调出风口 1.5m', en: '4 ceiling radars (no faces) + wall sensors\nClear of sunlit windows & 1.5m AC vents'},
        on: p >= 0.32 && p < 0.68 ? 1 : p >= 0.68 ? 0.42 : 0.22,
      },
      {
        n: '03', col: CORAL, t: {zh: '讲台 4 键实体面板', en: '4-Key Physical Panel'},
        b: {zh: '上课 / 板书护眼 / 讨论 / 一键下课(3s)\n断网硬线照常开灯，水电前签字定案', en: 'Class / Board / Discuss / End (3s hold)\nHardwired bypass; signed off pre-wiring'},
        on: p >= 0.65 ? 1 : 0.22,
      },
    ];
    cards.forEach((c, i) => {
      const y = 210 + i * 250;
      rbox(d.g, 1280, y, 544, 220, 18, CARD, c.col, c.on > 0.8 ? 3 : 1.5, c.on);
      d.text(c.n, 1312, y + 52, {s: 32, w: 800, c: c.col, alpha: c.on});
      d.text(c.t, 1372, y + 52, {s: 29, w: 800, c: INK, alpha: c.on});
      d.T(c.b).split('\n').forEach((ln, li) => d.text(ln, 1312, y + 118 + li * 42, {s: 21, w: 500, c: DIM, alpha: c.on}));
    });
  },
};

// ================================================================ 03. 做什么 vs 坚决不做
const s03Scope = {
  title: {zh: '03 把范围卡死：做什么 vs 不做什么', en: '03 Clear Scope'},
  steps: [
    {
      zh: '要同时守住 16 万和 45 天，秘诀就一条：不贪多。左边是还能用就不换的旧设备和本期必须装的东西；门口 10 寸电子班牌只是可选项，钱紧第一个砍掉它。',
      en: 'Staying within ¥160k and 45 days means staying disciplined: reuse healthy gear, install the essentials, and keep the 10" door sign optional.',
    },
    {
      zh: '重点看右边红框，四样东西坚决不碰：刷卡门禁控锁、人脸考勤和抬头率监控、复杂 AI 预测大屏、单独开发学生 App。把容易超支、拖工期、惹隐私争议的东西挡在门外，三条硬线才能同时守住。',
      en: 'Four strict exclusions—door locks, face/attention tracking, flashy AI dashboards, and standalone student apps—keep budget, timeline, and privacy safe.',
    },
  ],
  draw(d, p) {
    pageHeader(d, '03', {zh: '把范围卡死：能留的旧设备全留，花哨功能坚决不做', en: 'Keep Working Gear, Cut All Bloat'},
      {zh: '先定好“不做什么”，才能守住 15.95 万预算和 45 天工期', en: 'Clear exclusions protect both budget and schedule'});

    const a1 = ease(ramp(p, 0.02, 0.22));
    const a2 = ease(ramp(p, 0.42, 0.65));

    rbox(d.g, 96, 206, 840, 220, 18, CARD, TEAL, 2.5, a1);
    d.text({zh: '留着接着用（查过没坏全保留）', en: 'Kept & Reused (Verified Working)'}, 136, 264, {s: 30, w: 800, c: TEAL, alpha: a1});
    d.text({zh: '原有空调主机  ·  照明基础线路  ·  功放音响  ·  校园网光纤', en: 'Existing AC units · Base lighting wiring · Audio amp · Campus fiber'}, 136, 344, {s: 26, w: 600, c: INK, alpha: a1});

    rbox(d.g, 96, 456, 840, 396, 18, CARD, BLUE, 2.5, a1);
    d.text({zh: '本期必须装好（不卡审批就能用）', en: 'Core Additions (Ready Without Approvals)'}, 136, 514, {s: 30, w: 800, c: BLUE, alpha: a1});
    const core = [
      {zh: '• 86 寸 4K 防眩光互动大屏 + 双机位高清录播 + 无线/吸顶麦', en: '• 86" 4K anti-glare display + dual-cam recording + mics'},
      {zh: '• 24GHz 毫米波存在雷达 ×4 + 温湿度/CO₂/光照四合一传感 ×2', en: '• 24GHz mmWave radar ×4 + 4-in-1 env sensors ×2'},
      {zh: '• 工业级边缘网关 + 讲台物理 4 键面板 + 课表轻量对接', en: '• Industrial edge gateway + 4-key panel + timetable sync'},
      {zh: '• 可选仅 1 项：门口 10 寸 PoE 班牌（钱紧第一个砍）', en: '• Only 1 optional item: 10" PoE door sign (first to cut)'},
    ];
    core.forEach((ln, i) => d.text(ln, 136, 592 + i * 62, {s: 24, w: 500, c: i === 3 ? GOLD : INK, alpha: a1}));

    rbox(d.g, 984, 206, 840, 646, 18, 'rgba(248,113,113,0.08)', CORAL, 3, a2);
    d.text({zh: '坚决不做（省钱、省工期、不惹争议）', en: 'Strictly Excluded'}, 1028, 268, {s: 34, w: 800, c: CORAL, alpha: a2});
    const excl = [
      [{zh: '✕  刷卡门禁与一卡通控锁', en: '✕  Card-swipe door lock control'}, {zh: '避开跨部门审批和消防安全麻烦', en: 'Avoids fire-safety & multi-dept delays'}],
      [{zh: '✕  人脸识别考勤 / 抬头率监控', en: '✕  Face ID & attention tracking'}, {zh: '不拍脸不涉隐私，毫米波雷达只感人', en: 'No privacy risk; mmWave senses presence only'}],
      [{zh: '✕  AI 预测算法与炫酷复杂大屏', en: '✕  AI forecasting & flashy dashboards'}, {zh: '不花冤枉钱买没人维护的噱头', en: 'No overpriced gimmicks nobody maintains'}],
      [{zh: '✕  单独开发学生手机 App', en: '✕  Standalone student mobile app'}, {zh: '直接用学校现成的企微或钉钉', en: 'Reuse existing campus WeCom/DingTalk'}],
    ];
    excl.forEach(([t, sub], i) => {
      const ia = ease(ramp(p, 0.45 + i * 0.08, 0.62 + i * 0.08));
      const y = 340 + i * 120;
      rbox(d.g, 1024, y, 760, 96, 12, 'rgba(15,23,42,0.75)', 'rgba(248,113,113,0.4)', 1.5, ia);
      d.text(t, 1054, y + 34, {s: 28, w: 800, c: CORAL, alpha: ia});
      d.text(sub, 1054, y + 70, {s: 21, w: 500, c: DIM, alpha: ia});
    });

    rbox(d.g, 96, 896, 1728, 88, 14, CARD, GOLD, 2, Math.max(a1, a2));
    d.text({zh: '三条硬线：   预算 15.95 万 ≤ 16.00 万     |     暑假 45 天按期交工     |     本期先改 1 间样板间',
      en: 'Three Hard Limits:   Budget ¥159.5k ≤ ¥160k   |   45 Summer Days   |   1 Pilot Classroom'},
      W / 2, 940, {s: 26, w: 800, c: GOLD, a: 'center', alpha: Math.max(a1, a2)});
  },
};

// ================================================================ 04. 用电安全与断网兜底
const s04Fallback = {
  title: {zh: '04 用电安全与断网兜底', en: '04 Electrical Safety & Fallback'},
  steps: [
    {
      zh: '老师上台最怕设备抽风耽误上课。用电先守四条规矩：电表只读电量，绝不拿它去断空调；旧空调走专门的控制口保护压缩机；大屏、功放和录播走软开关机，严禁拉闸硬断电；照明分三路走额定功率继电器。',
      en: 'Four electrical safety rules: meters read-only, AC uses dedicated RS485/IR port, display/audio/recording soft-switch only, lighting uses rated relays.',
    },
    {
      zh: '平时按课表自动开，不需要老师每节课打卡确认。讲台只留四个大按键：上课、板书护眼、讨论和一键下课，下课键要长按 3 秒防误碰。',
      en: 'Schedule automation runs by default; the podium keeps 4 big tactile keys (Class, Board, Discuss, End-Class with 3s hold) for effortless manual override.',
    },
    {
      zh: '最关键的是断网甚至网关死机：看右图，哪怕网线拔掉、网关彻底死机，讲台 4 个键还能通过硬线直接开灯，大屏和录播拿遥控器或机身按键照样开。拔网线实测 2 秒内接管，传统教室 100% 能用。',
      en: 'Even if the network drops or the gateway dies, the 4-key panel drives lighting via hardwired bypass and A/V runs locally—tested ≤ 2s takeover, 100% usable.',
    },
  ],
  draw(d, p, {clock}) {
    pageHeader(d, '04', {zh: '断网甚至网关死机，传统教室照样 100% 能用', en: 'Network Down or Gateway Dead: Still 100% Usable'},
      {zh: '绝不粗暴拉闸断电 · 讲台 4 键硬线直控 · 拔网线实测 2 秒内接管', en: 'No hard power-cuts · Hardwired bypass · Tested ≤ 2s manual takeover'});

    const a1 = ease(ramp(p, 0.02, 0.18));
    const a2 = ease(ramp(p, 0.34, 0.50));
    const a3 = ease(ramp(p, 0.68, 0.84));

    d.text({zh: '用电安全四条死规矩', en: '4 Electrical Safety Rules'}, 96, 220, {s: 30, w: 800, c: TEAL, alpha: a1});
    const rules = [
      ['RS485 电能计量', {zh: '只读电量数据，绝不拿它去断空调电源', en: 'Read-only metering; never cuts AC power'}],
      ['原有空调主机', {zh: '走专用 RS485 / 红外控制口，保护压缩机', en: 'Dedicated RS485/IR control; protects compressor'}],
      ['大屏 / 功放 / 录播', {zh: '走 RS232 或网络软开关机，支持遥控与机身键', en: 'Soft RS232/IP power + IR remote & physical buttons'}],
      ['三路分区照明', {zh: '走额定功率继电器，接讲台面板硬线直控', en: 'Rated relays wired directly to 4-key bypass'}],
    ];
    rules.forEach(([h, b], i) => {
      const y = 262 + i * 168;
      rbox(d.g, 96, y, 760, 142, 16, CARD, LINE, 2, a1);
      rbox(d.g, 96, y, 10, 142, 5, TEAL, null, 0, a1);
      d.text(h, 134, y + 48, {s: 28, w: 800, c: INK, alpha: a1});
      d.text(b, 134, y + 98, {s: 23, w: 500, c: DIM, alpha: a1});
    });

    rbox(d.g, 920, 206, 904, 344, 18, CARD, GOLD, 2.5, Math.max(0.3, a2));
    d.text({zh: '讲台 4 个实体按键（老师不用学就会用）', en: '4-Key Podium Panel (No Training Needed)'}, 960, 260, {s: 30, w: 800, c: GOLD, alpha: Math.max(0.3, a2)});
    const keys = [
      ['① 上课', {zh: '大屏+照明+扩声', en: 'All on'}, TEAL],
      ['② 板书护眼', {zh: '调暗前排护眼', en: 'Board mode'}, BLUE],
      ['③ 讨论', {zh: '全亮+大屏待机', en: 'Discuss'}, PURPLE],
      ['④ 一键下课', {zh: '长按 3s 防误碰', en: 'Hold 3s'}, CORAL],
    ];
    keys.forEach(([k, sub, col], i) => {
      const kx = 960 + i * 212;
      const pulse = a3 > 0.5 && i === 0 ? 0.85 + 0.15 * Math.sin(clock * 6) : 1;
      rbox(d.g, kx, 316, 192, 188, 16, 'rgba(30,41,59,0.9)', col, 3, Math.max(0.3, a2) * pulse);
      d.text(k, kx + 96, 384, {s: 27, w: 800, c: col, a: 'center', alpha: Math.max(0.3, a2)});
      d.text(sub, kx + 96, 444, {s: 20, w: 500, c: INK, a: 'center', alpha: Math.max(0.3, a2)});
    });

    const g = d.g;
    rbox(g, 920, 586, 904, 340, 18, a3 > 0.3 ? 'rgba(45,212,191,0.08)' : CARD, a3 > 0.3 ? TEAL : LINE, 2.5, Math.max(0.25, a3));
    d.text({zh: '断网 / 网关死机实测兜底', en: 'Live Outage Bypass Path'}, 960, 640, {s: 28, w: 800, c: a3 > 0.3 ? TEAL : DIM, alpha: Math.max(0.25, a3)});

    const dead = a3 > 0.3;
    rbox(g, 960, 688, 240, 86, 12, dead ? 'rgba(248,113,113,0.18)' : 'rgba(59,130,246,0.15)', dead ? CORAL : BLUE, 2, Math.max(0.3, a3));
    d.text(dead ? {zh: '✕ 网关死机/断网', en: '✕ Gateway Dead'} : {zh: '边缘网关在线', en: 'Gateway Online'}, 1080, 731, {s: 22, w: 800, c: dead ? CORAL : BLUE, a: 'center', alpha: Math.max(0.3, a3)});

    rbox(g, 960, 804, 240, 86, 12, 'rgba(45,212,191,0.18)', TEAL, 2.5, Math.max(0.3, a3));
    d.text({zh: '讲台 4 键硬线直控', en: '4-Key Hardwire'}, 1080, 847, {s: 22, w: 800, c: TEAL, a: 'center', alpha: Math.max(0.3, a3)});

    g.save();
    g.globalAlpha = Math.max(0.3, a3);
    g.strokeStyle = TEAL;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(1200, 847);
    g.lineTo(1380, 847);
    g.stroke();
    if (dead) {
      const u = (clock * 1.1) % 1;
      g.fillStyle = GOLD;
      g.beginPath();
      g.arc(lerp(1205, 1375, u), 847, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    rbox(g, 1385, 688, 400, 202, 16, 'rgba(15,23,42,0.95)', TEAL, 3, Math.max(0.3, a3));
    d.text('100%', 1585, 760, {s: 74, w: 800, c: TEAL, a: 'center', alpha: Math.max(0.3, a3)});
    d.text({zh: '传统教室可用 · 接管 ≤ 2 秒', en: 'Classroom Usable · ≤ 2s'}, 1585, 844, {s: 23, w: 700, c: INK, a: 'center', alpha: Math.max(0.3, a3)});
  },
};

// ================================================================ 05. 五层开放架构（3D 悬浮分层塔）
const s05Arch3D = {
  title: {zh: '05 五层开放架构（3D）', en: '05 5-Layer Architecture (3D)'},
  steps: [
    {
      zh: '第五页看左边的 3D 五层架构，从下往上过一遍：最底层 L1 设备层管干活和采集——雷达和环境传感只采集，电表只读不控，空调和大屏各走安全控制口。',
      en: 'Layer 1 (Devices): radars and sensors read only; meters never cut power; AC and displays use safe control ports.',
    },
    {
      zh: '往上 L2 物理通信层把强弱电分开：大屏空调照明走独立强电，PoE 只给摄像机和网关供电，4G 只在断网时当备用；L3 网络层全用开放协议（Modbus RTU、ONVIF/RTSP、MQTT/HTTPS），划进独立物联网 VLAN。',
      en: 'Layer 2 (Physical): separate high/low voltage, PoE for cameras/gateway, 4G failover only. Layer 3 (Network): open Modbus/ONVIF/MQTT on isolated IoT VLAN.',
    },
    {
      zh: 'L4 数据层把控制规则直接存在教室本地的边缘网关里，断网也能靠 SQLite 缓存一周数据，业务数据留在学校自己的平台，绝不出校；顶层 L5 交互层靠讲台 4 键兜底，故障码 40 秒推给电教老师。五层各自独立，坏了哪家换哪家，十年不被厂商绑死。',
      en: 'Layer 4 (Data): rules run locally on the edge gateway with 7-day SQLite cache; data stays on campus. Layer 5 (Interaction): 4-key podium + 40s fault alert to staff.',
    },
  ],
  setup(g, {THREE}) {
    const stack = new THREE.Group();
    const cols = [0x3b82f6, 0x14b8a6, 0xf59e0b, 0x8b5cf6, 0xef4444];
    this.slabs = [];
    for (let i = 0; i < 5; i++) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.16, 1.9),
        new THREE.MeshPhysicalMaterial({color: cols[i], roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85, emissive: cols[i], emissiveIntensity: 0.15})
      );
      slab.position.y = -1.2 + i * 0.62;
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(slab.geometry),
        new THREE.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.35})
      );
      slab.add(edge);
      stack.add(slab);
      this.slabs.push(slab);
    }
    this.dots = [];
    for (let i = 0; i < 16; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshBasicMaterial({color: i % 2 === 0 ? 0xf2c14e : 0x2dd4bf})
      );
      const ang = (i / 16) * Math.PI * 2;
      dot.userData = {x: Math.cos(ang) * 0.75, z: Math.sin(ang) * 0.52, off: i / 16, dir: i % 2 === 0 ? 1 : -1};
      stack.add(dot);
      this.dots.push(dot);
    }
    g.add(stack);
    this.stack = stack;
  },
  update(p, {clock}) {
    const activeMax = p < 0.34 ? 0 : p < 0.67 ? 2 : 4;
    const activeMin = p < 0.34 ? 0 : p < 0.67 ? 1 : 3;
    this.slabs.forEach((s, i) => {
      const isAct = i >= activeMin && i <= activeMax;
      s.material.emissiveIntensity = isAct ? 0.55 + 0.15 * Math.sin(clock * 3) : 0.08;
      s.material.opacity = isAct ? 0.95 : 0.35;
      s.scale.x = lerp(s.scale.x, isAct ? 1.07 : 0.98, 0.12);
      s.scale.z = lerp(s.scale.z, isAct ? 1.07 : 0.98, 0.12);
    });
    this.dots.forEach(d => {
      const u = (clock * 0.28 * d.userData.dir + d.userData.off + 10) % 1;
      d.position.set(d.userData.x, lerp(-1.25, 1.35, u), d.userData.z);
    });
    this.stack.rotation.y = 0.35 + Math.sin(clock * 0.25) * 0.12;
  },
  cam: () => ({az: 0.55, el: 0.32, d: 6.4, shift: -0.22}),
  draw(d, p) {
    pageHeader(d, '05', {zh: '五层开放架构：各自独立，十年不被厂商绑死', en: '5-Layer Open Architecture: No Vendor Lock-In'},
      {zh: '全用通用开放协议 · 坏了哪家换哪家 · 数据留在校内', en: 'Open protocols · Swap any vendor · Campus data only'});

    const layers = [
      ['L5 交互层', CORAL, {zh: '讲台 4 键给老师兜底 · 故障码 40s 推给电教老师企微/钉钉 · 可选班牌不含门禁', en: '4-key podium · 40s fault alerts · Optional door sign (no lock)'}, p >= 0.67],
      ['L4 数据层', PURPLE, {zh: '规则存在本地边缘网关（SQLite 缓存一周）· 业务数据留校内平台', en: 'Local edge gateway (7-day SQLite cache) · Data stays on campus'}, p >= 0.67],
      ['L3 网络层', GOLD, {zh: '开放协议：Modbus RTU / ONVIF / RTSP / MQTT / HTTPS · 独立物联网 VLAN', en: 'Open protocols: Modbus / ONVIF / MQTT / HTTPS · IoT VLAN'}, p >= 0.34 && p < 0.67],
      ['L2 物理通信层', TEAL, {zh: '强弱电分开 · PoE 只供小功率设备 · RS485 总线 · 4G 断网备用', en: 'High/low voltage split · PoE · RS485 bus · 4G failover only'}, p >= 0.34 && p < 0.67],
      ['L1 设备层', BLUE, {zh: '雷达/四合一传感只采集 · 电表只读不控 · 空调/大屏走专用控制口', en: 'Sensors read-only · Meters read-only · Safe AC/AV ports'}, p < 0.34],
    ];
    layers.forEach(([name, col, desc, act], i) => {
      const y = 204 + i * 162;
      const a = act ? 1 : 0.36;
      rbox(d.g, 920, y, 904, 140, 14, CARD, col, act ? 3 : 1.5, a);
      rbox(d.g, 920, y, 12, 140, 6, col, null, 0, a);
      d.text(name, 958, y + 46, {s: 30, w: 800, c: col, alpha: a});
      d.text(desc, 958, y + 98, {s: 22, w: 500, c: INK, alpha: a});
    });
  },
};

// ================================================================ 06. 接口降级预案
const s06Degrade = {
  title: {zh: '06 学校不给接口也能交工', en: '06 API Fallback Paths'},
  steps: [
    {
      zh: '做高校项目最怕信息中心或教务处不批接口，所以我们提前铺好了退路：本地上课、照明、扩声、大屏和手动录播这五项基本功能，不用等任何外部审批就能装完验收。',
      en: 'Five core classroom functions—teaching, lighting, audio, 86" display, and manual recording—work right out of the box with no external approvals.',
    },
    {
      zh: '开工第 15 天如果还没拿到授权，直接切三路备用方案：教务课表改每周导入 CSV 表格加讲台按键；录播先存主机本地硬盘、晚上批量上传；能耗先存网关本地，4G 只往外报设备故障码、不带人名。临时调课、课后滞留等七类日常异常也全有应对。',
      en: 'If API approvals stall by Day 15, three clean backups take over (CSV timetable, local recording upload, SQLite cache + fault-code-only 4G) without delaying Day 45.',
    },
  ],
  draw(d, p) {
    pageHeader(d, '06', {zh: '学校不给接口也不耽误交工：三路备用方案', en: 'No API Approval? 3 Ready Backup Paths'},
      {zh: '五项基本功能不卡审批 · 第 15 天没批下来就切本地备用', en: '5 core functions need no approval · Day-15 fallback switch'});

    const a1 = ease(ramp(p, 0.02, 0.22));
    const a2 = ease(ramp(p, 0.45, 0.68));

    rbox(d.g, 96, 204, 1728, 108, 16, 'rgba(45,212,191,0.12)', TEAL, 2.5, a1);
    d.text({zh: '五项基本功能（不找学校批接口就能先用）：  本地上课  ·  三路照明  ·  无线/吸顶扩声  ·  86 寸大屏  ·  手动录播',
      en: '5 Core Functions (No Approvals Needed):  Local Teaching · 3-Zone Lighting · Audio · 86" Display · Manual Recording'},
      W / 2, 258, {s: 27, w: 800, c: TEAL, a: 'center', alpha: a1});

    const paths = [
      ['01', {zh: '教务课表接口拿不到', en: 'Timetable API Blocked'}, {zh: '每周用标准 CSV 表格导入\n+ 讲台 4 个实体键触发', en: 'Weekly CSV import\n+ 4-key podium trigger'}, {zh: '✓ 批下来直接接上 API', en: '✓ Switch to API anytime'}, BLUE],
      ['02', {zh: '录播平台接不上', en: 'Recording Platform Blocked'}, {zh: '录播主机本地硬盘暂存\n+ 课后 / 夜间批量上传', en: 'Local host disk buffer\n+ overnight batch upload'}, {zh: '✓ 不断录、音画照常同步', en: '✓ Uninterrupted A/V sync'}, PURPLE],
      ['03', {zh: '能耗运维接口没批', en: 'Energy/Ops API Blocked'}, {zh: '边缘网关 SQLite 本地存着\n+ 4G 只报设备故障码', en: 'Gateway SQLite cache\n+ 4G fault codes only'}, {zh: '✓ 数据不断档、不带人名', en: '✓ No gaps, zero personal info'}, GOLD],
    ];
    paths.forEach(([n, h, b, ok, col], i) => {
      const ia = ease(ramp(p, 0.44 + i * 0.08, 0.62 + i * 0.08));
      const x = 96 + i * 590;
      rbox(d.g, x, 352, 548, 430, 18, CARD, col, 2.5, ia);
      d.text(n, x + 36, 416, {s: 42, w: 800, c: col, alpha: ia});
      d.text(h, x + 106, 416, {s: 30, w: 800, c: INK, alpha: ia});
      d.T(b).split('\n').forEach((ln, li) => d.text(ln, x + 36, 524 + li * 48, {s: 26, w: 600, c: INK, alpha: ia}));
      rbox(d.g, x + 36, 684, 476, 64, 12, 'rgba(45,212,191,0.12)', TEAL, 1.5, ia);
      d.text(ok, x + 274, 716, {s: 23, w: 700, c: TEAL, a: 'center', alpha: ia});
    });

    rbox(d.g, 96, 824, 1728, 154, 16, CARD, LINE, 2, a2);
    d.text({zh: '7 类常见突发情况全有应对', en: 'All 7 Common Edge Cases Covered'}, 136, 870, {s: 26, w: 800, c: GOLD, alpha: a2});
    d.text({zh: '临时调课 / 提前进教室（按键接管） · 下课有人自习（雷达每 15 分钟复查） · 断网（缓存一周课表） · 静坐 4h 不误关 · 断连 40s 告警',
      en: 'Ad-hoc class / early entry (4-key) · Stay-behind (15m radar) · 7-day offline cache · 4h seated 0 false-off · 40s alert'},
      136, 928, {s: 23, w: 500, c: INK, alpha: a2});
  },
};

// ================================================================ 07. 干系人书面确认（独立页）
const s07Stakeholders = {
  title: {zh: '07 先签字再动工：干系人确认', en: '07 Stakeholder Sign-Off'},
  steps: [
    {
      zh: '建法讲清了，再聊怎么管才不扯皮。屠丽宏老师讲过，沟通经常占到项目执行的六到八成。我们用沈迪科老师的甲方四类角色，立项前 4 天就把四方诉求签成书面确认：师生要省心不断课，有一票否决权的校信息中心要数据不出校、开放协议。',
      en: 'Communication takes 60%–80% of execution. In Days 0–4 we sign off requirements across 4 roles: faculty/students (effortless uptime) and IT Center (veto holder on campus data & open protocols).',
    },
    {
      zh: '决策者教务处和资产处盯紧 15.95 万预算、45 天工期和 5 年总账；电教老师作为“内部教练”施工前一起定好点位，上线后 40 秒主动报修，每年还能减负 120 小时巡检。谁签字谁认账，需求就此锁死。',
      en: 'Academic/Asset Office signs off budget, 45-day schedule, and 5-yr cost; A/V staff co-design points upfront and save 120h/yr in manual inspections.',
    },
  ],
  draw(d, p) {
    const g = d.g;
    pageHeader(d, '07', {zh: '先让四类人书面签字，省去 60%–80% 沟通扯皮', en: 'Written Sign-Off First: Avoid 60%–80% Misalignment'},
      {zh: '方法溯源：屠丽宏沟通占比规律 + 沈迪科甲方四类角色模型 · T1 开工前 4 天定死需求', en: 'Signed in Days 0–4 before any hardware order or wiring'});

    const rows = [
      ['使用者', '授课教师 / 学生', '别太复杂、别断课、看得清听得清', '课表自动启动 + 讲台 4 键兜底 + 1 页速查指引', BLUE, 0.04],
      ['技术把关者', '校信息中心（一票否决）', '数据别出校、不用封闭协议、不建新账号', '独立物联网 VLAN + 全开放协议 + 复用统一认证与校内存储', CORAL, 0.14],
      ['决策者', '教务处 / 资产处', '16 万别超支、暑假按期开课、算清长账', '总预算 15.95 万 + 45 天排期 + 5 年总账与 1+N 模型', GOLD, 0.44],
      ['内部教练', '电教中心管理员', '管线清楚好维护、故障主动报警不救火', '施工前一起定好点位 + 40 秒主动报修 + 年省 120 h 巡检', TEAL, 0.56],
    ];
    rows.forEach(([role, dept, want, prom, col, t0], i) => {
      const y = 208 + i * 194;
      const ra = ease(ramp(p, t0, t0 + 0.18));
      rbox(g, 96, y, 1728, 166, 16, CARD, col, 2.5, ra);
      rbox(g, 96, y, 14, 166, 7, col, null, 0, ra);
      d.text(role, 140, y + 58, {s: 32, w: 800, c: col, alpha: ra});
      d.text(dept, 140, y + 114, {s: 23, w: 600, c: INK, alpha: ra});
      d.text('最担心：' + want, 520, y + 58, {s: 25, w: 500, c: DIM, alpha: ra});
      d.text('书面承诺：' + prom, 520, y + 114, {s: 26, w: 700, c: INK, alpha: ra});
      pill(d, '✓ T1 签字确认', 1705, y + 83, col, '#05080D', ra, 22);
    });
  },
};

// ================================================================ 08. 暑期 45 天甘特图与 6 人分工（独立页）
const s08Gantt = {
  title: {zh: '08 暑期 45 天甘特图与 6 人分工', en: '08 45-Day CPM Gantt & Team'},
  steps: [
    {
      zh: '看第八页甘特图，暑期一共 45 天，一天耽误不起。红色条是零时差关键路径，最卡脖子的是中间 T5 这 14 天商用设备供货——拖一天开学就延期，所以我们第 10 天提前锁单，并在合同写好替代型号。',
      en: 'Red bars are the zero-slack critical path, dominated by T5 (14-day hardware delivery). We lock orders on Day 10 with contract substitute models.',
    },
    {
      zh: '两条蓝色并行线都留足了缓冲：T6 隐蔽施工 8 天留了 8 天时差，T7 软件对接 10 天留了 11 天时差，第 15 天拿不到接口直接切备用方案，完全不拖总工期。右下角 6 人团队各管一摊，职责不重叠。',
      en: 'Parallel tracks T6 (8d buffer) and T7 (11d buffer) protect Day 45, with Day-15 fallback on T7. Six team roles have zero overlap.',
    },
  ],
  draw(d, p) {
    const g = d.g;
    const drawProg = ease(ramp(p, 0.02, 0.48));
    const showFloat = ease(ramp(p, 0.45, 0.72));
    pageHeader(d, '08', {zh: '暑期 45 天排期：死盯 14 天供货关键路径', en: '45-Day Summer Schedule: Watch the 14-Day Delivery'},
      {zh: '红条 = 零时差关键路径 · 蓝条 = 并行任务（虚线框为缓冲时差）', en: 'Red = critical path (0 slack) · Blue = parallel tasks with float'});

    const tasks = [
      ['T1 需求确认与干系人签字', 0, 4, true, 0],
      ['T2 现场勘测与旧设备检查', 0, 4, true, 0],
      ['T3 详细方案与点位布线图', 4, 10, true, 0],
      ['T4 设备比选与长周期下单', 10, 12, true, 0],
      ['T5 成熟商用设备供货与检验', 12, 26, true, 0],
      ['T6 强弱电隐蔽施工与中间验收', 10, 18, false, 8],
      ['T7 轻量软件对接与网关开发', 10, 20, false, 11],
      ['T8 设备安装与旧设备对接', 26, 31, true, 0],
      ['T9 全链路联调、压测与断网演练', 31, 39, true, 0],
      ['T10 暑期初验、培训与手册交付', 39, 45, true, 0],
    ];

    const X0 = 515, X1 = 1425, Y0 = 205, rowH = 74;
    g.save();
    g.globalAlpha = 0.28;
    g.strokeStyle = LINE;
    g.lineWidth = 1.5;
    for (let day = 0; day <= 45; day += 5) {
      const gx = lerp(X0, X1, day / 45);
      g.beginPath();
      g.moveTo(gx, Y0 - 8);
      g.lineTo(gx, Y0 + 10 * rowH);
      g.stroke();
      d.text(day === 0 ? '0' : `D${day}`, gx, Y0 + 10 * rowH + 24, {s: 20, w: 600, c: DIM, a: 'center'});
    }
    g.restore();

    // Day-10 lock-in & Day-15 fallback reference lines
    if (showFloat > 0.05) {
      const x15 = lerp(X0, X1, 15 / 45);
      g.save();
      g.globalAlpha = showFloat * 0.7;
      g.strokeStyle = GOLD;
      g.lineWidth = 2;
      g.setLineDash([6, 6]);
      g.beginPath();
      g.moveTo(x15, Y0 + 6 * rowH);
      g.lineTo(x15, Y0 + 7 * rowH + 12);
      g.stroke();
      g.restore();
      d.text('D15 切降级线', x15 + 6, Y0 + 7 * rowH + 2, {s: 17, w: 700, c: GOLD, alpha: showFloat});
    }

    tasks.forEach(([name, es, ef, crit, tf], i) => {
      const y = Y0 + i * rowH;
      const dur = ef - es;
      d.text(name, X0 - 20, y + 32, {s: 22, w: crit ? 700 : 500, c: crit ? INK : BLUE, a: 'right'});
      const curEf = Math.min(ef, 45 * drawProg);
      if (curEf > es) {
        const bx = lerp(X0, X1, es / 45);
        const bw = lerp(X0, X1, curEf / 45) - bx;
        rbox(g, bx, y + 10, Math.max(8, bw), 44, 8, crit ? CORAL : BLUE, null, 0, 1);
        if (bw > 62) {
          d.text(`${dur}天`, bx + bw / 2, y + 32, {s: 20, w: 800, c: '#05080D', a: 'center'});
        } else if (curEf >= ef) {
          d.text(`${dur}天`, bx + bw + 10, y + 32, {s: 19, w: 700, c: CORAL});
        }
      }
      if (!crit && tf > 0 && showFloat > 0.02) {
        const fx = lerp(X0, X1, ef / 45);
        const fw = (lerp(X0, X1, (ef + tf) / 45) - fx) * showFloat;
        g.save();
        g.globalAlpha = showFloat * 0.9;
        g.fillStyle = 'rgba(96,165,250,0.16)';
        g.strokeStyle = BLUE;
        g.lineWidth = 2;
        g.setLineDash([8, 6]);
        g.beginPath();
        g.roundRect(fx, y + 14, fw, 36, 6);
        g.fill();
        g.stroke();
        g.restore();
        if (fw > 75) d.text(`缓冲 ${tf}天`, fx + fw / 2, y + 32, {s: 19, w: 700, c: BLUE, a: 'center', alpha: showFloat});
      }
    });

    const kpis = [
      ['45 天', '总工期（零时差关键路径）', CORAL],
      ['14 天', 'T5 供货（D10 锁单 + 替代）', GOLD],
      ['8 / 11 天', 'T6 施工 / T7 软件并行缓冲', TEAL],
    ];
    kpis.forEach(([big, sub, col], i) => {
      const ky = 205 + i * 178;
      rbox(g, 1470, ky, 354, 156, 16, CARD, col, 2.5, 1);
      d.text(big, 1500, ky + 62, {s: 46, w: 800, c: col});
      d.text(sub, 1500, ky + 118, {s: 21, w: 500, c: INK});
    });

    // 6-person team breakdown card (restored from PPT P8)
    rbox(g, 1470, 744, 354, 232, 16, CARD, BLUE, 2, showFloat);
    d.text('6 人分工不重叠', 1500, 788, {s: 26, w: 800, c: BLUE, alpha: showFloat});
    const team = [
      '• 项目经理：需求 / 45 天 CPM',
      '• 架构 / 经济：点位图 / 政采 NPV',
      '• 风控 / 接口：5M1E / 降级压测',
      '• 文档统筹：统稿 / 排障 SOP',
    ];
    team.forEach((ln, idx) => d.text(ln, 1500, 836 + idx * 36, {s: 19, w: 500, c: INK, alpha: showFloat}));
  },
};

// ================================================================ 09. 5M1E 鱼骨图 + 风险矩阵 + 两道验收关
const s09Quality = {
  title: {zh: '09 5M1E 鱼骨图与两道验收关', en: '09 5M1E Fishbone & Acceptance Gates'},
  steps: [
    {
      zh: '第九页讲风控和防烂尾。先看完整的 5M1E 鱼骨图和右侧风险矩阵：按屠丽宏老师“人、机、料、法、测、环”六个维度，挑出 12 项风险并责任到人。得分最高的红点是 R05 设备供货延期（15 分），已经靠第 10 天提前锁单压下去了。',
      en: 'Full 5M1E fishbone diagram and 5×5 risk matrix: 12 risks across Man, Machine, Material, Method, Measurement, and Environment. Top risk R05 (score 15) is mitigated via Day-10 lock-in.',
    },
    {
      zh: '再看两道硬验收关（借鉴李卓老师的做法）：暑期初验做极限压测——20 场模拟课表全中、静坐 4 小时不误关灯、拔网线 2 秒内接管、连录 10 节同步、断连 40 秒告警，不过不开学；首月复验看真实上课数据，不过不结尾款。1.45 万储备金严禁口头加新功能。',
      en: 'Two hard gates: Summer Stress Test (must pass before semester) and First-Month Live Review (must pass before final payment). ¥14.5k reserve forbids verbal add-ons.',
    },
  ],
  draw(d, p, {clock}) {
    const g = d.g;
    if (p < 0.50) {
      const a = ease(ramp(p, 0.02, 0.22));
      pageHeader(d, '09', {zh: '5M1E 质量风险鱼骨图与风险矩阵（12 项风险到人）', en: '5M1E Risk Fishbone & 5×5 Risk Matrix'},
        {zh: '得分 = 概率 P × 影响 I · 高风险 ≥15（红） · 中风险 8–14（黄） · 低风险 ≤7（绿）', en: 'Score = P × I · High ≥15 · Medium 8–14 · Low ≤7'}, a);

      // Left panel: 5M1E Fishbone Diagram
      rbox(g, 96, 198, 1145, 782, 18, CARD, LINE, 2, a);
      const sy = 590;
      g.save();
      g.globalAlpha = a;
      g.strokeStyle = BLUE;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(145, sy);
      g.lineTo(1005, sy);
      g.stroke();
      // Arrowhead
      g.fillStyle = BLUE;
      g.beginPath();
      g.moveTo(1022, sy);
      g.lineTo(998, sy - 12);
      g.lineTo(998, sy + 12);
      g.closePath();
      g.fill();
      g.restore();

      // Fish head box
      rbox(g, 1026, sy - 92, 192, 184, 14, 'rgba(30,58,138,0.65)', BLUE, 2.5, a);
      d.text('45 天交付', 1122, sy - 34, {s: 24, w: 800, c: INK, a: 'center', alpha: a});
      d.text('与开学运行', 1122, sy + 2, {s: 24, w: 800, c: INK, a: 'center', alpha: a});
      d.text('质量风险', 1122, sy + 38, {s: 24, w: 800, c: GOLD, a: 'center', alpha: a});

      const bones = [
        // Top 3
        {bx: 380, top: true, title: '人 (Man)', items: [['R01 教师不会/不愿用', '中·12', GOLD], ['R02 电教员响应慢', '中·9', GOLD]]},
        {bx: 670, top: true, title: '机 (Machine)', items: [['R03 网关死机/断网', '中·10', GOLD], ['R04 雷达误判', '中·12', GOLD]]},
        {bx: 960, top: true, title: '料 (Material)', items: [['R05 设备供货延期', '高·15', CORAL], ['R06 涨价/漏估费用', '中·9', GOLD]]},
        // Bottom 3
        {bx: 380, top: false, title: '法 (Method)', items: [['R08 范围蔓延加需求', '中·12', GOLD], ['R07 外部接口受阻', '中·12', GOLD]]},
        {bx: 670, top: false, title: '测 (Measurement)', items: [['R10 隐蔽缺中间验收', '中·8', GOLD], ['R09 节电假设偏差', '中·9', GOLD]]},
        {bx: 960, top: false, title: '环 (Environment)', items: [['R12 暑期交叉/高温', '中·8', GOLD], ['R11 传感受光风干扰', '低·6', TEAL]]},
      ];
      bones.forEach(({bx, top, title, items}) => {
        const yEnd = top ? 286 : 894;
        const xEnd = bx - 95;
        g.save();
        g.globalAlpha = a * 0.85;
        g.strokeStyle = TEAL;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(bx, sy);
        g.lineTo(xEnd, yEnd);
        g.stroke();
        g.restore();

        rbox(g, xEnd - 94, top ? yEnd - 48 : yEnd + 8, 188, 42, 10, 'rgba(45,212,191,0.14)', TEAL, 2, a);
        d.text(title, xEnd, top ? yEnd - 27 : yEnd + 29, {s: 21, w: 800, c: TEAL, a: 'center', alpha: a});

        items.forEach(([label, score, col], idx) => {
          const frac = idx === 0 ? (top ? 0.68 : 0.34) : (top ? 0.34 : 0.68);
          const px = lerp(bx, xEnd, frac);
          const py = lerp(sy, yEnd, frac);
          const isHigh = col === CORAL;
          const rad = isHigh ? 8 + 2 * Math.sin(clock * 5) : 6.5;
          g.save();
          g.globalAlpha = a;
          g.fillStyle = col;
          g.beginPath();
          g.arc(px, py, rad, 0, Math.PI * 2);
          g.fill();
          g.restore();
          d.text(label, px - 14, py, {s: 19, w: isHigh ? 800 : 600, c: isHigh ? CORAL : INK, a: 'right', alpha: a});
          d.text(score, px + 14, py, {s: 19, w: 800, c: col, a: 'left', alpha: a});
        });
      });

      // Right panel: 5x5 Risk Matrix
      rbox(g, 1272, 198, 552, 782, 18, CARD, LINE, 2, a);
      d.text('风险矩阵（P × I）', 1548, 246, {s: 26, w: 800, c: INK, a: 'center', alpha: a});
      const mx = 1338, my = 295, cell = 92;
      const placed = {
        '2,3': 'R11', '3,3': 'R02\nR06\nR09', '3,4': 'R07',
        '4,2': 'R10\nR12', '4,3': 'R01\nR04\nR08', '5,2': 'R03', '5,3': 'R05',
      };
      for (let pr = 1; pr <= 5; pr++) {
        for (let im = 1; im <= 5; im++) {
          const sc = pr * im;
          const cx = mx + (im - 1) * cell;
          const cy = my + (5 - pr) * cell;
          const bg = sc >= 15 ? 'rgba(248,113,113,0.28)' : sc >= 8 ? 'rgba(242,193,78,0.20)' : 'rgba(45,212,191,0.14)';
          rbox(g, cx + 2, cy + 2, cell - 4, cell - 4, 8, bg, LINE, 1.5, a);
          const key = `${im},${pr}`;
          if (placed[key]) {
            const lns = placed[key].split('\n');
            lns.forEach((ln, li) => {
              const isTop = ln === 'R05';
              d.text(ln, cx + cell / 2, cy + cell / 2 + (li - (lns.length - 1) / 2) * 24,
                {s: isTop ? 24 : 20, w: 800, c: isTop ? CORAL : INK, a: 'center', alpha: a});
            });
          }
        }
        d.text(`P${pr}`, mx - 18, my + (5 - pr) * cell + cell / 2, {s: 18, w: 600, c: DIM, a: 'right', alpha: a});
        d.text(`I${pr}`, mx + (pr - 1) * cell + cell / 2, my + 5 * cell + 24, {s: 18, w: 600, c: DIM, a: 'center', alpha: a});
      }
      rbox(g, 1308, 822, 480, 126, 12, 'rgba(248,113,113,0.12)', CORAL, 2, a);
      d.text('头号高风险：R05 设备供货延期（15 分）', 1334, 862, {s: 22, w: 800, c: CORAL, alpha: a});
      d.text('对策：第 10 天提前锁单 + 合同写明替代型号', 1334, 908, {s: 20, w: 500, c: INK, alpha: a});
      return;
    }

    // Step 2: Two Hard Acceptance Gates + Change Control Red Line
    const a2 = ease(ramp(p, 0.50, 0.66));
    pageHeader(d, '09', {zh: '怎么防烂尾？两道硬验收关 + 1.45 万储备金红线', en: 'Two Hard Acceptance Gates + Change Control'},
      {zh: '暑期初验不过不开学 · 开学首月复验不过不结尾款 · 严禁口头加新功能', en: 'No pass, no launch · No pass, no final payment · No verbal scope creep'}, a2);

    rbox(g, 96, 206, 1140, 354, 18, CARD, TEAL, 3, a2);
    d.text({zh: '第一关：暑期初验（不过坚决不开学）', en: 'Gate 1: Summer Stress Test (No Pass, No Launch)'}, 136, 264, {s: 32, w: 800, c: TEAL, alpha: a2});
    const g1 = [
      ['20 / 20', '模拟课表全中'], ['4 小时', '静坐不误关灯'], ['≤ 2 秒', '拔网线按键接管'],
      ['10 节课', '录播音画同步'], ['40 秒', '断连告警到人'], ['100%', '隐蔽线缆核验'],
    ];
    g1.forEach(([v, l], i) => {
      const bx = 136 + (i % 3) * 358, by = 316 + Math.floor(i / 3) * 112;
      rbox(g, bx, by, 336, 92, 12, 'rgba(30,41,59,0.9)', 'rgba(45,212,191,0.38)', 1.5, a2);
      d.text(v, bx + 22, by + 34, {s: 30, w: 800, c: TEAL, alpha: a2});
      d.text(l, bx + 22, by + 70, {s: 21, w: 500, c: INK, alpha: a2});
    });

    rbox(g, 96, 594, 1140, 384, 18, CARD, BLUE, 3, a2);
    d.text({zh: '第二关：开学首月复验（不过不结尾款）', en: 'Gate 2: First-Month Live Review (No Pass, No Payment)'}, 136, 652, {s: 32, w: 800, c: BLUE, alpha: a2});
    const g2 = [
      ['≥ 99%', '排课自动启动率'], ['0 次', '课堂误断电投诉'], ['< 0.5%', '录播丢帧率'], ['100%', '报修工单全处理完'],
    ];
    g2.forEach(([v, l], i) => {
      const bx = 136 + (i % 2) * 538, by = 710 + Math.floor(i / 2) * 124;
      rbox(g, bx, by, 514, 102, 12, 'rgba(30,41,59,0.9)', 'rgba(96,165,250,0.38)', 1.5, a2);
      d.text(v, bx + 26, by + 38, {s: 34, w: 800, c: BLUE, alpha: a2});
      d.text(l, bx + 26, by + 78, {s: 22, w: 500, c: INK, alpha: a2});
    });

    rbox(g, 1276, 206, 548, 354, 18, CARD, GOLD, 2.5, a2);
    d.text('12 项风险', 1316, 276, {s: 54, w: 800, c: GOLD, alpha: a2});
    d.text('全部责任到人', 1316, 336, {s: 28, w: 700, c: INK, alpha: a2});
    [
      '• 高风险 R05 供货已前置锁单',
      '• 中风险 10 项配齐降级与复检',
      '• 低风险 1 项施工前避让禁装区',
    ].forEach((ln, idx) => d.text(ln, 1316, 404 + idx * 42, {s: 22, w: 500, c: DIM, alpha: a2}));

    rbox(g, 1276, 594, 548, 384, 18, 'rgba(248,113,113,0.12)', CORAL, 3, a2);
    d.text('1.45 万储备金红线', 1316, 658, {s: 34, w: 800, c: CORAL, alpha: a2});
    d.text('借鉴李卓老师变更管控', 1316, 706, {s: 22, w: 700, c: GOLD, alpha: a2});
    const redLns = [
      '10% 不可预见储备金专款专用，',
      '严禁用来口头加新功能。',
      '任何新增需求不论金额大小：',
      '必须书面登记、四维评估，',
      '经校方签字追加预算或转二期。',
    ];
    redLns.forEach((ln, idx) => d.text(ln, 1316, 766 + idx * 38, {s: 22, w: idx === 1 ? 800 : 500, c: idx === 1 ? CORAL : INK, alpha: a2}));
  },
};

// ================================================================ 10. 五年同口径总账（双图完整页）
const s10TCO = {
  title: {zh: '10 五年总账对比（双图）', en: '10 5-Year TCO Dual Charts'},
  steps: [
    {
      zh: '最后两页算经济账。看左图，同口径算五年总成本、储备金统一按 10% 计提：我们方案 A 共花 18.70 万（建设 15.95 万 + 五年运维 2.75 万），厂商打包卖的一体机方案 B 要 40.00 万，一间就省下 21.30 万。硬件按 2026 年政采和官方商城真实价核实为 8.18 万、留余量卡在 8.20 万。',
      en: 'Left chart: 6-part stacked 5-year TCO. Scheme A totals ¥187k (¥159.5k CAPEX + ¥27.5k OPEX) vs vendor all-in-one Scheme B at ¥400k—saving ¥213k per room.',
    },
    {
      zh: '看右图五年累计成本走势：方案 A 每年运维只花 0.55 万，方案 B 光年度软件续费和原厂备件一年就要 2.40 万，时间越长差距拉得越大。相比常规翻新 11.99 万，单间多投 3.96 万，每年净省 3700 元，另帮电教老师省下 120 小时巡检。',
      en: 'Right chart: cumulative cost over 5 years widens every year (¥5.5k/yr vs ¥24k/yr OPEX). Compared to standard renovation (¥119.9k), ΔI₁ is ¥39.6k with ¥3.7k/yr net cash saving + 120h/yr saved.',
    },
  ],
  draw(d, p) {
    const g = d.g;
    pageHeader(d, '10', {zh: '5 年同口径总账：比厂商一体机省一半多（省 21.30 万）', en: '5-Year Total Cost: Save ¥213k vs Vendor All-in-One'},
      {zh: '储备金统一按直接成本 10% 计提 · 硬件按 2026 年 11–12 月政采与官网实价核实', en: 'Uniform 10% reserve · Verified 2026 procurement quotes'});

    const kBar = ease(ramp(p, 0.02, 0.36));
    const kLine = ease(ramp(p, 0.42, 0.82));

    // ---- LEFT CHART: 6-Segment Stacked TCO Bar Chart ----
    rbox(g, 96, 196, 845, 590, 18, CARD, LINE, 2, 1);
    d.text('5 年同口径 TCO 构成（万元）', 132, 238, {s: 26, w: 800, c: INK});

    const bx0 = 188, baseY = 714, topY = 290, maxV = 45;
    const mapY = v => lerp(baseY, topY, v / maxV);

    // Y gridlines
    g.save();
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    for (let v = 0; v <= 45; v += 10) {
      const yy = mapY(v);
      g.beginPath(); g.moveTo(bx0, yy); g.lineTo(895, yy); g.stroke();
      d.text(`${v}`, bx0 - 16, yy, {s: 18, w: 600, c: DIM, a: 'right'});
    }
    g.restore();

    const segCols = ['#1E3A5F', '#2563EB', '#3B82F6', '#7DD3FC', '#94A3B8', TEAL];
    const segNames = ['硬件设备', '施工布线', '软件对接/授权', '培训测试', '10% 储备金', '5年运维'];
    const segA = [8.20, 2.80, 2.45, 1.05, 1.45, 2.75];
    const segB = [14.50, 4.50, 5.50, 0.95, 2.55, 12.00];

    // Legend top-left inside chart
    segNames.forEach((nm, i) => {
      const lx = 132 + (i % 3) * 182;
      const ly = 266 + Math.floor(i / 3) * 24;
      rbox(g, lx, ly - 7, 16, 14, 3, segCols[i], null, 0, 1);
      d.text(nm, lx + 22, ly, {s: 16, w: 600, c: DIM});
    });

    const drawStack = (cx, vals, totalTxt, label, col) => {
      let acc = 0;
      vals.forEach((val, i) => {
        const v0 = acc * kBar, v1 = (acc + val) * kBar;
        const yTop = mapY(v1), yBot = mapY(v0);
        rbox(g, cx - 78, yTop, 156, Math.max(1, yBot - yTop - 1), 3, segCols[i], null, 0, 1);
        if ((yBot - yTop) > 22 && kBar > 0.7) {
          d.text(val.toFixed(2), cx, (yTop + yBot) / 2, {s: 17, w: 700, c: i === 5 ? '#05080D' : INK, a: 'center'});
        }
        acc += val;
      });
      d.text(totalTxt, cx, mapY(acc * kBar) - 20, {s: 26, w: 800, c: col, a: 'center', alpha: kBar});
      d.text(label, cx, baseY + 32, {s: 21, w: 700, c: INK, a: 'center'});
    };

    drawStack(375, segA, '18.70 万', '方案 A（本方案）', TEAL);
    drawStack(700, segB, '40.00 万', '方案 B（厂商一体机）', CORAL);

    // Budget cap dashed line at 16.00
    const yCap = mapY(16.0);
    g.save();
    g.strokeStyle = GOLD;
    g.lineWidth = 2.5;
    g.setLineDash([8, 6]);
    g.beginPath(); g.moveTo(bx0, yCap); g.lineTo(895, yCap); g.stroke();
    g.restore();
    d.text('预算上限 16.00 万', 892, yCap - 14, {s: 17, w: 700, c: GOLD, a: 'right'});

    // Savings vertical bracket between 18.70 and 40.00
    if (kBar > 0.6) {
      const sa = ease(ramp(kBar, 0.6, 1));
      const yA = mapY(18.70), yB = mapY(40.00);
      g.save();
      g.globalAlpha = sa;
      g.strokeStyle = CORAL;
      g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(538, yB + 6); g.lineTo(538, yA - 6); g.stroke();
      g.restore();
      pill(d, 'B 比 A 高 21.30 万', 538, (yA + yB) / 2, CORAL, '#05080D', sa, 19);
    }

    // ---- RIGHT CHART: 0–5 Year Cumulative Cost Evolution ----
    rbox(g, 976, 196, 848, 590, 18, CARD, LINE, 2, 1);
    d.text('累计成本演进：差距随运维年限持续扩大', 1012, 238, {s: 26, w: 800, c: INK});

    const lx0 = 1068, lx1 = 1756, ly0 = 290, ly1 = 714;
    const mapLX = yr => lerp(lx0, lx1, yr / 5);
    const mapLY = v => lerp(ly1, ly0, v / 45);

    g.save();
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    for (let v = 0; v <= 45; v += 10) {
      const yy = mapLY(v);
      g.beginPath(); g.moveTo(lx0, yy); g.lineTo(lx1, yy); g.stroke();
      d.text(`${v}`, lx0 - 16, yy, {s: 18, w: 600, c: DIM, a: 'right'});
    }
    for (let yr = 0; yr <= 5; yr++) {
      const xx = mapLX(yr);
      g.beginPath(); g.moveTo(xx, ly0); g.lineTo(xx, ly1); g.stroke();
      d.text(`第${yr}年`, xx, ly1 + 30, {s: 18, w: 600, c: DIM, a: 'center'});
    }
    g.restore();

    const maxYr = 5 * Math.max(0.05, kLine);
    // Shaded gap between A and B
    g.save();
    g.fillStyle = 'rgba(248,113,113,0.12)';
    g.beginPath();
    g.moveTo(mapLX(0), mapLY(15.95));
    g.lineTo(mapLX(maxYr), mapLY(15.95 + 0.55 * maxYr));
    g.lineTo(mapLX(maxYr), mapLY(28.00 + 2.40 * maxYr));
    g.lineTo(mapLX(0), mapLY(28.00));
    g.closePath();
    g.fill();
    g.restore();

    const drawSeries = (base, slope, col) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(mapLX(0), mapLY(base));
      g.lineTo(mapLX(maxYr), mapLY(base + slope * maxYr));
      g.stroke();
      for (let yr = 0; yr <= Math.floor(maxYr + 0.01); yr++) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(mapLX(yr), mapLY(base + slope * yr), 6.5, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    };
    drawSeries(28.00, 2.40, CORAL);
    drawSeries(15.95, 0.55, TEAL);

    d.text('28.00', mapLX(0) + 12, mapLY(28.00) - 22, {s: 20, w: 800, c: CORAL});
    d.text('15.95', mapLX(0) + 12, mapLY(15.95) + 26, {s: 20, w: 800, c: TEAL});
    if (kLine > 0.85) {
      d.text('40.00 万', mapLX(5) - 6, mapLY(40.00) - 24, {s: 23, w: 800, c: CORAL, a: 'right'});
      d.text('18.70 万', mapLX(5) - 6, mapLY(18.70) - 22, {s: 23, w: 800, c: TEAL, a: 'right'});
      d.text('年运维：A 0.55 万/年 vs B 2.40 万/年', 1420, 488, {s: 20, w: 700, c: INK, a: 'center'});
      d.text('（B 含厂商年度软件续费与原厂备件）', 1420, 518, {s: 18, w: 500, c: DIM, a: 'center'});
    }

    // ---- BOTTOM STRIP: 4 Key Economic Metrics (from PPT Slide 10) ----
    const cards = [
      ['省 21.30 万', '方案 A 18.70 万 vs 一体机 40.00 万', GOLD],
      ['8.18 万实价', '2026 政采与官网核实（留余量 8.20 万）', TEAL],
      ['ΔI₁ = 3.96 万', '较常规翻新 11.99 万（含 2.45 万研发）', BLUE],
      ['0.37 万/年', '节电 0.27 + 维修 0.35 − 运维 0.25 + 省 120h', PURPLE],
    ];
    cards.forEach(([h, s, col], i) => {
      const cx = 96 + i * 438;
      rbox(g, cx, 818, 414, 158, 16, CARD, col, 2, 1);
      d.text(h, cx + 24, 872, {s: 34, w: 800, c: col});
      d.text(s, cx + 24, 930, {s: 19, w: 500, c: INK});
    });
  },
};

// ================================================================ 11. 8.18 万硬件实价构成与政采出处（核查页）
const s11BomEvidence = {
  title: {zh: '11 8.18 万硬件实价与政采出处', en: '11 ¥81.8k BOM & Sources'},
  steps: [
    {
      zh: '这一页是 8.18 万硬件实价的逐项构成、2026 政采与官网出处链接，以及 5 张留底询价截图（可点击放大），供评委核查。',
      en: 'Itemized breakdown of the ¥81.8k hardware BOM with 2026 public procurement links and 5 archived price screenshots (click to enlarge).',
    },
  ],
  draw(d) {
    pageHeader(d, '11', {zh: '8.18 万硬件实价构成与 2026 政采/官网出处', en: '¥81.8k Hardware BOM & 2026 Procurement Sources'},
      {zh: '必选实询合计 81,774.48 元（+225.52 元备件余量 = 8.20 万控制线）· 链接与右侧截图均可点击查看', en: 'Verified total ¥81,774.48 (+¥225.52 spares = ¥82k line) · Links and screenshots are clickable'});
  },
  html() {
    return `
    <div class="ev-grid">
      <div class="ev-card">
        <h3><span>必选硬件逐项核价清单（15 项）</span><span class="ev-badge">95% 政采/官网实价</span></h3>
        <table class="ev-tbl">
          <thead>
            <tr><th>设备与型号</th><th class="num">数量×单价</th><th class="num">小计(元)</th><th>核价口径与公开出处</th></tr>
          </thead>
          <tbody>
            <tr><td>86寸大屏 · 鸿合 HD-86HS</td><td class="num">1×15,800</td><td class="num">15,800</td><td><span class="ev-tag gov">政采</span><a href="https://hljcg.hlj.gov.cn/mall-view/product/detail?aType=10&pType=1&skuId=10180187" target="_blank" rel="noopener">黑龙江政采电子卖场 (S1)</a></td></tr>
            <tr><td>录播主机 · 奥威亚 AE-A7H Pro</td><td class="num">1×23,400</td><td class="num">23,400</td><td><span class="ev-tag gov">中标</span><a href="https://ggzy.xinjiang.gov.cn/xinjiangggzy_new/jyxx/001004/001004005/20261119/11010000389228181.html" target="_blank" rel="noopener">巴音郭楞职院 2026-11 公告 (S2)</a></td></tr>
            <tr><td>4K跟踪摄像机 · 奥威亚 AX-C22DUHA</td><td class="num">2×6,980</td><td class="num">13,960</td><td><span class="ev-tag gov">中标</span>同上中标公告 (S2)</td></tr>
            <tr><td>录播流媒体软件 · 奥威亚 V2.0</td><td class="num">1×18,600</td><td class="num">18,600</td><td><span class="ev-tag gov">中标</span>同上中标公告 (S2)</td></tr>
            <tr><td>一拖二无线麦 · 得胜 G5</td><td class="num">1×1,800</td><td class="num">1,800</td><td><span class="ev-tag gov">政采</span><a href="http://www.ccgp-heilongj.gov.cn/mall-view/product/detail?aType=120&pType=1&skuId=2377684" target="_blank" rel="noopener">黑龙江政采电子卖场 (S3)</a></td></tr>
            <tr><td>吸顶拾音麦 · 锐捷 RG-MIC60</td><td class="num">2×540</td><td class="num">1,080</td><td><span class="ev-tag off">官网</span><a href="https://mall.ruijie.com.cn/h5/product/1867410497229099009" target="_blank" rel="noopener">锐捷官方商城 (S4)</a></td></tr>
            <tr><td>四合一传感器 · 建大仁科 N01-2</td><td class="num">1×564</td><td class="num">564</td><td><span class="ev-tag off">公开</span><a href="https://www.jdzj.com/jiage/5_10422055.html" target="_blank" rel="noopener">机电之家报价页 (S6)</a></td></tr>
            <tr><td>电能表/空调/继电器/网关/PoE (5项)</td><td class="num">多件合集</td><td class="num">2,472.48</td><td><span class="ev-tag off">官网</span><a href="https://shop.usr.cn/nbiot2g4g/edge-Gateway" target="_blank" rel="noopener">有人(538)</a> · <a href="https://www.waveshare.net/left_column/IoT.htm" target="_blank" rel="noopener">微雪(250.48)</a> · <a href="https://m.11467.com/product/d24554381.htm" target="_blank" rel="noopener">安科瑞(315×3)</a> · <a href="https://wiki.m.smzdm.com/p/yeg15dj/" target="_blank" rel="noopener">海康(501)</a> · <a href="https://b2b.baidu.com/slist/761c7c3e1f0e0d150d6a7620" target="_blank" rel="noopener">精讯(119×2)</a></td></tr>
            <tr><td>毫米波雷达 / 4键面板 / 利旧辅材</td><td class="num">798+300+3000</td><td class="num">4,098</td><td><span class="ev-tag est">暂估</span><a href="https://www.tp-link.com.cn/product_4035.html" target="_blank" rel="noopener">TP-LINK 雷达(S5)</a> · <a href="https://www.kensence.com/product/showproduct.php?id=242" target="_blank" rel="noopener">KENSENCE(S11)</a> · 线下辅材(占 5%)</td></tr>
            <tr class="tot"><td>必选硬件实询合计（不含 1,800 可选班牌）</td><td class="num">+225.52 备件</td><td class="num">81,774.48</td><td>约 8.18 万 → 精确闭合 8.20 万硬件控制线</td></tr>
          </tbody>
        </table>
      </div>
      <div class="ev-card">
        <h3><span>核心大件留底截图</span><span class="ev-badge warn">点击放大</span></h3>
        <div class="ev-shots">
          <button type="button" class="ev-thumb wide" data-src="./evidence/02-recording-ava.png" data-cap="截图 02｜巴音郭楞职院 2026-11 中标公告：奥威亚录播主机 23,400 / 摄像机 6,980 / 软件 18,600">
            <img src="./evidence/02-recording-ava.png" alt="奥威亚录播中标公告">
            <span>02 奥威亚录播整套 5.60 万（2026-11 中标公告）</span>
          </button>
          <button type="button" class="ev-thumb" data-src="./evidence/01-screen-hitevision.png" data-cap="截图 01｜黑龙江政采电子卖场：鸿合 HD-86HS 86寸大屏在售价 15,800 元">
            <img src="./evidence/01-screen-hitevision.png" alt="鸿合大屏政采价">
            <span>01 鸿合大屏 15,800 元</span>
          </button>
          <button type="button" class="ev-thumb" data-src="./evidence/03-mic-takstar.png" data-cap="截图 03｜黑龙江政采电子卖场：得胜 G5 一拖二无线麦 1,800 元">
            <img src="./evidence/03-mic-takstar.png" alt="得胜无线麦政采价">
            <span>03 得胜无线麦 1,800 元</span>
          </button>
          <button type="button" class="ev-thumb" data-src="./evidence/04-sensor-rs.png" data-cap="截图 04｜机电之家公开报价：建大仁科四合一传感器 564 元">
            <img src="./evidence/04-sensor-rs.png" alt="建大仁科传感器">
            <span>04 建大仁科传感 564 元</span>
          </button>
          <button type="button" class="ev-thumb" data-src="./evidence/05-gateway-usr.png" data-cap="截图 05｜有人物联网官方商城：USR-M100 边缘网关 538 元">
            <img src="./evidence/05-gateway-usr.png" alt="有人边缘网关">
            <span>05 有人边缘网关 538 元</span>
          </button>
        </div>
      </div>
    </div>`;
  },
};

// ================================================================ 12. 方案 B（40 万）拆解与公开案例参照（核查页）
const s12SchemeBEvidence = {
  title: {zh: '12 方案 B（40 万）拆解与公开案例', en: '12 Scheme B (¥400k) & Cases'},
  steps: [
    {
      zh: '这一页拆解方案 B 40 万（5 年 TCO）的测算构成，并列出 4 项高校与中学公开中标及报道案例作为市场价格区间参照。',
      en: 'Breakdown of Scheme B (¥400k 5-year TCO model) alongside 4 public university/school procurement benchmarks.',
    },
  ],
  draw(d) {
    pageHeader(d, '12', {zh: '方案 B（厂商一体机 40 万）拆解与公开案例参照', en: 'Scheme B (¥400k 5-Yr TCO) Breakdown & Public Cases'},
      {zh: '40 万 = 建设期 28 万 + 5 年厂商续费与原厂备件 12 万（立项测算模型，对标高校平台型 20–60 万公开区间）', en: '¥400k = ¥280k CAPEX + ¥120k 5-yr vendor renewals (modeled against ¥200k–600k public benchmarks)'});
  },
  html() {
    return `
    <div class="ev-grid-2">
      <div class="ev-card">
        <h3><span>40.00 万（5 年 TCO）立项测算构成</span><span class="ev-badge coral">非单一中标价</span></h3>
        <div class="ev-b-row"><span>① 厂商一体化硬件设备采购</span><b>14.50 万</b></div>
        <div class="ev-b-row"><span>② 综合施工与原厂布线调试</span><b>4.50 万</b></div>
        <div class="ev-b-row"><span>③ 厂商平台授权与专用存储</span><b>5.50 万</b></div>
        <div class="ev-b-row"><span>④ 培训实施 + 10% 储备金（0.95 + 2.55）</span><b>3.50 万</b></div>
        <div class="ev-b-row sub"><span>建设期小计（CAPEX）</span><b>28.00 万</b></div>
        <div class="ev-b-row"><span>⑤ 5 年厂商年度软件续费 + 原厂备件（2.40 万/年 × 5）</span><b>12.00 万</b></div>
        <div class="ev-b-row tot"><span>方案 B 5 年同口径 TCO 合计</span><b>40.00 万</b></div>
        <div class="ev-note">
          <b>口径坦诚说明：</b>28 万建设期对标高校带独立平台的中高端一体化方案，12 万为 5 年续费测算假设。即便仅按普通高校 <b>20 万/间</b>基础整包计算、不计续费，也已超出本项目 <b>16 万预算上限</b>。
        </div>
      </div>
      <div class="ev-card">
        <h3><span>公开市场参照案例（S15–S18）</span><span class="ev-badge warn">区间 9–60 万/间</span></h3>
        <div class="ev-case">
          <div class="ev-case-top">
            <span class="ev-case-name">上海理工大学智慧教室（CERNET 报道 · 2021）</span>
            <span class="ev-case-price">常规 20 万 · 多屏 40–60 万/间</span>
          </div>
          <div class="ev-case-meta">
            <span>厂商一体化整包，含平台与集成服务（对标高校平台型区间）</span>
            <a class="ev-link" href="https://www.cernet.edu.cn/xxh/zyyyy/zhxy/202108/t20210831_2148771.shtml" target="_blank" rel="noopener">查看原文 ↗</a>
          </div>
        </div>
        <div class="ev-case">
          <div class="ev-case-top">
            <span class="ev-case-name">苏州市职业大学·未来学习空间（2026 中标）</span>
            <span class="ev-case-price">总价 263.805 万</span>
          </div>
          <div class="ev-case-meta">
            <span>平台型智慧教室，含资源平台及 9 台录播主机（1.9 万/台）</span>
            <a class="ev-link" href="https://wap.qianlima.com/zb/detail/20261204_654220513.html" target="_blank" rel="noopener">查看公告 ↗</a>
          </div>
        </div>
        <div class="ev-case">
          <div class="ev-case-top">
            <span class="ev-case-name">武汉科技大学智慧教室项目（2026 中标）</span>
            <span class="ev-case-price">12.05 万/间（10 间 120.54 万）</span>
          </div>
          <div class="ev-case-meta">
            <span>含录播与基础平台，不含复杂多屏互动与长期年费</span>
            <a class="ev-link" href="https://xxgk.wust.edu.cn/info/2101/71912.htm" target="_blank" rel="noopener">查看公告 ↗</a>
          </div>
        </div>
        <div class="ev-case">
          <div class="ev-case-top">
            <span class="ev-case-name">乌鲁木齐第 149 中学智慧教室（2026 中标）</span>
            <span class="ev-case-price">9.16 万/间（15 间 137.44 万）</span>
          </div>
          <div class="ev-case-meta">
            <span>中小学基础集成档位，作为公开市场下限参照</span>
            <a class="ev-link" href="https://m.toutiao.com/article/7685344494485275146/" target="_blank" rel="noopener">查看汇总 ↗</a>
          </div>
        </div>
        <div class="ev-note">
          <b>结论：</b>基础型 9–20 万/间，多屏与平台型 20–60 万/间。本方案 A 用 <b>15.95 万 CAPEX / 18.70 万 5 年 TCO</b>，靠利旧复用与免年费守住性价比。
        </div>
      </div>
    </div>`;
  },
};

// ================================================================ 13. 单间三情景 & 1+N 复制曲线（双图完整页）
const s11Scaling = {
  title: {zh: '13 单间三情景与 1+N 复制曲线', en: '13 Scenarios & 1+N Scaling'},
  steps: [
    {
      zh: '这一页实话实说：看左图单间三情景（折现率 5%），哪怕在乐观情景下，只做 1 间教室五年净现值也是负的——基准是负 2.36 万、回收期 10.7 年，因为 2.45 万一次性中台对接研发费全压在了这一间头上。',
      en: 'Left chart: across conservative, base (-¥23.6k, 10.7y payback), and optimistic scenarios, 1 room alone stays negative because ¥24.5k one-time integration R&D sits on 1 room.',
    },
    {
      zh: '再看右图“1+N”批量复制双曲线：摊到第 9 间就越过盈亏平衡（+0.04 万/间，4.23 年）；复制到 20 间，每间增量降到 1.40 万，五年净赚 +0.20 万（回收期 3.78 年），八年含第 5 年更换净赚 +0.60 万。万一预算强砍三成到 11.2 万，先砍副摄、班牌、高阶看板并收缩接口，压到 11.19 万，死守四大底座。',
      en: 'Right chart: scaling to N=9 breaks even (+¥0.4k/room, 4.23y); N=20 earns +¥2k in 5 yrs (3.78y) and +¥6k in 8 yrs. A 30% cut lands cleanly at ¥111.9k ≤ ¥112k.',
    },
  ],
  draw(d, p) {
    const g = d.g;
    pageHeader(d, '13', {zh: '单间靠省电确实亏，复制到 9 间打平、20 间稳赚', en: '1 Room Loses Money; Break-Even at 9, Profit at 20'},
      {zh: '折现率 i = 5% · 2.45 万一次性中台研发费随间数 N 摊薄 · 附预算砍 30% 预案', en: 'Discount rate i = 5% · ¥24.5k R&D amortized over N rooms · 30% cut plan'});

    const kBar = ease(ramp(p, 0.02, 0.36));
    const kCurve = ease(ramp(p, 0.42, 0.85));

    // ---- LEFT CHART: Single-Room 3 Scenarios (5yr vs 8yr ΔNPV) ----
    rbox(g, 96, 196, 750, 616, 18, CARD, LINE, 2, 1);
    d.text('单间三情景 ΔNPV（ΔI₁ = 3.96 万，i = 5%）', 130, 240, {s: 25, w: 800, c: INK});

    const lx0 = 178, lx1 = 812, ly0 = 286, ly1 = 720;
    const mapSY = v => lerp(ly1, ly0, (v - (-5)) / (1 - (-5)));
    const y0 = mapSY(0);

    g.save();
    g.strokeStyle = LINE;
    g.lineWidth = 1;
    for (let v = -5; v <= 1; v++) {
      const yy = mapSY(v);
      g.beginPath(); g.moveTo(lx0, yy); g.lineTo(lx1, yy); g.stroke();
      d.text(`${v}`, lx0 - 14, yy, {s: 18, w: 600, c: v === 0 ? INK : DIM, a: 'right'});
    }
    g.strokeStyle = 'rgba(241,245,249,0.55)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(lx0, y0); g.lineTo(lx1, y0); g.stroke();
    g.restore();

    const scens = [
      ['保守（仅节电）', '0.020 万/年 · >20年', -3.87, -4.22],
      ['基准（7.5kW·2.5h）', '0.370 万/年 · 10.70年', -2.36, -1.96],
      ['乐观（10kW·3h）', '0.568 万/年 · 6.97年', -1.50, -0.68],
    ];
    scens.forEach(([nm, sub, v5, v8], i) => {
      const cx = lerp(lx0 + 106, lx1 - 106, i / 2);
      const h5 = (mapSY(v5 * kBar) - y0);
      const h8 = (mapSY(v8 * kBar) - y0);
      rbox(g, cx - 58, y0, 52, Math.max(2, h5), 4, BLUE, null, 0, 1);
      rbox(g, cx + 6, y0, 52, Math.max(2, h8), 4, '#64748B', null, 0, 1);
      if (kBar > 0.6) {
        d.text(v5.toFixed(2), cx - 32, y0 + h5 + 22, {s: 18, w: 800, c: BLUE, a: 'center'});
        d.text(v8.toFixed(2), cx + 32, y0 + h8 + 22, {s: 18, w: 700, c: DIM, a: 'center'});
      }
      d.text(sub, cx, y0 - 20, {s: 16, w: 600, c: GOLD, a: 'center'});
      d.text(nm, cx, ly1 + 36, {s: 19, w: 700, c: INK, a: 'center'});
    });
    // Legend
    rbox(g, 130, 770, 18, 14, 3, BLUE, null, 0, 1);
    d.text('5 年 ΔNPV', 156, 777, {s: 18, w: 600, c: INK});
    rbox(g, 290, 770, 18, 14, 3, '#64748B', null, 0, 1);
    d.text('8 年 ΔNPV（含第 5 年更换 0.50 万）', 316, 777, {s: 18, w: 600, c: DIM});

    // ---- RIGHT CHART: 1+N Dual Scaling Curves (5-yr & 8-yr) ----
    rbox(g, 882, 196, 942, 616, 18, CARD, LINE, 2, 1);
    d.text('1+N 批量复制：每间 ΔNPV 曲线（ΔI_N = (1.15 + 2.45/N) × 1.1）', 918, 240, {s: 25, w: 800, c: INK});

    const cx0 = 972, cx1 = 1764, cy0 = 286, cy1 = 720;
    const mapX = n => lerp(cx0, cx1, (n - 1) / 19);
    const mapY = v => lerp(cy1, cy0, (v - (-2.6)) / (0.85 - (-2.6)));
    const yZero = mapY(0);

    rbox(g, cx0, cy0, cx1 - cx0, yZero - cy0, 0, 'rgba(45,212,191,0.10)', null, 0, 1);
    rbox(g, cx0, yZero, cx1 - cx0, cy1 - yZero, 0, 'rgba(248,113,113,0.06)', null, 0, 1);
    g.save();
    g.strokeStyle = 'rgba(241,245,249,0.5)';
    g.lineWidth = 2;
    g.setLineDash([8, 6]);
    g.beginPath(); g.moveTo(cx0, yZero); g.lineTo(cx1, yZero); g.stroke();
    g.restore();

    for (const v of [-2.5, -1.5, -0.5, 0, 0.5]) {
      d.text(v === 0 ? '0' : v.toFixed(1), cx0 - 16, mapY(v), {s: 18, w: 600, c: v === 0 ? INK : DIM, a: 'right'});
    }
    for (const n of [1, 5, 9, 13, 17, 20]) {
      d.text(`N=${n}`, mapX(n), cy1 + 32, {s: 18, w: 600, c: DIM, a: 'center'});
    }

    const pv5 = 4.32947667;
    const pv8 = 6.46321276;
    const pvRep5 = 0.50 / Math.pow(1.05, 5);
    const npv5 = n => 0.37 * pv5 - (1.15 + 2.45 / n) * 1.1;
    const npv8 = n => 0.37 * pv8 - pvRep5 - (1.15 + 2.45 / n) * 1.1;
    const maxN = 1 + 19 * kCurve;

    // 8-yr dashed teal curve
    g.save();
    g.strokeStyle = TEAL;
    g.lineWidth = 3.5;
    g.setLineDash([9, 6]);
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const n = 1 + (maxN - 1) * (i / 120);
      const px = mapX(n), py = mapY(npv8(n));
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    g.restore();

    // 5-yr solid blue curve
    g.save();
    g.strokeStyle = BLUE;
    g.lineWidth = 4.5;
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const n = 1 + (maxN - 1) * (i / 120);
      const px = mapX(n), py = mapY(npv5(n));
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
    g.restore();

    const pts = [
      [1, CORAL, 'N=1 单间\n5年 -2.36 万 (10.7年)', 18, -16, 'left'],
      [9, GOLD, 'N=9 临界打平\n5年 +0.04 万 (4.23年)', 0, 52, 'center'],
      [20, TEAL, 'N=20 稳健盈利\n5年 +0.20 万 / 8年 +0.60 万', -110, 56, 'center'],
    ];
    pts.forEach(([n, col, txt, dx, dy, align]) => {
      if (maxN < n - 0.2) return;
      const px = mapX(n), py = mapY(npv5(n));
      g.save();
      g.fillStyle = col;
      g.beginPath(); g.arc(px, py, 9.5, 0, Math.PI * 2); g.fill();
      g.restore();
      txt.split('\n').forEach((ln, li) => d.text(ln, px + dx, py + dy + li * 25, {s: 20, w: 800, c: col, a: align}));
    });

    // Curve legend
    rbox(g, 920, 770, 26, 5, 2, BLUE, null, 0, 1);
    d.text('5 年 ΔNPV / 间', 956, 773, {s: 18, w: 700, c: BLUE});
    rbox(g, 1140, 770, 26, 5, 2, TEAL, null, 0, 1);
    d.text('8 年 ΔNPV / 间（含第 5 年更换，N=20 时 +0.60 万）', 1176, 773, {s: 18, w: 700, c: TEAL});

    // ---- BOTTOM STRIP: 30% Budget Cut Plan ----
    const aCut = ease(ramp(p, 0.55, 0.78));
    rbox(g, 96, 842, 1728, 134, 16, 'rgba(242,193,78,0.12)', GOLD, 2.5, aCut);
    d.text('预算强砍 30% 预案（上限 11.20 万 → 实压至 11.19 万）', 136, 886, {s: 26, w: 800, c: GOLD, alpha: aCut});
    d.text('先砍四项：学生副摄（改固定广角）、门口电子班牌、看板高阶分析并收缩外接接口（转二期）    |    绝不动四大底座：86 寸大屏 · 边缘网关 · 标准布线 · 1 年运维',
      136, 936, {s: 21, w: 500, c: INK, alpha: aCut});
  },
};

// ================================================================ 14. 课程与嘉宾启发：四条核心工程细节（独立页）
const s12Insights = {
  title: {zh: '14 嘉宾启发与四条工程细节', en: '14 Guest Insights & 4 Pillars'},
  steps: [
    {
      zh: '回头看整个方案，核心在四条结合课程与嘉宾案例的工程细节：第一，借胡敏雁老师“秤信宝”和柳玉甜老师刷卡痛点，做课表自动加讲台 4 键防呆；第二，借柳玉甜老师“丁谓修宫”和胡敏雁老师农批利旧思路，旧设备全复用、规则存在教室本地网关、数据留在校内。',
      en: 'First two pillars: inspired by Hu Minyan & Liu Yutian, schedule automation + 4-key podium removes teacher friction; Ding Wei reuse + local edge gateway keeps working gear and campus data intact.',
    },
    {
      zh: '第三，直击 120 万智慧校园半年闲置反例，把监测、告警、处理、复盘串成自动流程，帮电教老师一年省下 120 小时人工巡检；第四，按沈迪科老师样板间和李卓老师 Know-how 沉淀思路，首间验收同步交齐点位图、开放协议表、压测清单和一页“三分钟排障卡”，全校扩建直接照抄。',
      en: 'Last two pillars: auto alerts save 120h/yr to avoid abandonment; inspired by Shen Dike & Li Zhuo, we deliver a complete campus-wide replication kit including a 3-min troubleshooting card.',
    },
  ],
  draw(d, p) {
    const g = d.g;
    pageHeader(d, '14', {zh: '课程与嘉宾启发：四条核心工程细节沉淀全校“1+N”标准包', en: 'Course & Guest Insights: 4 Pillars for Campus Replication'},
      {zh: '把课堂案例变成工程规则：省心、利旧、自报修、能直接照抄', en: 'Turning class lessons into concrete engineering deliverables'});

    const cards = [
      {
        n: '01', col: BLUE, t0: 0.04,
        title: '课表自动 + 物理面板防呆',
        src: '启发：胡敏雁「秤信宝」+ 柳玉甜刷卡痛点',
        body: '不让老师每节课刷卡或点确认；讲台 4 键实体面板仅用于提前开课与故障接管，上手即用。',
      },
      {
        n: '02', col: TEAL, t0: 0.16,
        title: '丁谓修宫利旧 + 本地边缘架构',
        src: '启发：柳玉甜「丁谓修宫」+ 胡敏雁农批利旧',
        body: '旧空调、功放与校园光纤全复用；控制规则存在教室本地网关，业务数据汇聚校内既有平台。',
      },
      {
        n: '03', col: GOLD, t0: 0.44,
        title: '监测—告警—处理—复盘自动流转',
        src: '启发：直击 120 万智慧校园 6 个月闲置反例',
        body: '10 秒心跳检测 + 异常能耗直推电教老师企微/钉钉，每年释放约 120 小时人工巡检工时。',
      },
      {
        n: '04', col: PURPLE, t0: 0.56,
        title: '交付全校 1+N 可复制标准包',
        src: '启发：沈迪科样板间 + 李卓 Know-how 沉淀',
        body: '首间验收同步交齐点位图、开放协议表、压测清单与一页“3 分钟故障排查卡”，扩建直接照抄。',
      },
    ];

    cards.forEach((c, i) => {
      const colIdx = i % 2, rowIdx = Math.floor(i / 2);
      const x = 96 + colIdx * 884;
      const y = 216 + rowIdx * 388;
      const a = ease(ramp(p, c.t0, c.t0 + 0.18));
      rbox(g, x, y, 844, 348, 20, CARD, c.col, 2.5, a);
      rbox(g, x, y, 14, 348, 7, c.col, null, 0, a);
      d.text(c.n, x + 44, y + 66, {s: 48, w: 800, c: c.col, alpha: a});
      d.text(c.title, x + 128, y + 66, {s: 34, w: 800, c: INK, alpha: a});
      rbox(g, x + 44, y + 114, 756, 52, 10, 'rgba(30,41,59,0.9)', c.col, 1.5, a);
      d.text(c.src, x + 66, y + 140, {s: 23, w: 700, c: c.col, alpha: a});
      // Wrap body into two clean lines
      const mid = Math.ceil(c.body.length / 2);
      const splitAt = c.body.indexOf('；') > 0 ? c.body.indexOf('；') + 1 : c.body.indexOf('，', mid - 6) + 1;
      const l1 = splitAt > 0 ? c.body.slice(0, splitAt) : c.body;
      const l2 = splitAt > 0 ? c.body.slice(splitAt) : '';
      d.text(l1, x + 44, y + 224, {s: 25, w: 500, c: INK, alpha: a});
      if (l2) d.text(l2, x + 44, y + 272, {s: 25, w: 500, c: INK, alpha: a});
    });
  },
};

// ================================================================ 15. 1→20 矩阵展开与一句话收尾
const s13Closing3D = {
  title: {zh: '15 一句话收尾（1→20 展开）', en: '15 Closing & 1→20 Matrix'},
  steps: [
    {
      zh: '看左边的 1 间样板间展开成全校 20 间标准教室：金色是首间示范间，蓝色是 2 到 9 间摊薄研发费，绿色是 10 到 20 间稳健盈利复制。',
      en: 'Watch 1 gold pilot expand into 20 standard classrooms: blue marks the break-even ramp (N=2–9), teal marks profitable scale (N=10–20).',
    },
    {
      zh: '最后用一句话收尾：这个项目不是为了把 16 万花完，而是用 15.95 万克制投入、45 天按期交工和 100% 不断课底线，把一间老教室变成全校能验收、好维护、能直接照抄的标准模板。谢谢各位老师，欢迎提问！',
      en: 'Closing: not spending ¥160k for its own sake, but turning ¥159.5k, 45 days, and 100% classroom uptime into a campus-wide template. Thank you—questions welcome!',
    },
  ],
  setup(g, {THREE}) {
    const im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.36),
      mat(THREE, 0xffffff, {roughness: 0.25}),
      20
    );
    g.add(im);
    this.im = im;
    this.tmp = {m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), v: new THREE.Vector3(), c: new THREE.Color()};
    for (let i = 0; i < 20; i++) {
      im.setColorAt(i, new THREE.Color(i === 0 ? 0xf2c14e : 0x2dd4bf));
    }
  },
  update(p, {clock}) {
    const k = ease(ramp(p, 0.08, 0.65));
    const {m, q, s, v, c} = this.tmp;
    for (let i = 0; i < 20; i++) {
      const col = i % 5 - 2;
      const row = Math.floor(i / 5) - 1.5;
      const tx = col * 0.62, tz = row * 0.54;
      const ty = Math.sin(clock * 1.8 + i * 0.45) * 0.05 * k;
      v.set(lerp(0, tx, k), ty, lerp(0, tz, k));
      const sc = i === 0 ? lerp(1.5, 1.05, k) : lerp(0.01, 1.0, clamp((k - i * 0.025) / 0.35));
      m.compose(v, q.identity(), s.set(sc, sc, sc));
      this.im.setMatrixAt(i, m);
      c.set(i === 0 ? 0xf2c14e : i < 9 ? 0x60a5fa : 0x2dd4bf);
      this.im.setColorAt(i, c);
    }
    this.im.instanceMatrix.needsUpdate = true;
    this.im.instanceColor.needsUpdate = true;
    this.im.rotation.y = clock * 0.22;
  },
  cam: p => ({az: 0.5, el: lerp(0.45, 0.72, ease(ramp(p, 0.08, 0.65))), d: lerp(4.8, 6.2, ease(ramp(p, 0.08, 0.65))), shift: -0.22}),
  draw(d, p) {
    const a1 = ease(ramp(p, 0.02, 0.25));
    const a2 = ease(ramp(p, 0.45, 0.72));
    pageHeader(d, '15', {zh: '一句话总结：从 1 间示范间复制到全校 20 间', en: 'Closing: From 1 Pilot to 20 Campus Classrooms'},
      {zh: '金色 = 首间样板 · 蓝色 = N=2–9 摊薄研发打平 · 绿色 = N=10–20 稳健盈利', en: 'Gold = Pilot · Blue = Break-even ramp (2–9) · Teal = Profitable scale (10–20)'});

    rbox(d.g, 920, 214, 904, 240, 20, 'rgba(242,193,78,0.12)', GOLD, 3, a1);
    d.text({zh: '不是把 16 万花完，', en: 'Not spending ¥160k for its own sake,'}, 964, 286, {s: 44, w: 800, c: INK, alpha: a1});
    d.text({zh: '而是把 16 万变成全校能直接照抄的模板。', en: 'but turning it into a campus-wide template.'}, 964, 366, {s: 40, w: 800, c: GOLD, alpha: a1});

    const tiles = [
      ['15.95 万', '克制投入（政采实价）', TEAL],
      ['45 天', '暑期按期交付', BLUE],
      ['100%', '不断课物理兜底', CORAL],
      ['N = 20', '批量复制稳健盈利', GOLD],
    ];
    tiles.forEach(([num, sub, col], i) => {
      const tx = 920 + (i % 2) * 464;
      const ty = 492 + Math.floor(i / 2) * 182;
      rbox(d.g, tx, ty, 440, 154, 16, CARD, col, 2.5, a2);
      d.text(num, tx + 32, ty + 62, {s: 52, w: 800, c: col, alpha: a2});
      d.text(sub, tx + 32, ty + 118, {s: 23, w: 600, c: INK, alpha: a2});
    });

    rbox(d.g, 920, 868, 904, 102, 16, CARD, LINE, 2, a2);
    d.text({zh: '感谢各位老师聆听 · 欢迎批评指正与提问（已备 5 题高频 Q&A 应答卡）',
      en: 'Thank you · Questions welcome (5 Q&A cards ready)'},
      1372, 919, {s: 25, w: 700, c: INK, a: 'center', alpha: a2});
  },
};

export const scenes = [
  s01Cover,
  s02Classroom3D,
  s03Scope,
  s04Fallback,
  s05Arch3D,
  s06Degrade,
  s07Stakeholders,
  s08Gantt,
  s09Quality,
  s10TCO,
  s11BomEvidence,
  s12SchemeBEvidence,
  s11Scaling,
  s12Insights,
  s13Closing3D,
];

export const i18n = {
  title: {zh: '老教室智慧改造方案 · 手机遥控交互演示', en: 'Smart Classroom 1+N · Scroll Remote Deck'},
  h1: {zh: '老教室智慧改造方案（1+N 样板间）', en: 'Smart Classroom Retrofit (1+N Pilot)'},
  sub: {
    zh: '15.95 万预算、暑假 45 天交工、100% 不断课。13 页与 PPT 逐页对应，手机往下滑就是提词器和遥控器，大屏 3D 模型和图表实时跟着动。',
    en: '¥159.5k budget, 45 summer days, 100% uptime. 15 scenes (13 aligned with PPT + 2 verifiable pricing/case pages); scroll on your phone to drive the 3D & 2D stage live.',
  },
  howto: {
    zh: '<div><kbd>滚动</kbd> 边念讲稿边推进动画，往回滑倒放</div><div><kbd>拖动</kbd> 旋转 3D 教室和五层架构，双指缩放</div><div><kbd>放映</kbd> 点右上角生成手机控制链接和大屏放映链接</div><div><kbd>没网备用</kbd> 现场没网直接切回本地 PPT 汇报</div>',
    en: '<div><kbd>Scroll</kbd> Advance narration & animations; scroll back to rewind</div><div><kbd>Drag</kbd> Orbit 3D classroom & 5-layer stack; pinch to zoom</div><div><kbd>Present</kbd> Top right to generate phone control & projector links</div><div><kbd>Offline</kbd> Switch to local PPTX backup if no Wi-Fi</div>',
  },
  end: {zh: '汇报到此结束 · 欢迎各位老师提问', en: 'End of presentation · Questions welcome'},
};
