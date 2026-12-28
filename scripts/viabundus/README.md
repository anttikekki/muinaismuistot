# Viabunduksen Suomen aineiston päivitys

Skriptit lataavat [Viabundus-projektin](https://www.landesgeschichte.uni-goettingen.de/handelsstrassen/info.php?lang=fin)
tieverkoston ja CSV-aineiston, rajaavat niistä Suomen osuuden ja yhdistävät
tiet, paikat ja kaupunkirajaukset yhdeksi GeoJSON-tiedostoksi. Koordinaatisto
on ETRS-TM35FIN (EPSG:3067).

## Tarvittavat sovellukset

- Node.js ja npm. Testattu Node.js 24.24.0:lla ja npm 11.6.2:lla.
- Docker Engine tai Docker Desktop käynnissä.
- Bash, curl, unzip ja jq.

GDALia ei tarvitse asentaa koneelle. Vaiheet 1, 5 ja 13 käyttävät
[ogr2ogr.sh](ogr2ogr.sh)-skriptiä, joka ajaa GDALin Dockerissa.
Docker lataa kontin levykuvan ensimmäisellä käyttökerralla.

## Ympäristön alustus

Avaa pääte projektin juuressa ja suorita seuraavat komennot.
Jos käytät Docker Desktopia, varmista, että Dockerilla on pääsy projektihakemistoon.

```bash
cd scripts/viabundus
node --version
npm --version
docker info
command -v bash curl unzip jq
./ogr2ogr.sh --version
npm ci
```

Asenna riippuvuudet uudelleen komennolla `npm ci`, kun pakettien lukitustiedosto muuttuu.

## Aineiston generointi

Aja seuraava komento hakemistossa `scripts/viabundus`.

```bash
npm start
```

**Viimeinen vaihe korvaa sivuston tiedoston**
`src/viabundus/Viabundus-finland.geojson`. Tarkista muutokset ajon jälkeen.

```bash
git diff --stat -- ../../src/viabundus/Viabundus-finland.geojson
jq '.features | group_by(.geometry.type) | map({tyyppi: .[0].geometry.type, maara: length})' results/14_Viabundus-final.geojson
```

Versiossa 2.1 Suomen aineistossa on 657 tieosuutta, 536 pistettä ja 24 kaupunkirajausta.

- `source-data/` sisältää ladatut lähdetiedostot. Skriptit käyttävät jo ladattuja
  tiedostoja uudelleen. Jos lataus keskeytyi, poista keskeneräinen tiedosto ennen uutta ajoa.
- `results/` sisältää välitulokset ja valmiin tiedoston `14_Viabundus-final.geojson`.
- Yksittäiset vaiheet näet komennolla `npm run`. Esimerkiksi kaupunkirajausten
  koordinaattimuunnoksen voi ajaa komennolla `npm run step:13_reproject-towns-to-EPSG-3067`,
  kun vaiheen 12 tulos on olemassa.
