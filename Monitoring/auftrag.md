# Wazuh HIDS – Installation, Monitoring und Systemhärtung

### Fachbegriffe

- **HIDS:** Host Intrusion Detection System, Erkennen von Angriffen auf Endpunkten, z. B. durch die Überwachung eines Servers oder Clients.
- **NIDS:** Network Intrusion Detection System, Erkennen von Angriffen im Netzwerk, z. B. durch die Analyse des Netzwerkverkehrs.
- **HIPS:** Host Intrusion Prevention System, Erkennen und Abwehren von Angriffen auf Endpunkten, z. B. durch Prozesskontrolle, Anwendungswhitelisting oder die Erkennung und Blockierung unbefugter Dateiänderungen.
- **NIPS:** Network Intrusion Prevention System, Erkennen und Blockieren von Angriffen im Netzwerk, z. B. durch das Verwerfen schädlicher Pakete, das Zurücksetzen von Verbindungen oder das Sperren von IP-Adressen.

---

## 1. Ausgangslage

Ziel dieses Auftrags war es, erste praktische Erfahrungen mit einem Host-based Intrusion Detection System (HIDS) zu sammeln. Dafür wurde Wazuh eingesetzt. Wazuh überwacht Endpunkte und sammelt sicherheitsrelevante Informationen über die angeschlossenen Systeme.

Für die Durchführung habe ich die von Wazuh bereitgestellte virtuelle Maschine als OVA-Datei verwendet und diese in Oracle VirtualBox importiert. Die Wazuh-Zentrale lief somit innerhalb einer virtuellen Maschine. Dadurch mussten die einzelnen zentralen Komponenten von Wazuh nicht manuell installiert werden.

Als überwachten Endpunkt habe ich **mein eigenes Gerät, also den Host der VirtualBox-Umgebung**, verwendet. Auf diesem wurde der Wazuh-Agent installiert. Dadurch konnte ich mein tatsächlich verwendetes System überwachen und die von Wazuh gefundenen Konfigurationen und Schwachstellen direkt auf meinem eigenen Gerät untersuchen.

Die Umgebung bestand somit aus:

- **Host-Gerät:** Mein eigenes Gerät, auf dem Oracle VirtualBox und der Wazuh-Agent ausgeführt wurden.
- **Wazuh-VM:** Virtuelle Maschine innerhalb von Oracle VirtualBox mit den zentralen Wazuh-Komponenten.
- **Wazuh Server:** Empfängt und analysiert die Daten des Agents.
- **Wazuh Indexer:** Speichert und indexiert die gesammelten Daten.
- **Wazuh Dashboard:** Stellt die gesammelten Informationen über eine Weboberfläche dar.
- **Wazuh Agent:** Läuft direkt auf meinem Host-Gerät und übermittelt Informationen an den Wazuh-Server.

Für diesen Auftrag wurde ein Single-Node-System verwendet, da für eine Laborumgebung kein Multi-Node-Cluster notwendig ist.

---

# 2. Installation von Wazuh

## 2.1 Vorbereitung

Für die Installation wurden folgende Komponenten benötigt:

- Oracle VirtualBox
- Wazuh OVA-Image
- genügend Arbeitsspeicher und CPU-Ressourcen für die VM
- Netzwerkverbindung zwischen meinem Host und der Wazuh-VM
- Wazuh-Agent auf meinem Host-Gerät

Als Virtualisierungsplattform wurde Oracle VirtualBox verwendet. Dabei lief Wazuh innerhalb der VM, während mein eigenes Gerät gleichzeitig als zu überwachender Endpunkt diente.

---

## 2.2 Import der Wazuh-VM

Die Wazuh-VM wurde als OVA-Datei heruntergeladen und anschliessend in Oracle VirtualBox importiert.

Dazu wurde in VirtualBox die Funktion zum Importieren einer Appliance verwendet und die heruntergeladene OVA-Datei ausgewählt.

Nach dem Import wurden die Einstellungen der VM kontrolliert. Für die Laborumgebung wurden die standardmässig vorgesehenen Ressourcen weitgehend übernommen.

Anschliessend wurde die virtuelle Maschine gestartet.

Nach dem erfolgreichen Start waren die zentralen Komponenten von Wazuh bereits installiert und konnten verwendet werden. Dies vereinfachte die Installation deutlich, da Wazuh Server, Indexer und Dashboard nicht einzeln installiert werden mussten.

### Screenshot 1 – Wazuh VM in Oracle VirtualBox

<img src="media/01vboxvm.png" alt="vboxvm" width="900">

_Abbildung 1: Importierte und gestartete Wazuh-VM in Oracle VirtualBox._

