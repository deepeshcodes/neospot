const T = {
en: { other: "Français",
intro: "A research prototype that looks at a close-up of newborn skin for signs that a bilirubin test is needed.",
disclaimer: "This is not a diagnosis and it can be wrong. If you are worried about a baby, see a clinician, whatever this app says.",
signsTitle: "First, check the baby. Tick anything that is true.",
signs: ["Yellow colour started in the first 24 hours of life","Very sleepy or hard to wake","Feeding poorly","High-pitched cry or arching back","Yellow on the legs or feet, or deep yellow or orange skin","Fever, unusually cold, or looks very unwell"],
urgent: "Get medical care now. Do not wait for a photo result. If the baby cannot be woken or has trouble breathing, call emergency services.",
photoTitle: "Then take a skin photo",
tips: "Use daylight near a window, with no flash and no filter. Hold the phone close to the forehead or chest so skin fills the middle of the picture.",
choose: "Take or choose a photo", check: "Check this photo", loading: "Loading the model…", noModel: "The model did not load. Connect to the internet and reload.",
dark: "Too dark. Move closer to a window.", bright: "Too bright. Move out of direct light.", notSkin: "The middle of the photo does not look like skin, or the light is strongly tinted. Retake it.",
blur: "The photo may be blurry. Hold still and retake it.", ok: "Basic photo checks passed. They cannot detect every lighting problem.",
high: "Possible sign of high bilirubin. See a clinician today for a bilirubin test.",
low: "No strong sign detected. This does not rule out jaundice. If the skin or eyes look yellow, or you are worried, ask for a bilirubin test.",
score: "Model score (not a probability)", cut: "flag level",
heat: "Red areas pushed the score up the most. This does not show that the model is right.",
privacy: "Your photo stays on this device. It is not uploaded or saved by this app.",
limits: "Trained on photos from one hospital in China, taken with a colour card. Not tested on home photos or across skin tones.",
diffTitle: "How NeoSpot is different",
diff: "Other phone jaundice tools, such as BiliCam, neoSCB and Picterus, have been studied clinically. NeoSpot is not more accurate or better validated. It is an open, in-browser prototype that shows a heatmap and reports its limits. With the skin hidden, a comparison model still scored 0.68 AUC (0.5 is guessing), so some clues may not come from skin.",
nextTitle: "What comes next",
next: "Testing with a clinic or public health partner. Only if it proves safe and accurate could community health workers use it during newborn home visits." },
fr: { other: "English",
intro: "Un prototype de recherche qui examine un gros plan de la peau d’un nouveau-né pour repérer si un test de bilirubine est nécessaire.",
disclaimer: "Ce n’est pas un diagnostic et le résultat peut être faux. Si un bébé vous inquiète, consultez un professionnel de santé, quoi que dise l’application.",
signsTitle: "D’abord, observez le bébé. Cochez ce qui est vrai.",
signs: ["La couleur jaune est apparue dans les 24 premières heures de vie","Très somnolent ou difficile à réveiller","Boit mal","Pleurs aigus ou dos arqué","Jambes ou pieds jaunes, ou peau jaune foncé ou orangée","Fièvre, anormalement froid ou très mal en point"],
urgent: "Consultez immédiatement. N’attendez pas le résultat d’une photo. Si le bébé ne se réveille pas ou respire difficilement, appelez les urgences.",
photoTitle: "Ensuite, photographiez la peau",
tips: "Utilisez la lumière du jour près d’une fenêtre, sans flash ni filtre. Approchez le téléphone du front ou de la poitrine pour que la peau remplisse le centre de l’image.",
choose: "Prendre ou choisir une photo", check: "Analyser cette photo", loading: "Chargement du modèle…", noModel: "Le modèle n’a pas été chargé. Connectez-vous à Internet et rechargez la page.",
dark: "Trop sombre. Rapprochez-vous d’une fenêtre.", bright: "Trop clair. Évitez la lumière directe.", notSkin: "Le centre de la photo ne ressemble pas à de la peau, ou la lumière est fortement colorée. Reprenez la photo.",
blur: "La photo est peut-être floue. Restez immobile et reprenez-la.", ok: "Les vérifications de base sont réussies. Elles ne détectent pas tous les problèmes d’éclairage.",
high: "Signe possible d’un taux de bilirubine élevé. Consultez aujourd’hui pour un test de bilirubine.",
low: "Aucun signe net détecté. Cela n’exclut pas une jaunisse. Si la peau ou les yeux paraissent jaunes, ou si vous êtes inquiet, demandez un test de bilirubine.",
score: "Score du modèle (ce n’est pas une probabilité)", cut: "seuil d’alerte",
heat: "Les zones rouges ont le plus augmenté le score. Cela ne prouve pas que le modèle a raison.",
privacy: "Votre photo reste sur cet appareil. L’application ne l’envoie pas et ne l’enregistre pas.",
limits: "Entraîné sur des photos d’un seul hôpital en Chine, prises avec une charte de couleurs. Non testé sur des photos prises à domicile ni selon la couleur de peau.",
diffTitle: "Ce qui distingue NeoSpot",
diff: "D’autres outils sur téléphone, comme BiliCam, neoSCB et Picterus, ont fait l’objet d’études cliniques. NeoSpot n’est ni plus précis ni mieux validé. C’est un prototype ouvert, dans le navigateur, qui affiche une carte thermique et indique ses limites. Avec la peau masquée, un modèle de comparaison obtenait encore une AUC de 0,68 (0,5 correspond au hasard) : certains indices ne viennent peut-être pas de la peau.",
nextTitle: "La suite",
next: "Des essais avec une clinique ou un partenaire de santé publique. Seulement s’il se révèle sûr et précis, des agents de santé communautaires pourraient l’utiliser lors des visites à domicile des nouveau-nés." }
};
const $ = id => document.getElementById(id);
const CDN = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/";
let lang = "en", session, cfg, pixels, notes = [], blocked = true, result, busy = false, ready = null;

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  $("lang").textContent = t.other;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t[e.dataset.t]);
  const ticked = [...$("signs").querySelectorAll("input")].map(i => i.checked);
  $("signs").replaceChildren(...t.signs.map((s, i) => {
    const l = document.createElement("label"), c = document.createElement("input");
    c.type = "checkbox"; c.checked = !!ticked[i];
    c.onchange = () => $("urgent").hidden = !$("signs").querySelector(":checked");
    l.append(c, s); return l;
  }));
  $("quality").hidden = !pixels;
  $("quality").textContent = (notes.length ? notes : ["ok"]).map(k => t[k]).join(" ");
  if (ready === false) { $("quality").hidden = false; $("quality").textContent = t.noModel; }
  $("run").textContent = ready === null ? t.loading : t.check;
  $("run").disabled = !ready || blocked || busy;
  $("result").hidden = result === undefined;
  if (result !== undefined) {
    const flag = result >= cfg.threshold;
    $("result").className = "box" + (flag ? " urgent" : "");
    $("result").textContent = `${flag ? t.high : t.low} ${t.score}: ${result.toFixed(2)} (${t.cut}: ${cfg.threshold.toFixed(2)})`;
  }
}

