// Parcours de bout en bout (Playwright) sur une base fraîchement initialisée :
//   npm run db:reset && npm run build && npm start   puis   node scripts/e2e.cjs [dossier-captures]
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const out = process.argv[2] || require('node:os').tmpdir();
const log = (...a) => console.log('✔', ...a);
const errors = [];

async function open(browser, email, opts = {}) {
  const ctx = await browser.newContext(opts.mobile ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`CONSOLE ${m.text()}`));
  if (email) {
    await page.goto(BASE + '/connexion');
    await page.fill('input[name=email]', email);
    await page.fill('input[name=password]', 'servipro2026');
    await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/connexion')), page.click('button[type=submit]')]);
  }
  return page;
}

(async () => {
  const browser = await chromium.launch();

  // 1. Nouveau client : inscription puis demande guidée
  let page = await open(browser, null);
  await page.goto(BASE + '/inscription');
  await page.fill('input[name=firstName]', 'Test');
  await page.fill('input[name=lastName]', 'Client');
  await page.fill('input[name=email]', `test${Date.now()}@servipro.test`);
  await page.selectOption('select[name=commune]', 'Matoury');
  await page.fill('input[name=password]', 'motdepasse1');
  await page.check('input[name=cgu]');
  await Promise.all([page.waitForURL(/\/compte/), page.click('button[type=submit]')]);
  log('inscription client');
  await page.goto(BASE + '/demande/nouvelle?categorie=jardinage');
  await page.click('button:text-is("Débroussaillage")');
  await page.fill('input[type=number] >> nth=0', '800');
  await page.selectOption('select >> nth=0', 'haute');
  const est = await page.locator('section:visible >> text=Estimation ServiPro').locator('..').innerText();
  log('estimation instantanée :', est.replace(/\n/g, ' ').slice(0, 90));
  await page.click('button:has-text("Continuer")');
  await page.fill('input[name=address]', '8 lotissement Les Ibis, Matoury');
  await page.click('button:has-text("Continuer")');
  await page.fill('input[name=title]', 'Débroussailler un terrain de 800 m²');
  await page.fill('textarea[name=description]', "Terrain en friche derrière la maison, accès par le portail. Évacuation non nécessaire.");
  await page.click('button:has-text("Continuer")');
  await Promise.all([page.waitForURL(/\/demandes\/.*publiee=1/), page.click('button:has-text("Publier ma demande")')]);
  const jobUrl = page.url().split('?')[0];
  log('demande publiée', jobUrl);
  const clientPage = page;

  // 2. Prestataire : voit la mission, tarif plancher, offre, message masqué
  page = await open(browser, 'prestataire@servipro.test');
  await page.goto(BASE + '/missions');
  await page.locator('text=Débroussailler un terrain de 800 m²').first().waitFor();
  log('mission visible dans « Missions près de chez vous »');
  await page.goto(jobUrl);
  await page.fill('input[name=hourlyRate]', '10');
  if (!(await page.locator('text=Tarif minimum').isVisible())) throw new Error('plancher non affiché');
  log('tarif plancher bloqué côté interface');
  await page.fill('input[name=hourlyRate]', '24');
  await page.fill('textarea[name=message]', "Bonjour, j'ai une débroussailleuse thermique et je peux venir dès le matin.");
  await page.click('button:has-text("Envoyer mon offre")');
  await page.locator('text=Offre envoyée').waitFor();
  log('offre envoyée');
  await page.click('a:has-text("Messagerie")');
  await page.waitForURL(/\/messages\//);
  await page.fill('textarea[name=body]', 'Vous pouvez aussi m’appeler au 0694 11 22 33');
  await page.click('button[aria-label=Envoyer]');
  await page.locator('text=coordonnées ont été masquées').waitFor();
  log('numéro masqué dans la messagerie');
  const providerPage = page;

  // 3. Client : compare, accepte, paie (démo)
  page = clientPage;
  await page.goto(jobUrl);
  await page.locator('text=Offres reçues (1)').waitFor();
  const price = await page.locator('article .font-display').first().innerText();
  log('offre reçue, prix total affiché :', price);
  await Promise.all([page.waitForURL(/paiement/), page.click('button:has-text("Accepter et payer")')]);
  await Promise.all([page.waitForURL(/paiement=ok/), page.click('button:has-text("Payer")')]);
  await page.locator('text=Paiement reçu').waitFor();
  const bookingUrl = page.url().split('?')[0];
  log('paiement démo → séquestre', bookingUrl);

  // 4. Prestataire : adresse révélée, numéro client non partagé
  page = providerPage;
  await page.goto(bookingUrl);
  await page.locator('text=8 lotissement Les Ibis').waitFor();
  await page.locator("text=n'a pas partagé son numéro").waitFor();
  log('adresse révélée après paiement, numéro du client protégé');
  await page.context().close();

  // 5. Cliente démo : valider une mission terminée puis noter (double aveugle)
  page = await open(browser, 'client@servipro.test');
  await page.goto(BASE + '/compte/demandes');
  await page.locator('section:has-text("À faire") a:has-text("Grand ménage")').click();
  await page.waitForURL(/\/reservations\//);
  await page.click('button:has-text("Tout est bon, je valide")');
  await page.locator('text=Note globale').waitFor();
  log('mission validée → prestataire payé');
  await page.click('button[aria-label="5 étoiles"] >> nth=0');
  await page.fill('textarea[name=comment]', 'Jalousies impeccables, merci Fabiola !');
  await page.click('button:has-text("Publier mon avis")');
  await page.locator('text=publié au plus tard').waitFor();
  log('avis enregistré en double aveugle');
  await page.screenshot({ path: `${out}/e2e-avis.png`, fullPage: true });
  await page.context().close();

  // 6. Admin : trancher le litige
  page = await open(browser, 'admin@servipro.test');
  await page.goto(BASE + '/admin');
  await page.locator('text=Peinture de la varangue').waitFor();
  await page.fill('input[name=partial]', '40');
  await page.fill('input[name=note]', 'Le prestataire repassera finir le 3e mur.');
  await page.click('button:has-text("Rendre la décision")');
  await page.locator('text=Aucun litige ouvert').waitFor();
  log('litige tranché (remboursement partiel)');
  await page.context().close();

  // 7. Captures mobiles
  const shots = [
    ['client@servipro.test', '/', '01-accueil'],
    ['client@servipro.test', '/demande/nouvelle?categorie=menage', '02-demande-estimation'],
    ['client@servipro.test', null, '03-comparer-offres'],
    ['client@servipro.test', '/garanties', '05-garanties'],
    ['prestataire@servipro.test', '/missions', '06-espace-prestataire'],
  ];
  for (const [email, path, name] of shots) {
    page = await open(browser, email, { mobile: true });
    if (path) await page.goto(BASE + path);
    else {
      await page.goto(BASE + '/compte/demandes');
      await page.locator('a:has-text("Débroussailler le fond du terrain")').click();
      await page.waitForURL(/\/demandes\//);
    }
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: name !== '01-accueil' });
    await page.context().close();
  }
  page = await open(browser, 'client@servipro.test', { mobile: true });
  await page.goto(BASE + '/messages');
  await page.locator('a:has-text("Mickaël")').click();
  await page.waitForURL(/\/messages\//);
  await page.screenshot({ path: `${out}/04-messagerie-protegee.png` });
  await page.context().close();
  page = await open(browser, 'admin@servipro.test');
  await page.goto(BASE + '/admin');
  await page.screenshot({ path: `${out}/07-administration.png`, fullPage: true });
  log('captures enregistrées dans', out);

  await browser.close();
  const real = errors.filter((e) => !e.includes('favicon'));
  if (real.length) {
    console.log(real.join('\n'));
    process.exit(1);
  }
  log('aucune erreur JavaScript');
})().catch((e) => {
  console.error('✘', e.message);
  console.log(errors.join('\n'));
  process.exit(1);
});
