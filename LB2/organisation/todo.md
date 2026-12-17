# Todo Liste

Grundlage der Prüfung: `arbeitsauftrag.md`, `kriterienkatalog.pdf` (max. 30 P, Note = Punkte / 6 + 1), `M182_Lernprodukt_Bewertungsgrundlage.md` (Bänder A–H), `themenkatalog.md`.

## Stand der Prüfung

| Kriterium (Kriterienkatalog)                 | Max.     | Heute (Schätzung)                 | Was für die volle Punktzahl fehlt                                                                                                                                                  |
| -------------------------------------------- | -------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Komplexität des Themas, Umsetzung            | 12 P     | ca. 5–6 P                         | Webseite und Simulationen sind stark, aber es gibt noch keine echte Umsetzung: keine Scans, keine Härtung, kein Nachweis der Wirkung, kein Monitoring, keine Reaktion (Bänder A–G) |
| Doku (Drehbuch, Journal, Resilienz-Bezug)    | 3 P      | ca. 0–1 P                         | Journal mit KI-Log und Resilienzkatalog fehlen. Die Seite «Vorgehen» deckt nur einen Teil des KI-Logs ab                                                                 |
| Präsentation, Live-Demo, Quellen             | 4 P      | ca. 1–2 P                         | Live-Demo nur geplant, Quellen ohne Zugriffsdatum, keine Präsentation vorbereitet                                                                                                  |
| Engagement (Kreativität, Risikobereitschaft) | 2 P      | ca. 1–2 P                         | Kreativität mit den Laboren vorhanden. Risikobereitschaft z. B. durch Erkennen des Scans auf dem Ziel (IDS/Logs) zeigen                                                            |
| **Total**                                    | **30 P** | **ca. 7–11 P (Note ca. 2.2–2.8)** | Mit den Aufgaben unten ist die Note 6 realistisch erreichbar                                                                                                                       |



---

## 1. Organisation und Freigabe (Meilensteine 1a / 1b)

| Task                      | Beschreibung                                                                                                                                                                                                                              | Status | Verantwortung |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------- |
| Handlungsziele festlegen  | 3–4 Handlungsziele aus der Modulidentifikation wählen (z. B. «Systeme gezielt auf Sicherheitslücken und Konfigurationsmängel untersuchen», «Massnahmen ausarbeiten», «Systemsicherheit überwachen») und in `projektbeschrieb.md` ergänzen | To Do  | MSO           |
| Verbindlicher Arbeitsplan | Arbeitsplan mit Terminen pro Meilenstein (1a Tag 5, 1b Tag 7, Umsetzung Tag 8–9, Resilienz Tag 9, Präsentation Tag 10) und Verantwortlichkeiten                                                                                           | To Do  | DKU           |

## 2. Testumgebung und praktische Umsetzung (Bänder A–G)

