{
/* ---------- Hilfsfunktionen ---------- */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = (s, n) => String(s).padEnd(n, ' ');
const copyText = async (btn, text) => {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Kopiert'; }
  catch { btn.textContent = 'Nicht möglich'; }
  setTimeout(() => { btn.textContent = 'Kopieren'; }, 1600);
};

/* Zustand (wird bei einem Seiten-Update wiederhergestellt) */
const S = {
  hs: { v: 'open', step: 0 },
  st: 'sS',
  b: { target: '192.168.56.20', type: '', ports: '', flags: [] },
  sim: { type: 'sS', step: 0, cfg: null },
  hd: { pick: {}, checked: false },
  qz: { i: 0, ans: [] }
};
const saveHot = () => window.claude?.hot?.snapshot?.(() => S);

/* ---------- Grundlagen: Dienste-Tabelle ---------- */
const initSVC = () => {
const SVC = [
  [21, 'TCP', 'FTP', 'Dateien übertragen', false],
  [22, 'TCP', 'SSH', 'Verschlüsselter Fernzugriff, SFTP', true],
  [23, 'TCP', 'Telnet', 'Fernzugriff (veraltet)', false],
  [25, 'TCP', 'SMTP', 'E-Mails zwischen Servern versenden', 'optional'],
  [53, 'UDP/TCP', 'DNS', 'Namen in IP-Adressen auflösen', false],
  [80, 'TCP', 'HTTP', 'Webseiten', false],
  [443, 'TCP', 'HTTPS', 'Webseiten über TLS', true],
  [445, 'TCP', 'SMB', 'Windows-Dateifreigaben', 'optional'],
  [3306, 'TCP', 'MySQL', 'Datenbank', 'optional'],
  [3389, 'TCP', 'RDP', 'Windows-Remotedesktop', true]
];
$('svcTable').tBodies[0].innerHTML = SVC.map(([p, pr, s, z, e]) =>
  `<tr><td class="p" data-l="Port">${p}</td><td data-l="Protokoll">${pr}</td><td data-l="Dienst"><b>${s}</b></td><td data-l="Zweck">${z}</td><td data-l="Verschlüsselt?">${
    e === true ? '<span class="yes">ja</span>' : e === false ? '<span class="no">nein</span>' : 'je nach Konfiguration'}</td></tr>`).join('');

};

/* ---------- TCP-Handshake ---------- */
const initHS = () => {
const HS = {
  open: {
    steps: [
      { f: 'c', t: 'SYN  seq=100' },
      { f: 's', t: 'SYN/ACK  seq=300 ack=101' },
      { f: 'c', t: 'ACK  ack=301' }
    ],
    end: 'Verbindung steht (ESTABLISHED)',
    txt: [
      'Auf dem Server läuft ein Webserver auf Port 80 und wartet auf Verbindungen (Zustand LISTEN). Klicke auf «Nächster Schritt».',
      '1. SYN: Der Client möchte eine Verbindung und schickt ein Paket mit gesetztem SYN-Flag und einer zufälligen Startnummer (seq=100).',
      '2. SYN/ACK: Der Server ist bereit. Er bestätigt die Nummer des Clients (ack=101) und schickt seine eigene Startnummer (seq=300).',
      '3. ACK: Der Client bestätigt. Die Verbindung steht, jetzt fliessen Daten. Für Nmap ist Schritt 2 entscheidend: Ein SYN/ACK bedeutet «open».'
    ]
  },
  closed: {
    steps: [
      { f: 'c', t: 'SYN  seq=100' },
      { f: 's', t: 'RST/ACK  ack=101', r: true }
    ],
    end: 'Verbindung abgelehnt',
    txt: [
      'Auf Port 81 läuft kein Dienst. Das Betriebssystem des Servers ist aber erreichbar. Klicke auf «Nächster Schritt».',
      '1. SYN: Der Client fragt wie gewohnt nach einer Verbindung.',
      '2. RST/ACK: Das Betriebssystem antwortet mit einem Reset: «Hier wartet niemand.» Für Nmap heisst das «closed» – der Host lebt, aber kein Dienst lauscht.'
    ]
  }
};
const drawHS = () => {
  const d = HS[S.hs.v], n = S.hs.step, X1 = 80, X2 = 340;
  let g = `<defs><marker id="hsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--ink)"/></marker>
    <marker id="hsR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--red)"/></marker>
    <marker id="hsB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--blue)"/></marker></defs>
    <text x="${X1}" y="28" text-anchor="middle" class="lbl">Client</text>
    <text x="${X2}" y="28" text-anchor="middle" class="lbl">Server :${S.hs.v === 'open' ? 80 : 81}</text>
    <line x1="${X1}" y1="40" x2="${X1}" y2="250" stroke="var(--line)" stroke-width="3"/>
    <line x1="${X2}" y1="40" x2="${X2}" y2="250" stroke="var(--line)" stroke-width="3"/>`;
  d.steps.forEach((s, i) => {
    if (i >= n) return;
    const y = 60 + i * 58, a = s.f === 'c' ? X1 : X2, b = s.f === 'c' ? X2 : X1;
    const col = s.r ? 'var(--red)' : s.f === 's' ? 'var(--blue)' : 'var(--ink)';
    const mk = s.r ? 'hsR' : s.f === 's' ? 'hsB' : 'hsA';
    g += `<line x1="${a}" y1="${y}" x2="${b}" y2="${y + 34}" stroke="${col}" stroke-width="2.5" marker-end="url(#${mk})"/>
      <text x="210" y="${y + 8}" text-anchor="middle" class="mono" fill="${col}">${s.t}</text>`;
  });
  if (n >= d.steps.length) {
    const col = S.hs.v === 'open' ? 'var(--blue)' : 'var(--red)';
    g += `<text x="210" y="${78 + d.steps.length * 58}" text-anchor="middle" font-weight="700" fill="${col}">${d.end}</text>`;
  }
  $('hsSvg').innerHTML = g;
  $('hsText').textContent = d.txt[n];
  $('hsCount').textContent = `Schritt ${n} von ${d.steps.length}`;
  $('hsPrev').disabled = n === 0;
  $('hsNext').disabled = n >= d.steps.length;
};
const setHS = v => {
  S.hs = { v, step: 0 };
  [['hsOpen', 'open'], ['hsClosed', 'closed']].forEach(([id, k]) => {
    $(id).classList.toggle('on', k === v); $(id).setAttribute('aria-pressed', k === v);
  });
  drawHS(); saveHot();
};
$('hsOpen').onclick = () => setHS('open');
$('hsClosed').onclick = () => setHS('closed');
$('hsNext').onclick = () => { S.hs.step++; drawHS(); saveHot(); };
$('hsPrev').onclick = () => { S.hs.step--; drawHS(); saveHot(); };
if (!HS[S.hs.v]) S.hs = { v: 'open', step: 0 };
const keep = Math.min(S.hs.step || 0, HS[S.hs.v].steps.length);
setHS(S.hs.v); S.hs.step = keep; drawHS();

};

/* ---------- Befehl zusammenstellen ---------- */
const initB = () => {
const FLAG_IDS = ['bSV', 'bO', 'bPn', 'bReason', 'bOut'];
const EXPL = {
  'sudo': 'Root-Rechte: nötig für rohe Pakete (SYN- und UDP-Scan, OS-Erkennung).',
  '-sS': 'SYN-Scan: schickt nur SYN, wertet die Antwort aus und bricht ab.',
  '-sT': 'Connect-Scan: vollständiger Verbindungsaufbau über das Betriebssystem, braucht keine Root-Rechte.',
  '-sU': 'UDP-Scan: prüft UDP-Ports. Langsam, da fehlende Antworten abgewartet werden müssen.',
  '-sn': 'Ping-Scan: findet nur aktive Hosts, prüft keine Ports.',
  '-F': 'Fast: nur die 100 häufigsten Ports.',
  '-p 22,80,443': 'Nur die angegebenen Ports prüfen.',
  '-p-': 'Alle Ports von 1 bis 65 535 prüfen. Gründlich, aber deutlich langsamer.',
  '-sV': 'Diensterkennung: verbindet sich mit offenen Ports und bestimmt Programm und Version.',
  '-O': 'OS-Erkennung: schätzt das Betriebssystem aus Details der Antworten.',
  '-Pn': 'Host-Erkennung überspringen: jeden Host als online behandeln (nützlich, wenn Pings blockiert werden).',
  '--reason': 'Zeigt zu jedem Port, welche Antwort zum Zustand geführt hat, z. B. «syn-ack».',
  '-oN scan.txt': 'Speichert die normale Ausgabe zusätzlich in der Datei scan.txt – praktisch für die Dokumentation.'
};
const PRIVATE = /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|localhost$|scanme\.nmap\.org$)/i;
const buildCmd = () => {
  const b = S.b, sn = b.type === '-sn';
  const flags = sn ? [] : b.flags;
  const ports = sn ? '' : b.ports;
  const root = ['-sS', '-sU'].includes(b.type) || flags.includes('-O');
  const parts = [root && 'sudo', 'nmap', b.type, ports, ...flags, b.target.trim() || '<ziel>'].filter(Boolean);
  $('bCmd').textContent = parts.join(' ');
  const ex = [];
  if (root) ex.push(['sudo', EXPL.sudo]);
  ex.push(['nmap', 'Das Programm. Ohne weitere Optionen: Host-Erkennung, dann Scan der 1000 häufigsten TCP-Ports.']);
  [b.type, ports, ...flags].filter(Boolean).forEach(f => ex.push([f, EXPL[f]]));
  ex.push([b.target.trim() || '<ziel>', 'Ziel: eine IP-Adresse, ein Hostname oder ein ganzes Netz, z. B. 192.168.56.0/24.']);
  $('bExplain').innerHTML = ex.map(([k, v]) => `<li><code>${esc(k)}</code><span>${esc(v)}</span></li>`).join('');
  const warn = [];
  if (sn && (b.ports || b.flags.some(f => f !== '-Pn' && f !== '-oN scan.txt' && f !== '--reason'))) warn.push('Mit -sn findet kein Portscan statt – Port-, Versions- und OS-Optionen wurden weggelassen.');
  if (b.type === '-sU' && b.ports === '-p-') warn.push('Ein UDP-Scan über alle 65 535 Ports kann viele Stunden dauern.');
  const t = b.target.trim().split('/')[0];
  if (t && !PRIVATE.test(t)) warn.push('Achtung: Das Ziel ist keine private Adresse. Scanne nur eigene oder ausdrücklich freigegebene Systeme.');
  $('bWarn').hidden = !warn.length;
  $('bWarn').textContent = warn.join(' ');
};
const readBuilder = () => {
  S.b = {
    target: $('bTarget').value, type: $('bType').value, ports: $('bPorts').value,
    flags: FLAG_IDS.filter(id => $(id).checked).map(id => $(id).value)
  };
  buildCmd(); saveHot();
};
const writeBuilder = () => {
  $('bTarget').value = S.b.target; $('bType').value = S.b.type; $('bPorts').value = S.b.ports;
  FLAG_IDS.forEach(id => { $(id).checked = S.b.flags.includes($(id).value); });
  buildCmd();
};
['bTarget', 'bType', 'bPorts', ...FLAG_IDS].forEach(id => $(id).addEventListener('input', readBuilder));
$('bCopy').onclick = e => copyText(e.currentTarget, $('bCmd').textContent);
writeBuilder();

};

