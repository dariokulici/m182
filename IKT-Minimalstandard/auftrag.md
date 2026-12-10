# IKT-Resilienz

## 1. Allgemeine Fragen

### Erklären Sie den Begriff IKT-Resilienz.

IKT-Resilienz (IKT = Informations- und Kommunikationstechnologie) beschreibt die Fähigkeit einer Organisation, sich auf Cyberangriffe und technische Störungen vorzubereiten, ihre Auswirkungen möglichst gering zu halten, wichtige Dienste weiterzubetreiben und nach einem Vorfall möglichst schnell wieder den Normalbetrieb herzustellen.

### Welche fünf Funktionen umfasst der IKT-Minimalstandard?

Der IKT-Minimalstandard von 2018 umfasst fünf Funktionen mit insgesamt **106 Massnahmen**:

1. **Identifizieren:** IKT-Betriebsmittel wie Hardware, Software, Stromversorgung und Kühlung erfassen, Risiken beurteilen und Bedrohungen dokumentieren.
2. **Schützen:** Zugriffe kontrollieren, Sicherheitsupdates installieren, Backups erstellen und Mitarbeitende schulen.
3. **Erkennen:** Netzwerke und Systeme überwachen, um ungewöhnliches Verhalten und Sicherheitsvorfälle frühzeitig festzustellen.
4. **Reagieren:** Bei einem Sicherheitsvorfall nach einem vorbereiteten Plan handeln, betroffene Systeme isolieren, Schäden begrenzen und Beteiligte informieren.
5. **Wiederherstellen:** Systeme und Daten beispielsweise mithilfe von Backups wiederherstellen, den Betrieb kontrolliert aufnehmen und aus dem Vorfall lernen.

## 2. IKT-Sicherheitsgrundsätze

### Fassen Sie die Management Summary des Dokuments in eigenen Worten zusammen.

Der IKT-Minimalstandard soll Unternehmen helfen, ihre IT-Systeme besser gegen Cyberangriffe und Ausfälle abzusichern. Er richtet sich besonders an Betreiber kritischer Infrastrukturen, kann aber von jeder Organisation verwendet werden. Das Dokument besteht aus drei Teilen: Zuerst werden die Grundlagen der IKT-Sicherheit erklärt. Danach folgen 106 konkrete Massnahmen in fünf Bereichen. Zum Schluss können Unternehmen mit einem Self-Assessment und einem Excel-Bewertungstool prüfen, wie gut sie die Massnahmen bereits umsetzen. So werden Schwachstellen und Verbesserungsmöglichkeiten sichtbar.

## 3. Einführung in den IKT-Minimalstandard

### Wann (in welcher Phase des Projektes) müssen die IKT-Sicherheitsgrundsätze festgelegt werden?

Die IKT-Sicherheitsgrundsätze müssen **in der Planungs- und Konzeptionsphase**, also **vor der operativen Umsetzung** der Sicherheitsmassnahmen, festgelegt werden.

### Begründen Sie weshalb.

Nur wenn die Grundsätze vorher definiert sind, ist klar, **was** geschützt werden muss, **wie** die Sicherheit umgesetzt wird, **wer** verantwortlich ist und **wie** der Erfolg gemessen wird. Dadurch können Massnahmen sinnvoll geplant, Zuständigkeiten verteilt und spätere Sicherheitslücken durch unklare Abläufe vermieden werden.

## 4. Defense-in-Depth

### Erklären Sie den Begriff Defense-in-Depth in eigenen Worten.

Defense-in-Depth bedeutet, dass ein Unternehmen nicht nur auf eine einzelne Schutzmassnahme setzt, sondern mehrere Sicherheitsschichten kombiniert. Dazu gehören beispielsweise Firewalls, Netzwerksegmentierung, Zugriffskontrollen und Überwachung. Falls ein Angreifer eine Schutzschicht überwindet, sollen weitere Schichten den Angriff stoppen oder zumindest erkennen und den Schaden begrenzen.

