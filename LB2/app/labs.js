/*
 * Komplexe interaktive Elemente (alle simuliert, keine echten Pakete):
 *  - Netzwerk-Labor (funktionsweise.html): Host-Erkennung im LAN / aus anderem Netz, -Pn, Portscan pro Gerät
 *  - Firewall-Labor (portzustaende.html): ACCEPT / DROP / REJECT und ihre Wirkung auf den Portzustand
 *  - Ausgabe-Leser (interpretation.html): eine Nmap-Ausgabe Zeile für Zeile erklärt
 * Jedes Modul startet nur, wenn sein Element auf der Seite vorhanden ist.
 */
{
const $ = id => document.getElementById(id);
const pad = (s, n) => String(s).padEnd(n, ' ');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ======================= Netzwerk-Labor ======================= */
const initNL = () => {
  const NET = '192.168.56.';
  // Fiktive Geräte im Netz 192.168.56.0/26
  const DEV = {
    1:  { n: 'Router', ping: true, ports: [[53, 'domain', 'open'], [80, 'http', 'open']], info: 'Gateway des Netzes, Weboberfläche zur Verwaltung.' },
    10: { n: 'Du', self: true, info: 'Der Rechner, auf dem Nmap läuft.' },
    20: { n: 'Server', ping: true, ports: [[22, 'ssh', 'open'], [80, 'http', 'open'], [443, 'https', 'open'], [3306, 'mysql', 'filtered']], info: 'Linux-Server mit Webseite und Datenbank.' },
    31: { n: 'Laptop', ping: false, ports: [], allFiltered: true, info: 'Windows-Laptop mit aktiver Firewall: beantwortet weder Ping noch Portanfragen.' },
    40: { n: 'Drucker', ping: true, ports: [[80, 'http', 'open'], [443, 'https', 'open'], [631, 'ipp', 'open'], [9100, 'jetdirect', 'open']], info: 'Netzwerkdrucker mit Weboberfläche.' },
    50: { n: 'Kamera', ping: true, ports: [[23, 'telnet', 'open'], [80, 'http', 'open'], [554, 'rtsp', 'open']], info: 'IP-Kamera. Telnet offen – typisch für schlecht gesicherte IoT-Geräte.' }
  };
  const st = { lan: true, pn: false, done: false, up: new Set(), sel: null, sweeping: false };
  let sweep = null;

  const isUp = i => {
    if (st.pn) return true;
    const d = DEV[i]; if (!d) return false;
    if (d.self) return st.lan;
    return st.lan ? true : d.ping;
  };
  const reason = i => st.pn ? 'user-set' : DEV[i]?.self ? 'localhost-response' : st.lan ? 'arp-response' : 'echo-reply';

  const drawGrid = (probe = -1) => {
    let h = '';
    for (let i = 0; i < 64; i++) {
      const d = DEV[i], edge = i === 0 || i === 63;
      const hidden = d?.self && !st.lan;
      const cls = ['cell'];
      if (edge) cls.push('edge');
      if (d && !hidden) cls.push('dev');
      if (i <= probe) cls.push('probed');
      if (st.done && st.up.has(i)) cls.push('up');
      if (st.done && d && !hidden && !st.up.has(i)) cls.push('missed');
      if (st.sel === i) cls.push('sel');
      const lbl = edge ? (i === 0 ? 'Netz' : 'Bcast') : (d && !hidden ? d.n : '');
      h += `<button type="button" class="${cls.join(' ')}" data-i="${i}" ${edge ? 'disabled' : ''} aria-label="${NET}${i}${lbl ? ' ' + lbl : ''}"><b>.${i}</b>${lbl ? `<span>${lbl}</span>` : ''}</button>`;
    }
    $('nlAddr').innerHTML = h;
  };

  const discoveryOut = () => {
    const L = [`$ sudo nmap -sn ${st.pn ? '-Pn ' : ''}--reason ${NET}0/26`, 'Starting Nmap ( https://nmap.org )'];
    const list = [...st.up].sort((a, b) => a - b);
    const shown = list.slice(0, st.pn ? 4 : list.length);
    shown.forEach(i => {
      L.push(`Nmap scan report for ${NET}${i}`, `Host is up, received ${reason(i)}${st.pn ? '.' : ` (0.000${3 + (i % 6)}s latency).`}`);
    });
    if (st.pn) L.push(`… (${list.length - 4} weitere Adressen, alle als «up» gemeldet)`);
    const sec = st.pn ? '0.08' : st.lan ? '1.93' : '13.41';
    L.push(`Nmap done: 64 IP addresses (${list.length} hosts up) scanned in ${sec} seconds`);
    return L.join('\n');
  };

  const discoveryWhy = () => {
    if (st.pn) return '-Pn überspringt die Host-Erkennung: Nmap behauptet einfach, alle 64 Adressen seien online (Grund «user-set»). Ein anschliessender Portscan würde jede einzelne Adresse prüfen – auch leere. Das dauert lange, findet aber Geräte, die keine Pings beantworten.';
    if (st.lan) return 'Im selben LAN fragt Nmap per ARP: «Wer hat diese IP-Adresse?». Jedes eingeschaltete Gerät muss darauf antworten, sonst könnte es gar nicht kommunizieren. Darum wird auch der Laptop gefunden, obwohl seine Firewall Pings blockiert.';
    return 'Aus einem anderen Netz funktioniert ARP nicht (ARP endet am Router). Nmap schickt stattdessen ICMP-Echo (Ping), TCP-SYN an Port 443, TCP-ACK an Port 80 und eine ICMP-Timestamp-Anfrage. Der Laptop verwirft alles – er gilt als offline, obwohl er läuft.';
  };

  const portOut = i => {
    const d = DEV[i], up = st.up.has(i) || st.pn;
    const cmd = `$ sudo nmap ${st.pn ? '-Pn ' : ''}--reason ${NET}${i}`;
    const L = [cmd, 'Starting Nmap ( https://nmap.org )'];
    let why;
    if (!st.done && !st.pn) {
      return { out: L.concat('# Zuerst die Host-Erkennung starten.').join('\n'), why: 'Starte zuerst die Host-Erkennung. Danach kannst du jedes Gerät anklicken und seine Ports scannen.' };
    }
    if (d?.self) return { out: L.concat(`Nmap scan report for ${NET}${i}`, 'Host is up, received localhost-response.', '# Den eigenen Rechner scannt man besser über 127.0.0.1').join('\n'), why: 'Das ist dein eigener Rechner. Die eigene Angriffsfläche prüft man z. B. mit «ss -tulpen» oder einem Scan von einem zweiten Gerät aus.' };
    if (!up) {
      L.push('Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn', `Nmap done: 1 IP address (0 hosts up) scanned in 3.04 seconds`);
      return { out: L.join('\n'), why: d ? `Die Host-Erkennung hat ${NET}${i} nicht gefunden, deshalb scannt Nmap gar keine Ports. Genau dafür gibt es -Pn: Aktiviere es und scanne erneut.` : 'An dieser Adresse wurde kein Gerät gefunden.' };
    }
    L.push(`Nmap scan report for ${d ? `${d.n.toLowerCase()} (${NET}${i})` : NET + i}`);
    if (!d || d.allFiltered) {
      L.push(`Host is up, received ${st.pn ? 'user-set' : reason(i)}.`, `All 1000 scanned ports on ${NET}${i} are in ignored states.`, 'Not shown: 1000 filtered tcp ports (no-response)');
      why = d ? 'Alle 1000 Ports sind «filtered»: Die Firewall des Laptops verwirft jedes Paket. Nmap weiss nur, dass etwas da ist – nicht, was läuft.' : 'Hier gibt es kein Gerät. Mit -Pn prüft Nmap trotzdem alle 1000 Ports und meldet sie als «filtered», weil nie eine Antwort kommt. Das zeigt: «filtered» heisst nicht automatisch, dass eine Firewall existiert.';
    } else {
      const shown = d.ports;
      L.push(`Host is up, received ${reason(i)} (0.0004s latency).`, `Not shown: ${1000 - shown.length} closed tcp ports (reset)`, '', pad('PORT', 10) + pad('STATE', 10) + pad('SERVICE', 12) + 'REASON');
      shown.forEach(([p, s, x]) => L.push(pad(p + '/tcp', 10) + pad(x, 10) + pad(s, 12) + (x === 'open' ? 'syn-ack' : 'no-response')));
      why = d.info + ` ${shown.filter(p => p[2] === 'open').length} offene Ports von 1000 geprüften.`;
    }
    L.push(`Nmap done: 1 IP address (1 host up) scanned in ${d && !d.allFiltered ? '0.41' : '21.37'} seconds`);
    return { out: L.join('\n'), why };
  };

  const setLoc = lan => {
    st.lan = lan; st.done = false; st.up.clear(); st.sel = null;
    [['nlLan', true], ['nlWan', false]].forEach(([id, v]) => { $(id).classList.toggle('on', v === lan); $(id).setAttribute('aria-pressed', v === lan); });
    reset();
  };
  const reset = () => {
    clearInterval(sweep); sweep = null; st.sweeping = false; st.done = false; st.up.clear(); st.sel = null;
    drawGrid();
    $('nlOut').textContent = `$ sudo nmap -sn ${st.pn ? '-Pn ' : ''}--reason ${NET}0/26\n# Bereit – «Host-Erkennung starten» klicken`;
    $('nlWhy').textContent = st.lan ? 'Der Scanner (.10) steht im selben Netz wie die anderen Geräte.' : 'Der Scanner steht in einem anderen Netz und erreicht 192.168.56.0/26 nur über den Router.';
    $('nlCount').textContent = '64 Adressen · 62 davon für Geräte nutzbar';
    $('nlRun').disabled = false;
  };
  const finish = () => {
    clearInterval(sweep); sweep = null; st.sweeping = false; st.done = true;
    for (let i = 1; i < 63; i++) if (isUp(i) && !(DEV[i]?.self && !st.lan)) st.up.add(i);
    if (st.pn) { st.up.clear(); for (let i = 0; i < 64; i++) st.up.add(i); }
    drawGrid(63);
    $('nlOut').textContent = discoveryOut();
    $('nlWhy').textContent = discoveryWhy();
    const real = Object.keys(DEV).filter(k => !(DEV[k].self && !st.lan)).length;
    $('nlCount').textContent = st.pn ? 'Alle 64 Adressen als «up» gemeldet' : `${st.up.size} von ${real} Geräten gefunden · Gerät anklicken für einen Portscan`;
    $('nlRun').disabled = false;
  };
  const run = () => {
    reset();
    if (calm) return finish();
    st.sweeping = true; $('nlRun').disabled = true;
    let i = 0;
    sweep = setInterval(() => {
      drawGrid(i); $('nlCount').textContent = `Prüfe ${NET}${i} …`;
      if (++i > 63) finish();
    }, st.lan ? 22 : 45);
  };

  $('nlLan').onclick = () => setLoc(true);
  $('nlWan').onclick = () => setLoc(false);
  $('nlPn').onchange = e => { st.pn = e.target.checked; reset(); };
  $('nlRun').onclick = run;
  $('nlAddr').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b || st.sweeping) return;
    st.sel = +b.dataset.i; drawGrid(st.done ? 63 : -1);
    const r = portOut(st.sel);
    $('nlOut').textContent = r.out; $('nlWhy').textContent = r.why;
  });
  reset();
};