/* ---------- Portzustände ---------- */
const initST = () => {
const ST = {
  sS: {
    intro: 'Nmap schickt nur das erste Paket des Handshakes (SYN) und bricht nach der Antwort ab. Weil nie eine vollständige Verbindung entsteht, heisst er «halboffener» Scan. Er braucht Root-Rechte und ist dann der Standard.',
    rows: [
      ['open', 'open', [['out', 'SYN'], ['in', 'SYN/ACK'], ['out', 'RST (Abbruch)']], 'Ein Dienst wartet auf Verbindungen. Hier ist das System von aussen ansprechbar.'],
      ['closed', 'closed', [['out', 'SYN'], ['in', 'RST']], 'Der Host ist erreichbar, aber auf diesem Port lauscht kein Dienst.'],
      ['filtered', 'filtered', [['out', 'SYN'], ['none', 'keine Antwort, auch nach Wiederholung'], ['in', 'oder: ICMP unreachable']], 'Eine Firewall verwirft oder blockiert das Paket. Ob dahinter ein Dienst läuft, bleibt unbekannt.']
    ]
  },
  sT: {
    intro: 'Nmap lässt das Betriebssystem eine ganz normale Verbindung aufbauen (Systemaufruf connect). Das klappt ohne Root-Rechte, dauert aber länger und wird vom Zielsystem eher protokolliert.',
    rows: [
      ['open', 'open', [['out', 'SYN'], ['in', 'SYN/ACK'], ['out', 'ACK – Verbindung steht'], ['out', 'RST (sofort beenden)']], 'Die Verbindung kam zustande: Ein Dienst nimmt Verbindungen an.'],
      ['closed', 'closed', [['out', 'SYN'], ['in', 'RST']], 'Verbindung abgelehnt: kein Dienst auf diesem Port.'],
      ['filtered', 'filtered', [['out', 'SYN'], ['none', 'keine Antwort (Timeout)']], 'Die Verbindung läuft ins Leere – typisch für eine Firewall, die Pakete stillschweigend verwirft.']
    ]
  },
  sU: {
    intro: 'Nmap schickt UDP-Pakete, an bekannte Ports mit passendem Inhalt (z. B. eine DNS-Anfrage an Port 53). Da UDP keinen Handshake kennt, ist Schweigen nicht eindeutig.',
    rows: [
      ['open', 'open', [['out', 'UDP-Paket'], ['in', 'UDP-Antwort']], 'Ein Dienst hat geantwortet.'],
      ['closed', 'closed', [['out', 'UDP-Paket'], ['in', 'ICMP port unreachable (Typ 3, Code 3)']], 'Das Betriebssystem meldet: kein Dienst auf diesem Port.'],
      ['of', 'open|filtered', [['out', 'UDP-Paket'], ['none', 'keine Antwort']], 'Unklar: Entweder lauscht ein Dienst, der auf diese Anfrage nicht antwortet, oder eine Firewall verwirft das Paket. Abhilfe: -sV schickt passende Anfragen.'],
      ['filtered', 'filtered', [['out', 'UDP-Paket'], ['in', 'anderer ICMP-Fehler (z. B. «administratively prohibited»)']], 'Eine Firewall oder ein Router blockiert das Paket ausdrücklich.']
    ]
  }
};
const drawST = () => {
  const d = ST[S.st];
  $('stIntro').textContent = d.intro;
  $('stGrid').innerHTML = d.rows.map(([cls, name, seq, mean]) =>
    `<article class="state ${cls}"><h3>${name}</h3><div class="seq">${seq.map(([k, t]) => `<div class="${k}"><span>${t}</span></div>`).join('')}</div><p>${mean}</p></article>`).join('');
  document.querySelectorAll('#stTabs button').forEach(b => {
    const on = b.dataset.t === S.st; b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
  });
};
document.querySelectorAll('#stTabs button').forEach(b => b.onclick = () => { S.st = b.dataset.t; drawST(); saveHot(); });
if (!ST[S.st]) S.st = 'sS';
drawST();

};