### Was bedeuten die Abkürzungen ICS und APT?

- **ICS (Industrial Control Systems):** Industrielle Kontrollsysteme, mit denen technische Anlagen und industrielle Prozesse gesteuert und überwacht werden, beispielsweise in Kraftwerken.
- **APT (Advanced Persistent Threat):** Eine fortgeschrittene, anhaltende Bedrohung. Gemeint sind meist gezielte Angriffe, bei denen Angreifer versuchen, über längere Zeit unbemerkt Zugriff auf Systeme zu behalten.

### Definieren Sie, was mit «lang unentdeckt bleiben» gemeint ist.

Damit ist gemeint, dass eine Sicherheitslücke oder ein Angriff über längere Zeit nicht erkannt wird. Beispielsweise kann eine Schwachstelle in einem industriellen Steuerungssystem monatelang bestehen, ohne dass sie bemerkt und behoben wird. Ein Angreifer könnte diese Zeit nutzen, um unbemerkt auf das System zuzugreifen.

### Zählen Sie typische ICS-Angriffsmethoden auf.

- Angriffe über das Internet auf erreichbare ICS-Systeme, um einen dauerhaften Fernzugriff zu erhalten.
- Zugriff mit gestohlenen Benutzernamen und Passwörtern.
- Ausnutzen von Sicherheitslücken in Webinterfaces.
- Einschleusen von Schadsoftware über infizierte USB-Sticks oder andere Datenträger.
- Angriffe auf das Büronetzwerk, beispielsweise durch Phishing, um von dort in das ICS-Netzwerk vorzudringen.

### Zählen Sie Faktoren auf, die bei der Anwendung eines Defense-in-Depth-Konzeptes zu berücksichtigen sind.

Insbesondere bei industriellen Kontrollsystemen müssen folgende Faktoren berücksichtigt werden:

- **Alte Systeme:** Kosten und Aufwand, um veraltete Anlagen ausreichend abzusichern.
- **Vernetzung:** Zunehmende Verbindung zwischen industriellen Steuerungsnetzen und normalen Geschäftsnetzwerken.
- **Fernzugriffe:** Sichere Zugänge für Mitarbeitende und externe Dienstleister.
- **Lieferkette:** Sicherheit und Vertrauenswürdigkeit von Herstellern und Zulieferern.
- **Überwachung:** Möglichkeiten, industrielle Netzwerkprotokolle zu überwachen und abzusichern.
- **Fachwissen:** Laufende Weiterbildung über neue Bedrohungen und Angriffsmethoden gegen ICS.

## 5. NIST Framework

### Welche Begriffe verbergen sich hinter NIST?

**NIST** steht für **National Institute of Standards and Technology**. Das ist eine US-amerikanische Bundesbehörde, die unter anderem technische Standards und Empfehlungen zur Cybersicherheit entwickelt.

### Was ist das Ziel des NIST-Frameworks?

Das **NIST Cybersecurity Framework** soll Organisationen dabei helfen, ihre Cyberrisiken systematisch zu erkennen, zu beurteilen und zu reduzieren. Es bietet eine gemeinsame Struktur, um Sicherheitsmassnahmen zu planen, umzusetzen und laufend zu verbessern. Der Schweizer IKT-Minimalstandard von 2018 orientiert sich am NIST-Framework mit den fünf Funktionen Identifizieren, Schützen, Erkennen, Reagieren und Wiederherstellen.

## Quellen

- Bundesamt für wirtschaftliche Landesversorgung (BWL): [Minimalstandard zur Verbesserung der IKT-Resilienz, Ausgabe 2018](https://www.thebci.org/static/uploaded/49a342b2-e478-4dd1-98e0604932c94390.pdf), insbesondere Management Summary sowie Kapitel 1.5, 1.6 und 1.7.
- Bundesamt für wirtschaftliche Landesversorgung: [IKT-Minimalstandards](https://www.bwl.admin.ch/de/ikt-minimalstandards).

---

