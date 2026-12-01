const $ = s => document.querySelector(s);
const DRINKS = ["COCA", "FANTA", "MALTINA", "VITALO", "SPRITE", "ENERGY MALT", "XXL", "NKOYI", "CASTEL", "BEAUFORT", "TEMBO", "AUTRES"];
const MAX = 2; let sel = [];

// Invité personnalisé via ?invite=Kabanga&table=Samuel
const p = new URLSearchParams(location.search);
const guest = p.get("invite") || ""; let table = p.get("table") || "—";
let inviteRecord = null;
function showInvite(i) { if (!i || !i.nom) return; inviteRecord = i; table = i.table || table; const label = (i.civilite ? i.civilite + " " : "") + i.nom; $("#gName").textContent = label; $("#gInit").textContent = (i.nom || "I")[0].toUpperCase(); $("#fName").value = label; $("#gTable").textContent = table; const tag = document.querySelector(".guest .tag"); if (tag) tag.textContent = "♥ " + (i.civilite || "INVITÉ").toUpperCase() }
function invalidInvite() { const layer = document.createElement("div"); layer.setAttribute("role", "alert"); layer.style.cssText = "position:fixed;inset:0;z-index:20000;display:grid;place-items:center;padding:24px;background:linear-gradient(145deg,#071a2a,#0b2540);color:#fff;text-align:center;font-family:Poppins,sans-serif"; layer.innerHTML = '<div style="max-width:360px;padding:32px;border:1px solid #7dd3fc55;border-radius:24px;background:#0b2540eF;box-shadow:0 24px 70px #0008"><div style="font-size:34px;color:#7dd3fc">♡</div><h1 style="font-size:22px;margin:12px 0">Invitation invalide</h1><p style="font-size:14px;color:#c8d9e7">Cette invitation a été désactivée. Veuillez contacter les organisateurs.</p></div>'; document.body.appendChild(layer) }
if (guest) { const local = JSON.parse(localStorage.getItem("invites") || "[]").find(i => i.id === guest); if (CONFIG.ENDPOINT) { $("#gName").textContent = "Chargement de votre invitation…"; fetch(CONFIG.ENDPOINT + "?action=invite&id=" + encodeURIComponent(guest)).then(r => r.json()).then(i => { if (i.error) invalidInvite(); else showInvite(i) }).catch(() => invalidInvite()) } else if (local) showInvite(local); else invalidInvite() }
$("#gTable").textContent = table;

// Rappels
$("#later").onclick = () => $("#reminder").classList.remove("show");
$("#allow").onclick = async () => { try { if ("Notification" in window) await Notification.requestPermission() } catch (e) { } $("#reminder").classList.remove("show") };

// Texte écrit à la plume
const html = `La joie est immense, Nous nous disons <b>OUI</b> pour la vie !

Nous avons l'honneur de vous convier à célébrer notre union.
Venez partager avec nous ce moment inoubliable d'amour et de bonheur, autour d'une soirée dansante et festive à la <a>Chapiteau du palais du Peuple</a> dont les détails sont repris plus bas en scrollant.

Votre présence sera un immense honneur et contribuera à rendre cette soirée encore plus magique.

Avec tout l'amour,
<b>Thys KABALA</b> &amp; <b>Eunice SISIMI</b> ❤️`;
(function type() {
    const el = $("#typed"); let i = 0, out = "";
    el.innerHTML = `<div class="ghost">${html}</div><div class="live"></div>`; const live = el.querySelector(".live");
    const tick = () => {
        if (i >= html.length) { live.innerHTML = html; return }
        if (html[i] === "<") { const j = html.indexOf(">", i); out += html.slice(i, j + 1); i = j + 1 } else if (html[i] === "&") { const j = html.indexOf(";", i); out += html.slice(i, j + 1); i = j + 1 } else out += html[i++];
        live.innerHTML = out + '<span class="pen"></span>'; setTimeout(tick, 22)
    };
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); tick() } }).observe(el)
})();
const io = new IntersectionObserver(es => es.forEach(e => e.isTarget || e.isIntersecting && e.target.classList.add("in")), { threshold: .4 });
document.querySelectorAll(".prog li").forEach((li, i) => { li.style.transitionDelay = i * .25 + "s"; io.observe(li) });


