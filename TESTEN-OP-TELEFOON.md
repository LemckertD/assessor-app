# Privé testen op je telefoon

1. Open de private repository LemckertD/assessor-app in GitHub.
2. Kies **Code → Codespaces → Create codespace on main**.
3. Wacht tot de ontwikkelomgeving is gestart. De testserver start automatisch.
4. Open in de Codespace het tabblad **PORTS**. Controleer bij poort **8000** dat Visibility **Private** is. Zet deze nooit op Public.
5. Kopieer de Forwarded Address. Open die HTTPS-link in Chrome op je telefoon, ingelogd met hetzelfde GitHub-account als waarmee de Codespace is gemaakt.
6. Test uitsluitend met fictieve kandidaten. De lokale beoordelinggegevens zijn niet versleuteld en zijn niet geschikt als officieel personeelsdossier.

De server levert alleen de voor de PWA benodigde bestanden, niet de Git-geschiedenis of overige repositorybestanden. GitHub regelt de authenticatie voor de private poort. De repository blijft privé en GitHub Pages wordt niet ingeschakeld.

## Nieuwe versies

Open de bestaande Codespace en voer in de terminal `git pull --ff-only origin main` uit. Herlaad de app op je telefoon. De gebruikelijke PWA-updatefunctie blijft beschikbaar. Maak niet telkens een nieuwe Codespace aan; de browseropslag is gekoppeld aan de URL. Exporteer zo nodig een back-up voordat je een Codespace verwijdert.

## Als de testomgeving is gestopt

Open https://github.com/codespaces en hervat je Codespace. Indien nodig: voer `bash .devcontainer/start-preview.sh` uit. Controleer opnieuw dat poort 8000 Private is.

Codespaces stopt na inactiviteit en kan gebruikskosten hebben buiten het inbegrepen tegoed. Wanneer je klaar bent, stop de Codespace via GitHub. De mobiele link is geen permanente publicatie. GitHub kan je laten aanmelden wanneer de private sessie verloopt.
