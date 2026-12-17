# Projektbeschreibung M182 LB2: Netzwerksicherheit mit Nmap

## Gewähltes Thema

**Thema 6.4: Nmap (Network Mapper)**

Im Projekt beschäftigen wir uns mit Nmap, einem Werkzeug zur Untersuchung von Netzwerken und zur Erkennung erreichbarer Geräte, offener Ports und angebotener Netzwerkdienste. Der Schwerpunkt liegt darauf, wie solche Informationen zur Beurteilung der Systemsicherheit eingesetzt werden können.

Offene Ports sind nicht automatisch Sicherheitslücken. Sie zeigen jedoch, welche Dienste über das Netzwerk erreichbar sind. Wir untersuchen deshalb, wie Nmap diese Informationen ermittelt, wie die Ergebnisse richtig interpretiert werden und welche Schlussfolgerungen für die Absicherung eines Systems sinnvoll sind.

## Vorgehen bei der Erarbeitung

Zuerst erarbeiten wir die technischen Grundlagen, die für das Verständnis von Nmap notwendig sind. Dazu gehören IP-Adressen, TCP und UDP, Ports, Netzwerkdienste sowie der TCP-Verbindungsaufbau. Anschliessend befassen wir uns mit der Funktionsweise verschiedener Nmap-Scans und den möglichen Ergebnissen, insbesondere den Portzuständen `open`, `closed` und `filtered`.

Im praktischen Teil richten wir eine kontrollierte Testumgebung ein und führen dort verschiedene Scans durch. Wir vergleichen beispielsweise einen einfachen Portscan mit einer Diensterkennung und dokumentieren die Ausgaben. Die Scans erfolgen ausschliesslich auf eigenen oder ausdrücklich freigegebenen Systemen. Anhand der Resultate erklären wir, welche Informationen ein Scan liefert und wo seine Grenzen liegen.

Danach verbinden wir die Ergebnisse mit dem Thema Systemsicherheit: Wir zeigen, warum unnötig erreichbare Dienste ein Risiko darstellen können und welche Massnahmen, etwa das Deaktivieren nicht benötigter Dienste oder passende Firewall-Regeln, die Angriffsfläche reduzieren können.

## Inhaltliche Schwerpunkte

- **Netzwerkgrundlagen:** IP-Adressen, TCP/UDP, Ports und Dienste
- **Funktionsweise von Nmap:** Host-Erkennung, Portscans und Diensterkennung
- **Interpretation:** Bedeutung und Grenzen der Scanergebnisse
- **Praxis:** Durchführung und Auswertung von Scans in einer Testumgebung
- **Systemsicherheit:** Erkennen unnötig erreichbarer Dienste und mögliche Schutzmassnahmen

## Geplantes Lernprodukt und Präsentation

Als Lernprodukt erstellen wir eine **interaktive Webseite**, welche die Grundlagen verständlich erklärt und die Ergebnisse der praktischen Versuche zeigt. Eine schrittweise Portscan-Simulation und ein kurzes Wissensquiz sollen das Verständnis unterstützen. Die Simulation wird klar von den tatsächlich durchgeführten Scans unterschieden.

In der abschliessenden Präsentation stellen wir die wichtigsten Grundlagen vor, führen einen vorbereiteten Scan in der Testumgebung vor und erklären dessen Resultate. Die Vorstellung wird auf **maximal zehn Minuten** ausgelegt.

## Abgrenzung

Das Projekt konzentriert sich auf die Erkennung und Bewertung erreichbarer Netzwerkdienste. Das Ausnutzen von Sicherheitslücken, Angriffe auf fremde Systeme und eine umfassende Penetrationstest-Methodik sind nicht Bestandteil der Arbeit.

## Ziel

Am Ende sollen die Mitschülerinnen und Mitschüler verstehen, **was Nmap untersucht, wie typische Scanergebnisse zustande kommen und wie diese bei der Absicherung von IT-Systemen helfen können**. Die Dokumentation soll so aufgebaut sein, dass die Inhalte auch ohne zusätzliche Erklärung nachvollziehbar sind.