/* ---------- Simulation ---------- */
const initSim = () => {
const IP = '192.168.56.20', ME = '192.168.56.10';
const PORTS = [
  { p: 21, s: 'ftp', v: 'vsftpd 3.0.3', run: true, fw: false, probe: 'Verbindung öffnen, auf Begrüssung warten', ban: '220 (vsFTPd 3.0.3)' },
  { p: 22, s: 'ssh', v: 'OpenSSH 9.2p1 Debian 2 (protocol 2.0)', run: true, fw: false, probe: 'Verbindung öffnen, auf Begrüssung warten', ban: 'SSH-2.0-OpenSSH_9.2p1 Debian-2' },
  { p: 23, s: 'telnet', v: 'Linux telnetd', run: true, fw: false, probe: 'Verbindung öffnen, Telnet-Optionen aushandeln', ban: 'IAC DO TERMINAL-TYPE … lab-web login:' },
  { p: 25, s: 'smtp', v: 'Postfix smtpd', run: false, fw: false, probe: 'Verbindung öffnen, auf Begrüssung warten', ban: '220 lab-web ESMTP Postfix' },
  { p: 53, s: 'domain', v: 'ISC BIND 9.18', run: false, fw: false, probe: 'DNS-Versionsanfrage senden', ban: 'version.bind: 9.18' },
  { p: 80, s: 'http', v: 'Apache httpd 2.4.62 ((Debian))', run: true, fw: false, probe: 'GET / HTTP/1.0', ban: 'HTTP/1.1 200 OK · Server: Apache/2.4.62 (Debian)' },
  { p: 110, s: 'pop3', v: 'Dovecot pop3d', run: false, fw: false, probe: 'Verbindung öffnen, auf Begrüssung warten', ban: '+OK Dovecot ready.' },
  { p: 139, s: 'netbios-ssn', v: 'Samba smbd 4', run: false, fw: true, probe: 'SMB-Aushandlung senden', ban: 'SMB Negotiate Response' },
  { p: 443, s: 'https', v: 'Apache httpd 2.4.62 ((Debian))', run: true, fw: false, probe: 'TLS-Handshake, dann GET / HTTP/1.0', ban: 'HTTP/1.1 200 OK · Server: Apache/2.4.62 (Debian)' },
  { p: 445, s: 'microsoft-ds', v: 'Samba smbd 4', run: true, fw: true, probe: 'SMB-Aushandlung senden', ban: 'SMB Negotiate Response' },
  { p: 3306, s: 'mysql', v: 'MySQL 8.0.40', run: true, fw: false, probe: 'Verbindung öffnen, auf Server-Begrüssung warten', ban: 'MySQL-Handshake, Version 8.0.40' },
  { p: 8080, s: 'http-proxy', v: 'Apache Tomcat 10.1', run: false, fw: false, probe: 'GET / HTTP/1.0', ban: 'HTTP/1.1 200 · Apache Tomcat' }
];
const defCfg = () => PORTS.map(x => ({ run: x.run, fw: x.fw }));
if (!Array.isArray(S.sim.cfg) || S.sim.cfg.length !== PORTS.length) S.sim = { type: 'sS', step: 0, cfg: defCfg() };
const stateOf = i => S.sim.cfg[i].fw ? 'filtered' : S.sim.cfg[i].run ? 'open' : 'closed';
const TOTAL = PORTS.length + 1; // +1: Host-Erkennung
let timer = null;

const packetsFor = i => {
  const x = PORTS[i], st = stateOf(i), t = S.sim.type, P = ':' + x.p;
  const L = [];
  if (st === 'open') {
    L.push(['o', '→', `SYN an ${IP}${P}`], ['i', '←', `SYN/ACK von ${P}`]);
    if (t === 'sT') L.push(['o', '→', 'ACK – Verbindung steht'], ['o', '→', 'RST – Nmap beendet die Verbindung sofort']);
    else L.push(['o', '→', 'RST – Nmap bricht ab, bevor eine Verbindung entsteht']);
    if (t === 'sV') L.push(['o', '→', `Diensterkennung: ${x.probe}`], ['i', '←', `Antwort: «${x.ban}»`]);
  } else if (st === 'closed') {
    L.push(['o', '→', `SYN an ${IP}${P}`], ['i r', '←', `RST/ACK von ${P}`]);
  } else {
    L.push(['o', '→', `SYN an ${IP}${P}`], ['t', '…', 'keine Antwort (Timeout)'], ['o', '→', 'SYN (Wiederholung)'], ['t', '…', 'wieder keine Antwort']);
  }
  let why = st === 'open' ? `SYN/ACK: Auf Port ${x.p} lauscht ein Dienst → open.` :
    st === 'closed' ? `RST: Der Host lebt, aber auf Port ${x.p} lauscht kein Dienst → closed.` :
    `Keine Antwort: Eine Firewall verwirft die Pakete → filtered. Nmap weiss nicht, ob dahinter etwas läuft.`;
  if (st === 'open' && t === 'sV') why += ` Nmap vergleicht die Antwort mit Tausenden bekannten Mustern und erkennt: ${x.v}.`;
  if (st === 'open' && t === 'sT') why += ' Der vollständige Verbindungsaufbau taucht eher in den Protokollen des Dienstes auf.';
  if (st === 'filtered' && S.sim.cfg[i].run) why += ` (Nur wir wissen hier: Dahinter läuft tatsächlich ${x.s}.)`;
  return { L, why };
};

const simOutput = () => {
  const t = S.sim.type, n = S.sim.step, sv = t === 'sV';
  const flag = t === 'sT' ? '-sT' : t === 'sV' ? '-sV' : '-sS';
  const lines = ['# SIMULIERTE AUSGABE – kein echter Scan',
    `$ ${t === 'sT' ? '' : 'sudo '}nmap ${flag} -p ${PORTS.map(x => x.p).join(',')} ${IP}`,
    'Starting Nmap ( https://nmap.org )'];
  if (n >= 1) {
    lines.push(`Nmap scan report for lab-web (${IP})`, 'Host is up (0.00031s latency).', '');
    lines.push(pad('PORT', 10) + pad('STATE', 10) + (sv ? pad('SERVICE', 14) + 'VERSION' : 'SERVICE'));
    for (let i = 0; i < n - 1; i++) {
      const x = PORTS[i], st = stateOf(i);
      lines.push(pad(x.p + '/tcp', 10) + pad(st, 10) + (sv ? pad(x.s, 14) + (st === 'open' ? x.v : '') : x.s));
    }
  }
  if (n >= TOTAL) {
    const filt = PORTS.filter((_, i) => stateOf(i) === 'filtered').length;
    const open = PORTS.filter((_, i) => stateOf(i) === 'open').length;
    const sec = (0.25 + filt * 1.05 + (t === 'sT' ? 0.2 : 0) + (sv ? 6 + open * 0.4 : 0)).toFixed(2);
    lines.push('MAC Address: 08:00:27:3A:5C:1E (Oracle VirtualBox virtual NIC)', '');
    if (sv) lines.push('Service detection performed.');
    lines.push(`Nmap done: 1 IP address (1 host up) scanned in ${sec} seconds`);
  }
  return lines.join('\n');
};

const drawSim = () => {
  const n = S.sim.step;
  $('simPorts').innerHTML = PORTS.map((x, i) => {
    const done = i < n - 1, cur = i === n - 2;
    const st = done ? stateOf(i) : '';
    return `<div class="port ${st}${cur ? ' cur' : ''}"><b>${x.p}/tcp</b><span>${done ? st : 'ungeprüft'}</span></div>`;
  }).join('');
  $('simBar').style.width = (n / TOTAL * 100) + '%';
  $('simCount').textContent = n === 0 ? `Bereit · ${TOTAL} Schritte (Host-Erkennung + ${PORTS.length} Ports)` :
    n >= TOTAL ? `Scan abgeschlossen · ${TOTAL} von ${TOTAL} Schritten` :
    `Schritt ${n} von ${TOTAL}` + (n === 1 ? ' · Host-Erkennung' : ` · Port ${PORTS[n - 2].p}`);
  let L = [], why = '';
  if (n === 0) why = 'Wähle eine Scan-Technik und klicke auf «Nächster Schritt». Jeder Schritt zeigt, welche Pakete hin- und hergehen.';
  else if (n === 1) {
    L = [['o', '→', `ARP-Anfrage: «Wer hat ${IP}? Bitte an ${ME}»`], ['i', '←', `ARP-Antwort: «${IP} ist 08:00:27:3a:5c:1e»`]];
    why = 'Das Ziel liegt im selben lokalen Netz, deshalb fragt Nmap per ARP. Es antwortet → «Host is up». Erst jetzt werden Ports geprüft.';
  } else ({ L, why } = packetsFor(n - 2));
  if (n >= TOTAL) why += ' Damit ist der Scan fertig – die vollständige Ausgabe steht unten.';
  $('simPk').innerHTML = L.map(([c, d, t]) => `<li class="${c}"><span class="d">${d}</span><span>${esc(t)}</span></li>`).join('');
  $('simWhy').textContent = why;
  $('simOut').textContent = simOutput();
  $('simStep').disabled = $('simAll').disabled = n >= TOTAL;
  $('simAuto').disabled = n >= TOTAL;
  $('simAuto').textContent = timer ? 'Pause' : 'Automatisch';
  $('simType').value = S.sim.type;
};
const stopAuto = () => { clearInterval(timer); timer = null; };
const simStep = () => { if (S.sim.step < TOTAL) S.sim.step++; if (S.sim.step >= TOTAL) stopAuto(); drawSim(); saveHot(); };
const simReset = () => { stopAuto(); S.sim.step = 0; drawSim(); saveHot(); };
$('simStep').onclick = () => { stopAuto(); simStep(); };
$('simAll').onclick = () => { stopAuto(); S.sim.step = TOTAL; drawSim(); saveHot(); };
$('simAuto').onclick = () => {
  if (timer) stopAuto(); else timer = setInterval(simStep, 1100);
  drawSim();
};
$('simReset').onclick = simReset;
$('simType').onchange = e => { S.sim.type = e.target.value; simReset(); };
$('simCopy').onclick = e => copyText(e.currentTarget, $('simOut').textContent);

const drawCfg = () => {
  $('simCfg').innerHTML = PORTS.map((x, i) => `<tr>
    <td>${x.p}/tcp<small>${x.s}</small></td>
    <td><label><input type="checkbox" id="cr${x.p}" data-i="${i}" data-k="run" ${S.sim.cfg[i].run ? 'checked' : ''} aria-label="Dienst ${x.s} auf Port ${x.p} läuft"></label></td>
    <td><label><input type="checkbox" id="cf${x.p}" data-i="${i}" data-k="fw" ${S.sim.cfg[i].fw ? 'checked' : ''} aria-label="Firewall blockiert Port ${x.p}"></label></td></tr>`).join('');
};
$('simCfg').addEventListener('change', e => {
  const c = e.target; if (!c.dataset.k) return;
  S.sim.cfg[+c.dataset.i][c.dataset.k] = c.checked; simReset();
});
$('simDefaults').onclick = () => { S.sim.cfg = defCfg(); drawCfg(); simReset(); };
drawCfg(); drawSim();

};

