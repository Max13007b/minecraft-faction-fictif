"use strict";
{
/* ---------- outils ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = c => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const nb = n => n.toLocaleString("fr-FR");
const pic = n => (window.IMG && IMG[n]) || `img/${n}.webp`;
const img = (n, alt = "", x = "") => `<img src="${pic(n)}" alt="${esc(alt)}" ${x}>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const alea = a => a[Math.floor(Math.random() * a.length)];
const H = 36e5;
const ilya = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.floor(m / 60)} h` : `il y a ${Math.floor(m / 1440)} j`; };
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const produit = id => PRODUITS.find(p => p.id === id);
const LUNE = `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f3e2c2" d="M4 0h5v1h1v1h1v2h1v4h-1v2h-1v1H9v1H5v-1H4v-2h1V8H4V6h1V4H3V2h1z"/><path fill="#d3b98f" d="M7 2h2v2H7zM8 7h2v1H8z"/><path fill="#f05a38" d="M3 5h1v2h1v2H3zM0 6h2v2H0zM1 10h1v1H1z"/></svg>`;
function face(nom) { // visage 8x8 tiré du pseudo
  const h = hash(nom), p = (a, k) => a[(h >>> k) % a.length];
  const peau = p(["#e8b68c", "#c98d62", "#8f5a3c", "#f3cfae", "#9fc3b8"], 0), chev = p(["#3b2a22", "#c2552f", "#e5bd62", "#1c1f26", "#cfd6d8", "#2f7f86"], 5), oeil = p(["#2f7f86", "#5a3a24", "#4d8a4e", "#f05a38"], 9), fond = p(["#1d5663", "#7a3a2c", "#5d5136", "#28465c"], 13);
  const r = (x, y, w, H2, c) => `<rect x="${x}" y="${y}" width="${w}" height="${H2}" fill="${c}"/>`;
  return `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${r(0, 0, 10, 10, fond) + r(1, 1, 8, 9, peau) + r(1, 1, 8, 2, chev) + r(1, 3, 1, 1 + (h >>> 16) % 4, chev) + r(8, 3, 1, 1 + (h >>> 18) % 4, chev) + ((h >>> 20) & 1 ? r(2, 3, 3, 1, chev) : "") + r(2, 5, 1, 1, "#fff") + r(3, 5, 1, 1, oeil) + r(6, 5, 1, 1, oeil) + r(7, 5, 1, 1, "#fff") + r(4, 6, 2, 1, "#0003") + ((h >>> 22) & 1 ? r(3, 7, 4, 2, chev) + r(4, 7, 2, 1, "#7b3b30") : r(4, 8, 2, 1, "#7b3b30"))}</svg>`;
}
function toast(t) { const d = document.createElement("div"); d.textContent = t; const z = $("#toasts"); z.append(d); while (z.children.length > 2) z.firstChild.remove(); setTimeout(() => d.remove(), 4200); }
function boite(titre, html) { const b = $("#boite"); b.innerHTML = `<h2 id="boite-t">${titre}</h2>${html}`; if (!b.open) b.showModal(); }
const fermer = () => $("#boite").open && $("#boite").close();

/* ---------- données, gardées dans ce navigateur ---------- */
const CLE = "cendrelune:1"; let secours = null;
function graine() {
  const t = Date.now();
  return { users: [], session: null, invite: { items: [], code: "" }, votes: {},
    sujets: SUJETS.map(([chan, par, h, v, titre, texte, o, rep], i) => ({ id: "s" + i, chan, par, t: t - h * H, v, titre, texte, ...o, rep: rep.map(([par, h, v, texte], j) => ({ id: `s${i}r${j}`, par, t: t - h * H, v, texte })) })),
    chat: CHAT.map(([par, m, texte]) => ({ par, t: t - m * 6e4, texte })) };
}
function lire() {
  if (secours) return secours;
  try { const d = JSON.parse(localStorage.getItem(CLE)); if (d && d.users && d.sujets) return d; } catch {}
  return ecrire(graine());
}
function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); secours = null; } catch { secours = d; } return d; }
function maj(f) { const d = lire(), r = f(d); ecrire(d); return r; }
const moi = (d = lire()) => d.users.find(u => u.id === d.session) || null;
const panierDe = d => (moi(d) || d.invite.items && { panier: d.invite }).panier;

/* ---------- comptes ---------- */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
async function hacher(mdp, sel) {
  if (!crypto.subtle) throw Error("Ton navigateur bloque le chiffrement ici. Ouvre le site en https ou depuis le fichier téléchargé.");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 210000, salt: new TextEncoder().encode(sel) }, k, 256));
}
const nouveauSel = () => hex(crypto.getRandomValues(new Uint8Array(16)));
function connecter(d, u) { // le panier d'invité rejoint celui du compte
  d.session = u.id;
  for (const i of d.invite.items) if (!(produit(i.id).rang < Math.max(0, ...u.panier.items.map(x => produit(x.id).rang || 0)))) ajouter(u.panier, u, i.id, i.taille, i.q);
  if (d.invite.code) u.panier.code = d.invite.code;
  d.invite = { items: [], code: "" };
}
const rangDe = u => u && u.grade ? produit(u.grade).rang : 0;

/* ---------- panier ---------- */
function ajouter(panier, u, id, taille = "", q = 1) {
  const p = produit(id); if (!p) return "Article introuvable.";
  if (p.type === "grade") {
    if (p.rang <= rangDe(u)) return `Tu as déjà le grade ${produit(u.grade).nom}.`;
    const autre = panier.items.find(i => produit(i.id).type === "grade");
    panier.items = panier.items.filter(i => i !== autre); panier.items.push({ id, taille: "", q: 1 }); return "";
  }
  const l = panier.items.find(i => i.id === id && i.taille === taille);
  if (l) l.q = Math.min(10, l.q + q); else panier.items.push({ id, taille, q });
  return "";
}
const prixDe = (p, u) => p.type === "grade" && u && u.grade ? Math.max(0, p.prix - produit(u.grade).prix) : p.prix;
function compter(panier, u) {
  const sous = panier.items.reduce((s, i) => s + prixDe(produit(i.id), u) * i.q, 0);
  const remise = Math.round(sous * (CODES[panier.code] || 0) / 100);
  return { sous, remise, total: sous - remise, n: panier.items.reduce((s, i) => s + i.q, 0) };
}

/* ---------- morceaux ---------- */
const ROLES = { admin: "Admin", builder: "Builder", modo: "Modo" };
const badge = nom => {
  const s = STAFF[nom]; if (s) return `<span class="tag ${s[0]}">${ROLES[s[0]]}</span>`;
  const u = lire().users.find(u => u.pseudo === nom) || (Object.hasOwn(JOUEURS, nom) ? { grade: JOUEURS[nom][2] } : {});
  return (u.grade ? `<span class="tag ${u.grade}">${produit(u.grade).nom}</span>` : "") + (u.titre ? `<span class="tag t">${esc(TITRES.find(t => t.id === u.titre).nom)}</span>` : "");
};
const joueur = nom => `<a class="jo" href="#joueur-${esc(nom)}">${face(nom)}<b>${esc(nom)}</b></a>`;
const citation = a => a ? `<button class="cite" data-a="voir" data-id="${esc(a.id)}"><b>${esc(a.par)}</b> ${esc(a.texte)}</button>` : "";
const SOC = {
  Discord: `<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill-rule="evenodd" d="M3 2h3v1h4V2h3v1h1v2h1v7h-1v1h-3v-2H5v2H2v-1H1V5h1V3h1zM5 6v3h2V6zm4 0v3h2V6z"/></svg>`,
  Twitter: `<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M10 2h3v1h2v1h-1v2h-1v4h-1v2h-2v1H8v1H2v-1H1v-1h3v-1H3v-1H2V9H1V7h1V6H1V3h1v1h2v1h2v1h2V4h1V3h1z"/></svg>`,
};
const socBtn = (n, c = "b2") => `<button class="btn ${c}" data-a="social" data-n="${n}">${SOC[n]}${n === "Discord" ? "Rejoindre le Discord" : "Suivre sur Twitter"}</button>`;