---

## 2.3 Netzwerkverbindung

Damit mein Host-Gerät mit dem Wazuh-Server kommunizieren konnte, musste die virtuelle Maschine vom Host aus über das Netzwerk erreichbar sein.

Nach dem Start der VM wurde die IP-Adresse des Wazuh-Servers ermittelt. Anschliessend wurde überprüft, ob mein Host die IP-Adresse der Wazuh-VM erreichen konnte.

Für die Kommunikation zwischen Wazuh-Agent und Wazuh-Server werden insbesondere folgende Ports benötigt:

|Port|Protokoll|Verwendung|
|---|---|---|
|443|TCP|Zugriff auf das Wazuh Dashboard|
|1514|TCP|Kommunikation zwischen Agent und Server|
|1515|TCP|Registrierung bzw. Enrollment von Agents|
|55000|TCP|Wazuh API|

Die Netzwerkkonfiguration musste somit sicherstellen, dass mein Host die benötigten Dienste innerhalb der Wazuh-VM erreichen konnte.

---

## 2.4 Zugriff auf das Wazuh Dashboard

Nach dem erfolgreichen Start der VM konnte das Wazuh Dashboard über einen Webbrowser auf meinem Host geöffnet werden.

Der Zugriff erfolgte über die IP-Adresse der Wazuh-VM.

Nach der Anmeldung standen die verschiedenen Monitoring- und Security-Funktionen zur Verfügung.

Besonders relevant für diesen Auftrag waren:

- Security Events
- Configuration Assessment
- Vulnerability Detection
- Integrity Monitoring
- Threat Intelligence
- Agents

---

## 2.5 Installation und Verbindung des Agents auf meinem Host

Als zu überwachenden Endpunkt habe ich mein eigenes Gerät verwendet. Der Wazuh-Agent wurde deshalb **direkt auf meinem Host und nicht innerhalb einer weiteren VM installiert**.

Beim Einrichten des Agents wurde die IP-Adresse des Wazuh-Servers angegeben. Dadurch konnte der auf meinem Host laufende Agent eine Verbindung zur Wazuh-VM herstellen.

Nach erfolgreicher Installation läuft der Agent als Dienst im Hintergrund und sammelt laufend Informationen über mein Gerät.

Unter anderem wurden Informationen über folgende Bereiche gesammelt:

- Betriebssystem
- installierte Software und Pakete
- laufende Prozesse
- sicherheitsrelevante Ereignisse
- Systemkonfiguration
- Benutzer und Gruppen
- bekannte Schwachstellen
- Änderungen an überwachten Dateien

Nach kurzer Zeit erschien mein Host-Gerät im Wazuh Dashboard und wurde dort als aktiver Agent angezeigt. Damit konnte überprüft werden, dass die Kommunikation zwischen meinem Gerät und dem Wazuh-Server funktionierte.

### Screenshot 2 – Eigenes Gerät als verbundener Wazuh-Agent

<img src="media/02wazuhoverview.png" alt="02wazuhoverview" width=1000%>

_Abbildung 2: Mein Host-Gerät wird im Wazuh Dashboard als aktiver Agent angezeigt._

---

# 3. Testen von Wazuh

Nachdem der Wazuh-Agent auf meinem Host erfolgreich verbunden war, wurden die verschiedenen Bereiche des Dashboards untersucht.

Dabei fiel auf, dass Wazuh wesentlich mehr Informationen über mein Gerät sammelt als nur klassische Logdateien.

Besonders interessant waren für mich die Bereiche **Endpoint Security** und **Threat Intelligence**.

Über diese Bereiche konnte ich unter anderem Informationen zu folgenden Punkten meines eigenen Gerätes einsehen:

- bekannte Schwachstellen in installierter Software
- fehlgeschlagene Security-Checks
- Informationen zur Systemkonfiguration
- sicherheitsrelevante Events
- Informationen über installierte Software
- mögliche Fehlkonfigurationen

Damit konnte ich über das Wazuh Dashboard einen zentralen Überblick über den Sicherheitszustand meines eigenen Gerätes erhalten.

---

# 4. Systemhärtung meines Host-Gerätes

## 4.1 Configuration Assessment

Für die Systemhärtung wurde zuerst der Bereich **Configuration Assessment** meines Agents untersucht.

Wazuh überprüfte dabei die Konfiguration meines Host-Gerätes anhand von Security Configuration Assessment Policies. Diese orientieren sich unter anderem an CIS-Benchmarks.

Die einzelnen Prüfungen wurden beispielsweise als bestanden oder fehlgeschlagen dargestellt.

