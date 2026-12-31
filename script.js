import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const canvas = document.getElementById('scene');
const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');
const musicLabel = document.getElementById('musicLabel');
const wishesLayer = document.getElementById('wishes-layer');

const shakeBtn = document.getElementById('shakeBtn');
const bambooTube = document.getElementById('bambooTube');
const luckyStick = document.getElementById('luckyStick');
const fortuneCard = document.getElementById('fortuneCard');
const closeCardBtn = document.getElementById('closeCardBtn');

const fortunes2027 = new Array(
    {
        level: "ĐẠI CÁT • TÀI LỘC",
        title: "QUẺ SỐ 01: KIM NGỌC MÃN ĐƯỜNG",
        poem: "“Xuân về hoa nở rợp trời mây,<br>Tài lộc tự nhiên gõ cửa ngay.”",
        advice: "Năm Đinh Mùi 2027 tiền bạc hanh thông, đầu tư sinh lời, cơ hội thăng tiến mở rộng rực rỡ."
    },
    {
        level: "THƯỢNG CÁT • CÔNG DANH",
        title: "QUẺ SỐ 08: CÁ CHÉP HÓA RỒNG",
        poem: "“Vượt sóng vươn mình đón gió đông,<br>Công danh rạng rỡ thỏa tang bồng.”",
        advice: "Mọi dự định học tập, thi cử hay sự nghiệp đều đạt bước ngoặt lớn, có quý nhân nâng đỡ."
    },
    {
        level: "ĐẠI CÁT • TÌNH DUYÊN",
        title: "QUẺ SỐ 16: ĐÀO HOA NỞ RỘ",
        poem: "“Gió xuân khẽ lay cành đào thắm,<br>Duyên lành gặp gỡ trọn tình thâm.”",
        advice: "Người độc thân dễ gặp ý trung nhân như ý, gia đạo êm ấm, niềm vui ngập tràn suốt bốn mùa."
    },
    {
        level: "THƯỢNG CÁT • BÌNH AN",
        title: "QUẺ SỐ 27: VẠN SỰ HANH THÔNG",
        poem: "“Nắng ấm chan hòa khắp thế gian,<br>Tâm an trí sáng phúc bình an.”",
        advice: "Sức khỏe dồi dào, tinh thần lạc quan, mọi khó khăn cũ đều hóa giải nhẹ nhàng trong năm mới."
    },
    {
        level: "ĐẠI CÁT • PHÚ QUÝ",
        title: "QUẺ SỐ 68: LỘC TẤN VINH HOA",
        poem: "“Mưa thuận gió hòa cây đơm trái,<br>Phúc lộc song toàn rạng tương lai.”",
        advice: "Vận may bất ngờ ghé thăm vào giữa năm, làm ăn phát đạt, tiền vào như nước sông Đà."
    },
    {
        level: "THƯỢNG CÁT • MAY MẮN",
        title: "QUẺ SỐ 88: CÁT TƯỜNG NHƯ Ý",
        poem: "“Pháo nổ giao thừa vang khắp chốn,<br>Cầu gì được nấy vạn điều may.”",
        advice: "Một năm tràn đầy năng lượng tích cực, đi xa gặp bạn hiền, ở nhà gặp lộc lớn."
    }
);

const allWishes = new Array(
    "Một Năm Mới Bình An", "An Khang Thịnh Vượng", "Vạn Sự Như Ý",
    "Tấn Tài Tấn Lộc", "Sức Khỏe Dồi Dào", "Tiền Vào Như Nước",
    "Công Thành Danh Toại", "Gia Đình Hạnh Phúc", "Xuân Sang Phú Quý",
    "Mã Đáo Thành Công", "Cát Tường Như Ý", "Phúc Lộc Thọ Toàn",
    "Học Hành Tấn Tới", "Tình Duyên Viên Mãn", "Sự Nghiệp Thăng Hoa",
    "Lộc Biếc Mai Vàng", "Bình An May Mắn", "Tỷ Sự Như Mơ",
    "Triệu Điều Bất Ngờ", "Chúc Mừng Năm Mới 2027"
);

let wishQueue = new Array();
function getNextUniqueWish() {
    if (wishQueue.length === 0) {
        wishQueue = allWishes.slice();
        for (let i = wishQueue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = wishQueue.at(i);
            wishQueue.splice(i, 1, wishQueue.at(j));
            wishQueue.splice(j, 1, temp);
        }
    }
    return wishQueue.pop();
}