/* ---------- Praxis (Daten aus praxis.js) ---------- */
const initPR = () => {
const PR = window.PRAXIS || { umgebung: [], scans: [] };
const TODO = '<span class="todo">noch einzutragen</span>';
const val = v => (v && String(v).trim()) ? esc(v) : TODO;
$('prEnv').innerHTML = PR.umgebung.map(r => `<dt>${esc(r.k)}</dt><dd>${val(r.v)}</dd>`).join('');
$('prScans').innerHTML = PR.scans.map(s => {
  const has = s.ausgabe && s.ausgabe.trim();
  return `<article class="pr">
    <div>
      <h3>${esc(s.titel)}</h3>
      <div class="term"><div class="term-bar"><span>Echte Ausgabe · <code>${esc(s.befehl)}</code></span></div>
      <pre class="mono">${has ? esc(s.ausgabe.trim()) : '<span class="empty">Die Ausgabe wird nach dem Scan in praxis.js eingefügt.</span>'}</pre></div>
    </div>
    <div><h4>Was wir daraus lesen</h4><p>${val(s.erkenntnis)}</p></div>
  </article>`;
}).join('');
const missing = PR.scans.filter(s => !(s.ausgabe && s.ausgabe.trim())).length;
$('prHint').textContent = missing ? `${missing} von ${PR.scans.length} Scans sind noch nicht dokumentiert. Die Ergebnisse werden in der Datei praxis.js eingetragen.` : '';

};