/* ======================= Firewall-Labor ======================= */
const initFL = () => {
  const RULES = {
    accept: { l: 'ACCEPT – durchlassen', ipt: p => `# keine blockierende Regel\niptables -A INPUT ${p} -j ACCEPT` },
    drop: { l: 'DROP – still verwerfen', ipt: p => `iptables -A INPUT ${p} -j DROP` },
    rport: { l: 'REJECT – ICMP port unreachable', ipt: p => `iptables -A INPUT ${p} -j REJECT --reject-with icmp-port-unreachable` },
    radmin: { l: 'REJECT – ICMP admin prohibited', ipt: p => `iptables -A INPUT ${p} -j REJECT --reject-with icmp-admin-prohibited` },
    rrst: { l: 'REJECT – TCP-Reset', ipt: p => `iptables -A INPUT ${p} -j REJECT --reject-with tcp-reset` }
  };
  const st = { proto: 'tcp', run: true, rule: 'drop' };

  // Kern: Ergebnis einer Kombination. N = Nmap, F = Firewall, Z = Zielsystem
  const calc = (proto, run, rule) => {
    const tcp = proto === 'tcp', P = tcp ? 'SYN' : 'UDP (DNS-Anfrage)';
    const icmpPU = 'ICMP Typ 3 Code 3: port unreachable', icmpAP = 'ICMP Typ 3 Code 13: admin prohibited';
    if (rule === 'rrst' && !tcp) return null;
    if (rule === 'accept') {
      if (tcp) return run
        ? { s: 'open', r: 'syn-ack', seq: [['N', 'Z', 'SYN'], ['Z', 'N', 'SYN/ACK', 'b'], ['N', 'Z', 'RST (Abbruch)']], w: 'Die Firewall lässt das Paket durch, der Dienst antwortet mit SYN/ACK.' }
        : { s: 'closed', r: 'reset', seq: [['N', 'Z', 'SYN'], ['Z', 'N', 'RST/ACK', 'r']], w: 'Die Firewall lässt das Paket durch, aber kein Dienst lauscht: Das Betriebssystem antwortet mit RST.' };
      return run
        ? { s: 'open', r: 'udp-response', seq: [['N', 'Z', P], ['Z', 'N', 'UDP (DNS-Antwort)', 'b']], w: 'Der DNS-Dienst beantwortet die Anfrage – eindeutig open.' }
        : { s: 'closed', r: 'port-unreach', seq: [['N', 'Z', P], ['Z', 'N', icmpPU, 'r']], w: 'Kein Dienst: Das Betriebssystem des Ziels meldet per ICMP «port unreachable».' };
    }
    if (rule === 'drop') return {
      s: tcp ? 'filtered' : 'open|filtered', r: 'no-response',
      seq: [['N', 'F', P, 'x'], ['N', 'F', P + ' (Wiederholung)', 'x']],
      w: tcp ? 'DROP verwirft das Paket ohne Antwort. Nmap wartet, wiederholt und gibt auf: filtered. Ob der Dienst läuft, bleibt verborgen.'
             : 'Bei UDP ist Schweigen doppeldeutig: Es könnte auch ein Dienst sein, der nicht antwortet. Darum meldet Nmap open|filtered.'
    };
    if (rule === 'rport') return tcp
      ? { s: 'filtered', r: 'port-unreach', seq: [['N', 'F', P], ['F', 'N', icmpPU, 'g']], w: 'Für TCP ist ein ICMP-Fehler keine normale Antwort des Ziels. Nmap erkennt daran, dass etwas dazwischen blockiert: filtered.' }
      : { s: 'closed', r: 'port-unreach', seq: [['N', 'F', P], ['F', 'N', icmpPU, 'r']], w: 'Die Firewall antwortet genau so wie ein Ziel ohne Dienst. Nmap meldet closed' + (run ? ' – obwohl der DNS-Dienst läuft! Die Firewall tarnt den Port.' : '.') };
    if (rule === 'radmin') return { s: 'filtered', r: 'admin-prohibited', seq: [['N', 'F', P], ['F', 'N', icmpAP, 'g']], w: 'Die Firewall sagt offen: «Verboten durch Administrator». Nmap meldet filtered – und weiss sicher, dass eine Firewall im Spiel ist.' };
    return { s: 'closed', r: 'reset', seq: [['N', 'F', P], ['F', 'N', 'RST (von der Firewall)', 'r']], w: 'Die Firewall schickt selbst ein RST und imitiert damit einen geschlossenen Port. Nmap meldet closed' + (run ? ' – obwohl der SSH-Dienst läuft!' : '.') };
  };

  const X = { N: 70, F: 270, Z: 460 };
  const drawSvg = res => {
    const col = { b: 'var(--blue)', r: 'var(--red)', g: 'var(--mute)', x: 'var(--ink)' };
    let g = `<defs>
      ${['ink', 'blue', 'red', 'mute'].map(c => `<marker id="fl-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--${c})"/></marker>`).join('')}
      <pattern id="flBrick" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="var(--wall)"/><path d="M0 6H20M10 0V6M0 6V12M20 6V12" stroke="var(--bg)" stroke-width="1.4"/></pattern></defs>
      <text x="${X.N}" y="26" text-anchor="middle" class="lbl">Nmap</text>
      <text x="${X.F}" y="26" text-anchor="middle" class="lbl">Firewall</text>
      <text x="${X.Z}" y="26" text-anchor="middle" class="lbl">Ziel :${st.proto === 'tcp' ? '22' : '53'}</text>
      <line x1="${X.N}" y1="38" x2="${X.N}" y2="250" stroke="var(--line)" stroke-width="3"/>
      <rect x="${X.F - 9}" y="38" width="18" height="212" fill="${st.rule === 'accept' ? 'var(--line)' : 'url(#flBrick)'}" rx="2"/>
      <line x1="${X.Z}" y1="38" x2="${X.Z}" y2="250" stroke="var(--line)" stroke-width="3"/>
      <text x="${X.Z}" y="268" text-anchor="middle" class="lbl-s">${st.run ? 'Dienst läuft' : 'kein Dienst'}</text>`;
    res.seq.forEach(([a, b, t, k], i) => {
      const y = 66 + i * 46, x1 = X[a], x2 = X[b] + (X[b] > x1 ? -12 : 12);
      const c = col[k] || 'var(--ink)';
      const mk = k === 'b' ? 'blue' : k === 'r' ? 'red' : k === 'g' ? 'mute' : 'ink';
      const mid = (x1 + X[b]) / 2;
      g += `<g class="ar" style="animation-delay:${calm ? 0 : i * 0.55}s">
        <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y + 18}" stroke="${c}" stroke-width="2.5" ${k === 'x' ? '' : `marker-end="url(#fl-${mk})"`}/>
        <text x="${mid}" y="${y - 6}" text-anchor="middle" class="mono fl-t" fill="${c}">${t}</text>
        ${k === 'x' ? `<path d="M${X.F - 22} ${y + 6}l14 14M${X.F - 8} ${y + 6}l-14 14" stroke="var(--red)" stroke-width="3"/>` : ''}
      </g>`;
    });
    if (res.r === 'no-response') g += `<text x="${X.N + 8}" y="${66 + res.seq.length * 46 + 4}" class="mono fl-t ar" fill="var(--mute)" style="animation-delay:${calm ? 0 : res.seq.length * 0.55}s">… Timeout, keine Antwort</text>`;
    $('flSvg').innerHTML = g;
  };

  const draw = () => {
    if (st.proto === 'udp' && st.rule === 'rrst') st.rule = 'drop';
    $('flProto').value = st.proto; $('flRun').checked = st.run; $('flRule').value = st.rule;
    [...$('flRule').options].forEach(o => { o.disabled = st.proto === 'udp' && o.value === 'rrst'; });
    const res = calc(st.proto, st.run, st.rule);
    drawSvg(res);
    const port = st.proto === 'tcp' ? '22/tcp' : '53/udp', svc = st.proto === 'tcp' ? 'ssh' : 'domain';
    const pSpec = st.proto === 'tcp' ? '-p tcp --dport 22' : '-p udp --dport 53';
    $('flRuleOut').textContent = RULES[st.rule].ipt(pSpec);
    $('flOut').textContent = `$ sudo nmap ${st.proto === 'tcp' ? '-sS' : '-sU'} -p ${port.split('/')[0]} --reason 192.168.56.20\n\n` +
      pad('PORT', 9) + pad('STATE', 15) + pad('SERVICE', 9) + 'REASON\n' + pad(port, 9) + pad(res.s, 15) + pad(svc, 9) + res.r;
    const el = $('flState');
    el.textContent = res.s; el.className = 'fl-state ' + res.s.replace('|', '-');
    const lie = st.run && res.s === 'closed';
    $('flWhy').textContent = res.w;
    $('flWhy').classList.toggle('alert', lie);
    drawMatrix();
  };

  const drawMatrix = () => {
    const cols = [['tcp', true, 'TCP · Dienst läuft'], ['tcp', false, 'TCP · kein Dienst'], ['udp', true, 'UDP · Dienst läuft'], ['udp', false, 'UDP · kein Dienst']];
    $('flMatrix').innerHTML = `<thead><tr><th>Regel</th>${cols.map(c => `<th>${c[2]}</th>`).join('')}</tr></thead><tbody>${
      Object.entries(RULES).map(([k, r]) => `<tr><th scope="row">${r.l}</th>${cols.map(([p, run, lbl]) => {
        const res = calc(p, run, k);
        if (!res) return `<td data-l="${lbl}" class="na">nur TCP</td>`;
        const cur = st.proto === p && st.run === run && st.rule === k;
        return `<td data-l="${lbl}"><button type="button" class="mx ${res.s.replace('|', '-')}${cur ? ' cur' : ''}${run && res.s === 'closed' ? ' lie' : ''}" data-p="${p}" data-run="${run}" data-rule="${k}">${res.s}</button></td>`;
      }).join('')}</tr>`).join('')}</tbody>`;
  };

  $('flProto').onchange = e => { st.proto = e.target.value; draw(); };
  $('flRun').onchange = e => { st.run = e.target.checked; draw(); };
  $('flRule').onchange = e => { st.rule = e.target.value; draw(); };
  $('flReplay').onclick = () => draw();
  $('flMatrix').addEventListener('click', e => {
    const b = e.target.closest('button.mx'); if (!b) return;
    st.proto = b.dataset.p; st.run = b.dataset.run === 'true'; st.rule = b.dataset.rule; draw();
    $('flSvg').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  });
  draw();
};