| Task                                     | Beschreibung                                                                                                                                                                                                                                        | Status | Verantwortung |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------- |
| Testumgebung aufbauen                    | Scanner-VM (z. B. Kali) und Ziel-VM mit bewusst mehreren Diensten (z. B. SSH, Apache, FTP, MySQL, Telnet) in isoliertem Netz, Snapshot vor der Härtung. Aufbau dokumentieren (Diagramm, IPs, Versionen)                                             | To Do  | DKU           |
| Systemkontext und Schutzbedarf (A)       | Zweck des Zielsystems, Daten, Benutzer und Abhängigkeiten beschreiben (z. B. «Schulwebserver mit Datenbank»), Schutzbedarf einordnen                                                                                                                | To Do  | LVU           |
| Scans durchführen                        | Echte Scans: `nmap`, `nmap -sV`, `nmap -p-`, UDP-Top-Ports, mit `--reason` und `-oN` gespeichert. Ausgaben 1:1 in `praxis.js` eintragen und Erkenntnisse formulieren                                                                                | To Do  | DKU           |
| Risiken beurteilen und priorisieren (B)  | Gefundene Dienste im Kontext bewerten (z. B. Telnet/FTP im Klartext, offene DB, unnötige Dienste) und priorisieren. Mögliche Angriffskette beschreiben (Scan → Dienst finden → Brute Force), nur beschreiben, nicht ausführen                       | To Do  | LVU           |
| Massnahmen auswählen und vergleichen (C) | Pro Risiko: Dienst deaktivieren vs. Firewall vs. an localhost binden vs. Protokoll ersetzen. Vor- und Nachteile, Restrisiko, begründete Entscheidung                                                                                                | To Do  | LVU           |
| Härtung umsetzen (D)                     | Gewählte Massnahmen auf der Ziel-VM umsetzen (z. B. `systemctl disable`, `ufw default deny`, SSH nur aus Admin-Netz, MySQL `bind-address=127.0.0.1`). Konfiguration als Nachweis sichern                                                            | To Do  | MSO           |
| Wirksamkeit prüfen (E)                   | Kontrollscan vorher/nachher (Scan 3 in `praxis.js`). Positivtest (Web und SSH aus Admin-Netz gehen noch) und Negativtest (aus anderem Netz geblockt). Umgehungsversuche: `-Pn`, `-p-`, `-sU`, `-sA`. Soll/Ist-Vergleich als Testprotokoll           | To Do  | DKU           |
| Scan erkennen und auswerten (F)          | Auf der Ziel-VM den Nmap-Scan sichtbar machen, z. B. mit `iptables`-LOG-Regel, `tcpdump`, Suricata oder dem Wazuh-Setup aus dem Auftrag «Monitoring». Log-Auszug auswerten: normale Zugriffe vs. Scan unterscheiden, Grenzen des Monitorings nennen | To Do  | MSO           |
| Auf das Ereignis reagieren (G)           | Erkannten Scan als Security Event einordnen, Sofortmassnahme umsetzen (z. B. Quell-IP blockieren, fail2ban/portsentry), Ursache und Verbesserung dokumentieren                                                                                      | To Do  | LVU           |
| Resilienzkatalog erstellen               | Katalog mit Präventionsmassnahmen (Angriffsfläche minimieren, regelmässige Scans mit `ndiff`, Patch-Management, Monitoring, Reaktionsplan). Bezug zur Resilienz herstellen                                                                          | To Do  | LVU           |

## 3. Dokumentation (Doku 3 P)

| Task                                      | Beschreibung                                                                                                                                                                                              | Status    | Verantwortung |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------- |
| Journal führen                            | Pro Arbeitstag: Datum, wer, was, Probleme, Entscheide, nächste Schritte. Jede Person führt ihren Teil                                                                                                     | To Do     | DKU, MSO, LVU |
| KI-Log erstellen                          | Gemäss KI-Leitfaden: alle Prompts (auch die zur Projektbeschreibung-Seite und zu dieser Prüfung), Werkzeug, Zweck, was übernommen bzw. geändert wurde, wie es geprüft wurde. Teil des Journals            | To Do     | DKU           |
| Seite «Vorgehen» aktualisieren            | Zeitstrahl um die neuen Schritte ergänzen (Projektbeschreibung-Seite, Prüfung). Nur Aussagen stehen lassen, die wirklich zutreffen, z. B. ob die Fachaussagen tatsächlich mit Quellen abgeglichen wurden. | To Do     | DKU           |
| Reflexion schreiben                       | Die vier Fragen auf der Seite «Vorgehen» selbst beantworten.                                                                                                                                              | To Do     | DKU, MSO, LVU |
| Quellenangaben mit Zugriffsdatum ergänzen | Quellenverzeichnis auf der Startseite mit Zugriffsdatum 17.12.2026. Offen: Zugriffsdatum auch in der Präsentation angeben, Quellen zu Monitoring/IDS und Härtung ergänzen (jeweils mit Zugriffsdatum)     | In Arbeit | DKU           |

## 4. Präsentation und Abgabe (4 P)

| Task                     | Beschreibung                                                                                                                    | Status | Verantwortung |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------- |
| Präsentation vorbereiten | Ablauf: Einstieg, Rundgang durch die Webseite, Live-Demo eines vorbereiteten Scans, Fazit und Quellen                           | To Do  | LVU           |
| Live-Demo absichern      | Demo-Skript mit festen Befehlen, VMs vorher starten und testen, Ausweich-Video bereithalten, falls die Demo scheitert           | To Do  | DKU           |
| Webseite bereitstellen   | Webseite für die Präsentation hosten (z. B. GitHub Pages) oder lokal mit `python3 -m http.server` testen. Alle Links prüfen     | To Do  | MSO           |
| Probedurchlauf           | Kompletter Durchlauf mit Zeitmessung, Rollen verteilen, Fragen der Lehrperson vorbereiten                                       | To Do  | DKU, MSO, LVU |
| Änderungen versionieren  | Offene Änderungen (u. a. `projektbeschrieb.html`) committen, Branch `feature/mehrseitige-webseite` nach Review in `main` mergen | To Do  | DKU           |