Dadurch konnte ich erkennen, bei welchen Einstellungen mein eigenes System von den empfohlenen Sicherheitskonfigurationen abwich.

Die Resultate wurden dabei nicht einfach blind umgesetzt. Ein fehlgeschlagener Check bedeutet nicht automatisch, dass auf meinem Gerät eine akute Sicherheitslücke besteht.

Einige Empfehlungen können beispielsweise Dienste oder Funktionen betreffen, die auf meinem Gerät gar nicht verwendet werden. Eine Änderung dieser Einstellungen würde in diesem Fall wenig oder keinen zusätzlichen Sicherheitsgewinn bringen.

Aus diesem Grund wurden die gefundenen Abweichungen zuerst auf ihre Relevanz für mein eigenes System geprüft.

---

## 4.2 Vulnerability Detection

Zusätzlich wurde die Funktion **Vulnerability Detection** für meinen Host verwendet.

Wazuh verglich dabei die auf meinem Gerät vorhandenen Softwareversionen mit bekannten Schwachstellen.

Die gefundenen Schwachstellen wurden nach ihrer Kritikalität dargestellt. Dadurch konnte ich schnell erkennen, welche Probleme eine höhere Priorität besitzen.

Eine sinnvolle Priorisierung war:

1. Critical
2. High
3. Medium
4. Low

Besonders kritische und hohe Schwachstellen wurden zuerst betrachtet.

Bei vorhandenen Updates konnten die betreffenden Anwendungen beziehungsweise Pakete aktualisiert werden, sofern dies für mein System sinnvoll und ohne Einschränkung der benötigten Funktionen möglich war.

---

## 4.3 Durchgeführte Härtungsmassnahmen

Auf Grundlage der Ergebnisse von Wazuh wurden auf meinem eigenen Gerät verschiedene Bereiche überprüft und entsprechende Härtungsmassnahmen vorgenommen.

### System aktualisiert

Zuerst wurde überprüft, ob für das Betriebssystem und die auf meinem Host installierte Software Updates vorhanden waren.

Veraltete Software stellt ein Sicherheitsrisiko dar, da bekannte Schwachstellen von Angreifern ausgenutzt werden können.

Daher wurden verfügbare und für mein System relevante Security-Updates installiert.

### Nicht benötigte Dienste überprüft

Zusätzlich wurden die auf meinem Gerät laufenden Dienste betrachtet.

Nicht benötigte Dienste können die Angriffsfläche vergrössern. Deshalb wurde überprüft, welche Dienste tatsächlich benötigt werden und welche deaktiviert werden könnten, ohne die normale Funktion meines Systems einzuschränken.

### Firewall überprüft

Die Firewall-Konfiguration meines Host-Gerätes wurde ebenfalls überprüft.

Grundsätzlich sollten nur Netzwerkverbindungen zugelassen werden, die tatsächlich benötigt werden. Gleichzeitig musste sichergestellt werden, dass der Wazuh-Agent weiterhin mit der Wazuh-VM kommunizieren konnte.

### Wazuh-Empfehlungen überprüft

Die Ergebnisse des Configuration Assessments wurden einzeln betrachtet.

Nicht jede Empfehlung wurde automatisch umgesetzt. Bei den einzelnen Meldungen wurde zuerst geprüft:

- Ist diese Einstellung für mein Gerät relevant?
- Wird die betroffene Funktion auf meinem Gerät überhaupt verwendet?
- Könnte die Änderung benötigte Funktionen beeinträchtigen?
- Wie gross ist das tatsächliche Sicherheitsrisiko?
- Ist der Sicherheitsgewinn der Änderung den möglichen Nachteil wert?

Dadurch wurde verhindert, dass Konfigurationen nur aufgrund eines fehlgeschlagenen Wazuh-Checks geändert wurden.

### Screenshot 3 – Sicherheitsanalyse meines Host-Gerätes

<img src="media/03hostanalysis.png" alt="hostanalysis" width=80%>


_Abbildung 3: Ergebnisse der Sicherheitsanalyse meines eigenen Gerätes im Wazuh Dashboard._

---

# 5. Anpassung von Wazuh an die Systemsituation

## 5.1 Werkzeugwahl

Für die Überwachung eines öffentlich erreichbaren Servers würde ich Wazuh einsetzen, weil es verschiedene Security-Funktionen innerhalb einer zentralen Plattform kombiniert.

Dazu gehören unter anderem:

- Log Analysis
- File Integrity Monitoring
- Vulnerability Detection
- Configuration Assessment
- Security Events
- Agent-basierte Überwachung
- Active Response