/* ---------- 1. ÂM THANH NHẠC MP3, TIẾNG XÓC XĂM & TIẾNG PHÁO ---------- */
let ac = null, sfxBus = null, noiseBuf = null;
let isSoundOn = false, userMuted = false;

function initAudioContext() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    sfxBus = ac.createGain();
    sfxBus.gain.value = 0.75;
    sfxBus.connect(ac.destination);

    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.3, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
        d.set(new Float32Array(new Array((Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.3))), i);
    }
}

function startAudioAuto() {
    if (userMuted || isSoundOn) return;
    initAudioContext();
    if (ac.state === 'suspended') ac.resume();

    bgMusic.volume = 0.75;
    bgMusic.play().then(() => {
        isSoundOn = true;
        musicBtn.classList.add('on');
        musicLabel.textContent = "Đang phát nhạc (Bấm để tắt)";
    }).catch(() => {
        musicLabel.textContent = "🔊 Chạm để bật nhạc";
    });
}

window.addEventListener('load', startAudioAuto);
new Array('pointerdown', 'keydown').forEach(evt => {
    window.addEventListener(evt, (e) => {
        if (!musicBtn.contains(e.target) && !userMuted && !isSoundOn) {
            startAudioAuto();
        }
    });
});

musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudioContext();
    if (isSoundOn) {
        bgMusic.pause();
        isSoundOn = false;
        userMuted = true;
        musicBtn.classList.remove('on');
        musicLabel.textContent = "🔇 Đã tắt nhạc (Bấm để bật)";
    } else {
        userMuted = false;
        if (ac.state === 'suspended') ac.resume();
        bgMusic.volume = 0.75;
        bgMusic.play().then(() => {
            isSoundOn = true;
            musicBtn.classList.add('on');
            musicLabel.textContent = "Đang phát nhạc (Bấm để tắt)";
        }).catch(() => {
            isSoundOn = true;
            musicBtn.classList.add('on');
            musicLabel.textContent = "💥 Đã bật tiếng pháo";
        });
    }
});

function playShakeWoodSound() {
    if (!ac) initAudioContext();
    if (ac.state === 'suspended') ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340 + Math.random() * 180, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, ac.currentTime + 0.06);
    gain.gain.setValueAtTime(0.35, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    osc.stop(ac.currentTime + 0.065);
}

function boom() {
    if (!isSoundOn || !ac) return;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(600, ac.currentTime);
    lp.frequency.exponentialRampToValueAtTime(75, ac.currentTime + 1.2);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.85, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + 1.2);
    src.connect(lp);
    lp.connect(g);
    g.connect(sfxBus);
    src.start();
}

/* ---------- 2. LOGIC LẮC ỐNG GIEO QUẺ ---------- */
let isShaking = false;

function triggerShakeFortune(e) {
    if (e) e.stopPropagation();
    if (isShaking) return;
    if (!userMuted && !isSoundOn) startAudioAuto();

    isShaking = true;
    shakeBtn.disabled = true;
    shakeBtn.textContent = "🎋 Đang lắc quẻ...";
    fortuneCard.classList.add('hidden');
    luckyStick.classList.remove('pop-out');
    bambooTube.classList.add('shaking');

    const soundInterval = setInterval(playShakeWoodSound, 120);

    setTimeout(() => {
        clearInterval(soundInterval);
        bambooTube.classList.remove('shaking');
        luckyStick.classList.add('pop-out');

        const picked = fortunes2027.at(Math.floor(Math.random() * fortunes2027.length));
        document.getElementById('luckLevel').textContent = picked.level;
        document.getElementById('luckTitle').textContent = picked.title;
        document.getElementById('luckPoem').innerHTML = picked.poem;
        document.getElementById('luckAdvice').textContent = picked.advice;

        fortuneCard.classList.remove('hidden');
        shakeBtn.disabled = false;
        shakeBtn.textContent = "🔄 Lắc Lại Quẻ Khác";
        isShaking = false;

        launch(-11, 17, -4);
        setTimeout(() => launch(0, 20, -5), 220);
        setTimeout(() => launch(11, 17, -4), 440);
    }, 1250);
}

shakeBtn.addEventListener('click', triggerShakeFortune);
bambooTube.addEventListener('click', triggerShakeFortune);
closeCardBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fortuneCard.classList.add('hidden');
    luckyStick.classList.remove('pop-out');
});

