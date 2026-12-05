// service-worker.js — rende l'Accademia disponibile offline.
// FILE GENERATO da tools/build.py: modifica tools/sw-template.js, non questo file.

const VERSION = "1.0.0-072931826c";
const CACHE = `accademia-${VERSION}`;
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/app.css",
  "./js/app.js",
  "./js/backup.js",
  "./js/components/items.js",
  "./js/components/quiz.js",
  "./js/content.js",
  "./js/db.js",
  "./js/markdown.js",
  "./js/progress.js",
  "./js/schedule.js",
  "./js/settings.js",
  "./js/srs.js",
  "./js/ui.js",
  "./js/views/bookmarks.js",
  "./js/views/calendar.js",
  "./js/views/dashboard.js",
  "./js/views/glossary.js",
  "./js/views/guide.js",
  "./js/views/lesson.js",
  "./js/views/notes.js",
  "./js/views/projects.js",
  "./js/views/quiz.js",
  "./js/views/resources.js",
  "./js/views/review.js",
  "./js/views/roadmap.js",
  "./js/views/search.js",
  "./js/views/settings.js",
  "./js/views/stats.js",
  "./js/views/topic.js",
  "./data/curriculum.json",
  "./data/flashcards.json",
  "./data/glossary.json",
  "./data/lessons.json",
  "./data/projects.json",
  "./data/quizzes.json",
  "./data/resources.json",
  "./data/schedule.json",
  "./data/search-index.json",
  "./lessons/artificial-intelligence/l74-matematica-informatica.md",
  "./lessons/artificial-intelligence/l75-machine-learning-llm.md",
  "./lessons/artificial-intelligence/l76-prompt-engineering.md",
  "./lessons/artificial-intelligence/l77-api-web-modelli-ai.md",
  "./lessons/career/l00-metodo.md",
  "./lessons/career/l19-ruoli-ingresso-it.md",
  "./lessons/career/l21-lavorare-in-helpdesk.md",
  "./lessons/career/l36-cv-portfolio-github.md",
  "./lessons/career/l37-trovare-opportunita.md",
  "./lessons/career/l38-colloqui-tecnici.md",
  "./lessons/career/l78-scegliere-specializzazione.md",
  "./lessons/cybersecurity/l53-laboratori-sicurezza.md",
  "./lessons/cybersecurity/l54-nmap-wireshark-sicurezza.md",
  "./lessons/cybersecurity/l55-attacchi-rete-contromisure.md",
  "./lessons/cybersecurity/l56-analisi-log-sicurezza.md",
  "./lessons/cybersecurity/l57-hardening-windows-linux.md",
  "./lessons/cybersecurity/l58-burp-owasp-top10.md",
  "./lessons/embedded/l69-elettronica-digitale-microcontrollori.md",
  "./lessons/embedded/l70-arduino-gpio-seriale.md",
  "./lessons/embedded/l71-sensori-attuatori-pwm.md",
  "./lessons/embedded/l72-esp32-wifi.md",
  "./lessons/hardware/l14-dentro-il-computer.md",
  "./lessons/hardware/l22-scheda-madre-uefi-alimentatore.md",
  "./lessons/hardware/l24-assemblaggio-diagnostica.md",
  "./lessons/hardware/l73-gpu-raffreddamento-compatibilita.md",
  "./lessons/networks/l03-reti-osi.md",
  "./lessons/networks/l04-indirizzi-ip.md",
  "./lessons/networks/l06-dhcp-dns-diagnosi.md",
  "./lessons/networks/l09-tcp-udp-http.md",
  "./lessons/networks/l12-switch-router-packet-tracer.md",
  "./lessons/networks/l16-wireshark-diagnosi.md",
  "./lessons/networks/l48-vlan-routing.md",
  "./lessons/networks/l49-firewall-segmentazione.md",
  "./lessons/networks/l50-wifi-vpn.md",
  "./lessons/programming/l07-python-basi.md",
  "./lessons/programming/l11-python-condizioni-cicli.md",
  "./lessons/programming/l18-python-liste.md",
  "./lessons/programming/l26-python-funzioni-debugging.md",
  "./lessons/programming/l27-python-stringhe-strutture-dati.md",
  "./lessons/programming/l28-python-file-errori.md",
  "./lessons/programming/l29-git-github.md",
  "./lessons/programming/l34-python-allenamento.md",
  "./lessons/programming/l35-database-sql.md",
  "./lessons/programming/l43-bash-script.md",
  "./lessons/programming/l44-python-automazione.md",
  "./lessons/programming/l45-html-css.md",
  "./lessons/programming/l67-programmazione-oggetti.md",
  "./lessons/programming/l68-c-cpp.md",
  "./lessons/security/l20-cia-phishing.md",
  "./lessons/security/l39-minacce-malware-registro.md",
  "./lessons/security/l46-hash-crittografia-tls.md",
  "./lessons/security/l47-autenticazione-password.md",
  "./lessons/software-development/l59-javascript.md",
  "./lessons/software-development/l60-applicazioni-web-json.md",
  "./lessons/software-development/l61-pagine-interattive-responsive.md",
  "./lessons/software-development/l62-flask-backend.md",
  "./lessons/software-development/l63-api-rest-debugging.md",
  "./lessons/software-development/l64-database-applicazioni.md",
  "./lessons/software-development/l65-autenticazione-applicazioni.md",
  "./lessons/software-development/l66-git-nei-progetti.md",
  "./lessons/systems-cloud/l51-docker.md",
  "./lessons/systems-cloud/l52-reti-aziendali-cloud-remoto.md",
  "./lessons/windows-linux/l01-laboratorio-vm.md",
  "./lessons/windows-linux/l02-terminale.md",
  "./lessons/windows-linux/l05-file-testo-pipe.md",
  "./lessons/windows-linux/l08-utenti-permessi.md",
  "./lessons/windows-linux/l10-windows-admin.md",
  "./lessons/windows-linux/l13-windows-installazione-file-system.md",
  "./lessons/windows-linux/l15-processi-ssh.md",
  "./lessons/windows-linux/l17-powershell-script.md",
  "./lessons/windows-linux/l23-driver-gestione-dispositivi.md",
  "./lessons/windows-linux/l25-permessi-ntfs-condivisioni.md",
  "./lessons/windows-linux/l30-assistenza-remota-server-backup.md",
  "./lessons/windows-linux/l31-windows-server.md",
  "./lessons/windows-linux/l32-active-directory.md",
  "./lessons/windows-linux/l33-microsoft-365-entra-id.md",
  "./lessons/windows-linux/l40-systemd-log.md",
  "./lessons/windows-linux/l41-rete-linux-server.md",
  "./lessons/windows-linux/l42-ubuntu-server.md",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png"
];

// Alcuni hosting (Cloudflare Pages, Netlify) reindirizzano /index.html verso /. Una risposta
// arrivata dopo un reindirizzamento non si può usare per aprire una pagina: ne salviamo una copia pulita.
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(PRECACHE.map(async (url) => {
    // cache: 'reload' scavalca la cache HTTP del browser, così un aggiornamento non salva file vecchi
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error(`File non disponibile: ${url} (${res.status})`);
    await cache.put(url, await clean(res));
  }))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('accademia-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html')
        .then((cached) => cached || caches.match('./'))
        .then((cached) => cached || fetch(req).then(clean))
        .catch(() => caches.match('./index.html')),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    }),
  );
});