Der Vorteil gegenüber einem einfacheren Werkzeug wie Fail2Ban besteht darin, dass nicht nur fehlgeschlagene Login-Versuche betrachtet werden. Wazuh sammelt wesentlich mehr sicherheitsrelevante Informationen über das überwachte System und stellt diese zentral zur Verfügung.

Wazuh ersetzt jedoch nicht jedes andere Security-Werkzeug.

**Suricata** wäre beispielsweise besser geeignet, wenn hauptsächlich der Netzwerkverkehr auf Angriffe untersucht werden soll. Suricata kann als Network Intrusion Detection bzw. Prevention System den Netzwerkverkehr analysieren, während mein Wazuh-Setup hauptsächlich Informationen direkt von meinem überwachten Host sammelt.

In einer produktiven Umgebung könnten sich Wazuh und Suricata deshalb sinnvoll ergänzen.

---

## 5.2 Configuration-Assessment-Policy

Es wurde überprüft, ob die verwendete Security Configuration Assessment Policy zum Betriebssystem meines Host-Gerätes passt.

Dies ist wichtig, da unterschiedliche Betriebssysteme unterschiedliche Sicherheitsanforderungen und Konfigurationen besitzen.

Eine unpassende Policy könnte nicht relevante Ergebnisse erzeugen und dadurch zu False Positives führen.

---

## 5.3 Alarmschwelle

Die Alarmstufen von Wazuh ermöglichen es, Events anhand ihrer Bedeutung zu unterscheiden.

Eine zu niedrige Alarmschwelle erzeugt sehr viele Meldungen. Dadurch besteht die Gefahr von **Alert Fatigue**: Wichtige Warnungen können zwischen vielen weniger relevanten Events untergehen.

Eine zu hohe Schwelle hat das gegenteilige Problem. Es entstehen zwar weniger Meldungen, dafür könnten relevante Security Events übersehen werden.

Für ein produktives System würde ich deshalb Ereignisse ab einem mittleren bis höheren Level priorisieren und die Schwelle danach anhand der tatsächlich auftretenden Meldungen weiter optimieren.

---

# 6. Grenzen von Wazuh

Wazuh verbessert die Sichtbarkeit über die Aktivitäten auf meinem Gerät erheblich. Trotzdem bietet es keinen vollständigen Schutz.

Für mein Setup sehe ich insbesondere folgende Grenzen.

## 6.1 Grenze 1 – Netzwerkverkehr

Mein Wazuh-Agent arbeitet hostbasiert und überwacht hauptsächlich mein eigenes Gerät.

Dadurch sieht Wazuh sehr genau, was auf meinem Host passiert. Netzwerkaktivitäten zwischen anderen Geräten können jedoch ausserhalb dieser Sichtbarkeit liegen.

### Angriffsszenario

Ein Angreifer befindet sich bereits innerhalb des lokalen Netzwerks und führt einen Portscan gegen mehrere andere Geräte durch.

Solange mein Host davon nicht betroffen ist und diese Geräte nicht ebenfalls entsprechend überwacht werden, erkennt mein Wazuh-Agent diese Aktivität nicht zwingend.

Eine mögliche Ergänzung wäre beispielsweise **Suricata**, das den Netzwerkverkehr analysieren kann.

---

## 6.2 Grenze 2 – Nicht überwachte Geräte

In meinem Aufbau wurde hauptsächlich mein eigenes Gerät durch einen Wazuh-Agent überwacht.

Andere Geräte innerhalb des Netzwerks stellen deshalb einen möglichen blinden Fleck dar.

Dies betrifft beispielsweise:

- private Geräte
- IoT-Geräte
- Drucker
- unbekannte Geräte
- Geräte ohne Wazuh-Agent
- Schatten-IT

### Angriffsszenario

Ein unsicheres IoT-Gerät befindet sich im gleichen Netzwerk wie mein Host und wird von einem Angreifer übernommen.

Solange der Angriff keine erkennbaren Auswirkungen auf mein überwachten Host verursacht, erhält mein Wazuh-Setup darüber möglicherweise keine Informationen.

---

# 7. Zusätzliche Sicherheitsmassnahmen

## 7.1 Technische Massnahme – Suricata

Als technische Ergänzung würde ich Suricata einsetzen.

Suricata überwacht den Netzwerkverkehr und würde damit die hostbasierte Sicht meines Wazuh-Setups ergänzen.

**Geschlossene Lücke:**  
Netzwerkaktivitäten, die nicht direkt auf meinem überwachten Host stattfinden.

**Erwartete Wirkung:**  
Verdächtige Netzwerkkommunikation, Portscans oder bekannte Angriffsmuster könnten zusätzlich erkannt werden.

