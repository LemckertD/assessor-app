# Assessor App — v0.1.0

Afzonderlijke technische basis van de Marshalling Logbook-app (v0.9.92, broncommit f443d11b69e02e0c31657529b434de6cbb6190d3).

Dit is **een ontwikkelversie**. De oorspronkelijke schermen zijn voorlopig behouden als bouwbasis; de profcheckmodules, beoordeling, handtekeningen en PDF-export zijn nog niet geïmplementeerd.

- Originele stylesheetbestanden, vliegtuigendatabases, VOP-/VDGS-mapping, bronvermelding en iconen behouden.
- Assessor-specifieke browseropslag, ADSBDB-cache, service-worker-cache, PWA-identiteit, versienummer en back-upbestandsnamen.
- Geen import van oude Logbook-opslag; back-upimport vereist de Assessor App-identificatie.
- Lege startdatabase; gebruik uitsluitend fictieve gegevens. Geen kandidaatdata of persoonlijke back-ups in Git.
- Niet gepubliceerd; geen GitHub Pages of deployment ingesteld.
- Lokale test: serveer de map via localhost (bijvoorbeeld python -m http.server 8000). Open index.html. Een beveiligde context is vereist voor service worker/PWA.

Bronnen en licentie-aandachtspunten: DATABASE-BRON.txt. Externe gegevens zijn suggesties en geen operationele navigatiebron. Toestemming voor professioneel gebruik van ADSBDB is nog niet bevestigd. Beveiliging en toestemming voor verwerking van echte kandidaatgegevens moeten vooraf geregeld worden.