/* ---------- 3. THREE.JS 3D + ORBITCONTROLS + REFLECTOR ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x16070a, 0.01);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(0, 9.5, 36);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 8.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 16;
controls.maxDistance = 60;
controls.maxPolarAngle = Math.PI * 0.49;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.45;

let resumeRotateTimer = null;
controls.addEventListener('start', () => {
    controls.autoRotate = false;
    clearTimeout(resumeRotateTimer);
});
controls.addEventListener('end', () => {
    resumeRotateTimer = setTimeout(() => { controls.autoRotate = true; }, 2000);
});

/* ---------- 4. TEXTURES NGHỆ THUẬT ---------- */
function gradientSky() {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 512;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#020209');
    g.addColorStop(0.45, '#120514');
    g.addColorStop(0.78, '#3b0f13');
    g.addColorStop(1, '#6e2210');
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
return t;
}
scene.background = gradientSky();
function glowTexture(inner, mid, outer) {
const c = document.createElement('canvas');
c.width = c.height = 128;
const x = c.getContext('2d');
const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, outer);
x.fillStyle = g; x.fillRect(0, 0, 128, 128);
const t = new THREE.CanvasTexture(c);
t.colorSpace = THREE.SRGBColorSpace;
return t;
}
function flowerTexture() {
const c = document.createElement('canvas');
c.width = c.height = 128;
const x = c.getContext('2d');
x.translate(64, 64);
for (let i = 0; i < 5; i++) {
x.save();
x.rotate((i * Math.PI * 2) / 5);
const g = x.createRadialGradient(0, -12, 2, 0, -34, 34);
g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#fff6f8'); g.addColorStop(1, '#ffb3c8');
x.fillStyle = g;
x.beginPath(); x.ellipse(0, -33, 22, 31, 0, 0, Math.PI * 2); x.fill();
x.restore();
}
x.fillStyle = '#ffd24a';
x.beginPath(); x.arc(0, 0, 9, 0, Math.PI * 2); x.fill();
const t = new THREE.CanvasTexture(c);
t.colorSpace = THREE.SRGBColorSpace;
return t;
}
function petalTexture() {
const c = document.createElement('canvas');
c.width = c.height = 64;
const x = c.getContext('2d');
const g = x.createLinearGradient(0, 10, 0, 54);
g.addColorStop(0, '#ffe3ea'); g.addColorStop(1, '#f28aa6');
x.fillStyle = g;
x.beginPath(); x.ellipse(32, 32, 14, 26, 0.4, 0, Math.PI * 2); x.fill();
const t = new THREE.CanvasTexture(c);
t.colorSpace = THREE.SRGBColorSpace;
return t;
}
const flowerTex = flowerTexture();
const petalTex = petalTexture();
const glowTex = glowTexture('rgba(255,255,255,1)', 'rgba(255,220,140,0.55)', 'rgba(255,160,60,0)');
const haloTex = glowTexture('rgba(255,190,80,0.9)', 'rgba(255,120,40,0.25)', 'rgba(255,80,20,0)');
/* ---------- 5. SAO TRỜI, TRĂNG RẰM & MẶT GƯƠNG HỒ REFLECTOR ---------- */
{
const n = 950, p = new Float32Array(n * 3);
for (let i = 0; i < n; i++) {
const a = Math.random() * Math.PI * 2, u = Math.random() * 0.9 + 0.1, r = 155;
p.set(new Float32Array(new Array(
Math.cos(a) * r * Math.sqrt(1 - u * u),
u * 95 + 12,
Math.sin(a) * r * Math.sqrt(1 - u * u) - 20
)), i * 3);
}
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.BufferAttribute(p, 3));
scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff1d6, size: 0.75, transparent: true, opacity: 0.8, depthWrite: false })));
}
const moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({
map: glowTexture('rgba(255,250,220,1)', 'rgba(255,215,130,0.45)', 'rgba(255,150,50,0)'),
transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
}));
moonSprite.scale.set(20, 20, 1);
moonSprite.position.set(-15, 22, -38);
scene.add(moonSprite);
const water = new Reflector(new THREE.CircleGeometry(170, 72), {
clipBias: 0.003,
textureWidth: 1024,
textureHeight: 1024,
color: 0x45322c
});
water.rotation.x = -Math.PI / 2;
scene.add(water);
const pool = new THREE.Mesh(
new THREE.PlaneGeometry(32, 32),
new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })
);
pool.rotation.x = -Math.PI / 2;
pool.position.y = 0.04;
scene.add(pool);
const waterLanterns = new Array();
for (let i = 0; i < 40; i++) {
const angle = Math.random() * Math.PI * 2, dist = 12 + Math.random() * 18;
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: glowTex, color: i % 2 === 0 ? 0xffd34d : 0xff7043,
transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.scale.set(1.0, 1.0, 1);
sp.position.set(Math.cos(angle) * dist, 0.15, Math.sin(angle) * dist);
scene.add(sp);
waterLanterns.push({ sp, angle, dist, speed: 0.015 + Math.random() * 0.02, phase: Math.random() * 6 });
}
/* ---------- 6. THÁP RÙA 3D HẠT SÁNG LẤP LÁNH ---------- */
const towerGroup = new THREE.Group();
scene.add(towerGroup);
let towerShaderMat;
{
const pos = new Array(), col = new Array(), seed = new Array();
const gold1 = new THREE.Color('#ffd34d'), gold2 = new THREE.Color('#ff9800'), redRoof = new THREE.Color('#ff3d00'), white = new THREE.Color('#fff8e1');
const add = (x, y, z, c) => {
pos.push(x, y, z);
const cc = c.clone().lerp(white, Math.random() * 0.25);
col.push(cc.r, cc.g, cc.b);
seed.push(Math.random() * 100);
};
const addBox = (w, h, d, yBot, count) => {
for (let i = 0; i < count; i++) {
const face = Math.floor(Math.random() * 4), y = yBot + Math.random() * h;
let x = (Math.random() - 0.5) * w, z = (Math.random() - 0.5) * d;
if (face === 0) z = d / 2; else if (face === 1) z = -d / 2;
else if (face === 2) x = w / 2; else x = -w / 2;
const isEdge = Math.abs(Math.abs(x) - w / 2) < 0.25 && Math.abs(Math.abs(z) - d / 2) < 0.25;
add(x, y, z, isEdge ? white : (Math.random() < 0.5 ? gold1 : gold2));
}
};
const addCurvedRoof = (w, d, yBase, h, count) => {
for (let i = 0; i < count; i++) {
const u = (Math.random() - 0.5) * 2, v = (Math.random() - 0.5) * 2;
const dist = Math.max(Math.abs(u), Math.abs(v));
const lift = Math.pow(Math.abs(u * v), 1.5) * 0.45;
add(u * (w / 2), yBase + (1 - dist) * h + lift, v * (d / 2), dist > 0.85 ? redRoof : gold1);
}
};
const green1 = new THREE.Color('#1b5e20'), green2 = new THREE.Color('#4caf50');
for (let i = 0; i < 1500; i++) {
const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 8.2;
add(Math.cos(a) * r * 1.3, Math.cos((r / 8.2) * (Math.PI / 2)) * 1.1, Math.sin(a) * r * 0.9, Math.random() > 0.3 ? green1 : green2);
}
addBox(6.8, 0.9, 5.0, 0.9, 600);
addBox(6.0, 2.8, 4.4, 1.8, 1500); addCurvedRoof(7.2, 5.4, 4.6, 0.85, 850);
addBox(4.6, 2.4, 3.3, 5.3, 1200); addCurvedRoof(5.6, 4.1, 7.7, 0.75, 700);
addBox(3.3, 1.9, 2.4, 8.3, 900);  addCurvedRoof(4.1, 3.0, 10.2, 0.65, 550);
for (let i = 0; i < 240; i++) {
const y = 10.8 + Math.random() * 1.8, r = (1 - (y - 10.8) / 1.8) * 0.45, a = Math.random() * Math.PI * 2;
add(Math.cos(a) * r, y, Math.sin(a) * r, white);
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
geo.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
towerShaderMat = new THREE.ShaderMaterial({
uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
vertexShader: "attribute float aSeed; attribute vec3 aCol; varying vec3 vC; varying float vT; uniform float uTime; uniform float uPx; void main() { vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = 0.65 + 0.35 * sin(uTime * 2.5 + aSeed * 3.1); vT = tw; gl_PointSize = uPx * (3.6 * tw + 1.4) * (38.0 / -mv.z); gl_Position = projectionMatrix * mv; }",
fragmentShader: "varying vec3 vC; varying float vT; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; float a = pow(smoothstep(0.5, 0.0, r), 1.5); gl_FragColor = vec4(vC * (1.15 + 0.45 * vT), a * vT); }",
transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
});
towerGroup.add(new THREE.Points(geo, towerShaderMat));
const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff2b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
star.scale.set(2.2, 2.2, 1);
star.position.set(0, 12.8, 0);
towerGroup.add(star);
}
/* ---------- 7. CÀNH ĐÀO & MAI 5 CÁNH CHÂN THẬT DẠT HAI BÊN BỜ HỒ ---------- */
const blossomGroup = new THREE.Group();
scene.add(blossomGroup);
const blooms = new Array();
const peachTints = new Array('#ffffff', '#ffd6e2', '#ffb8cc', '#ff9fbd', '#ffc4d6');
const apricotTints = new Array('#fff59d', '#ffea00', '#ffd600', '#ffab00');
function addPeachBranch(points, nFlowers, thick, isPeach = true) {
const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.at(0), p.at(1), p.at(2))));
blossomGroup.add(new THREE.Mesh(
new THREE.TubeGeometry(curve, 90, thick, 7, false),
new THREE.MeshBasicMaterial({ color: 0x2e150e })
));
const paletteTints = isPeach ? peachTints : apricotTints;
for (let i = 0; i < nFlowers; i++) {
const p = curve.getPointAt(Math.random());
const s = new THREE.Sprite(new THREE.SpriteMaterial({
map: flowerTex,
color: new THREE.Color(paletteTints.at((Math.random() * paletteTints.length) | 0)),
transparent: true, depthWrite: false, alphaTest: 0.05
}));
s.position.copy(p).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2));
const k = 0.78 + Math.random() * 0.52;
s.scale.set(k, k, 1);
s.material.rotation = Math.random() * Math.PI * 2;
s.userData.base = k;
blossomGroup.add(s);
blooms.push(s);
}
}
addPeachBranch(new Array(new Array(-26, -0.5, 4), new Array(-20, 2.5, 5.5), new Array(-15.5, 6.5, 4.5), new Array(-12.5, 10, 3)), 42, 0.11, true);
addPeachBranch(new Array(new Array(-18, 6.5, 4.5), new Array(-20.5, 9.5, 6.5), new Array(-23, 13.5, 6.5)), 22, 0.08, true);
addPeachBranch(new Array(new Array(-27, 17.5, 1.5), new Array(-21, 15.5, 3.5), new Array(-15, 16.5, 2.5), new Array(-11, 19.5, 1)), 20, 0.09, true);
addPeachBranch(new Array(new Array(27, -0.5, 4), new Array(21, 3, 5.5), new Array(17, 7.5, 4.5), new Array(14, 11.5, 3)), 42, 0.11, false);
addPeachBranch(new Array(new Array(19, 8.5, 4.5), new Array(22, 11.5, 6), new Array(25, 14.5, 6.5)), 20, 0.08, false);
addPeachBranch(new Array(new Array(27, 17.5, 1.5), new Array(21, 15, 3), new Array(16, 16.5, 2.5), new Array(12, 19.5, 1)), 18, 0.09, false);
for (let i = 0; i < 12; i++) {
const angle = (i / 12) * Math.PI * 2;
if (Math.abs(Math.sin(angle)) > 0.75) continue;
const r = 28, bx = Math.cos(angle) * r, bz = Math.sin(angle) * r;
const dirX = -Math.cos(angle), dirZ = -Math.sin(angle);
addPeachBranch(new Array(
new Array(bx, -0.5, bz),
new Array(bx + dirX * 2.5, 3.2, bz + dirZ * 2.5),
new Array(bx + dirX * 5.0, 6.8, bz + dirZ * 5.0),
new Array(bx + dirX * 7.2, 9.5, bz + dirZ * 7.2)
), 24, 0.09, i % 2 === 0);
}
// Cầu Thê Húc đỏ rực bên góc phải
{
const bridgeMat = new THREE.MeshBasicMaterial({ color: 0xd3151b });
const goldMat = new THREE.MeshBasicMaterial({ color: 0xffd34d });
for (let i = 0; i <= 18; i++) {
const t = i / 18, x = 11 + t * 15, y = Math.sin(t * Math.PI) * 2.5 + 0.3, z = -6 + Math.sin(t * Math.PI) * 2;
const plank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 1.8), bridgeMat);
plank.position.set(x, y, z);
plank.rotation.z = Math.cos(t * Math.PI) * 0.3;
scene.add(plank);
if (i % 2 === 0) {
for (const s of new Array(-0.8, 0.8)) {
const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), bridgeMat);
post.position.set(x, y + 0.45, z + s);
scene.add(post);
const top = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), goldMat);
top.position.set(x, y + 0.95, z + s);
scene.add(top);
}
}
}
}
/* ---------- 8. MƯA CÁNH HOA RƠI & ĐÈN LỒNG ĐỎ ---------- */
const PETALS = 300;
const petalPos = new Float32Array(PETALS * 3);
const petalMeta = new Array();
function resetPetal(i, anywhere) {
const m = petalMeta.at(i);
m.x = (Math.random() - 0.5) * 65;
m.y = anywhere ? Math.random() * 26 : 24 + Math.random() * 5;
m.z = (Math.random() - 0.5) * 50;
}
for (let i = 0; i < PETALS; i++) {
petalMeta.push({ x: 0, y: 0, z: 0, ph: Math.random() * 10, sp: 0.85 + Math.random() * 1.2, sw: 0.5 + Math.random() * 0.8 });
resetPetal(i, true);
}
const petalGeo = new THREE.BufferGeometry();
petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
scene.add(new THREE.Points(petalGeo, new THREE.PointsMaterial({
map: petalTex, size: 0.58, transparent: true, alphaTest: 0.04, depthWrite: false, color: 0xffffff
})));
const lanterns = new Array();
new Array(
new Array(-12.5, 0.5, 0.95, 16.8), new Array(-7.2, -1.8, 0.72, 18.2),
new Array(7.6, -1.2, 0.78, 17.4), new Array(12.8, 1.0, 1.0, 16.2),
new Array(-17.5, -3.5, 1.05, 15.6), new Array(17.8, -4.2, 1.05, 15.2)
).forEach((item, i) => {
const x = item.at(0), z = item.at(1), s = item.at(2), yc = item.at(3);
const pivot = new THREE.Group();
pivot.position.set(x, 23, z);
scene.add(pivot);
const len = 23 - yc - 0.9 * s;
const string = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 4), new THREE.MeshBasicMaterial({ color: 0x6b4b1a }));
string.position.y = -len / 2;
pivot.add(string);
const lan = new THREE.Group();
lan.position.y = -(23 - yc);
pivot.add(lan);
const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: 0xd3151b }));
body.scale.set(0.75 * s, 0.95 * s, 0.75 * s);
lan.add(body);
new Array(0.92, -0.92).forEach(k => {
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75 * s, 0.035 * s, 6, 28), new THREE.MeshBasicMaterial({ color: 0xe9b949 }));
ring.rotation.x = Math.PI / 2;
ring.position.y = k * 0.95 * s;
lan.add(ring);
});
const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.14 * s, 0.7 * s, 6), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
tassel.position.y = -1.05 * s;
lan.add(tassel);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xff5a2a, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending }));
glow.scale.set(4.5 * s, 4.5 * s, 1);
lan.add(glow);
lanterns.push({ pivot, phase: i * 1.7 });
});
/* ---------- 9. PHÁO HOA VẬT LÝ NHƯ THẬT (5 HÌNH DÁNG + VỆT ĐUÔI + LẤP LÁNH) ---------- */
const palette = new Array(0xffd34d, 0xff3b3b, 0xff80ab, 0xffffff, 0xff9100, 0x00e5ff, 0x76ff03, 0xe040fb);
const rockets = new Array();
const bursts = new Array();
function spawnWishText(pos3D, colorHex) {
const v = pos3D.clone().project(camera);
const screenX = (v.x * 0.5 + 0.5) * window.innerWidth;
const screenY = (-(v.y * 0.5) + 0.5) * window.innerHeight;
const el = document.createElement('div');
el.className = 'wish-popup';
el.textContent = getNextUniqueWish();
el.style.left = screenX + 'px';
el.style.top = screenY + 'px';
const cssCol = '#' + new THREE.Color(colorHex).getHexString();
el.style.textShadow = '0 0 14px ' + cssCol + ', 0 0 28px #ffd34d, 0 2px 4px #000';
wishesLayer.appendChild(el);
setTimeout(() => el.remove(), 3200);
}
function burst(x, y, z) {
const shape = Math.floor(Math.random() * 5);
const N = shape === 1 ? 300 : 260;
const p = new Float32Array(N * 3);
const v = new Float32Array(N * 3);
const c = new Float32Array(N * 3);
const hex1 = palette.at((Math.random() * palette.length) | 0);
const hex2 = palette.at((Math.random() * palette.length) | 0);
const c1 = new THREE.Color(shape === 1 ? 0xffd54f : hex1);
const c2 = new THREE.Color(shape === 1 ? 0xff8f00 : hex2);
const speedBase = 4.6 + Math.random() * 2.0;
for (let i = 0; i < N; i++) {
p.set(new Float32Array(new Array(x, y, z)), i * 3);
let vx = 0, vy = 0, vz = 0, mixRatio = Math.random();
if (shape === 2) {
const t = (i / N) * Math.PI * 2;
const sc = 0.28 + Math.random() * 0.03;
vx = 16 * Math.pow(Math.sin(t), 3) * sc;
vy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * sc;
vz = (Math.random() - 0.5) * 1.1;
mixRatio = i % 2;
} else if (shape === 3) {
const t = (i / N) * Math.PI * 2;
const starR = 1 + 0.55 * Math.cos(5 * t);
const sp = speedBase * 0.65 * starR + (Math.random() - 0.5) * 0.4;
vx = Math.cos(t) * sp;
vy = Math.sin(t) * sp;
vz = (Math.random() - 0.5) * 1.1;
mixRatio = starR > 1.1 ? 0 : 1;
} else if (shape === 4) {
const arm = i % 2;
const ratio = i / N;
const ang = ratio * Math.PI * 4 + arm * Math.PI;
const sp = ratio * speedBase * 1.15;
vx = Math.cos(ang) * sp;
vy = Math.sin(ang) * sp;
vz = (Math.random() - 0.5) * 1.5;
mixRatio = arm;
} else if (shape === 1) {
const u = Math.random() * 2 - 1;
const th = Math.random() * Math.PI * 2;
const s = Math.sqrt(1 - u * u);
const sp = speedBase * (0.4 + Math.random() * 0.7);
vx = Math.cos(th) * s * sp;
vy = Math.abs(u) * sp * 0.85;
vz = Math.sin(th) * s * sp;
mixRatio = Math.random();
} else {
const isInner = i < N * 0.38;
const u = Math.random() * 2 - 1;
const th = Math.random() * Math.PI * 2;
const s = Math.sqrt(1 - u * u);
const sp = isInner ? speedBase * 0.52 : speedBase * (0.92 + Math.random() * 0.15);
vx = Math.cos(th) * s * sp;
vy = u * sp;
vz = Math.sin(th) * s * sp;
mixRatio = isInner ? 1 : 0;
}
v.set(new Float32Array(new Array(vx, vy, vz)), i * 3);
const cc = c1.clone().lerp(c2, mixRatio);
c.set(new Float32Array(new Array(cc.r, cc.g, cc.b)), i * 3);
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
const mat = new THREE.PointsMaterial({
size: shape === 1 ? 0.95 : 1.15,
map: glowTex,
vertexColors: true,
transparent: true,
depthWrite: false,
blending: THREE.AdditiveBlending,
sizeAttenuation: true
});
const pts = new THREE.Points(geo, mat);
scene.add(pts);
const flash = new THREE.Sprite(new THREE.SpriteMaterial({
map: haloTex, color: hex1, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
}));
flash.position.set(x, y, z);
flash.scale.set(9, 9, 1);
scene.add(flash);
bursts.push({
pts, geo, mat, p, v, flash,
age: 0,
life: shape === 1 ? 3.2 : 2.5,
gravity: shape === 1 ? 3.1 : 2.2,
drag: shape === 1 ? 1.5 : 1.15,
glitter: shape === 1 || shape === 0
});
boom();
spawnWishText(new THREE.Vector3(x, y, z), hex1);
}
function launch(x, y, z = -4) {
const trailCount = 14;
const positions = new Float32Array(trailCount * 3);
for (let i = 0; i < trailCount; i++) {
positions.set(new Float32Array(new Array(x, 0, z)), i * 3);
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const mat = new THREE.PointsMaterial({
size: 0.85, map: glowTex, color: 0xffdf85, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
});
const mesh = new THREE.Points(geo, mat);
scene.add(mesh);
rockets.push({ mesh, geo, mat, positions, trailCount, x, y, z, t: 0, dur: 0.85 });
}
/* ---------- 10. CLICK BẮN PHÁO & VÒNG LẶP RENDER 3D ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 4);
const hit = new THREE.Vector3();
let down = null;
canvas.addEventListener('pointerdown', (e) => {
down = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', (e) => {
if (!down) return;
const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
down = null;
if (moved > 6) return;
const rect = canvas.getBoundingClientRect();
ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
raycaster.setFromCamera(ndc, camera);
let x = (Math.random() - 0.5) * 28, y = 13 + Math.random() * 7;
if (raycaster.ray.intersectPlane(plane, hit)) {
x = hit.x;
y = hit.y;
}
x = Math.max(-20, Math.min(20, x));
y = Math.max(11, Math.min(22, y));
launch(x, y, -4);
});
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});
const clock = new THREE.Clock();
let autoFireTimer = 0;
function animate() {
const dt = Math.min(clock.getDelta(), 0.05);
const t = clock.elapsedTime;
towerShaderMat.uniforms.uTime.value = t;
autoFireTimer += dt;
if (autoFireTimer > 1.35) {
autoFireTimer = 0;
launch((Math.random() - 0.5) * 32, 13 + Math.random() * 8, -5 - Math.random() * 10);
}
waterLanterns.forEach(wl => {
wl.angle += wl.speed * dt;
wl.sp.position.x = Math.cos(wl.angle) * wl.dist;
wl.sp.position.z = Math.sin(wl.angle) * wl.dist;
wl.sp.position.y = 0.14 + Math.sin(t * 2.2 + wl.phase) * 0.04;
});
blooms.forEach((s, i) => {
s.scale.setScalar(s.userData.base * (1 + 0.03 * Math.sin(t * 1.2 + i)));
});
for (let i = 0; i < PETALS; i++) {
const m = petalMeta.at(i);
m.y -= m.sp * dt;
m.x += Math.sin(t * m.sw + m.ph) * dt * 0.9;
if (m.y < 0) resetPetal(i, false);
petalPos.set(new Float32Array(new Array(m.x, m.y, m.z)), i * 3);
}
petalGeo.attributes.position.needsUpdate = true;
lanterns.forEach(l => {
l.pivot.rotation.z = Math.sin(t * 0.9 + l.phase) * 0.06;
l.pivot.rotation.x = Math.cos(t * 0.7 + l.phase) * 0.03;
});
for (let i = rockets.length - 1; i >= 0; i--) {
const r = rockets.at(i);
r.t += dt;
const k = Math.min(1, r.t / r.dur);
const e = 1 - Math.pow(1 - k, 2.2);
const curY = r.y * e;
for (let j = r.trailCount - 1; j > 0; j--) {
const px = r.positions.at((j - 1) * 3) + (Math.random() - 0.5) * 0.06;
const py = r.positions.at((j - 1) * 3 + 1);
const pz = r.positions.at((j - 1) * 3 + 2);
r.positions.set(new Float32Array(new Array(px, py, pz)), j * 3);
}
r.positions.set(new Float32Array(new Array(r.x, curY, r.z)), 0);
r.geo.attributes.position.needsUpdate = true;
if (k >= 1) {
burst(r.x, r.y, r.z);
scene.remove(r.mesh);
r.geo.dispose();
r.mat.dispose();
rockets.splice(i, 1);
}
}
for (let i = bursts.length - 1; i >= 0; i--) {
const b = bursts.at(i);
b.age += dt;
const damp = Math.exp(-b.drag * dt);
if (b.flash) {
b.flash.material.opacity = Math.max(0, 1 - b.age * 4.5);
b.flash.scale.setScalar(9 + b.age * 16);
if (b.flash.material.opacity <= 0) {
scene.remove(b.flash);
b.flash.material.dispose();
b.flash = null;
}
}
for (let j = 0; j < b.v.length; j += 3) {
const vx = b.v.at(j) * damp;
const vy = b.v.at(j + 1) * damp - b.gravity * dt;
const vz = b.v.at(j + 2) * damp;
b.v.set(new Float32Array(new Array(vx, vy, vz)), j);
const px = b.p.at(j) + vx * dt;
const py = b.p.at(j + 1) + vy * dt;
const pz = b.p.at(j + 2) + vz * dt;
b.p.set(new Float32Array(new Array(px, py, pz)), j);
}
b.geo.attributes.position.needsUpdate = true;
const lifeRatio = b.age / b.life;
const sparkle = (b.glitter && lifeRatio > 0.55) ? (0.55 + 0.45 * Math.sin(t * 38 + i)) : 1;
b.mat.opacity = Math.max(0, (1 - Math.pow(lifeRatio, 2.1)) * sparkle);
if (b.age >= b.life) {
scene.remove(b.pts);
b.geo.dispose();
b.mat.dispose();
bursts.splice(i, 1);
}
}
controls.update();
renderer.render(scene, camera);
requestAnimationFrame(animate);
}
animate();