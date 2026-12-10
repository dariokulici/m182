# Qualitative Risikoanalyse in einem fiktiven Unternehmensumfeld

## Ausgangslage und Bewertungsgrundlage

Das fiktive Unternehmen beschäftigt rund 50 Mitarbeitende und betreibt einen öffentlichen Onlineshop, einen internen Datenbankserver mit sensiblen Kundendaten sowie mobile Support-Notebooks mit VPN-Zugang. Die folgenden Schwachstellen sind plausible Annahmen und keine festgestellten Sicherheitsmängel.

C = Vertraulichkeit, I = Integrität, A = Verfügbarkeit. Die Bewertung erfolgt qualitativ: Inakzeptabel bedeutet sofortiger Handlungsbedarf; ALARP bedeutet, dass das Risiko mit verhältnismässigen Massnahmen weiter gesenkt werden soll; akzeptabel bedeutet, dass das Restrisiko tragbar ist. Die Zuordnung ist eine vereinfachte, für diesen Auftrag festgelegte Einschätzung und keine mathematisch eindeutige Risikomatrix.

## Aufgabe 1: Risikoanalyse für drei Systeme

| System | Bedrohung | Schwachstelle | Eintrittswahrscheinlichkeit | Schweregrad bei Eintritt | Betroffene Schutzziele | Risikobewertung |
|---|---|---|---|---|---|---|
| Webserver (Onlineshop) | Angreifer nutzen eine bekannte Sicherheitslücke aus und manipulieren den Shop oder legen ihn lahm. | Veraltete Shop-Software und fehlendes zeitnahes Patchmanagement | Wahrscheinlich | Kritisch | I, A, C | Inakzeptabel |
| Datenbankserver (Kundendaten) | Unbefugte greifen auf Kundendaten zu und kopieren diese. | Zu weit gefasste Benutzerrechte und fehlende Mehrfaktor-Authentifizierung bei administrativen Zugängen | Gelegentlich | Katastrophal | C, I | Inakzeptabel |
| Support-Notebook (VPN) | Ein gestohlenes Notebook ermöglicht den Zugriff auf interne Ressourcen. | Fehlende Festplattenverschlüsselung und unzureichend geschützter VPN-Zugang | Entfernt vorstellbar | Kritisch | C, I | ALARP |

Die Bewertung bezieht sich jeweils auf das Zusammenspiel der angenommenen Schwachstelle mit der Bedrohung. Beispielsweise ist der Datenabfluss beim Datenbankserver besonders schwerwiegend, weil sensible Kundendaten betroffen sind.

## Aufgabe 2: Massnahmendefinition

| System | Identifiziertes Risiko | Schutzmassnahme | Erwartete Wirkung |
|---|---|---|---|
| Webserver | Ausnutzung veralteter Software mit Manipulation oder Ausfall des Onlineshops | Automatisierte Sicherheitsupdates soweit möglich, geregeltes Patchmanagement mit regelmässigen Prüfungen sowie Web Application Firewall (WAF) | Reduziert vor allem die Eintrittswahrscheinlichkeit erfolgreicher Angriffe; die WAF bietet zusätzlichen Schutz, ersetzt aber keine Updates. |
| Datenbankserver | Diebstahl sensibler Kundendaten durch unberechtigten Zugriff | Rechte nach dem Least-Privilege-Prinzip vergeben, administrative Zugänge mit MFA absichern und Zugriffe protokollieren und prüfen | Senkt die Eintrittswahrscheinlichkeit und begrenzt bei kompromittierten Konten den möglichen Datenzugriff. Der potenzielle Schweregrad eines umfassenden Datenabflusses bleibt hoch. |

## Aufgabe 3: Diskussion und Bewertung

### 1. Bei welchem System besteht der grösste Handlungsbedarf?

Ich sehe den grössten Handlungsbedarf beim Datenbankserver. Dort liegen sensible Kundendaten, deren Offenlegung das Vertrauen der Kundschaft erheblich schädigen und rechtliche sowie finanzielle Folgen haben könnte. Obwohl ein Angriff gemäss unserer Annahme nur gelegentlich zu erwarten ist, wäre der Schaden im Ernstfall katastrophal. Der Webserver hat ebenfalls eine inakzeptable Bewertung und muss zeitnah abgesichert werden. Für den Datenbankserver würde ich die Zugriffskontrollen zuerst überprüfen und einschränken.

### 2. Was geschieht, wenn eine Schwachstelle vollständig behoben wird, die Bedrohung aber bestehen bleibt?

Die Bedrohung verschwindet dadurch nicht automatisch. Wenn beispielsweise alle bekannten Sicherheitslücken des Webservers geschlossen werden, können Angreifer weiterhin versuchen, den Shop anzugreifen. Die Wahrscheinlichkeit eines erfolgreichen Angriffs über diese konkrete Schwachstelle sinkt jedoch stark. Deshalb kann die Risikobewertung von inakzeptabel auf ALARP oder akzeptabel fallen. Das hängt davon ab, welche weiteren Angriffswege bestehen und wie gross der mögliche Schaden weiterhin ist. Das Restrisiko muss neu beurteilt werden.

### 3. Warum sind auch organisatorische Massnahmen wichtig?

Technische Schutzmassnahmen allein reichen nicht aus, weil Menschen Systeme bedienen, konfigurieren und verwalten. Selbst eine gute Firewall hilft wenig, wenn Sicherheitsupdates vergessen werden oder Mitarbeitende Zugangsdaten weitergeben. Schulungen helfen beispielsweise, Phishing-Nachrichten zu erkennen. Klare Prozesse regeln, wer Berechtigungen erhält, wann Updates installiert werden und wie bei Sicherheitsvorfällen reagiert wird. Technische und organisatorische Massnahmen ergänzen sich deshalb und reduzieren gemeinsam das Risiko.

## Fazit

Die beiden inakzeptablen Risiken beim Webserver und Datenbankserver sollten prioritär behandelt werden. Beim Support-Notebook sind ebenfalls Verbesserungen sinnvoll, insbesondere Festplattenverschlüsselung und MFA für den VPN-Zugang. Nach der Umsetzung müssen die verbleibenden Risiken erneut bewertet und regelmässig überprüft werden.