/* ======================= Ausgabe-Leser ======================= */
const initOL = () => {
  // t: Zeile, k: info | pruefen | risiko, h: Überschrift, e: Erklärung, m: Massnahme (optional)
  const LINES = [
    { t: 'Starting Nmap 7.95 ( https://nmap.org ) at 2026-12-17 14:02 CET', k: 'info', h: 'Version und Zeitpunkt', e: 'Ein Scan ist eine Momentaufnahme. Datum und Nmap-Version gehören deshalb in jede Dokumentation, damit man spätere Scans vergleichen kann.' },
    { t: 'Nmap scan report for lab-web (192.168.56.20)', k: 'info', h: 'Ziel des Berichts', e: 'Der Name «lab-web» stammt aus einer DNS-Rückwärtsauflösung der IP-Adresse. Bei mehreren Zielen beginnt für jeden Host ein eigener Block.' },
    { t: 'Host is up, received arp-response (0.00031s latency).', k: 'info', h: 'Host-Erkennung', e: '«arp-response» zeigt, dass Scanner und Ziel im selben LAN sind. Die Latenz von 0,3 ms bestätigt das. Aus dem Internet wäre sie deutlich höher.' },
    { t: 'Not shown: 995 closed tcp ports (reset)', k: 'info', h: 'Ausgeblendete Ports', e: 'Standardmässig prüft Nmap die 1000 häufigsten Ports. 995 davon sind closed und werden zusammengefasst. Wichtig: Die übrigen über 64 000 Ports wurden gar nicht geprüft.', m: 'Für ein vollständiges Bild zusätzlich mit -p- scannen.' },
    { t: 'PORT     STATE    SERVICE REASON      VERSION', k: 'info', h: 'Spaltenköpfe', e: 'PORT = Nummer/Protokoll, STATE = Zustand, SERVICE = Dienstname, REASON = Antwort, die zum Zustand geführt hat (dank --reason), VERSION = Ergebnis der Diensterkennung (-sV).' },
    { t: '21/tcp   open     ftp     syn-ack     vsftpd 3.0.3', k: 'risiko', h: 'FTP – unverschlüsselt', e: 'FTP überträgt Benutzername und Passwort im Klartext. Jeder, der im Netz mitliest, kann sie abfangen.', m: 'Abschalten und durch SFTP (über SSH) ersetzen.' },
    { t: '22/tcp   open     ssh     syn-ack     OpenSSH 9.2p1 Debian 2+deb12u3 (protocol 2.0)', k: 'pruefen', h: 'SSH – gewollt, aber prüfen', e: 'SSH ist verschlüsselt und für die Verwaltung üblich. Die Version allein sagt wenig: Debian flickt Lücken, ohne die Versionsnummer zu ändern («deb12u3» ist der Patch-Stand).', m: 'Nur aus dem Admin-Netz erlauben, Anmeldung per Schlüssel, kein Root-Login.' },
    { t: '80/tcp   open     http    syn-ack     Apache httpd 2.4.62 ((Debian))', k: 'pruefen', h: 'HTTP – unverschlüsselte Webseite', e: 'Für eine Webseite normal. Wenn Logins oder Formulare darüber laufen, werden die Daten aber im Klartext übertragen.', m: 'Auf HTTPS (443) umleiten.' },
    { t: '3306/tcp filtered mysql   no-response', k: 'info', h: 'Datenbank – gefiltert', e: 'Keine Antwort: Eine Firewall verwirft die Pakete. Gut so – die Datenbank ist aus diesem Netz nicht erreichbar. Ob MySQL wirklich läuft, kann Nmap nicht sagen.' },
    { t: '8080/tcp open     ssh     syn-ack     OpenSSH 9.2p1 Debian 2+deb12u3 (protocol 2.0)', k: 'risiko', h: 'Zweiter SSH-Zugang auf ungewöhnlichem Port', e: 'Ohne -sV stünde hier «http-proxy». Erst die Diensterkennung zeigt einen zweiten SSH-Zugang – vielleicht vergessen, vielleicht als «Verstecken» gedacht. Ein anderer Port schützt nicht: Nmap findet ihn trotzdem.', m: 'Klären, wer ihn eingerichtet hat, und schliessen, wenn nicht benötigt.' },
    { t: 'MAC Address: 08:00:27:3A:5C:1E (Oracle VirtualBox virtual NIC)', k: 'info', h: 'MAC-Adresse und Hersteller', e: 'Nur im selben LAN sichtbar. Aus den ersten drei Bytes (OUI) leitet Nmap den Hersteller ab – hier eine virtuelle Netzwerkkarte von VirtualBox. Das Ziel ist also eine VM.' },
    { t: 'Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel', k: 'info', h: 'Betriebssystem aus den Bannern', e: 'Diese Angabe stammt aus den Dienst-Bannern («Debian»), nicht aus einer OS-Erkennung (-O). CPE ist ein standardisierter Name, mit dem man in Schwachstellen-Datenbanken suchen kann.' },
    { t: 'Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .', k: 'info', h: 'Hinweis zur Diensterkennung', e: 'Erinnert daran, dass die Diensterkennung auf Mustern beruht und sich irren kann.' },
    { t: 'Nmap done: 1 IP address (1 host up) scanned in 7.84 seconds', k: 'info', h: 'Zusammenfassung', e: 'Ein Host geprüft und online. Die Diensterkennung macht den Scan deutlich langsamer als einen einfachen Portscan.' }
  ];
  const TAG = { info: 'Information', pruefen: 'Prüfen', risiko: 'Risiko' };
  const st = { i: 5, f: 'all' };
  const draw = () => {
    $('olLines').innerHTML = LINES.map((l, i) => {
      const dim = st.f !== 'all' && l.k !== st.f;
      return `<button type="button" role="listitem" class="ol-line k-${l.k}${i === st.i ? ' on' : ''}${dim ? ' dim' : ''}" data-i="${i}" aria-current="${i === st.i}">${l.t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</button>`;
    }).join('');
    const l = LINES[st.i];
    $('olPanel').innerHTML = `<p class="ol-tag k-${l.k}">${TAG[l.k]} · Zeile ${st.i + 1} von ${LINES.length}</p><h4>${l.h}</h4><p>${l.e}</p>${l.m ? `<p class="ol-m"><b>Massnahme:</b> ${l.m}</p>` : ''}`;
    document.querySelectorAll('#olFilter button').forEach(b => { const on = b.dataset.f === st.f; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const n = k => LINES.filter(x => x.k === k).length;
    $('olSum').textContent = `${n('risiko')} Risiken · ${n('pruefen')} zu prüfen · ${n('info')} Informationen`;
  };
  const go = d => {
    const idx = LINES.map((l, i) => i).filter(i => st.f === 'all' || LINES[i].k === st.f);
    const pos = idx.indexOf(st.i);
    st.i = idx[(pos + d + idx.length) % idx.length] ?? idx[0];
    draw();
  };
  $('olLines').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { st.i = +b.dataset.i; draw(); } });
  $('olLines').addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); go(e.key === 'ArrowDown' ? 1 : -1);
    $('olLines').querySelector('.on')?.focus();
  });
  $('olFilter').addEventListener('click', e => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    st.f = b.dataset.f;
    if (st.f !== 'all' && LINES[st.i].k !== st.f) st.i = LINES.findIndex(l => l.k === st.f);
    draw();
  });
  $('olPrev').onclick = () => go(-1);
  $('olNext').onclick = () => go(1);
  draw();
};

/* ======================= Vorgehen: Zeitstrahl ======================= */
const initVG = () => {
  const tabs = [...document.querySelectorAll('#vgSteps button')];
  const show = id => {
    tabs.forEach(t => { const on = t.dataset.p === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.vg-panel').forEach(p => { p.hidden = p.id !== id; });
  };
  tabs.forEach((t, i) => {
    t.onclick = () => show(t.dataset.p);
    t.onkeydown = e => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.p); n.focus();
    };
  });
  document.querySelectorAll('.vg-copy').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.closest('.term').querySelector('pre').textContent); b.textContent = 'Kopiert'; }
    catch { b.textContent = 'Nicht möglich'; }
    setTimeout(() => { b.textContent = 'Kopieren'; }, 1600);
  });
  show(tabs[0].dataset.p);
};

[['nlAddr', initNL], ['flSvg', initFL], ['olLines', initOL], ['vgSteps', initVG]].forEach(([id, fn]) => { if ($(id)) fn(); });
}