function tete() {
  const d = lire(), u = moi(d), n = compter(panierDe(d), u).n, r = route();
  const sec = /^(sujet|forum|joueur)/.test(r) ? "forum" : r;
  $("#tete").innerHTML = `<div class="in"><a class="logo" href="#accueil">${LUNE}Cendrelune</a>
  <nav id="nav" aria-label="Navigation principale">${[["accueil", "Accueil"], ["boutique", "Boutique"], ["carte", "Carte"], ["forum", "Forum"], ["apropos", "À propos"]].map(([h, t]) => `<a href="#${h}" ${sec === h ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <a class="hb" href="#panier" aria-label="Panier, ${n} article${n > 1 ? "s" : ""}"><span class="n">Panier</span><svg class="n0" width="22" height="22" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 1h9v3H1zM1 5h3v1h3V5h3v5H1zM5 4h1v2H5z"/></svg>${n ? `<b>${n}</b>` : ""}</a>
  <a class="hb" href="#${u ? "compte" : "connexion"}" ${u ? `aria-label="Mon compte, ${esc(u.pseudo)}"` : ""}>${u ? face(u.pseudo).replace("<svg", '<svg class="f"') + `<span class="n">${esc(u.pseudo)}</span>` : "Connexion"}</a>
  <button class="hb" id="menu" data-a="menu" aria-expanded="false" aria-controls="nav" aria-label="Menu"><svg width="22" height="22" viewBox="0 0 11 11" fill="currentColor" aria-hidden="true"><path d="M0 1h11v2H0zM0 5h11v2H0zM0 9h11v2H0z"/></svg></button></div>`;
}
function pied() {
  $("#pied").innerHTML = `<div class="soc">${["Discord", "Twitter"].map(n => `<button class="lien" data-a="social" data-n="${n}">${SOC[n]}${n}</button>`).join("")}<a class="lien" href="#sujet-s2">Règlement</a></div><p class="petit">Projet fictif, sans lien avec Mojang ni Microsoft. Rien n'est vendu, et comptes et messages restent dans ton navigateur.</p><a class="logo" href="#accueil">Cendrelune</a>`;
}

/* ---------- pages ---------- */
let joueurs = 1284;
const V = {};
V.accueil = () => `
<section class="hero">${img("hero", "Un château fort en voxels au crépuscule, devant une lune brisée dont les éclats tombent sur la vallée", 'fetchpriority="high"')}<canvas id="braises" aria-hidden="true"></canvas>
<div class="hero-t"><h1>La lune est tombée.<br>Prends ta part.</h1>
<div class="row"><a class="btn" href="#launcher" data-a="versLauncher">Télécharger le launcher</a><a class="btn b3" href="#apropos">En savoir plus</a></div>
<div class="hud"><p><i class="pt"></i><span><span id="joueurs">${nb(joueurs)}</span> joueurs en ligne</span></p><button class="ip" data-a="ip">${IP}<span>Copier l'IP</span></button></div></div></section>

<section class="chute">
<div class="chute-t"><h2>Vendredi, 21 h.<br>Un éclat tombe.</h2><p>La première faction qui le ramène à sa base remporte 900 Éclats. Les autres savent où tu habites.</p></div>
<div class="rebours" id="rebours" role="timer" aria-label="Temps avant la prochaine Chute"></div></section>

<section class="fort">${img("castle", "La forteresse vue de près, bannières rouges au vent", 'loading="lazy"')}
<h2>Construis le jour.<br>Pille la nuit.</h2><a class="btn b3 vers" href="#carte">Explorer la carte</a>
<ul><li><h3>Plante ta bannière</h3><p>15 membres, 2 alliances.</p></li><li><h3>Abats la muraille</h3><p>TNT, béliers, échelles. Rien ne tient éternellement.</p></li><li><h3>Prends les îles</h3><p>Elles se revendiquent aussi.</p></li></ul></section>

<section class="lance" id="launcher"><div class="fen"><div class="onglets" aria-hidden="true"><b>Jouer</b><span>Mods</span><span>Skins</span><span>Réglages</span></div>
<div class="sc">${img("crater", "Un morceau de lune incandescent planté dans la vallée", 'loading="lazy"')}<h2>Tout est dans<br>le launcher</h2></div>
<div class="bas"><div><p id="prog-t" aria-live="polite">Mods et shaders inclus. Minecraft Java requis.</p><div class="prog" role="progressbar" aria-label="Installation" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="prog"><i></i></div></div>
<button class="btn" id="dl" data-a="launcher">Télécharger pour ${/Mac/.test(navigator.userAgent) ? "macOS" : /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) ? "Linux" : "Windows"}</button></div></div><p class="petit">Launcher fictif : le bouton joue une démo, aucun fichier n'est téléchargé.</p></section>

<section class="disc"><ul>${[["Kerdrel", "Cratère repéré au nord-est. On part dans dix minutes."], ["Noxii", "Nous aussi. Enfin non. On ne vient pas du tout."], ["Sorbet", "J'apporte le pain."]].map(([n, t]) => `<li><a href="#joueur-${n}" aria-label="Profil de ${n}">${face(n)}</a><p><b>${n}</b>${t}</p></li>`).join("")}</ul>
<div><h2>Tout se trahit sur Discord</h2>${socBtn("Discord", "b3")}</div></section>`;

const ajoutBtn = (p, c = "", t = "Ajouter", off = false) => `<button class="btn ${c}" data-a="ajout" data-id="${p.id}" ${off ? "disabled" : ""}>${t}<span class="vh"> ${p.nom}</span></button>`;
V.boutique = () => {
  const u = moi(), r = rangDe(u), coffre = COINS[3];
  return `<div class="page tete-b"><h1>La boutique</h1><p>Code <b>CHUTE10</b> : 10 % de moins sur tout le panier.</p></div>
${GRADES.map(p => { const px = prixDe(p, u), a = p.rang <= r; return `<section class="gr g${p.rang}">${img(p.id, `Casque ${p.nom}`)}<div><h2>${p.nom}</h2><p>${p.plus.join(". ")}.</p></div><div class="achat"><span class="prix">${a ? "Acquis" : eur(px)}${!a && px < p.prix ? `<s>${eur(p.prix)}</s>` : ""}</span>${ajoutBtn(p, p.rang === 3 ? "" : "b3", a ? "Déjà à toi" : "Prendre ce grade", a)}</div></section>`; }).join("")}
<section class="ecl"><div>${img("coins4", "Un coffre rempli d'Éclats", 'loading="lazy"')}</div><div><h2>Éclats</h2><p>À dépenser en titres dans ton compte.</p>
<ul>${COINS.map(p => `<li>${img(p.id, "", 'loading="lazy"')}<b>${nb(p.n)}</b><span class="prix">${eur(p.prix)}</span>${ajoutBtn(p, "s b3")}</li>`).join("")}</ul></div></section>
<section class="merch creme"><h2>Merch</h2>${MERCH.map(p => `<article class="m-${p.id}">${img(p.id, p.nom, 'loading="lazy"')}<div class="row sp"><h3>${p.nom}</h3><span class="prix">${eur(p.prix)}</span></div><div class="row">${p.tailles ? `<label class="vh" for="t-${p.id}">Taille</label><select id="t-${p.id}">${p.tailles.map(t => `<option ${t === "M" ? "selected" : ""}>${t}</option>`).join("")}</select>` : ""}${ajoutBtn(p, "s")}</div></article>`).join("")}</section>`;
};

let apres = ""; // page à rouvrir après connexion
const champ = (id, l, x, aide = "") => `<div class="ch"><label for="${id}">${l}</label><input id="${id}" name="${id}" ${x} aria-describedby="e-${id}">${aide ? `<small>${aide}</small>` : ""}<div class="err" id="e-${id}"></div></div>`;
const mdp = (id, l, ac, aide = "") => `<div class="ch"><label for="${id}">${l}</label><div class="oeil"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" required aria-describedby="e-${id}"><button type="button" data-a="oeil" aria-label="Afficher le mot de passe">Afficher</button></div>${aide}<div class="err" id="e-${id}"></div></div>`;
V.connexion = () => moi() ? (location.replace("#compte"), "") : `<div class="auth">${img("castle", "", 'fetchpriority="high"')}<canvas id="braises" aria-hidden="true"></canvas><div><h1>Content de te revoir</h1><p>Ton panier, tes grades et tes sujets t'attendent.</p>
<form data-f="connexion" novalidate>${champ("ident", "Email ou pseudo Minecraft", 'autocomplete="username" required')}${mdp("mdp", "Mot de passe", "current-password")}<div class="err" id="e-form" role="alert"></div><button class="btn full" style="margin-top:8px">Se connecter</button></form>
<p style="margin-top:22px">Pas encore de compte ? <a href="#inscription">Rejoins l'aventure</a></p></div></div>`;
V.inscription = () => moi() ? (location.replace("#compte"), "") : `<div class="auth">${img("castle", "", 'fetchpriority="high"')}<canvas id="braises" aria-hidden="true"></canvas><div><h1>Rejoins l'aventure</h1><p>Un compte pour ton panier, tes grades et le forum. 100 Éclats offerts à l'arrivée.</p>
<form data-f="inscription" novalidate><p class="note" style="margin-bottom:20px">Site de démonstration : ton compte reste dans ce navigateur. N'utilise pas un vrai mot de passe.</p>
${champ("email", "Email", 'type="email" autocomplete="email" required')}${champ("pseudo", "Pseudo Minecraft", 'autocomplete="username" maxlength="16" spellcheck="false" required', "3 à 16 caractères : lettres, chiffres et _")}
${mdp("mdp", "Mot de passe", "new-password", `<div class="force" aria-hidden="true"><i id="force"></i></div><small id="force-t">8 caractères au minimum</small>`)}${mdp("mdp2", "Confirme le mot de passe", "new-password")}
<div class="err" id="e-form" role="alert"></div><button class="btn full" style="margin-top:8px">Créer mon compte</button></form>
<p style="margin-top:22px">Déjà un compte ? <a href="#connexion">Connecte-toi</a></p></div></div>`;

const nomLigne = i => esc(produit(i.id).type === "grade" ? "Grade " + produit(i.id).nom : produit(i.id).type === "coins" ? `${nb(produit(i.id).n)} Éclats` : produit(i.id).nom) + (i.taille ? `, taille ${esc(i.taille)}` : "");
V.panier = () => {
  const d = lire(), u = moi(d), pa = panierDe(d), c = compter(pa, u);
  if (!c.n) return `<div class="page"><div class="in"><h1>Ton panier</h1><div class="vide">${img("coins4", "")}<h2>Le coffre est vide</h2><p>Un grade, quelques Éclats ou une peluche : il y a de quoi le remplir.</p><a class="btn" href="#boutique">Voir la boutique</a></div></div></div>`;
  const merch = pa.items.some(i => produit(i.id).type === "merch");
  return `<div class="page"><div class="in"><h1>Ton panier</h1><p class="lead">${u ? `Enregistré sur le compte de ${esc(u.pseudo)}. Tu le retrouveras à ta prochaine connexion.` : `Tu n'es pas connecté. <a href="#connexion">Connecte-toi</a> pour garder ce panier sur ton compte.`}</p>
<div class="duo"><ul>${pa.items.map((i, k) => { const p = produit(i.id); return `<li class="li"><div class="slot ${p.type === "merch" ? "photo" : ""}">${img(p.id, "")}</div><div><h3>${nomLigne(i)}</h3><small>${p.type === "grade" && u && u.grade ? `Différence avec ton grade ${produit(u.grade).nom}` : eur(prixDe(p, u)) + " l'unité"}</small>${p.type === "grade" ? "" : `<div class="qte"><button data-a="q" data-k="${k}" data-v="-1" aria-label="Retirer un exemplaire">-</button><span aria-label="Quantité">${i.q}</span><button data-a="q" data-k="${k}" data-v="1" aria-label="Ajouter un exemplaire" ${i.q >= 10 ? "disabled" : ""}>+</button></div>`}</div><div><div class="prix">${eur(prixDe(p, u) * i.q)}</div><button class="lien" data-a="oter" data-k="${k}">Retirer<span class="vh"> ${nomLigne(i)}</span></button></div></li>`; }).join("")}</ul>
<aside class="recap"><form data-f="code" class="row" style="flex-wrap:nowrap"><label class="vh" for="code">Code promo</label><input id="code" name="code" placeholder="Code promo" value="${esc(pa.code || "")}" autocomplete="off"><button class="btn b2 s" style="background:var(--trait)">OK</button></form>
<div class="tot"><span>Sous-total</span><span>${eur(c.sous)}</span>${c.remise ? `<span>Code ${esc(pa.code)}</span><span>-${eur(c.remise)}</span>` : ""}<span class="g">Total</span><span class="g">${eur(c.total)}</span></div>
<fieldset class="pay" style="border:0;padding:0;margin:0 0 16px"><legend style="font-weight:600">Moyen de paiement fictif</legend>${["Carte de démonstration", "Bourse d'émeraudes", "Crédit du forgeron"].map((m, i) => `<label><input type="radio" name="pay" value="${m}" ${i ? "" : "checked"}>${m}</label>`).join("")}</fieldset>
<button class="btn full" data-a="payer">${u ? "Payer (simulation)" : "Se connecter pour payer"}</button><p class="petit" style="margin-top:12px">Aucun argent n'est débité et aucune carte n'est demandée.${merch ? " Le merch est livré à ton avant-poste, inutile de donner une adresse." : ""}</p></aside></div></div></div>`;
};

V.compte = () => {
  const d = lire(), u = moi(d); if (!u) { apres = "compte"; location.replace("#connexion"); return ""; }
  const c = compter(u.panier, u), miens = d.sujets.filter(s => s.par === u.pseudo);
  return `<div class="page"><div class="in"><div class="prof">${face(u.pseudo)}<div><h1>${esc(u.pseudo)}</h1><div class="row" style="margin-top:12px;gap:8px">${badge(u.pseudo) || '<span class="tag">Sans grade</span>'}<a href="#joueur-${esc(u.pseudo)}">Mon profil public</a><span class="petit">Membre depuis le ${new Date(u.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span></div></div><div class="solde">${nb(u.eclats)}<small>Éclats</small></div></div>
<div class="duo"><div>
<section class="bloc"><div class="row sp"><h2>Ton panier</h2>${c.n ? `<a class="btn s" href="#panier">Voir et payer, ${eur(c.total)}</a>` : ""}</div>${c.n ? `<ul>${u.panier.items.map(i => `<li class="li"><div class="slot ${produit(i.id).type === "merch" ? "photo" : ""}">${img(i.id, "")}</div><h3>${nomLigne(i)}</h3><span>x ${i.q}</span></li>`).join("")}</ul>` : `<p>Il est vide. <a href="#boutique">Passe à la boutique</a> pour le remplir.</p>`}</section>
<section class="bloc"><h2>Tes commandes</h2>${u.cmd.length ? u.cmd.slice().reverse().map(o => `<details class="cmd"><summary><b>${o.id}</b>, ${new Date(o.t).toLocaleDateString("fr-FR")}, ${eur(o.total)}</summary><ul>${o.lignes.map(l => `<li>${esc(l.nom)} x ${l.q}, ${eur(l.prix)}</li>`).join("")}</ul><p class="petit">Payée avec : ${esc(o.pay)}. ${o.merch ? "Merch en route vers ton avant-poste." : "Activée sur ton compte."}</p></details>`).join("") : "<p>Aucune commande pour l'instant.</p>"}</section>
<section class="bloc"><h2>Tes sujets</h2>${miens.length ? `<ul>${miens.map(s => `<li><a class="lien" href="#sujet-${s.id}">${esc(s.titre)}</a> <span class="petit">${s.rep.length} réponse${s.rep.length > 1 ? "s" : ""}</span></li>`).join("")}</ul>` : `<p>Tu n'as rien publié. <a href="#forum">Lance une discussion</a>.</p>`}</section></div>
<aside><section class="bloc"><h2>Titres</h2><ul class="titres">${TITRES.map(t => { const a = u.titres.includes(t.id), e = u.titre === t.id; return `<li><span>${t.nom}</span><button class="btn s ${a ? "b3" : ""}" data-a="titre" data-id="${t.id}" ${!a && u.eclats < t.prix ? "disabled" : ""}>${e ? "Retirer" : a ? "Porter" : nb(t.prix) + " Éclats"}<span class="vh"> ${t.nom}</span></button></li>`; }).join("")}</ul></section>
<section class="bloc"><h2>Sécurité</h2><p>${esc(u.email)}</p><details><summary>Changer de mot de passe</summary><form data-f="mdp" novalidate>${mdp("ancien", "Mot de passe actuel", "current-password")}${mdp("mdp", "Nouveau mot de passe", "new-password")}<button class="btn s">Enregistrer</button></form></details>
<button class="btn b2 full" style="margin-top:12px;background:var(--trait)" data-a="sortir">Se déconnecter</button><button class="lien" data-a="supprimer">Supprimer mon compte</button></section></aside></div></div></div>`;
};

/* forum */
let tri = "populaire", cherche = "";
const voteBtn = (id, v) => `<button class="vote" data-a="vote" data-id="${id}" aria-pressed="${!!aVote(id)}" aria-label="Voter pour, ${v} votes">${v}</button>`;
const aVote = id => { const d = lire(), u = moi(d); return u && (d.votes[u.id] || []).includes(id); };
const auteur = (nom, t) => `<div class="meta">${joueur(nom)}${badge(nom)}<span>${ilya(t)}</span></div>`;
function canaux(actif) { const d = lire(); let g = ""; return `<nav class="chans" aria-label="Channels">${CHANS.map(c => (c.g !== g ? `<h2>${g = c.g}</h2>` : "") + `<a href="#forum-${c.id}" ${c.id === actif ? 'aria-current="page"' : ""}>${c.nom}<span>${c.chat ? "live" : d.sujets.filter(s => s.chan === c.id).length}</span></a>`).join("")}</nav>`; }
function enLigne() { // l'équipe, puis les grades du plus cher au moins cher
  const u = moi(), tous = Object.keys(JOUEURS).filter(n => !u || n !== u.pseudo).map(n => [n, STAFF[n] ? STAFF[n][0] : JOUEURS[n][2] || ""]); if (u) tous.unshift([u.pseudo, u.grade]);
  const groupes = [["admin", "Admins"], ["builder", "Builders"], ["modo", "Modos"], ...[...GRADES].sort((a, b) => b.prix - a.prix).map(g => [g.id, g.nom]), ["", "Sans grade"]];
  return `<aside class="membres" aria-label="Joueurs en ligne">${groupes.map(([k, t]) => { const l = tous.filter(x => x[1] === k); return l.length ? `<section class="${k}"><h2>${t}<span>${l.length}</span></h2><ul>${l.map(([n]) => `<li>${joueur(n)}</li>`).join("")}</ul></section>` : ""; }).join("")}<p class="petit">Et ${nb(joueurs - tous.length)} autres en jeu. Joueurs simulés : tes messages ne quittent pas ton navigateur.</p></aside>`;
}
const cadre = (c, h) => `<div class="page"><div class="forum"><div class="cote">${canaux(c)}</div><div>${h}</div>${enLigne()}</div></div>`;
const listeSujets = c => {
  const q = cherche.toLowerCase().trim(), l = lire().sujets.filter(s => (q || !c || s.chan === c) && (!q || (s.titre + " " + s.texte + " " + s.par).toLowerCase().includes(q)));
  l.sort((a, b) => (c && !q ? !!b.pin - !!a.pin : 0) || (tri === "recent" ? b.t - a.t : b.v + b.rep.length * 3 - a.v - a.rep.length * 3));
  return l.map(s => `<article class="suj ${s.pin && c ? "pin" : ""}">${voteBtn(s.id, s.v)}<div class="c"><h3><a href="#sujet-${s.id}">${esc(s.titre)}</a></h3><p class="ex">${esc(s.texte)}</p><div class="meta">${joueur(s.par)}${badge(s.par)}<span>${ilya(s.t)}</span><span>${s.rep.length} réponse${s.rep.length > 1 ? "s" : ""}</span>${s.pin ? "<span>épinglé</span>" : ""}${s.ok ? '<span class="resolu">résolu</span>' : ""}${!c || q ? `<span>#${CHANS.find(x => x.id === s.chan).nom}</span>` : ""}</div></div></article>`).join("") || `<div class="vide"><h2>${q ? "Rien trouvé" : "Personne n'a encore parlé"}</h2><p>${q ? "Essaie un autre mot." : "Lance la première discussion."}</p></div>`;
};
V.forum = () => pageForum("");
function pageForum(id) {
  const c = CHANS.find(x => x.id === id); if (id && !c) return V.perdu(); if (c && c.chat) return pageChat(c);
  const peut = !c || !c.ro;
  return cadre(id, `<div class="row sp"><h1>${c ? "#" + c.nom : "Le forum"}</h1>${peut ? `<button class="btn" data-a="nouveau" data-c="${id}">Nouveau sujet</button>` : ""}</div>
<h2 class="vh">Sujets</h2><div class="outils"><label class="vh" for="cherche">Rechercher</label><input id="cherche" type="search" placeholder="Rechercher dans le forum" value="${esc(cherche)}"><div class="seg" role="group" aria-label="Trier">${[["populaire", "Populaires"], ["recent", "Récents"]].map(([k, t]) => `<button data-a="tri" data-k="${k}" aria-pressed="${tri === k}">${t}</button>`).join("")}</div></div><div id="liste">${listeSujets(id)}</div>`);
}
function pageSujet(id) {
  const d = lire(), s = d.sujets.find(x => x.id === id), u = moi(d); if (!s) return V.perdu();
  const a = u && u.pseudo === s.par, c = CHANS.find(x => x.id === s.chan);
  return cadre(s.chan, `<a class="lien" href="#forum-${s.chan}">Retour à #${c.nom}</a><article class="suj">${voteBtn(s.id, s.v)}<div class="c" id="${s.id}">${auteur(s.par, s.t)}<h1 style="font-size:42px;margin-top:12px;overflow-wrap:anywhere">${esc(s.titre)}</h1><p class="corps">${esc(s.texte)}</p><div class="row">${s.ok ? '<span class="resolu">Résolu</span>' : ""}${a ? `<button class="lien" data-a="resolu" data-id="${s.id}">${s.ok ? "Rouvrir" : "Marquer comme résolu"}</button><button class="lien" data-a="supSujet" data-id="${s.id}">Supprimer</button>` : ""}</div></div></article>
<h2 style="font-size:32px;margin:28px 0 14px">${s.rep.length ? `${s.rep.length} réponse${s.rep.length > 1 ? "s" : ""}` : "Aucune réponse pour l'instant"}</h2>
${s.rep.map(r => `<article class="suj rep ${STAFF[r.par] ? "adm" : ""}">${voteBtn(r.id, r.v)}<div class="c" id="${r.id}">${auteur(r.par, r.t)}${citation(r.a)}<p class="corps" style="margin-bottom:0">${esc(r.texte)}</p>${r.auto ? '<p class="petit" style="margin-top:8px">Réponse automatique de démonstration</p>' : ""}${u ? `<button class="lien rp" data-a="citer" data-id="${r.id}">Répondre<span class="vh"> à ${esc(r.par)}</span></button>` : ""}${u && u.pseudo === r.par ? ` <button class="lien" data-a="supRep" data-id="${s.id}" data-r="${r.id}">Supprimer</button>` : ""}</div></article>`).join("")}<p id="ecrit" style="padding:0" aria-live="polite"></p>
${u ? `<form data-f="reponse" data-id="${s.id}" style="margin-top:18px"><label for="rep">Ta réponse</label><div id="cible" class="cible"></div><textarea id="rep" name="rep" maxlength="2000" required></textarea><div class="err" id="e-rep"></div><button class="btn" style="margin-top:12px">Répondre</button></form>` : `<div class="row"><p>Connecte-toi pour répondre et voter.</p><button class="btn s" data-a="login">Connexion</button></div>`}`);
}
const idM = m => "m" + m.t + "-" + m.par; // identifiant stable d'un message du chat
const bulles = () => lire().chat.map(m => `<div class="msg" id="${idM(m)}"><a href="#joueur-${esc(m.par)}" aria-hidden="true" tabindex="-1">${face(m.par)}</a><div>${citation(m.a)}<a class="nom" href="#joueur-${esc(m.par)}"><b>${esc(m.par)}</b></a> ${badge(m.par)} <small>${ilya(m.t)}</small><p>${esc(m.texte)}</p></div>${moi() ? `<button class="lien rp" data-a="citer" data-id="${idM(m)}">Répondre<span class="vh"> à ${esc(m.par)}</span></button>` : ""}</div>`).join("");
let cible = null; // message auquel on répond
const barre = () => cible ? `<span>Réponse à <b>${esc(cible.par)}</b> : ${esc(cible.texte)}</span><button type="button" class="lien" data-a="pasCiter">Annuler</button>` : "";
const poserBarre = () => { const c = $("#cible"); if (c) c.innerHTML = barre(); };
function pageJoueur(nom) {
  const d = lire(), u = d.users.find(u => u.pseudo === nom), j = Object.hasOwn(JOUEURS, nom) ? JOUEURS[nom] : null; if (!u && !j) return V.perdu();
  const suj = d.sujets.filter(s => s.par === nom).sort((a, b) => b.t - a.t), rep = d.sujets.flatMap(s => s.rep.filter(r => r.par === nom).map(r => ({ s, r }))).sort((a, b) => b.r.t - a.r.t), dit = d.chat.filter(m => m.par === nom).slice(-3).reverse();
  const votes = [...suj, ...rep.map(x => x.r)].reduce((n, x) => n + x.v, 0), lui = u && moi(d) === u;
  return `<div class="page joueur"><div class="jt">${face(nom)}<div><h1>${esc(nom)}</h1><div class="row">${badge(nom)}<span>${j ? j[0] : `Membre depuis le ${new Date(u.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`}</span></div>${j ? `<p>${j[1]}</p>` : ""}${lui ? '<a class="lien" href="#compte">Gérer mon compte</a>' : `<button class="btn" data-a="interpeller" data-n="${esc(nom)}">Interpeller à la taverne</button>`}</div>
<p class="solde">${votes}<small>vote${votes > 1 ? "s" : ""} reçu${votes > 1 ? "s" : ""}</small></p></div>
<div class="jl"><section><h2>Sujets</h2>${suj.map(s => `<a href="#sujet-${s.id}"><h3>${esc(s.titre)}</h3><span>${ilya(s.t)}, ${s.rep.length} réponse${s.rep.length > 1 ? "s" : ""}</span></a>`).join("") || "<p>Aucun sujet.</p>"}</section>
<section><h2>Réponses</h2>${rep.slice(0, 6).map(({ s, r }) => `<a href="#sujet-${s.id}"><p>${esc(r.texte)}</p><span>dans ${esc(s.titre)}</span></a>`).join("") || "<p>Aucune réponse.</p>"}${dit.length ? `<h2>À la taverne</h2>${dit.map(m => `<a href="#forum-taverne"><p>${esc(m.texte)}</p><span>${ilya(m.t)}</span></a>`).join("")}` : ""}</section></div></div>`;
}
function pageChat(c) {
  return cadre(c.id, `<div class="chat"><h1>#${c.nom}</h1><div id="msgs" role="log" tabindex="0" aria-label="Messages">${bulles()}</div><div id="ecrit"></div>
${moi() ? `<div id="cible" class="cible"></div><form data-f="chat"><label class="vh" for="mess">Ton message</label><input id="mess" name="mess" maxlength="300" placeholder="Écris à la taverne" autocomplete="off"><button class="btn s">Envoyer</button></form>` : `<div class="cta row sp"><p>Connecte-toi pour parler.</p><button class="btn s" data-a="login">Connexion</button></div>`}</div>`);
}
const bas = () => { const m = $("#msgs"); if (m) m.scrollTop = m.scrollHeight; };
function dire(par, texte, a) {
  maj(d => { d.chat.push({ par, t: Date.now(), texte, ...a && { a } }); d.chat = d.chat.slice(-120); });
  const m = $("#msgs"); if (!m) return; const colle = m.scrollHeight - m.scrollTop - m.clientHeight < 80 || moi()?.pseudo === par;
  m.innerHTML = bulles(); if (colle) bas();
}
function bavarder(par, texte, attente, a) {
  setTimeout(() => { if ($("#msgs")) $("#ecrit").textContent = `${par} écrit...`; }, attente * .3);
  setTimeout(() => { if ($("#msgs")) $("#ecrit").textContent = ""; dire(par, texte, a); }, attente);
}

V.apropos = () => `<section class="recit">${img("hero", "La vallée de Cendrelune au crépuscule")}<h1>Tout a commencé<br>par une base rasée</h1></section>
<section class="texte"><p class="gros">Hiver 2021. Trois amis passent quatre mois à bâtir une forteresse sur un serveur dont plus personne ne se souvient. Un mardi, à 4 h du matin, elle disparaît en onze minutes.</p>
<div><p>Ils auraient pu arrêter là. À la place, ils ont regardé la vidéo du raid, vingt fois. L'approche par la rivière, le leurre à la porte nord, le trou dans le mur exactement au bon endroit. Ils venaient de perdre, et ils n'avaient jamais autant aimé ce jeu.</p>
<p>Alors ils ont ouvert leur propre monde. Un monde où une défaite se raconte aussi bien qu'une victoire. Il leur manquait une raison de se battre. Torgal a cassé la lune.</p>
<p>La légende dit qu'une faction qui réunirait tous les morceaux pourrait la réparer. Personne ici n'a envie d'essayer.</p></div></section>
<section class="saisons">${[["2022", "La fissure", "Première Chute. Personne n'avait prévu de seau d'eau."], ["2023", "Les bannières", "Les alliances, puis les premières grandes trahisons."], ["2025", "Le launcher", "Les mods maison, installés en un clic."], ["2026", "La lune se rapproche", "Les îles flottantes deviennent des territoires."]].map(([a, t, x]) => `<div><b>${a}</b><h2>${t}</h2><p>${x}</p></div>`).join("")}</section>
<section class="staff creme"><h2>Ceux qui rallument les torches</h2>${Object.entries(STAFF).map(([n, [r, x]]) => `<div class="${r}"><a href="#joueur-${n}">${face(n)}<h3>${n}</h3></a><p>${x}</p></div>`).join("")}</section>`;
V.perdu = () => `<div class="page"><div class="in vide">${img("peluche", "")}<h1>Tu es sorti de la carte</h1><p>Cette page n'existe pas, ou quelqu'un l'a pillée.</p><a class="btn" href="#accueil">Retour au spawn</a></div></div>`;

V.carte = () => `<div class="carte" id="carte"><div class="monde">${img("carte", "Carte du monde vue du ciel : une île, six villes, un cratère et des îles flottantes", 'draggable="false"')}${LIEUX.map(([n, x, y], i) => `<button class="lieu" data-a="lieu" data-i="${i}" style="left:${x}px;top:${y}px">${n}</button>`).join("")}</div>
<div class="c-lieux"><h1>Carte</h1><div>${LIEUX.map(([n], i) => `<button data-a="lieu" data-i="${i}">${n}</button>`).join("")}</div><p id="c-info" aria-live="polite">Glisse pour te déplacer, molette pour zoomer.</p></div>
<div class="c-zoom"><button data-a="zoom" data-v="1.5" aria-label="Zoomer">+</button><button data-a="zoom" data-v=".667" aria-label="Dézoomer">-</button></div><p class="c-pos" id="c-pos" aria-hidden="true">X 0, Z 0</p></div>`;

/* ---------- carte ---------- */
let vue = null; // x, y : point de la carte au centre de l'écran ; z : zoom
function cadrer(doux) {
  const c = $("#carte"), W = c.clientWidth, H = c.clientHeight, min = Math.max(W / 1200, H / 800);
  vue.z = Math.min(8, Math.max(min, vue.z)); const bx = W / 2 / vue.z, by = H / 2 / vue.z;
  vue.x = Math.min(1200 - bx, Math.max(bx, vue.x)); vue.y = Math.min(800 - by, Math.max(by, vue.y));
  const m = $(".monde"); m.classList.toggle("doux", !!doux); m.style.setProperty("--z", vue.z); m.style.transform = `translate(${W / 2 - vue.x * vue.z}px,${H / 2 - vue.y * vue.z}px) scale(${vue.z})`;
}
function zoomer(k, px, py) { // garde le point visé sous le curseur
  const c = $("#carte"), dx = px - c.clientWidth / 2, dy = py - c.clientHeight / 2, z = vue.z, mx = vue.x + dx / z, my = vue.y + dy / z;
  vue.z = Math.min(8, Math.max(c.clientWidth / 1200, c.clientHeight / 800, z * k)); vue.x = mx - dx / vue.z; vue.y = my - dy / vue.z; cadrer();
}
function carte() {
  const c = $("#carte"); if (!c) return; vue ||= { x: 600, y: 390, z: 1 }; cadrer();
  const P = new Map(), ici = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.addEventListener("wheel", e => { if (e.target.closest(".c-lieux")) return; e.preventDefault(); zoomer(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), ...ici(e)); }, { passive: false });
  c.addEventListener("pointerdown", e => { if (!e.target.closest("button,.c-lieux")) { P.set(e.pointerId, ici(e)); c.setPointerCapture(e.pointerId); } });
  c.addEventListener("pointermove", e => {
    const [x, y] = ici(e), a = P.get(e.pointerId); $("#c-pos").textContent = `X ${Math.round((vue.x + (x - c.clientWidth / 2) / vue.z - 520) * 10)}, Z ${Math.round((vue.y + (y - c.clientHeight / 2) / vue.z - 410) * 10)}`;
    if (!a) return; const o = [...P].find(([id]) => id !== e.pointerId)?.[1]; P.set(e.pointerId, [x, y]);
    if (o) zoomer(Math.hypot(x - o[0], y - o[1]) / Math.max(1, Math.hypot(a[0] - o[0], a[1] - o[1])), (x + o[0]) / 2, (y + o[1]) / 2); else { vue.x -= (x - a[0]) / vue.z; vue.y -= (y - a[1]) / vue.z; cadrer(); }
  });
  for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, e => P.delete(e.pointerId));
}
addEventListener("resize", () => { if ($("#carte")) cadrer(); });

/* ---------- navigation ---------- */
const route = () => location.hash.slice(1) || "accueil"; // que des ancres ASCII, rien à décoder
const TITRE = { accueil: "", boutique: "Boutique", forum: "Forum", carte: "Carte", apropos: "À propos", connexion: "Connexion", inscription: "Inscription", panier: "Panier", compte: "Mon compte" };
let avant = null, aCiter = null;
function rendre(garder) {
  const r = route(); let h;
  if (r === "launcher") { if (!$("#launcher")) { history.replaceState(null, "", "#accueil"); rendre(); } $("#launcher").scrollIntoView(); return; }
  if (r === "vue") return;
  if (r.startsWith("forum-")) h = pageForum(r.slice(6)); else if (r.startsWith("sujet-")) h = pageSujet(r.slice(6)); else if (r.startsWith("joueur-")) h = pageJoueur(r.slice(7)); else h = (Object.hasOwn(TITRE, r) ? V[r] : V.perdu)();
  if (route() !== r) return;
  $("#vue").innerHTML = h.replace(/ ([!?:;»])/g, "\u00a0$1").replace(/(\d) (?=\d{3}\b)/g, "$1\u00a0"); tete(); const nomPage = TITRE[r] || (/^(sujet|forum|joueur)-/.test(r) && $("#vue h1")?.firstChild.textContent); document.title = nomPage ? `${nomPage} · Cendrelune` : "Cendrelune";
  $("#vue").classList.toggle("neuf", !garder); if (!garder) { scrollTo({ top: 0, behavior: "instant" }); fermer(); if (avant !== null && avant !== r) $("#vue").focus({ preventScroll: true }); }
  if (avant !== r && !garder) cible = null; if (aCiter && r === "forum-taverne") { cible = aCiter; aCiter = null; } avant = r; poserBarre(); bas(); if (r === "accueil") rebours(); braises(); carte();
}
addEventListener("hashchange", () => { if (!route().startsWith("forum")) cherche = ""; rendre(); });
addEventListener("storage", e => { if (e.key === CLE && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) rendre(true); });

/* ---------- vie de l'accueil ---------- */
function rebours() {
  const el = $("#rebours"); if (!el) return;
  const n = new Date(), v = new Date(n); v.setHours(21, 0, 0, 0); v.setDate(v.getDate() + (5 - v.getDay() + 7) % 7); if (v <= n) v.setDate(v.getDate() + 7);
  const s = Math.floor((v - n) / 1000);
  el.innerHTML = [[Math.floor(s / 86400), "j"], [Math.floor(s / 3600) % 24, "h"], [Math.floor(s / 60) % 60, "min"], [s % 60, "s"]].map(([x, t]) => `<span>${String(x).padStart(2, "0")}<small>${t}</small></span>`).join("");
}
setInterval(rebours, 1000);
setInterval(() => { joueurs = Math.max(1180, Math.min(1390, joueurs + Math.round(Math.random() * 14 - 7))); const e = $("#joueurs"); if (e) e.textContent = nb(joueurs); }, 3500);
function braises() {
  const c = $("#braises"); if (!c || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const x = c.getContext("2d"), P = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .05, s: 3 + Math.floor(Math.random() * 3) * 2, c: alea(["#ff8a5c", "#ffd9a0", "#f3e2c2"]) }));
  let t0 = 0; const pas = t => { if (!c.isConnected) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
    if (scrollY < innerHeight) { if (c.width !== c.clientWidth) c.width = c.clientWidth; if (c.height !== c.clientHeight) c.height = c.clientHeight; x.clearRect(0, 0, c.width, c.height);
      for (const p of P) { p.y += p.v * dt * 1.6; p.x -= p.v * dt; if (p.y > 1) { p.y = -.02; p.x = Math.random() * 1.2; } x.globalAlpha = .75 * (1 - p.y * .6); x.fillStyle = p.c; x.fillRect(p.x * c.width, p.y * c.height, p.s, p.s); } }
    requestAnimationFrame(pas); }; requestAnimationFrame(pas);
}
setInterval(() => { if ($("#msgs") && !document.hidden && Math.random() < .6) bavarder(alea(["Pixelle", "Noxii", "Kerdrel", "Sorbet", "Tibo_le_Vrai"]), alea(BAVARD), 2600); }, 22000);