function checkQuality(d, n) {
  let light = 0, skin = 0, sharp = 0;
  const gray = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const r = d[4*i], g = d[4*i+1], b = d[4*i+2], max = Math.max(r,g,b), diff = max - Math.min(r,g,b);
    gray[i] = .299*r + .587*g + .114*b; light += gray[i];
    let h = 0;
    if (diff) h = 60 * (max === r ? (g-b)/diff : max === g ? 2 + (b-r)/diff : 4 + (r-g)/diff);
    if (h < 0) h += 360;
    const s = max ? diff / max : 0;
    if ((h <= 45 || h >= 345) && s > .15 && s < .85) skin++;
  }
  for (let y = 1; y < n-1; y++) for (let x = 1; x < n-1; x++) {
    const i = y*n + x;
    sharp += Math.abs(4*gray[i] - gray[i-1] - gray[i+1] - gray[i-n] - gray[i+n]);
  }
  light /= n*n; skin /= n*n; sharp /= (n-2)**2;
  const out = [];
  if (light < 60) out.push("dark");
  if (light > 210) out.push("bright");
  if (skin < .7) out.push("notSkin");
  blocked = out.length > 0;
  if (sharp < 1.5) out.push("blur"); // warning only: smooth skin has little detail
  return out;
}

$("file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  result = undefined; $("heatWrap").hidden = true;
  const img = await createImageBitmap(f, { imageOrientation: "from-image" });
  const size = cfg?.size || 224, side = Math.min(img.width, img.height) * (cfg?.crop || .5);
  const c = $("view"), x = c.getContext("2d");
  c.width = c.height = size; x.imageSmoothingQuality = "high";
  x.drawImage(img, (img.width-side)/2, (img.height-side)/2, side, side, 0, 0, size, size);
  c.hidden = false;
  pixels = x.getImageData(0, 0, size, size).data;
  notes = checkQuality(pixels, size);
  e.target.value = "";
  render();
};

$("run").onclick = async () => {
  busy = true; render();
  const n = cfg.size, input = new Float32Array(3*n*n);
  for (let i = 0; i < n*n; i++) for (let k = 0; k < 3; k++) input[k*n*n + i] = pixels[4*i+k] / 255;
  const out = await session.run({ image: new ort.Tensor("float32", input, [1,3,n,n]) });
  result = 1 / (1 + Math.exp(-out.logit.data[0]));
  drawHeat(out.cam);
  busy = false; render();
};

function drawHeat(cam) {
  const [ , h, w] = cam.dims, vals = [...cam.data].map(v => Math.max(v, 0)), max = Math.max(...vals) || 1;
  const small = document.createElement("canvas");
  small.width = w; small.height = h;
  const s = small.getContext("2d"), m = s.createImageData(w, h);
  vals.forEach((v, i) => m.data.set([255, 0, 0, 160 * v / max], 4*i));
  s.putImageData(m, 0, 0);
  const x = $("heat").getContext("2d");
  x.drawImage($("view"), 0, 0, 224, 224);
  x.drawImage(small, 0, 0, 224, 224);
  $("heatWrap").hidden = false;
}

async function start() {
  render();
  try {
    if ("serviceWorker" in navigator) {
      await navigator.serviceWorker.register("sw.js");
      // wait until the worker controls the page, so every download below is cached
      if (!navigator.serviceWorker.controller)
        await new Promise(r => { navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }); setTimeout(r, 4000); });
      for (const u of ["./", "app.js", "manifest.json", "icon.svg"]) await fetch(u);
    }
    await new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = CDN + "ort.min.js"; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = fail;
      document.head.append(s);
    });
    ort.env.wasm.wasmPaths = CDN; ort.env.wasm.numThreads = 1;
    const r = await fetch("config.json");
    if (!r.ok) throw new Error("config.json missing");
    cfg = await r.json();
    session = await ort.InferenceSession.create("model.onnx", { executionProviders: ["wasm"] });
    ready = true;
  } catch (err) { console.error(err); ready = false; }
  render();
}

$("lang").onclick = () => { lang = lang === "en" ? "fr" : "en"; render(); };
start();
