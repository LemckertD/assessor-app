# Assessor App v0.2.2

Eerste werkende testversie, gebaseerd op de originele Marshalling Logbook v0.9.92 en centrale VDGS-koppeling v0.1.1.

## Profcheck
- Eén kandidaat, datum, bedrijf en twee assessoren; beide profchecks onder dezelfde registratie.
- Marshallen: 5 algemene criteria en 2 praktijkdockings, maximaal 21 punten; geslaagd vanaf 13.
- VDGS: 4 verplichte, unieke systemen, maximaal 12 punten; geslaagd vanaf 7. VOP bepaalt het systeem. Geen onbekende systemen of dubbele systeembeoordelingen toegestaan.
- VOP, stopstreep, type en score verplicht voor een praktijkbeoordeling. Registratie en maatschappij optioneel; lokale vliegtuigdatabases en ADSBDB-fallback behouden. VOP-systeem wordt bij opslaan als momentopname bewaard.
- Onvoldoendes zijn toegestaan zolang de totaalscore voldoende is. Alle 11 beoordelingen vereist voor afronding; beide modules moeten slagen voor de gecombineerde uitslag.
- Concepten, tussentijdse opslag, historie, statistiek, JSON-back-up, herstel en afdrukbare samenvatting (browser PDF). Getypte initialen zijn géén digitale handtekeningen.
- Centrale VDGS-lijst in aircraft-marshalling-history/vdgs-systems.json; automatische synchronisatie en offline cache. Alleen referentiedata gedeeld.
- Originele stylesheetbestanden, formulierstijl, navigatie-iconen, banner, kleurthema's en databases behouden. Nieuw beoordelingsscherm in app.js; herbruikbare bibliotheek in assessor-core.js.

## Testen
Download de repository en pak uit. Start in de map `python -m http.server 8000`, open http://localhost:8000. De private repository is niet gepubliceerd. Gebruik uitsluitend fictieve kandidaten. Browseropslag is niet versleuteld en is geen goedgekeurd personeelsdossier. Voor officiële inzet zijn beveiliging, autorisatie, actuele VDGS-verificatie en praktijkacceptatie vereist.
Afdrukken/PDF is een samenvatting, niet de exacte oorspronkelijke PDF. Zie DATABASE-BRON.txt voor bronvermeldingen en voorwaarden. Externe gegevens zijn suggesties.


- Kleurthema Assessor (marineblauw/zilver) is standaard voor nieuwe gebruikers; via Beheer → Kleurthema blijven eerdere thema’s beschikbaar en worden eerder opgeslagen keuzes behouden.