/* ---------- actions ---------- */
const besoinLogin = () => { apres = route(); location.hash = "connexion"; toast("Connecte-toi d'abord, on te ramène ici ensuite."); };
const A = {
  skip(e) { e.preventDefault(); $("#vue").focus(); },
  menu(_, b) { const o = $("#nav").classList.toggle("on"); b.setAttribute("aria-expanded", o); },
  fermer,
  versLauncher(e) { e.preventDefault(); $("#launcher").scrollIntoView(); },
  login: besoinLogin,
  lieu(_, b) { const [n, x, y, q, d] = LIEUX[b.dataset.i]; vue = { x, y, z: Math.max(3.4, vue.z) }; cadrer(true); $("#c-info").innerHTML = `<b>${n}</b> <span>${q}</span><br>${d}`; document.querySelectorAll("[data-a=lieu]").forEach(e => e.setAttribute("aria-pressed", e.dataset.i === b.dataset.i)); },
  zoom(_, b) { const c = $("#carte"); zoomer(+b.dataset.v, c.clientWidth / 2, c.clientHeight / 2); $(".monde").classList.add("doux"); },
  async ip() { try { await navigator.clipboard.writeText(IP); toast("IP copiée. On se retrouve en jeu !"); } catch { boite("L'adresse du serveur", `<input readonly value="${IP}" aria-label="Adresse du serveur" onfocus="this.select()"><div class="row"><button class="btn b2" data-a="fermer">Fermer</button></div>`); } },
  social(_, b) { boite(`${b.dataset.n} de Cendrelune`, `<p>Le serveur est fictif, son ${b.dataset.n} aussi : ce bouton ne mène nulle part pour l'instant. La vraie discussion se passe dans la taverne du forum.</p><div class="row"><a class="btn" href="#forum-taverne">Aller à la taverne</a><button class="btn b2" data-a="fermer">Fermer</button></div>`); },
  launcher(_, b) {
    b.disabled = true; let p = 0; const E = [[0, "Téléchargement du launcher"], [35, "Installation des mods"], [70, "Préparation des shaders"], [92, "Vérification des fichiers"]];
    
    const i = setInterval(() => { const g = $("#prog"); if (!g) return clearInterval(i); p = Math.min(100, p + 2 + Math.random() * 5); g.firstElementChild.style.width = p + "%"; g.setAttribute("aria-valuenow", Math.round(p)); $("#prog-t").textContent = p < 100 ? E.filter(e => e[0] <= p).pop()[1] : "Prêt à jouer ! Fin de la démo : aucun fichier n'a été téléchargé."; if (p >= 100) { clearInterval(i); b.disabled = false; b.textContent = "Rejouer la démo"; } }, 130);
  },
  ajout(_, b) {
    const id = b.dataset.id, t = $(`#t-${id}`)?.value || "", err = maj(d => ajouter(panierDe(d), moi(d), id, t)); tete();
    toast(err || `${produit(id).nom} ajouté au panier.`);
  },
  q(_, b) { maj(d => { const i = panierDe(d).items[b.dataset.k]; i.q = Math.min(10, i.q + +b.dataset.v); if (i.q < 1) panierDe(d).items.splice(b.dataset.k, 1); }); rendre(true); $(`[data-a=q][data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`)?.focus(); },
  oter(_, b) { maj(d => panierDe(d).items.splice(b.dataset.k, 1)); rendre(true); toast("Article retiré."); },
  payer(_, b) {
    if (!moi()) return besoinLogin();
    const pay = $("[name=pay]:checked").value; b.disabled = true; b.textContent = "Le forgeron compte tes pièces...";
    setTimeout(() => {
      const o = maj(d => {
        const u = moi(d); if (!u || !u.panier.items.length) return null; const c = compter(u.panier, u);
        const o = { id: "CL-" + uid().slice(-6).toUpperCase(), t: Date.now(), pay, total: c.total, merch: false, gain: 0, grade: "", lignes: u.panier.items.map(i => ({ nom: nomLigne(i).replace(/&#39;/g, "'"), q: i.q, prix: prixDe(produit(i.id), u) * i.q })) };
        for (const i of u.panier.items) { const p = produit(i.id); if (p.type === "coins") o.gain += p.n * i.q; if (p.type === "merch") o.merch = true; if (p.type === "grade") { o.grade = p.nom; u.grade = p.id; if (p.rang === 3) o.gain += 1000; } }
        u.eclats += o.gain; u.cmd.push(o); u.panier = { items: [], code: "" }; return o;
      });
      if (!o) return rendre(true); rendre(true);
      boite("Commande confirmée !", `<p>${[o.grade && `Le grade ${o.grade} est actif sur ton compte.`, o.gain && `${nb(o.gain)} Éclats t'ont été crédités.`, o.merch && "Ton merch part vers ton avant-poste."].filter(Boolean).join(" ")}</p><div class="recu"><b>Commande</b><b>${o.id}</b>${o.lignes.map(l => `<span>${esc(l.nom)} x ${l.q}</span><span>${eur(l.prix)}</span>`).join("")}<b>Total simulé</b><b>${eur(o.total)}</b></div><div class="row"><a class="btn" href="#compte">Voir mon compte</a><button class="btn b2" data-a="fermer">Fermer</button></div>`);
    }, 1300);
  },
  titre(_, b) { const id = b.dataset.id, t = TITRES.find(t => t.id === id); const m = maj(d => { const u = moi(d); if (u.titre === id) { u.titre = ""; return "Titre retiré."; } if (!u.titres.includes(id)) { if (u.eclats < t.prix) return "Il te manque des Éclats."; u.eclats -= t.prix; u.titres.push(id); } u.titre = id; return `Tu portes le titre « ${t.nom} ».`; }); rendre(true); toast(m); },
  sortir() { maj(d => { d.session = null; }); location.hash = "accueil"; tete(); toast("Déconnecté. À vendredi !"); },
  supprimer() { boite("Supprimer ton compte ?", `<p>Ton grade, tes Éclats, tes commandes, ton panier, tes sujets et tes messages seront effacés. C'est définitif.</p><div class="row"><button class="btn" data-a="supprimerOui">Supprimer définitivement</button><button class="btn b2" data-a="fermer">Annuler</button></div>`); },
  supprimerOui() { maj(d => { const u = moi(d); d.users = d.users.filter(x => x !== u); delete d.votes[u.id]; d.sujets = d.sujets.filter(s => s.par !== u.pseudo); d.sujets.forEach(s => { s.rep = s.rep.filter(r => r.par !== u.pseudo); }); d.chat = d.chat.filter(m => m.par !== u.pseudo); d.session = null; }); fermer(); location.hash = "accueil"; toast("Compte supprimé."); },
  oeil(_, b) { const i = b.previousElementSibling, v = i.type === "password"; i.type = v ? "text" : "password"; b.textContent = v ? "Masquer" : "Afficher"; b.setAttribute("aria-label", v ? "Masquer le mot de passe" : "Afficher le mot de passe"); },
  tri(_, b) { tri = b.dataset.k; $$("[data-a=tri]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#liste").innerHTML = listeSujets(route().slice(6)); },
  vote(_, b) {
    if (!moi()) return besoinLogin(); const id = b.dataset.id;
    const [v, on] = maj(d => { const l = d.votes[d.session] ||= [], o = d.sujets.find(s => s.id === id) || d.sujets.flatMap(s => s.rep).find(r => r.id === id), k = l.indexOf(id); if (!o) return [0, false]; if (k < 0) { l.push(id); o.v++; } else { l.splice(k, 1); o.v--; } return [o.v, k < 0]; });
    b.textContent = v; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `Voter pour, ${v} votes`);
  },
  nouveau(_, b) {
    if (!moi()) return besoinLogin();
    boite("Nouveau sujet", `<form data-f="sujet" novalidate><div class="ch"><label for="s-chan">Channel</label><select id="s-chan" name="chan">${CHANS.filter(c => !c.ro && !c.chat).map(c => `<option value="${c.id}" ${c.id === (b.dataset.c || "questions") ? "selected" : ""}>#${c.nom}</option>`).join("")}</select></div>${champ("s-titre", "Titre", 'maxlength="90" autocomplete="off" required')}<div class="ch"><label for="s-texte">Message</label><textarea id="s-texte" name="s-texte" maxlength="3000" required></textarea><div class="err" id="e-s-texte"></div></div><div class="row"><button class="btn">Publier</button><button type="button" class="btn b2" data-a="fermer">Annuler</button></div></form>`);
  },
  citer(_, b) {
    const id = b.dataset.id, d = lire(), m = d.chat.find(m => idM(m) === id) || d.sujets.flatMap(s => s.rep).find(r => r.id === id); if (!m) return;
    cible = { id, par: m.par, texte: m.texte.slice(0, 120) + (m.texte.length > 120 ? "..." : "") }; poserBarre(); ($("#mess") || $("#rep")).focus();
  },
  pasCiter() { cible = null; poserBarre(); ($("#mess") || $("#rep")).focus(); },
  voir(_, b) { const e = document.getElementById(b.dataset.id); if (!e) return toast("Ce message n'est plus là."); e.scrollIntoView({ block: "center" }); e.classList.add("vu"); setTimeout(() => e.classList.remove("vu"), 1400); },
  interpeller(_, b) { const n = b.dataset.n; if (!moi()) return besoinLogin(); const m = lire().chat.filter(m => m.par === n).pop(); if (m) aCiter = { id: idM(m), par: n, texte: m.texte.slice(0, 120) }; location.hash = "forum-taverne"; setTimeout(() => { const i = $("#mess"); if (i) { if (!m) i.value = `@${n} `; i.focus(); } }, 60); },
  resolu(_, b) { maj(d => { const s = d.sujets.find(s => s.id === b.dataset.id); s.ok = !s.ok; }); rendre(true); },
  supSujet(_, b) { boite("Supprimer ce sujet ?", `<p>Le sujet et ses réponses disparaîtront du forum.</p><div class="row"><button class="btn" data-a="supSujetOui" data-id="${b.dataset.id}">Supprimer</button><button class="btn b2" data-a="fermer">Annuler</button></div>`); },
  supSujetOui(_, b) { maj(d => { const u = moi(d); d.sujets = d.sujets.filter(s => s.id !== b.dataset.id || s.par !== u?.pseudo); }); location.hash = "forum"; toast("Sujet supprimé."); },
  supRep(_, b) { maj(d => { const u = moi(d), s = d.sujets.find(s => s.id === b.dataset.id); s.rep = s.rep.filter(r => r.id !== b.dataset.r || r.par !== u?.pseudo); }); rendre(true); },
};
const fermerMenu = () => { $("#nav").classList.remove("on"); $("#menu").setAttribute("aria-expanded", "false"); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#nav").classList.contains("on")) { fermerMenu(); $("#menu").focus(); } });
document.addEventListener("click", e => {
  if (!e.target.closest("#menu")) fermerMenu();
   const b = e.target.closest("[data-a]"); if (b && !b.disabled) A[b.dataset.a](e, b); if (e.target.id === "boite") fermer(); });

/* ---------- formulaires ---------- */
const erreurs = (f, o) => { $$(".err", f).forEach(e => { e.textContent = ""; }); $$("[aria-invalid]", f).forEach(e => e.removeAttribute("aria-invalid")); let p; for (const [k, t] of Object.entries(o)) if (t) { const e = $("#e-" + k, f), i = $("#" + k, f); if (e) e.textContent = t; if (i) { i.setAttribute("aria-invalid", "true"); p ||= i; } } p?.focus(); return Object.values(o).some(Boolean); };
async function occupe(f, g) { const b = $("button:not([type=button])", f); b.disabled = true; try { await g(); } catch (e) { const z = $("#e-form", f); if (z) z.textContent = e.message; else toast(e.message); } b.disabled = false; }
const suite = () => { const p = apres || "compte"; apres = ""; location.hash = p; };
const F = {
  inscription: f => occupe(f, async () => {
    const email = f.email.value.trim().toLowerCase(), pseudo = f.pseudo.value.trim(), m = f.mdp.value, d = lire();
    if (erreurs(f, {
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Il manque quelque chose dans cet email." : d.users.some(u => u.email === email) ? "Un compte existe déjà avec cet email." : "",
      pseudo: !/^\w{3,16}$/.test(pseudo) ? "3 à 16 caractères : lettres, chiffres et _ uniquement." : d.users.some(u => u.pseudo.toLowerCase() === pseudo.toLowerCase()) || [...Object.keys(JOUEURS)].some(n => n.toLowerCase() === pseudo.toLowerCase()) ? "Ce pseudo est déjà pris." : "",
      mdp: m.length < 8 ? "8 caractères au minimum." : "", mdp2: m !== f.mdp2.value ? "Les deux mots de passe sont différents." : "",
    })) return;
    const sel = nouveauSel(), h = await hacher(m, sel);
    maj(d => { const u = { id: uid(), email, pseudo, sel, h, t: Date.now(), grade: "", eclats: 100, titres: [], titre: "", cmd: [], panier: { items: [], code: "" } }; d.users.push(u); connecter(d, u); });
    suite(); toast(`Bienvenue ${pseudo} ! 100 Éclats t'attendent.`);
  }),
  connexion: f => occupe(f, async () => {
    const i = f.ident.value.trim().toLowerCase(), m = f.mdp.value; if (erreurs(f, { ident: i ? "" : "Entre ton email ou ton pseudo.", mdp: m ? "" : "Entre ton mot de passe." })) return;
    const u = lire().users.find(u => u.email === i || u.pseudo.toLowerCase() === i), h = await hacher(m, u ? u.sel : "x");
    if (!u || u.h !== h) throw Error("Identifiant ou mot de passe incorrect.");
    maj(d => connecter(d, d.users.find(x => x.id === u.id))); suite(); toast(`Content de te revoir, ${u.pseudo} !`);
  }),
  mdp: f => occupe(f, async () => {
    const u = moi(), bon = u.h === await hacher(f.ancien.value, u.sel); if (erreurs(f, { ancien: bon ? "" : "Ce n'est pas ton mot de passe actuel.", mdp: f.mdp.value.length < 8 ? "8 caractères au minimum." : "" })) return;
    const sel = nouveauSel(), h = await hacher(f.mdp.value, sel); maj(d => Object.assign(moi(d), { sel, h })); rendre(true); toast("Mot de passe changé.");
  }),
  code(f) { const c = f.code.value.trim().toUpperCase(), ok = !c || Object.hasOwn(CODES, c); if (ok) maj(d => { panierDe(d).code = c; }); rendre(true); toast(!c ? "Code retiré." : ok ? `Code ${c} appliqué.` : "Ce code n'existe pas."); },
  sujet(f) {
    const titre = f["s-titre"].value.trim(), texte = f["s-texte"].value.trim(), chan = f.chan.value, u = moi(); if (!u) return besoinLogin();
    if (erreurs(f, { "s-titre": titre.length < 4 ? "Un titre de 4 caractères au moins." : "", "s-texte": texte ? "" : "Ton message est vide." })) return;
    const id = uid(); maj(d => d.sujets.push({ id, chan, par: u.pseudo, t: Date.now(), v: 0, titre, texte, rep: [] })); location.hash = "sujet-" + id;
    if (chan === "questions") {
      const [, qui, rep] = ADMIN.find(a => a[0].test(titre + " " + texte));
      setTimeout(() => { if (route() === "sujet-" + id) $("#ecrit").textContent = `${qui} écrit une réponse...`; }, 1500);
      setTimeout(() => {
        maj(d => d.sujets.find(s => s.id === id)?.rep.push({ id: uid(), par: qui, t: Date.now(), v: 0, texte: rep, auto: 1 }));
        if (route() === "sujet-" + id) { const b = $("#rep")?.value; rendre(true); if (b && $("#rep")) $("#rep").value = b; } toast(`${qui} a répondu à ta question.`);
      }, 5000);
    }
  },
  reponse(f) { const texte = f.rep.value.trim(), u = moi(); if (!u) return besoinLogin(); if (erreurs(f, { rep: texte ? "" : "Ta réponse est vide." })) return; maj(d => d.sujets.find(s => s.id === f.dataset.id)?.rep.push({ id: uid(), par: u.pseudo, t: Date.now(), v: 0, texte, ...cible && { a: cible } })); cible = null; rendre(true); toast("Réponse publiée."); },
  chat(f) {
    const t = f.mess.value.trim(), u = moi(); if (!t || !u) return; const a = cible; cible = null; poserBarre(); f.reset(); dire(u.pseudo, t, a);
    const mien = lire().chat.at(-1), appel = a?.par || t.match(/^@(\w+)/)?.[1], qui = Object.hasOwn(JOUEURS, appel || "") ? appel : alea(["Pixelle", "Noxii", "Kerdrel", "Sorbet"]);
    bavarder(qui, alea(REPONSES.find(r => r[0].test(t))[1]).replace("{p}", u.pseudo), 2200 + Math.random() * 1500, { id: idM(mien), par: u.pseudo, texte: t.slice(0, 120) });
  },
};
document.addEventListener("submit", e => { const f = e.target.dataset.f; if (f) { e.preventDefault(); F[f](e.target); } });
document.addEventListener("input", e => {
  if (e.target.id === "cherche") { cherche = e.target.value; $("#liste").innerHTML = listeSujets(route().slice(6)); }
  if (e.target.id === "mdp" && $("#force")) { const m = e.target.value, n = m.length < 8 ? 1 : 1 + (m.length > 11) + /\d/.test(m) + (/[^\w]/.test(m) || /[A-Z]/.test(m)); $("#force").style.cssText = `width:${m ? n * 25 : 0}%;background:${["", "#f05a38", "#f2b04a", "#c9d06a", "#8fd07a"][n]}`; $("#force-t").textContent = !m || m.length < 8 ? "8 caractères au minimum" : ["", "Un peu juste", "Correct", "Solide", "Imprenable"][n]; }
});

pied(); rendre();
}