/* ---------- Härtungs-Übung ---------- */
const initHD = () => {
const OPTS = [['keep', 'Offen lassen'], ['limit', 'Einschränken'], ['off', 'Deaktivieren']];
const HD = [
  { p: '21/tcp', s: 'ftp', d: 'Dateiübertragung, unverschlüsselt', best: 'off', fb: 'FTP überträgt Passwörter im Klartext. Dateien lassen sich per SFTP über den vorhandenen SSH-Zugang hochladen.' },
  { p: '22/tcp', s: 'ssh', d: 'Verschlüsselter Fernzugriff', best: 'limit', fb: 'Wird für die Verwaltung gebraucht – aber nur aus dem Admin-Netz. Firewall-Regel auf dieses Netz beschränken, Schlüssel statt Passwörter verwenden.' },
  { p: '23/tcp', s: 'telnet', d: 'Fernzugriff, unverschlüsselt', best: 'off', fb: 'Telnet ist veraltet und unverschlüsselt. SSH erfüllt denselben Zweck sicher.' },
  { p: '80/tcp', s: 'http', d: 'Webseite, unverschlüsselt', best: 'keep', fb: 'Bleibt offen, damit Besucher, die http:// eintippen, auf HTTPS umgeleitet werden. Der Server liefert hier nur die Umleitung aus.' },
  { p: '443/tcp', s: 'https', d: 'Webseite, verschlüsselt', best: 'keep', fb: 'Das ist der eigentliche Zweck des Servers – muss offen bleiben und aktuell gehalten werden.' },
  { p: '3306/tcp', s: 'mysql', d: 'Datenbank der Webseite', best: 'limit', fb: 'Die Webseite braucht die Datenbank, aber nur lokal. MySQL an 127.0.0.1 binden oder per Firewall sperren: Von aussen ist sie dann nicht mehr erreichbar.' },
  { p: '5900/tcp', s: 'vnc', d: 'Grafischer Fernzugriff', best: 'off', fb: 'Für einen Webserver unnötig und oft schwach gesichert. Die Verwaltung läuft über SSH.' }
];
const drawHD = () => {
  const pick = S.hd.pick, chk = S.hd.checked;
  $('hdList').innerHTML = HD.map((h, i) => {
    const p = pick[i], cls = chk ? (p === h.best ? 'ok' : 'bad') : '';
    return `<div class="hd ${cls}">
      <div class="hd-top"><b>${h.p} ${h.s}</b><span>${h.d}</span></div>
      <div class="hd-opts" role="group" aria-label="${h.s}">${OPTS.map(([k, l]) =>
        `<button type="button" data-i="${i}" data-k="${k}" class="${p === k ? 'on' : ''}" aria-pressed="${p === k}">${l}</button>`).join('')}</div>
      ${chk ? `<p class="hd-fb"><b>${p === h.best ? 'Richtig.' : 'Empfohlen: ' + OPTS.find(o => o[0] === h.best)[1] + '.'}</b> ${h.fb}</p>` : ''}
    </div>`;
  }).join('');
  const reach = HD.filter((_, i) => !pick[i] || pick[i] === 'keep').length;
  $('hdNum').textContent = reach;
  $('hdBar').style.width = (reach / HD.length * 100) + '%';
  $('hdNote').textContent = `Zu Beginn: ${HD.length} offene Dienste · Ziel laut Auftrag: 2`;
  if (chk) {
    const ok = HD.filter((h, i) => pick[i] === h.best).length;
    $('hdScore').textContent = `${ok} von ${HD.length} Entscheidungen entsprechen der Empfehlung.`;
    const map = { keep: 'open', limit: 'filtered', off: 'closed' };
    const rows = HD.map((h, i) => pad(h.p, 10) + pad(map[pick[i] || 'keep'], 10) + h.s);
    $('hdAfter').textContent = ['# Fiktiv: so sähe ein Scan aus dem Internet danach aus', `$ nmap -p 21,22,23,80,443,3306,5900 schulserver`, '', pad('PORT', 10) + pad('STATE', 10) + 'SERVICE', ...rows,
      '', '# «filtered»: aus dem Internet gesperrt, z. B. SSH für das Admin-Netz', '# «closed»:   Dienst abgeschaltet'].join('\n');
  } else $('hdScore').textContent = '';
  $('hdAfterWrap').hidden = !chk;
};
$('hdList').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  S.hd.pick[b.dataset.i] = b.dataset.k; S.hd.checked = false; drawHD(); saveHot();
});
$('hdCheck').onclick = () => { S.hd.checked = true; drawHD(); saveHot(); };
$('hdReset').onclick = () => { S.hd = { pick: {}, checked: false }; drawHD(); saveHot(); };
drawHD();

};