**Nachteile:**  
Zusätzlicher Administrationsaufwand, Ressourcenbedarf und mögliche False Positives.

---

## 7.2 Organisatorische Massnahme – Security Awareness

Als organisatorische Massnahme würde ich regelmässige Security-Awareness-Schulungen einsetzen.

Ein technisches Monitoring-System kann einen Benutzer nicht vollständig davor schützen, beispielsweise seine Zugangsdaten auf einer überzeugenden Phishing-Seite einzugeben.

**Geschlossene Lücke:**  
Angriffe auf den Menschen, insbesondere Social Engineering und Phishing.

**Erwartete Wirkung:**  
Benutzer sollen verdächtige E-Mails, Webseiten und Anfragen besser erkennen und Security-Vorfälle schneller melden.

**Nachteile:**  
Die Schulungen benötigen Zeit und müssen regelmässig wiederholt werden. Menschliches Fehlverhalten kann ausserdem nie vollständig verhindert werden.

---

# 8. Defense in Depth

Wazuh allein kann mein Gerät nicht vollständig schützen.

Deshalb ist das Prinzip **Defense in Depth** wichtig. Dabei wird Sicherheit nicht durch eine einzelne Massnahme hergestellt, sondern durch mehrere voneinander unabhängige Schutzschichten.

Eine mögliche Kombination wäre:

**Firewall → Netzwerküberwachung → Wazuh → Systemhärtung → MFA → Benutzer-Sensibilisierung → Backups**

Wenn eine Schutzschicht umgangen wird, existieren weitere Mechanismen, die einen Angriff erkennen, verhindern oder dessen Auswirkungen begrenzen können.

Wazuh eignet sich deshalb gut als Bestandteil eines grösseren Sicherheitskonzeptes, sollte jedoch nicht als vollständige Security-Lösung betrachtet werden.

---

# 9. Fazit

Durch diesen Auftrag habe ich einen guten ersten Einblick in Wazuh und allgemein in die Funktionsweise eines HIDS erhalten.

Die Installation der Wazuh-Zentrale über die fertige Wazuh-VM und Oracle VirtualBox war relativ einfach, da die zentralen Komponenten bereits vorbereitet waren. Als Agent habe ich mein eigenes Gerät verwendet. Dadurch konnte ich direkt sehen, welche sicherheitsrelevanten Informationen Wazuh über mein tatsächlich verwendetes System sammelt.

Besonders hilfreich fand ich die **Vulnerability Detection**. Dadurch konnten Fehlkonfigurationen und bekannte Schwachstellen auf meinem eigenen Gerät übersichtlich dargestellt werden.

Ich habe dabei auch gelernt, dass man die Ergebnisse eines Security-Tools nicht einfach blind übernehmen sollte. Eine fehlgeschlagene Sicherheitsprüfung muss immer im Kontext des jeweiligen Systems beurteilt werden. Manche Empfehlungen können sinnvoll sein, während andere für die eigene Umgebung nicht relevant sind oder benötigte Funktionen einschränken könnten.

Ausserdem wurde deutlich, dass Wazuh nicht alle Bereiche der IT-Sicherheit abdecken kann. Mein Agent bietet beispielsweise eine gute Sicht auf meinen eigenen Host, überwacht dadurch aber nicht automatisch den gesamten Netzwerkverkehr oder andere Geräte im Netzwerk.

Insgesamt finde ich Wazuh für eine kostenlose und vielseitige Security-Plattform sehr interessant. Vor allem die Kombination aus zentralem Monitoring, Vulnerability Detection, Configuration Assessment und Security Events bietet einen guten Überblick über den Sicherheitszustand eines Endpunkts.

Der wichtigste Punkt, den ich aus dem Auftrag mitnehme, ist, dass Monitoring und Härtung nicht nur daraus bestehen, möglichst viele Warnungen zu erzeugen. Entscheidend ist, die Warnungen richtig zu beurteilen, relevante Risiken zu priorisieren und anschliessend geeignete Massnahmen umzusetzen.

---

# Quellen

- Wazuh Documentation – Installation Guide:  
    https://documentation.wazuh.com/current/installation-guide/index.html
    
- Wazuh Documentation – Virtual Machine Deployment:  
    https://documentation.wazuh.com/current/deployment-options/virtual-machine/virtual-machine.html
    
- Wazuh Documentation – Architecture:  
    https://documentation.wazuh.com/current/getting-started/architecture.html
    
- Wazuh Documentation – Agent Enrollment Requirements:  
    https://documentation.wazuh.com/current/user-manual/agent/agent-enrollment/requirements.html