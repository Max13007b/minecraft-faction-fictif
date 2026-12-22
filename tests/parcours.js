// Parcours complet : node tests/parcours.js [url]   (Playwright requis)
const { chromium } = require("playwright"), assert = require("assert"), path = require("path");
(async () => {
  const url = process.argv[2] || "file://" + path.resolve(__dirname, "../index.html");
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 850 } })).newPage(), err = [];
  p.on("pageerror", e => err.push(e.message)); p.setDefaultTimeout(8000);
  const va = async h => { await p.goto(url + "#" + h); await p.waitForTimeout(120); };
  const txt = s => p.locator(s).first().innerText(), db = () => p.evaluate(() => JSON.parse(localStorage.getItem("cendrelune:1")));
  const ok = m => console.log("ok", m);
  await va("boutique");
  for (const id of ["iron", "diamant", "coins2", "coins2", "pull"]) await p.click(`[data-a=ajout][data-id=${id}]`);
  let d = await db(); assert.deepEqual(d.invite.items.map(i => [i.id, i.taille, i.q]), [["diamant", "", 1], ["coins2", "", 2], ["pull", "M", 1]]); ok("panier invité, un seul grade à la fois");
  await va("panier"); await p.click("[data-a=payer]"); await p.waitForURL(/#connexion/); await p.click("text=Rejoins l'aventure");
  await p.fill("#email", "faux"); await p.fill("#pseudo", "a b"); await p.fill("#mdp", "court"); await p.fill("#mdp2", "autre"); await p.click("text=Créer mon compte");
  assert.equal(await p.locator("[aria-invalid=true]").count(), 4); ok("erreurs d'inscription");
  await p.fill("#email", "max@test.example"); await p.fill("#pseudo", "Testeur_1"); await p.fill("#mdp", "motdepasse1"); await p.fill("#mdp2", "motdepasse1"); await p.click("text=Créer mon compte"); await p.waitForURL(/#panier/);
  d = await db(); assert.equal(d.users[0].panier.items.length, 3); assert.equal(d.invite.items.length, 0); assert(!JSON.stringify(d).includes("motdepasse1")); ok("compte créé, panier transféré, mot de passe haché");
  await p.fill("#code", "chute10"); await p.click("form[data-f=code] button"); assert.match((await txt(".tot")).replace(/\s/g, " "), /76,46/); ok("code promo : 84,96 - 10 % = 76,46"); // 19,99 + 2 x 9,99 + 44,99
  await p.click("[data-a=payer]"); await p.waitForSelector("#boite[open]"); d = await db(); let u = d.users[0];
  assert.equal(u.grade, "diamant"); assert.equal(u.eclats, 2500); assert.equal(u.cmd[0].total, 7646); assert.equal(u.panier.items.length, 0); ok("commande, grade et Éclats");
  await va("boutique"); assert(await p.locator("[data-a=ajout][data-id=iron]").isDisabled()); await p.click("[data-a=ajout][data-id=netherite]"); await va("panier"); assert.match(await txt(".li .prix"), /20,00/); ok("passage Netherite : seulement la différence");
  await va("compte"); await p.click("[data-a=titre][data-id=pilleur]"); assert.equal((await db()).users[0].titre, "pilleur"); ok("titre acheté et porté");
  await va("forum-questions"); await p.click("[data-a=nouveau]"); await p.fill("#s-titre", "<img src=x onerror=alert(1)> launcher"); await p.fill("#s-texte", "Ça bloque <b>ici</b>"); await p.click("text=Publier"); await p.waitForURL(/#sujet-/);
  assert.equal(await p.locator("#vue .corps b, #vue h1 img").count(), 0); ok("texte des joueurs échappé");
  await p.waitForSelector(".rep.adm"); assert.match(await txt(".rep.adm"), /Torgal/); ok("réponse admin");
  await p.fill("#rep", "Merci !"); await p.click("form[data-f=reponse] button"); assert.equal(await p.locator(".rep").count(), 2); await p.click(".suj:not(.rep) .vote"); assert.equal(await txt(".suj:not(.rep) .vote"), "1"); ok("réponse et vote");
  await va("forum-taverne"); await p.fill("#mess", "salut"); await p.press("#mess", "Enter"); await p.waitForTimeout(4200); const c = (await db()).chat; assert(c.findIndex(m => m.par === "Testeur_1") < c.length - 1); ok("chat et réponse");
  await va("compte"); await p.click("[data-a=sortir]"); await va("connexion"); await p.fill("#ident", "testeur_1"); await p.fill("#mdp", "mauvais123"); await p.click("form button.full"); await p.waitForFunction(() => document.querySelector("#e-form").textContent.includes("incorrect"));
  await p.fill("#mdp", "motdepasse1"); await p.click("form button.full"); await p.waitForURL(/#compte/); assert.match(await txt("#vue"), /Netherite/); ok("reconnexion, panier retrouvé");
  await p.click("[data-a=sortir]"); await va("connexion"); await p.evaluate(() => { const d = JSON.parse(localStorage["cendrelune:1"]); d.users[0].grade = ""; localStorage["cendrelune:1"] = JSON.stringify(d); });
  await va("boutique"); await p.click("[data-a=ajout][data-id=iron]"); await va("connexion"); await p.fill("#ident", "testeur_1"); await p.fill("#mdp", "motdepasse1"); await p.click("form button.full"); await p.waitForURL(/#compte/);
  assert.deepEqual((await db()).users[0].panier.items.map(i => i.id), ["netherite"]); ok("connexion : le meilleur grade reste au panier");
  await p.click("[data-a=supprimer]"); await p.click("[data-a=supprimerOui]"); await p.waitForTimeout(200); assert.equal((await db()).users.length, 0); ok("compte supprimé");
  await va("accueil"); await p.click("#dl"); await p.waitForFunction(() => document.querySelector("#prog-t").textContent.includes("Prêt à jouer"), null, { timeout: 15000 }); ok("démo du launcher");
  await va("nimporte"); assert.match(await txt("#vue"), /sorti de la carte/); await va("%"); assert.match(await txt("#vue"), /sorti de la carte/); ok("page inconnue");
  assert.deepEqual(err, []); await b.close(); console.log("Tout passe.");
})().catch(e => { console.error(e); process.exit(1); });