/* Galerie
const photos = [
    "photo.jpg",
    "photo2.jpg",
    "photo3.jpg",
    "photo4.jpg",
    "photo5.jpg",
    "photo2.jpg",
    "photo3.jpg",
    "photo4.jpg"
];

$("#grid").innerHTML = photos.map((photo, i) => `
  <img
    src="${photo}"
    alt="Souvenir ${i + 1}"
    style="
      object-position:${[10, 50, 90, 30, 70, 20, 60, 80][i]}% 40%;
      margin-top:${i % 2 ? 18 : 0}px;
    "
  >
`).join("");*/

// Galerie 3D : grille inclinée, colonnes qui bougent avec le curseur, tuile survolée éclairée avec son numéro


// GALERIE 3D ORIGINALE - VERSION 18 PHOTOS


(function () {
    function initGallery() {
        const stage = document.getElementById("gStage");
        const scene = document.getElementById("gScene");
        const plane = document.getElementById("gPlane");
        const sec = document.getElementById("gallery");

        if (!stage || !scene || !plane || !sec) {
            console.error("Galerie 3D : élément HTML manquant.");
            return;
        }

        const VW = 1362, VH = 571;

        const CAM = {
            P: 2353.9,
            ax: 28,
            ay: -15,
            az: 5,
            tx: 123.3,
            ty: -812.0
        };

        const X1 = -578.75;
        const CW = 285;
        const GAP = 17.1;
        const TH = 210;
        const PITCH = TH + GAP;

        const OFF = [588.2, 630.1, 614.0, 619.0];

        // Répartition verticale originale des 18 photos
        const PHOTOS_BY_COL = [
            [1, 5, 9, 13, 17],
            [2, 6, 10, 14, 18],
            [3, 7, 11, 15],
            [4, 8, 12, 16]
        ];

        const SRC = n => `photo/p${n}.jpg`;

        plane.innerHTML = "";

        // Inclinaison 3D originale
        plane.style.transform =
            `perspective(${CAM.P}px) rotateX(${CAM.ax}deg) rotateY(${CAM.ay}deg) rotateZ(${CAM.az}deg)`;

        // Recentrage horizontal conservé
        plane.style.left = (CAM.tx + 600) + "px";
        plane.style.top = CAM.ty + "px";

        const cols = [];
        const tilesByCol = [];
        let mobileLayout = false;

        for (let c = 0; c < 4; c++) {
            const col = document.createElement("div");
            col.className = "gcol";

            col.style.left = (X1 + c * (CW + GAP)) + "px";
            col.style.top = (OFF[c] - PITCH) + "px";
            const columnTiles = [];

            PHOTOS_BY_COL[c].forEach((photoNumber, k) => {
                const tile = document.createElement("div");
                tile.className = "gtile";
                tile.style.top = (k * PITCH) + "px";

                const img = document.createElement("img");
                img.src = SRC(photoNumber);
                img.alt = `Souvenir ${photoNumber}`;
                img.draggable = false;
                img.loading = "lazy";
                img.decoding = "async";

                img.onerror = () => {
                    console.error("Photo introuvable :", img.src);
                };

                tile.appendChild(img);

                const number = document.createElement("span");
                number.className = "gn";
                number.textContent = String(photoNumber).padStart(2, "0");

                tile.appendChild(number);
                col.appendChild(tile);
                columnTiles.push(tile);
            });

            plane.appendChild(col);
            cols.push(col);
            tilesByCol.push(columnTiles);
        }

        function fit() {
            const mobile = window.matchMedia("(max-width: 700px)").matches;
            if (mobile) {
                if (!mobileLayout) {
                    cols.forEach(col => col.remove());
                    tilesByCol.flat()
                        .sort((a, b) => {
                            const na = Number(a.querySelector("img").alt.match(/\d+/)?.[0] || 0);
                            const nb = Number(b.querySelector("img").alt.match(/\d+/)?.[0] || 0);
                            return na - nb;
                        })
                        .forEach(tile => plane.appendChild(tile));
                    mobileLayout = true;
                }
                plane.style.display = "flex";
                plane.style.gridTemplateColumns = "";
                plane.style.gap = "16px";
                plane.style.padding = "12px max(12vw, 24px)";
                stage.style.height = "min(64svh, 600px)";
                scene.style.width = "max-content";
                scene.style.height = "100%";
                scene.style.left = "0";
                scene.style.top = "0";
                scene.style.transform = "none";
                plane.style.width = "max-content";
                plane.style.height = "100%";
                plane.style.left = "0";
                plane.style.top = "0";
                plane.style.transform = "none";
                return;
            }
            if (mobileLayout) {
                cols.forEach(col => plane.appendChild(col));
                tilesByCol.forEach((tiles, index) => tiles.forEach(tile => cols[index].appendChild(tile)));
                mobileLayout = false;
            }
            plane.style.display = "";
            plane.style.gridTemplateColumns = "";
            plane.style.gap = "";
            plane.style.padding = "";
            stage.style.height = "750px";
            plane.style.width = `${VW}px`;
            plane.style.height = `${VH}px`;
            plane.style.left = (CAM.tx + 600) + "px";
            plane.style.top = CAM.ty + "px";
            plane.style.transform = `perspective(${CAM.P}px) rotateX(${CAM.ax}deg) rotateY(${CAM.ay}deg) rotateZ(${CAM.az}deg)`;
            const sx = stage.clientWidth / VW;
            const sy = stage.clientHeight / VH;

            scene.style.width = `${VW}px`;
            scene.style.height = `${VH}px`;
            scene.style.left = "50%";
            scene.style.top = "50%";
            scene.style.transform =
                `translate(-50%, -50%) scale(${Math.max(sx, sy)})`;
        }

        fit();
        window.addEventListener("resize", fit);

        // Lightbox accessible : clic, flèches clavier et balayage sur mobile.
        const photos = [...plane.querySelectorAll(".gtile img")];
        const lightbox = document.createElement("div");
        lightbox.className = "gallery-lightbox";
        lightbox.setAttribute("role", "dialog");
        lightbox.setAttribute("aria-modal", "true");
        lightbox.setAttribute("aria-label", "Galerie photo");
        lightbox.innerHTML = `
          <header class="gl-header"><div><span class="gl-eyebrow">NOS SOUVENIRS</span><strong>Moments précieux</strong></div>
            <span class="gl-count"></span><button class="gl-close" type="button" aria-label="Fermer la galerie">×</button></header>
          <button class="gl-prev" type="button" aria-label="Photo précédente">‹</button>
          <figure><img alt=""><figcaption></figcaption></figure>
          <button class="gl-next" type="button" aria-label="Photo suivante">›</button>
          <div class="gl-hint">Utilisez les flèches ou glissez pour faire défiler</div>`;
        document.body.appendChild(lightbox);
        const lightboxStyle = document.createElement("style");
        lightboxStyle.textContent = `
          body > .gallery-lightbox{position:fixed!important;inset:0!important;z-index:10000!important;display:none!important;overflow:hidden;padding:0!important;background:radial-gradient(ellipse at 50% 42%,#17334c 0%,#071a2b 55%,#020912 100%);color:#fff;}
          body > .gallery-lightbox.open{display:grid!important;grid-template-columns:minmax(58px,1fr) minmax(0,min(1100px,78vw)) minmax(58px,1fr);grid-template-rows:82px minmax(0,1fr) 44px;align-items:center;}
          .gl-header{grid-column:1/-1;grid-row:1;display:flex;align-items:center;gap:20px;padding:0 clamp(18px,4vw,56px);border-bottom:1px solid #ffffff18;background:#06152455;}
          .gl-header>div{display:grid;gap:2px}.gl-eyebrow{color:#7dd3fc;font:700 9px Poppins,sans-serif;letter-spacing:2px}.gl-header strong{color:#fff;font:600 15px 'Playfair Display',serif}.gl-count{margin-left:auto;color:#c4d8e8;font:600 12px Poppins,sans-serif;letter-spacing:1px;}
          body > .gallery-lightbox button{position:relative;display:grid!important;place-items:center;width:48px;height:48px;padding:0;border:1px solid #ffffff35;border-radius:50%;background:#ffffff12;color:#fff;font:32px/1 Poppins,sans-serif;cursor:pointer;}
          body > .gallery-lightbox .gl-close{position:static;grid-column:auto;grid-row:auto;font-size:28px}.gl-prev{grid-column:1;grid-row:2;justify-self:center}.gl-next{grid-column:3;grid-row:2;justify-self:center}
          body > .gallery-lightbox figure{grid-column:2;grid-row:2;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;width:100%;height:100%;max-width:none;max-height:none;margin:0;overflow:hidden;}
          body > .gallery-lightbox figure img{display:block;width:auto;height:auto;max-width:100%;max-height:calc(100dvh - 160px);object-fit:contain;border:1px solid #ffffff22;border-radius:12px;background:#061524;box-shadow:0 24px 80px #0009,0 0 30px #7dd3fc18;}
          body > .gallery-lightbox figcaption{color:#d5e7f4;font:500 12px Poppins,sans-serif}.gl-hint{grid-column:1/-1;grid-row:3;align-self:start;text-align:center;color:#8ca6b9;font:400 10px Poppins,sans-serif;letter-spacing:.4px;}
          body > .gallery-lightbox button:hover,body > .gallery-lightbox button:focus-visible{background:#0284c7;border-color:#7dd3fc;outline:none;}
          @media(max-width:700px){body > .gallery-lightbox.open{grid-template-columns:48px minmax(0,1fr) 48px;grid-template-rows:70px minmax(0,1fr) 54px}.gl-header{padding:0 14px;gap:10px}.gl-header strong{font-size:13px}body > .gallery-lightbox button{width:40px;height:40px;font-size:27px}body > .gallery-lightbox figure{grid-column:1/-1;grid-row:2;padding:0 6px}body > .gallery-lightbox figure img{max-width:100%;max-height:calc(100dvh - 160px);border-radius:8px}body > .gallery-lightbox .gl-prev{grid-column:1;grid-row:2;z-index:2;justify-self:center}body > .gallery-lightbox .gl-next{grid-column:3;grid-row:2;z-index:2;justify-self:center}.gl-hint{grid-row:3;padding-top:8px}}
        `;
        document.head.appendChild(lightboxStyle);
        const lightImg = lightbox.querySelector("figure img");
        const caption = lightbox.querySelector("figcaption");
        const count = lightbox.querySelector(".gl-count");
        let activePhoto = 0;
        const showPhoto = index => {
            activePhoto = (index + photos.length) % photos.length;
            const source = photos[activePhoto];
            lightImg.src = source.currentSrc || source.src;
            lightImg.alt = source.alt;
            caption.textContent = source.alt;
            count.textContent = `${String(activePhoto + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
            [activePhoto - 1, activePhoto + 1].forEach(n => {
                const preload = new Image();
                preload.src = photos[(n + photos.length) % photos.length].src;
            });
        };
        const closeLightbox = () => {
            lightbox.classList.remove("open");
            document.body.classList.remove("gallery-lightbox-open");
        };
        plane.addEventListener("click", event => {
            const tile = event.target.closest(".gtile");
            if (!tile) return;
            const index = photos.indexOf(tile.querySelector("img"));
            if (index < 0) return;
            showPhoto(index);
            lightbox.classList.add("open");
            document.body.classList.add("gallery-lightbox-open");
            lightbox.querySelector(".gl-close").focus();
        });
        lightbox.querySelector(".gl-close").addEventListener("click", closeLightbox);
        lightbox.querySelector(".gl-prev").addEventListener("click", () => showPhoto(activePhoto - 1));
        lightbox.querySelector(".gl-next").addEventListener("click", () => showPhoto(activePhoto + 1));
        lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
        document.addEventListener("keydown", event => {
            if (!lightbox.classList.contains("open")) return;
            if (event.key === "Escape") closeLightbox();
            if (event.key === "ArrowLeft") showPhoto(activePhoto - 1);
            if (event.key === "ArrowRight") showPhoto(activePhoto + 1);
        });
        let touchStartX = 0;
        lightbox.addEventListener("touchstart", event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
        lightbox.addEventListener("touchend", event => {
            const dx = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 45) showPhoto(activePhoto + (dx < 0 ? 1 : -1));
        }, { passive: true });

        // Réaction au curseur


        // ======================================
        // DOUBLE ANIMATION : GALERIE + COLONNES
        // ======================================

        // Mouvement global de la galerie
        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };

        // Intensité de rotation globale
        const MAX_X = 6;
        const MAX_Y = 5;

        // Mouvement individuel des colonnes (valeurs originales)
        const REF = {
            x: 554 / VW,
            y: 84 / VH
        };

        const A = [.142, -.19, -.0175, -.0065];
        const B = [0, 0, .08, -.07];
        const U1 = -.043;

        const tgt = { dx: 0, dy: 0 };
        const cur = { dx: 0, dy: 0 };

        // Suivi de la souris
        function move(e) {
            const r = stage.getBoundingClientRect();

            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;

            // Mouvement de toute la galerie
            target.x = (x - 0.5) * 2;
            target.y = (y - 0.5) * 2;

            // Mouvement individuel des colonnes
            tgt.dx = (x - REF.x) * VW;
            tgt.dy = (y - REF.y) * VH;
        }

        // Retour progressif au centre
        function resetGallery() {
            target.x = 0;
            target.y = 0;
            tgt.dx = 0;
            tgt.dy = 0;
        }

        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerleave", resetGallery);

        // Animation combinée, suspendue lorsque la galerie est hors écran ou sur mobile.
        let last = performance.now();
        let frame = 0;
        let galleryVisible = false;
        const canAnimate = window.matchMedia("(min-width: 701px) and (hover: hover) and (pointer: fine)");

        function loop(now) {
            if (!galleryVisible || !canAnimate.matches) { frame = 0; return; }
            const elapsed = now - last;
            last = now;

            const globalSpeed = 1 - Math.exp(-elapsed / 350);
            const columnSpeed = 1 - Math.exp(-elapsed / 200);

            // Lissage du mouvement global
            current.x += (target.x - current.x) * globalSpeed;
            current.y += (target.y - current.y) * globalSpeed;

            // Lissage des mouvements des colonnes
            cur.dx += (tgt.dx - cur.dx) * columnSpeed;
            cur.dy += (tgt.dy - cur.dy) * columnSpeed;

            // Rotation globale de la galerie
            const rotateY = CAM.ay + current.x * MAX_X;
            const rotateX = CAM.ax - current.y * MAX_Y;

            plane.style.transform =
                `perspective(${CAM.P}px)
         rotateX(${rotateX}deg)
         rotateY(${rotateY}deg)
         rotateZ(${CAM.az}deg)`;

            // Animation individuelle originale des colonnes
            for (let c = 0; c < 4; c++) {
                const v = A[c] * cur.dy + B[c] * cur.dx;
                const u = c === 0 ? U1 * cur.dx : 0;

                cols[c].style.transform =
                    `translate(${u.toFixed(2)}px, ${v.toFixed(2)}px)`;
            }

            frame = requestAnimationFrame(loop);
        }

        const galleryObserver = new IntersectionObserver(entries => {
            galleryVisible = entries[0].isIntersecting;
            if (galleryVisible && canAnimate.matches && !frame) {
                last = performance.now();
                frame = requestAnimationFrame(loop);
            }
            if ((!galleryVisible || !canAnimate.matches) && frame) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
        }, { threshold: 0.05 });
        galleryObserver.observe(sec);
        canAnimate.addEventListener("change", () => {
            if (canAnimate.matches && galleryVisible && !frame) frame = requestAnimationFrame(loop);
            else if (!canAnimate.matches && frame) { cancelAnimationFrame(frame); frame = 0; }
        });



        console.log("Galerie 3D initialisée avec 18 photos et 4 colonnes.");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initGallery);
    } else {
        initGallery();
    }
})();


// Boissons
$("#dgrid").innerHTML = DRINKS.map(d => `<button data-d="${d}"><span>🥤</span>${d}</button>`).join("");
function refresh() {
    document.querySelectorAll("#dgrid button").forEach(b => b.classList.toggle("on", sel.includes(b.dataset.d)));
    $("#count").textContent = `${sel.length}/${MAX} boisson${sel.length > 1 ? "s" : ""} sélectionnée${sel.length > 1 ? "s" : ""}`
}
$("#dgrid").onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset.d; $("#err").textContent = "";
    if (sel.includes(d)) sel = sel.filter(x => x !== d); else { if (sel.length >= MAX) { $("#err").textContent = "Maximum 2 boissons."; return } sel.push(d) } refresh()
};

// Confirmation
async function save(rec) {
    if (CONFIG.ENDPOINT) { await fetch(CONFIG.ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec) }); return }
    const L = JSON.parse(localStorage.getItem("rsvp") || "[]"); L.push(rec); localStorage.setItem("rsvp", JSON.stringify(L));
}
let busy = false;
$("#cta").onclick = async () => {
    const name = $("#fName").value.trim();
    if (!name) { $("#err").textContent = "Veuillez saisir votre nom."; $("#fName").focus(); return }
    if (!sel.length) { $("#err").textContent = "Choisissez au moins une boisson."; return }
    if (busy) return; busy = true; $("#cta").textContent = "Envoi…";
    try {
        await save({ date: new Date().toISOString(), nom: name, telephone: $("#fPhone").value.trim(), table, boissons: sel.join(" + "), inviteId: guest });
        $("#thanks").classList.add("show"); sel = []; refresh();
    } catch (e) { $("#err").textContent = "Échec de l'envoi, réessayez." }
    busy = false; $("#cta").textContent = "👥 CONFIRMER MA PRÉSENCE";
};
$("#closeT").onclick = () => $("#thanks").classList.remove("show");

// QR code d'invitation
try { const qrTarget = guest ? new URL("ticket.html", location.href) : new URL(location.href); if (guest) qrTarget.searchParams.set("invite", guest); new QRCode($("#qrbox"), { text: qrTarget.href.split("#")[0], width: 256, height: 256, colorDark: "#0b1a2b" }) } catch (e) { $("#qrbox").textContent = "QR indisponible (connexion)" }
$("#dlQr").onclick = () => { const c = $("#qrbox canvas"); if (!c) return; const a = document.createElement("a"); a.download = "invitation-qr.png"; a.href = c.toDataURL(); a.click() };

// Pétales / particules
(function () {
    const c = $("#petals"), x = c.getContext("2d"); let W, H; const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight }; rs(); onresize = rs;
    const P = Array.from({ length: 38 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, v: .3 + Math.random() * .8, s: Math.random() * 2, red: Math.random() < .4 }));
    (function f() {
        x.clearRect(0, 0, W, H); P.forEach(p => {
            p.y += p.v; p.x += Math.sin(p.y / 40 + p.s) * .5; if (p.y > H) { p.y = -10; p.x = Math.random() * W }
            x.beginPath(); x.fillStyle = p.red ? "rgba(255,255,255,.85)" : "rgba(125,211,252,.75)"; x.arc(p.x, p.y, p.r, 0, 7); x.fill()
        }); requestAnimationFrame(f)
    })()
})();

// Compte à rebours
(function () {
    const T = new Date(CONFIG.EVENT_DATE).getTime(), C = 131.9;
    const set = (k, v, max) => { document.getElementById("c_" + k).textContent = String(v).padStart(2, "0"); document.getElementById("r_" + k).style.strokeDashoffset = C * (1 - Math.min(v / max, 1)) };
    (function t() { let d = Math.max(0, T - Date.now()); set("d", Math.floor(d / 864e5), 30); set("h", Math.floor(d % 864e5 / 36e5), 24); set("m", Math.floor(d % 36e5 / 6e4), 60); set("s", Math.floor(d % 6e4 / 1e3), 60); setTimeout(t, 1000) })()
})();

// Notification : rouvre la fenêtre de rappel
$("#bBell").onclick = () => $("#reminder").classList.add("show");

// Musique : tentative au chargement, puis démarrage au premier geste si le
// navigateur bloque la lecture automatique avec le son.
let playing = false;
const music = $("#bgm"), musicButton = $("#bMusic");
function setMusicState(on) { playing = on; musicButton.classList.toggle("on", on) }
async function startMusic() {
    try { await music.play(); setMusicState(true); return true }
    catch (e) { setMusicState(false); return false }
}
function startMusicAfterGesture(e) {
    if (e.target && e.target.closest && e.target.closest("#bMusic")) return;
    startMusic();
    window.removeEventListener("pointerdown", startMusicAfterGesture);
    window.removeEventListener("keydown", startMusicAfterGesture);
}
startMusic();
window.addEventListener("pointerdown", startMusicAfterGesture, { once: true });
window.addEventListener("keydown", startMusicAfterGesture, { once: true });
musicButton.onclick = async () => {
    if (playing) { music.pause(); setMusicState(false) }
    else await startMusic();
};

// Livre d'or
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let msgs = [];
const drawMsgs = () => { $("#gbN").textContent = msgs.length; $("#msgs").innerHTML = msgs.slice().reverse().map(m => `<div><b>${esc(m.nom)}</b>${esc(m.message)}<br><i>${new Date(m.date).toLocaleDateString("fr-FR")}</i></div>`).join("") || '<p style="font-size:12px;color:#999;text-align:center">Soyez le premier à écrire un message 💌</p>' };
async function loadMsgs() { if (CONFIG.ENDPOINT) { try { const r = await fetch(CONFIG.ENDPOINT + "?action=messages"); msgs = await r.json() } catch (e) { msgs = [] } } else msgs = JSON.parse(localStorage.getItem("gb") || "[]"); if (!Array.isArray(msgs)) msgs = []; drawMsgs() }
loadMsgs();
$("#bBook").onclick = () => { $("#gb").classList.add("show"); if (guest && !$("#gbName").value) $("#gbName").value = guest; loadMsgs() };
$("#closeG").onclick = () => $("#gb").classList.remove("show");
$("#gSend").onclick = async () => {
    const nom = $("#gbName").value.trim(), message = $("#gMsg").value.trim();
    if (!nom || !message) { $("#gErr").textContent = "Nom et message requis."; return }
    const rec = { type: "message", date: new Date().toISOString(), nom, message };
    try {
        if (CONFIG.ENDPOINT) await fetch(CONFIG.ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec) });
        else localStorage.setItem("gb", JSON.stringify([...msgs, rec]));
        msgs.push(rec); drawMsgs(); $("#gMsg").value = ""; $("#gErr").textContent = ""
    } catch (e) { $("#gErr").textContent = "Échec de l'envoi, réessayez." }
};

// Navigation entre pages : départ rapide puis ralentissement à l'arrivée
(function () {
    document.documentElement.classList.add("js");
    const intro = document.querySelector(".intro"), pgs = [...document.querySelectorAll(".pg")];
    const vh = () => window.innerHeight, maxY = () => document.documentElement.scrollHeight - vh();
    const last = () => Math.max(0, intro.offsetHeight - vh());
    const topOf = e => { let y = 0; for (; e; e = e.offsetParent)y += e.offsetTop; return y };
    const stops = () => [{ y: last(), el: intro }, ...pgs.map(p => ({ y: Math.min(topOf(p), maxY()), el: p }))];
    const nearest = (s, y) => s.reduce((a, b) => Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a);
    let busy = false;
    // Deux temps : la section actuelle sort vite, puis la suivante entre en ralentissant (jamais 2 sections à l'écran)
    function jump(from, to, dir) {
        busy = true; const H = innerHeight;
        const out = from.el.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-dir * H}px)` }], { duration: 260, easing: "cubic-bezier(.55,0,1,.45)", fill: "forwards" });
        out.onfinish = () => {
            scrollTo(0, to.y); out.cancel();
            const inn = to.el.animate([{ transform: `translateY(${dir * H}px)` }, { transform: "translateY(0)" }], { duration: 1000, easing: "cubic-bezier(.12,.9,.2,1)" });
            inn.onfinish = () => setTimeout(() => busy = false, 120)
        }
    }
    function step(dir) {
        const y = scrollY, s = stops();
        const to = dir > 0 ? s.find(v => v.y > y + 2) : [...s].reverse().find(v => v.y < y - 2);
        if (to) jump(nearest(s, y), to, dir)
    }
    function smooth(to) { busy = true; scrollTo({ top: to, behavior: "smooth" }); setTimeout(() => busy = false, 600) }
    const paged = d => d > 0 ? scrollY >= last() - 2 : scrollY > last() + 2;
    const modal = () => document.querySelector(".modal.show, .gallery-lightbox.open");
    addEventListener("wheel", e => {
        if (modal() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const d = Math.sign(e.deltaY); if (!d) return;
        if (busy) { e.preventDefault(); return }
        if (paged(d)) { e.preventDefault(); if (Math.abs(e.deltaY) > 3) step(d) }
        else if (d > 0 && scrollY + e.deltaY > last()) { e.preventDefault(); smooth(last()) }
    }, { passive: false });
    let y0 = 0;
    addEventListener("touchstart", e => { y0 = e.touches[0].clientY }, { passive: true });
    addEventListener("touchmove", e => {
        if (modal()) return; if (busy) { e.preventDefault(); return }
        const dy = y0 - e.touches[0].clientY; if (Math.abs(dy) > 6 && paged(Math.sign(dy))) e.preventDefault()
    }, { passive: false });
    addEventListener("touchend", e => {
        if (modal() || busy) return; const dy = y0 - e.changedTouches[0].clientY;
        if (Math.abs(dy) > 45 && paged(Math.sign(dy))) step(Math.sign(dy))
    }, { passive: true });
    addEventListener("keydown", e => {
        if (modal() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        const k = e.key; let d = 0;
        if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) d = 1; else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) d = -1;
        else if (k === "Home") { e.preventDefault(); if (!busy) { const s = stops(), f = nearest(s, scrollY); if (scrollY > last() + 2) jump(f, { y: 0, el: intro }, -1); else smooth(0) } return } else if (k === "End") { e.preventDefault(); if (!busy) { const s = stops(), f = nearest(s, scrollY), l = s[s.length - 1]; if (f !== l) jump(f, l, 1) } return }
        if (d && paged(d)) { e.preventDefault(); if (!busy) step(d) }
    });
    const vis = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("vis", e.intersectionRatio >= .5)), { threshold: [0, .5] });
    pgs.forEach(p => vis.observe(p));
})();

// Taille des formes centrales : on agrandit chaque forme autant que l'écran le permet
(function () {
    const cfg = [
        { sec: ".intro", els: [".card"], max: 1.6, fitH: false },
        { sec: ".cdpage", els: [".card3"], max: 1.55, fitH: true },
        { sec: ".rsvp", els: [".cta", ".drinks"], max: 1.45, fitH: true },
        { sec: ".qrpg", els: [".qr"], max: 1.8, fitH: true }];
    function fit() {
        const vw = innerWidth, vh = innerHeight;
        cfg.forEach(c => {
            const s = document.querySelector(c.sec); if (!s) return; s.style.setProperty("--z", 1);
            const els = c.els.map(q => s.querySelector(q)).filter(Boolean);
            const w = Math.max(...els.map(e => e.offsetWidth)), h = els.reduce((t, e) => t + e.offsetHeight, 0) + (els.length > 1 ? 26 : 0);
            let z = Math.min(c.max, (vw * .94) / w); if (c.fitH) z = Math.min(z, (vh - 70) / h);
            s.style.setProperty("--z", Math.max(.7, z).toFixed(3))
        })
    }
    fit(); addEventListener("resize", fit); if (document.fonts) document.fonts.ready.then(fit);
})();


