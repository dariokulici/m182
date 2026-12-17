/*
 * Ergebnisse der ECHTEN Scans aus unserer Testumgebung.
 *
 * So tragt ihr eure Resultate ein:
 *  - Leere Felder ('') werden auf der Webseite als «noch einzutragen» markiert.
 *  - Die Nmap-Ausgabe einfach 1:1 zwischen die Backticks (`...`) kopieren.
 *  - Keine erfundenen Werte eintragen: Hier steht nur, was wirklich gemessen wurde.
 *  - Weitere Scans: einfach ein weiteres Objekt in "scans" anhängen.
 */
window.PRAXIS = {
  umgebung: [
    { k: 'Scanner', v: '' },            // z. B. 'Kali Linux 2025.x (VM), 192.168.56.10'
    { k: 'Zielsystem', v: '' },         // z. B. 'Debian 12 (VM) mit Apache, SSH, vsftpd, 192.168.56.20'
    { k: 'Netzwerk', v: '' },           // z. B. 'VirtualBox Host-only-Netz 192.168.56.0/24'
    { k: 'Nmap-Version', v: '' },       // Ausgabe von: nmap --version
    { k: 'Durchgeführt am', v: '' },
    { k: 'Durchgeführt von', v: '' }
  ],
  scans: [
    {
      titel: 'Scan 1: einfacher Portscan',
      befehl: 'nmap 192.168.56.20',
      ausgabe: ``,
      erkenntnis: ''
    },
    {
      titel: 'Scan 2: Diensterkennung',
      befehl: 'nmap -sV 192.168.56.20',
      ausgabe: ``,
      erkenntnis: ''
    },
    {
      titel: 'Scan 3: Kontrollscan nach der Härtung',
      befehl: 'nmap -sV 192.168.56.20',
      ausgabe: ``,
      erkenntnis: ''
    }
  ]
};