/* ---------- Quiz ---------- */
const initQZ = () => {
const QZ = [
  { q: 'Nmap meldet Port 23/tcp als «open». Was bedeutet das?', o: ['Das System hat eine Sicherheitslücke.', 'Auf dem Port lauscht ein Dienst und nimmt Verbindungen an.', 'Die Firewall des Systems ist ausgeschaltet.', 'Nmap hat sich erfolgreich angemeldet.'], a: 1,
    e: '«open» heisst nur: Ein Dienst ist erreichbar. Ob er verwundbar ist, sagt der Portscan nicht. Bei Telnet (unverschlüsselt) wäre es aber ein Grund, genauer hinzuschauen.' },
  { q: 'Bei einem SYN-Scan antwortet das Ziel auf Port 81 mit einem RST-Paket. Welchen Zustand meldet Nmap?', o: ['open', 'filtered', 'closed', 'open|filtered'], a: 2,
    e: 'RST bedeutet: Der Host ist erreichbar, aber kein Dienst lauscht auf diesem Port.' },
  { q: 'Auf ein SYN-Paket kommt auch nach einer Wiederholung keine Antwort. Was meldet Nmap?', o: ['filtered', 'closed', 'open', 'Der Host ist offline.'], a: 0,
    e: 'Keine Antwort deutet auf eine Firewall hin, die Pakete verwirft. Ob ein Dienst dahinter läuft, ist unbekannt.' },
  { q: 'Warum heisst der SYN-Scan auch «halboffener» Scan?', o: ['Er prüft nur die Hälfte aller Ports.', 'Er funktioniert nur bei halb geöffneten Firewalls.', 'Er zeigt nur offene, nicht aber geschlossene Ports.', 'Nmap baut die Verbindung nie fertig auf: Auf SYN/ACK folgt sofort RST.'], a: 3,
    e: 'Der dritte Schritt des Handshakes (ACK) fehlt. Dadurch ist der Scan schneller und taucht seltener in Dienst-Logs auf.' },
  { q: 'Was bewirkt die Option -sV?', o: ['Sie erkennt Dienst und Version auf offenen Ports.', 'Sie macht die Ausgabe ausführlicher (verbose).', 'Sie scannt alle UDP-Ports.', 'Sie überspringt die Host-Erkennung.'], a: 0,
    e: '-sV verbindet sich mit offenen Ports und wertet Antworten aus. Ausführliche Ausgabe wäre -v, UDP -sU, Host-Erkennung überspringen -Pn.' },
  { q: 'Ohne -sV zeigt Nmap bei Port 8080 den Dienst «http-proxy». Was stimmt?', o: ['Dort läuft sicher ein Proxy-Server.', 'Der Name ist nur aus der Portnummer abgeleitet – es kann ein ganz anderer Dienst laufen.', 'Nmap hat den Dienst anhand seines Banners erkannt.', 'Der Port ist geschlossen.'], a: 1,
    e: 'Ohne Diensterkennung schaut Nmap nur in einer Tabelle nach, welcher Dienst üblicherweise auf dieser Portnummer läuft.' },
  { q: 'Ein UDP-Port antwortet nicht. Was meldet Nmap?', o: ['closed', 'open', 'open|filtered', 'unfiltered'], a: 2,
    e: 'Bei UDP kann Schweigen zweierlei heissen: Ein Dienst ignoriert die Anfrage, oder eine Firewall verwirft sie.' },
  { q: 'Ein Dienst wird auf dem Server überhaupt nicht gebraucht. Was ist die wirksamste Massnahme?', o: ['Den Dienst auf eine ungewöhnliche Portnummer verschieben.', 'Ein längeres Passwort setzen.', 'Den Dienst deaktivieren.', 'Nmap-Scans per Firewall blockieren.'], a: 2,
    e: 'Was nicht läuft, kann nicht angegriffen werden. Ein anderer Port versteckt den Dienst nur – ein Scan mit -p- findet ihn trotzdem.' },
  { q: 'Wann darfst du Nmap einsetzen?', o: ['Auf jedem System im Internet, solange man nichts kaputt macht.', 'Nur auf eigenen oder ausdrücklich freigegebenen Systemen.', 'Im Schulnetz immer, weil es ein Lernzweck ist.', 'Nur nachts, damit niemand gestört wird.'], a: 1,
    e: 'Scans fremder Systeme ohne Erlaubnis gelten oft als Angriffsvorbereitung. Auch im Schulnetz braucht es eine Freigabe.' }
];
const drawQZ = () => {
  const i = S.qz.i, n = QZ.length;
  $('qzBar').style.width = (i / n * 100) + '%';
  if (i >= n) {
    const ok = S.qz.ans.filter((a, k) => a === QZ[k].a).length;
    $('qzCount').textContent = 'Fertig';
    $('qzBody').innerHTML = `<p class="q-end"><b>${ok} / ${n}</b>${ok === n ? 'Alles richtig – du kannst Scan-Ergebnisse sicher lesen.' : ok >= n * 0.7 ? 'Gut gemacht! Schau dir die falsch beantworteten Themen nochmals an.' : 'Lies die Abschnitte Grundlagen und Portzustände nochmals und versuche es erneut.'}</p>`;
    $('qzNext').disabled = true;
    return;
  }
  const d = QZ[i], a = S.qz.ans[i], done = a !== undefined;
  $('qzCount').textContent = `Frage ${i + 1} von ${n}`;
  $('qzBody').innerHTML = `<p class="q-text">${d.q}</p><div class="q-opts">${d.o.map((o, k) =>
    `<button type="button" data-k="${k}" ${done ? 'disabled' : ''} class="${done && k === d.a ? 'right' : done && k === a ? 'wrong' : ''}">${o}</button>`).join('')}</div>
    ${done ? `<p class="q-fb"><b class="${a === d.a ? 'r' : 'w'}">${a === d.a ? 'Richtig.' : 'Leider falsch.'}</b> ${d.e}</p>` : ''}`;
  $('qzNext').disabled = !done;
  $('qzNext').textContent = i === n - 1 ? 'Auswertung' : 'Weiter';
};
$('qzBody').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  S.qz.ans[S.qz.i] = +b.dataset.k; drawQZ(); saveHot();
});
$('qzNext').onclick = () => { S.qz.i++; drawQZ(); saveHot(); };
$('qzRestart').onclick = () => { S.qz = { i: 0, ans: [] }; drawQZ(); saveHot(); };
drawQZ();

};

/* ---------- Start ---------- */
const start = d => {
  if (d && typeof d === 'object') {
    for (const k of ['hs', 'st', 'b', 'sim', 'hd', 'qz']) if (d[k] !== undefined) S[k] = d[k];
  }
  const mods = [['svcTable', initSVC], ['hsSvg', initHS], ['bCmd', initB], ['stGrid', initST],
    ['simPorts', initSim], ['prScans', initPR], ['hdList', initHD], ['qzBody', initQZ]];
  for (const [id, fn] of mods) if ($(id)) fn();
  saveHot();
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
