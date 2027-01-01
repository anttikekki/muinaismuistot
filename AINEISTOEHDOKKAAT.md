# Muinaismuistot.info – mahdolliset ja hylätyt aineistot

Tilanne 1.1.2027. [Sivustolla käytössä olevat aineistot](AINEISTOT.md) on luetteloitu erikseen. Tämän muistion tekniset havainnot koskevat selvityshetkeä. Onnistunut karttakysely ei vielä vahvista käyttöoikeutta.

[Pitäjän- ja isojakokartat](#pitäjänkartat-ja-isojakokartat) · [Uudet karttatasot](#uudet-karttatasot) · [Vastuumuseot](#vastuumuseoiden-kartat-ja-inventoinnit) · [Muut ehdokkaat](#muut-ehdokkaat) · [Uusien aineistojen etsintä](#uusien-aineistojen-etsintä) · [Tutkimusideat](#tutkimusideat) · [Hylätyt aineistot ja perustelut](#hylätyt-aineistot-ja-perustelut)

## Pitäjänkartat ja isojakokartat

**Tavoite** on saada alkuperäiset kartat selattaviksi nykykartan päällä laajalta alueelta. Etusijalla on yhden ylläpitäjän valtakunnallinen tai maakunnallinen palvelu tai kokoelma, jonka tasot löytyvät koneellisesti. Paikkakunta kerrallaan ylläpidettävät tasot, pelkät kuvalinkit ja uusien kokonaisten aineistokopioiden ylläpito on rajattu pois. Alla olevat paikalliset esimerkit ovat muistiinpanoja mahdollista yhteistä ratkaisua varten.

### Kansallisarkiston kokoelmat

[Astian (astia.narc.fi)](https://astia.narc.fi/uusiastia/) verkkokäyttöliittymä käyttää [luettelokyselyä](https://astia.narc.fi/uusiastia/ws/aineisto/readOne.php?id=2382910588) ja [digitoitujen tiedostojen kyselyä](https://astia.narc.fi/uusiastia/ws/aineisto/digitoidut.php?id=2383415314). Ne palauttavat arkistokuvailua ja tiedostotunnuksia. Rajapinnan pysyvyyttä ja kuvien jatkokäyttöehtoja ei ole vahvistettu.

| Lähde | Sarja ja esimerkit | Kattavuus ja esteet |
|---|---|---|
| [Pitäjänkartasto 1749–1917](https://portti.kansallisarkisto.fi/arkistojen-portti/pitajankartasto) | [Ia, Astia 2382910588](https://astia.narc.fi/uusiastia/kortti_aineisto.html?id=2382910588). [Rauma 1131 09](https://astia.narc.fi/uusiastia/viewer/?fileId=5712441855&aineistoId=2383415314). | Luettelossa 4 957 yksikköä, joista 4 923 merkitty digitoiduiksi. Yhdessä lehtiruudussa voi olla usean pitäjän karttoja. Lehtijako auttaa löytämään kuvan, mutta kohdistus puuttuu. |
| [Maanmittaushallituksen uudistusarkisto](https://portti.kansallisarkisto.fi/arkistojen-portti/maanmittaushallituksen-uudistusarkisto) | [MHA U, Astia 2511371246](https://astia.narc.fi/uusiastia/kortti_aineisto.html?id=2511371246). [Kolla 1762–1788](https://astia.narc.fi/uusiastia/viewer/?fileId=6061045733&aineistoId=2527734815) ja [Unaja 1782–1814](https://astia.narc.fi/uusiastia/viewer/?fileId=6065500436&aineistoId=2527761493). | Isojakoja vuodesta 1757. Oppaan mukaan Turun ja Porin lääni, Uusimaa ja Ahvenanmaa digitoitu kokonaan, Hämeen ja Viipurin läänit noin puoliksi. Kyläkohtaisia karttoja ja asiakirjoja samassa sarjassa. Karttakuvat vaativat kohdistuksen. |

### Map Warper

[Aluehaku](https://mapwarper.net/api/v1/maps?bbox=20,59,32,70&per_page=500&page=1) palauttaa myös Suomen ulkopuolisia karttoja. Tarkista jokaisesta tuloksesta alue, ajoitus, lähde, kohdistus ja kuvasisältö. Samasta alkuperäisestä kartasta voi olla useita versioita. [Palvelun ehdot](https://mapwarper.net/privacy) sallivat julkisten karttojen käytön karttasovelluksissa. Yksittäisten lähdekuvien lisenssi ja jatkuvan palvelukäytön ehdot pitää varmistaa erikseen.

| Käyttö | Osoitemalli |
|---|---|
| Kartan tiedot ja latauslinkit | `https://mapwarper.net/api/v1/maps/{id}` |
| Mosaiikin tiedot ja lehtiluettelo | `https://mapwarper.net/api/v1/layers/{id}` |
| Yhden kartan WMS ja XYZ | `https://mapwarper.net/maps/wms/{id}` · `https://mapwarper.net/maps/tile/{id}/{z}/{x}/{y}.png` |
| Mosaiikin WMS ja XYZ | `https://mapwarper.net/mosaics/wms/{id}` · `https://mapwarper.net/mosaics/tile/{id}/{z}/{x}/{y}.png` |

Portaan ja Juvan mosaiikit palauttivat karttakuvan koordinaatistoissa EPSG:4326 ja EPSG:3857. EPSG:3067 palautti molemmissa HTTP 500 -virheen. Käyttö edellyttäisi uudelleenprojektiota sekä testejä kohdistuksen tarkkuudesta ja saatavuudesta. Pelkkä HTTP 200 ei riitä, sillä vastaus voi olla läpinäkyvä kuva.

| Aineisto | WMS-linkit (mapwarper.net) | Havainto |
|---|---|---|
| Tammela, Porras ja Ojonen 1787 | [Mosaiikki](https://mapwarper.net/mosaics/wms/1185?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 1](https://mapwarper.net/maps/wms/43943?request=GetCapabilities&service=WMS&version=1.1.1) | Kuusi kohdistettua isojakolehteä. [Astian tunnus H80:5/1-15](https://astia.narc.fi/uusiastia/kortti_aineisto.html?id=2546624558). Yhdistelmä ja näytelehti toimivat. |
| Juva, pitäjänkartat | [Mosaiikki](https://mapwarper.net/mosaics/wms/1225?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 1](https://mapwarper.net/maps/wms/46857?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/46887?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 3](https://mapwarper.net/maps/wms/46858?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 4](https://mapwarper.net/maps/wms/46856?request=GetCapabilities&service=WMS&version=1.1.1) | Kolmen lehden mosaiikki toimi. Erillinen neljäs lehti palautti virheen. |
| Pudasjärvi, pitäjänkartasto | [Kartta 1](https://mapwarper.net/maps/wms/50820?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/50688?request=GetCapabilities&service=WMS&version=1.1.1) | Luettelossa 31 lehteä. Kummastakin näytteestä saatiin kuva. [Haku nimellä](https://mapwarper.net/api/v1/maps?query=Pudasj%C3%A4rvi). |
| Muhos ja Laitasaari 1850 | [Kartta 1](https://mapwarper.net/maps/wms/115298?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/115302?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 3](https://mapwarper.net/maps/wms/115303?request=GetCapabilities&service=WMS&version=1.1.1) | Kolme kuvaa saatiin. Skannausreunukset voivat peittää viereisen lehden. |
| Ylivieska 1843 ja Alavieskan Someronkylä 1841 | [Kartta 1](https://mapwarper.net/maps/wms/115089?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/115287?request=GetCapabilities&service=WMS&version=1.1.1) | Kuvat saatiin. Someronkylästä myös toinen versio. |
| Tammela ja Janakkala | [Kartta 1](https://mapwarper.net/maps/wms/43984?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/43915?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 3](https://mapwarper.net/maps/wms/43917?request=GetCapabilities&service=WMS&version=1.1.1) | Pitäjänkartasto ja 1770-luvun kartat. Kuvapyynnöt palauttivat virheitä. |
| Piikkiö ja Paimio | [Mosaiikki](https://mapwarper.net/mosaics/wms/186?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 1](https://mapwarper.net/maps/wms/3511?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/3507?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 3](https://mapwarper.net/maps/wms/3710?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 4](https://mapwarper.net/maps/wms/3703?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 5](https://mapwarper.net/maps/wms/3696?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 6](https://mapwarper.net/maps/wms/2869?request=GetCapabilities&service=WMS&version=1.1.1) | Huttala 1765, Hadvala 1780–1791, Sievola 1788 ja Hanhijoki 1781–1814. Mosaiikki tyhjä, useita yksittäisiä virheitä. |
| Kustavin Vartsala 1787 ja 1794 | [Mosaiikki](https://mapwarper.net/mosaics/wms/324?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 1](https://mapwarper.net/maps/wms/8847?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/8846?request=GetCapabilities&service=WMS&version=1.1.1) | Isojakokarttojen kyselyt epäonnistuivat, mosaiikki tyhjä. |
| Raisio, Pirilä 1791 | [Mosaiikki](https://mapwarper.net/mosaics/wms/247?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 1](https://mapwarper.net/maps/wms/4743?request=GetCapabilities&service=WMS&version=1.1.1) | Isojakokartan kysely epäonnistui, mosaiikki tyhjä. |
| Makarla ja Hanganperä 1699 | [Kartta 1](https://mapwarper.net/maps/wms/3480?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/7940?request=GetCapabilities&service=WMS&version=1.1.1) | Tiluskarttojen kyselyt palauttivat virheen. |
| Jyväskylä 1835 ja Keski-Suomi 1891 | [Kartta 1](https://mapwarper.net/maps/wms/114823?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/114826?request=GetCapabilities&service=WMS&version=1.1.1) | Kuvavastaukset saatiin. Sisällön kattavuus ja mittakaava tarkistettava. |
| Kristiinankaupunki 1751 ja 1825, Rauma 1838 | [Kartta 1](https://mapwarper.net/maps/wms/82373?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 2](https://mapwarper.net/maps/wms/82371?request=GetCapabilities&service=WMS&version=1.1.1), [Kartta 3](https://mapwarper.net/maps/wms/5258?request=GetCapabilities&service=WMS&version=1.1.1) | Luettelolöytöjä. Kuvakyselyitä ei varmistettu. |

## Uudet karttatasot

Kokeilisin ensin **arkeologisia hankkeita**, sillä niiden avulla kävijä näkee, missä on tehty tutkimuksia ja milloin. **Maisema-alueet** ovat helpoin ensimmäinen lisäys, jos ratkaisevaa on varmistettu lisenssi ja tuottajan dokumentoima rajapinta.

Kaikista alla mainituista tasoista saatiin 1.1.2027 vähintään yksi kohde geometrioineen koordinaatistossa EPSG:3067. Lukumäärät kuvaavat rajapinnan tietueita. Saman hankkeen tai kohteen piste ja alue voivat esiintyä eri tasoilla. Ennen julkaisua kokeile vielä karttanäkymään rajattua hakua selaimessa.

### Museoviraston palvelimelta löytyneet tasot

[WFS-tasoluettelo](https://geoserver.museovirasto.fi/geoserver/ows?service=WFS&request=GetCapabilities) · [Museoviraston käyttöehdot ja jakelupalvelut](https://www.museovirasto.fi/fi/palvelut-ja-ohjeet/tietojarjestelmat/kulttuuriympariston-tietojarjestelmat/kulttuuriympaeristoen-paikkatietoaineistot)

Museovirasto ilmoittaa omien paikkatietojensa lisenssiksi CC BY 4.0. Sen ohjeessa nimetty WFS-palvelu koskee suojeltuja kohteita. Varmista erikseen alla olevien sovellustasojen pysyvyys, lupa jatkuvaan käyttöön ja erityisesti LIDARK-aineiston oikeudenhaltija.

| Aineisto | WFS-tasot ja tietuemäärät | Käyttö ja rajaukset |
|---|---|---|
| Arkeologiset hankkeet | `museokartta:arkeologiset_hankkeet_alue` (3 790) ja `museokartta:arkeologiset_hankkeet_piste` (5 522) | Suodata vuoden ja tutkimuslajin mukaan, yhdistä tunnuksella `Hanke_ID`. [Juvan Savilammen inventoinnissa 2016](https://www.kyppi.fi/to.aspx?id=113.11003) on kartoitettu alue. Näytä alueselite, sillä rajaus ei kerro tutkimuksen kattavuutta. Puuttuva merkintä ei osoita aluetta tutkimattomaksi. |
| Kulttuuriympäristön hoitokohteet | `museokartta:kulttuuriympariston_hoitokohteet_pisteet` (865), `museokartta:kulttuuriympariston_hoitokohteet_alueet` (15) ja `museokartta:kulttuuriympariston_hoitokohteet_osa-alueet` (25) | Pisteistä saa laajimman näkymän. Näytä kirjatut hoitovuodet ja Kyppi-linkki kuten [Grabben kanavalla](https://www.kyppi.fi/to.aspx?id=108.220400016). Hoitohistoriasta ei voi päätellä nykykuntoa. |
| LIDARK, tervahaudat ja hiilimiilut 2020–2022 | `sovelluskartat:lidark_museokartta_2024` (29 855) | Hossan näytteessä oli aluerajaus, halkaisija ja numeerinen tyyppi. Selvitä tyyppikoodit, alueellinen peitto, maastovarmistus ja päällekkäisyys muinaisjäännösrekisterin kanssa. Pidä havainnot erillään rekisterikohteista. |

### Maisemat ja vesivoiman historia

| Aineisto | Rajapinta ja ehdot | Käyttö ja rajaukset |
|---|---|---|
| [Valtakunnallisesti arvokkaat maisema-alueet (VAMA 2021)](https://avoindata.suomi.fi/data/fi/dataset/valtakunnallisesti-arvokkaat-maisema-alueet) | Syke, [WFS](https://paikkatiedot.ymparisto.fi/geoserver/syke_arvokkaatmaisemaalueet/wfs?service=WFS&request=GetCapabilities), `syke_arvokkaatmaisemaalueet:Valtakunnallisesti_arvokkaat_maisema_alueet`, CC BY 4.0 | Kaikki 186 aluetta löytyvät rajapinnan kokonaismäärän perusteella. Näytä kulttuurimaisemien rajat rakennusperinnön rinnalla. Rajaukset kuvaavat vuoden 2021 arvotusta, eivät historiallisten peltojen rajoja. |
| [Vantaanjoen historialliset padot](https://www.arcgis.com/home/item.html?id=a00bdd11cc304c7081766a4abed7c21c) | VHVSY_ry, [ArcGIS FeatureServer/0](https://services.arcgis.com/NRz43FJTUKHYkLyD/arcgis/rest/services/vantaanjoen_historialliset_padot_9_1_2024/FeatureServer/0). Lisenssiä ei ilmoitettu. | Nimikyselyssä 57 tietuetta, mukana Haarajoen ja Ohkolanjoen myllypadot. Tarkista vuosikenttien ja nolla-arvojen merkitys sekä [rinnakkaisjulkaisun](https://www.arcgis.com/home/item.html?id=f5c227031e5a4e2daa2c3287aac1c6b2) suhde aineistoon. Padon sijainti ei yksin paikanna myllyrakennusta. |

## Vastuumuseoiden kartat ja inventoinnit

Kartoituksen lähtökohtana oli Museoviraston luettelo [kulttuuriympäristötehtävää hoitavista museoista ja niiden toimialueista](https://www.museovirasto.fi/fi/kulttuuriymparisto/kulttuuriymparistopalvelut-tehtavat-ja-yhteistyo/alueelliset-vastuumuseot-niiden-tehtavat-ja-toimialueet). Mukana on museoiden omia julkaisuja sekä niiden esittelemiä yhteistyökumppanien karttoja. Tiedot perustuvat julkisiin kuvauksiin 1.1.2027. Karttoja ja rajapintoja ei testattu teknisesti. Julkinen katseluoikeus ei yksin anna lupaa julkaista tasoja, kuvia tai tekstejä omalla sivustolla.

**Rajapintojen perusteella aloittaisin Vantaan aluejaoista ja Satakunnan inventoinneista.** Molemmille löytyi nimettyjä karttatasoja. Satakunnassa on ensin varmistettava, vastaavatko tasot Y-Pakin nykyistä sisältöä. Porin piirtäjät ja Signe Branderin kuvauspaikat ovat varavaihtoehtoja, jos koko karttajulkaisun lukeminen kerralla sopii sivustolle.

Rajapintatiedot perustuvat palveluluetteloihin ja julkaisujen määrityksiin. **Kyllä** tarkoittaa, että aineistolle löytyi nimetty rajapinta. **Julkaisun sisällä** tarkoittaa, että sijainnit löytyvät sovelluksen tiedoista ilman erillistä kohderajapintaa. **Ei löytynyt** tarkoittaa, ettei julkista aineistokohtaista rajapintaa voitu tunnistaa. Näiden aineistojen osalta pyytäisin tuottajalta rajapintakuvauksen ennen toteutustyötä.

### Maakunnalliset ja usean maakunnan aineistot

| Alue ja lähde | Sisältö | Mitä voisi lisätä sivustolle | Rajapinta |
|---|---|---|---|
| Satakunta · [Satakunnan Museon rakennusinventoinnit](https://satakunnanmuseo.pori.fi/alueellinen-vastuumuseo/rakennukset-ja-ymparisto/satakunnan-museon-rakennusinventointeja-vapaasti-selattavaksi-y-pakki-sovelluksessa/) | [Y-Pakissa](https://www.y-pakki.fi/) on vuodesta 2000 lähtien tehtyjen inventointien kiinteistötietoja, kuvauksia, arviointeja ja valokuvia. Inventointialueet riippuvat kaavoituksesta. | Inventoidut kohteet ja alueet omiksi tasoikseen. Sivusto käyttää jo Y-Pakin kohdelinkkejä ja Satakuntaliiton vuoden 2005 aineistoa. | **Kyllä, WFS.** [Museoviraston tasoluettelossa](https://geoserver.museovirasto.fi/geoserver/ows?service=WFS&request=GetCapabilities) ovat `RKY:Inventointialueet_Satakunta` ja `RKY:Inventointipisteet_Satakunta_points`. Tarkista aineistovuosi ja yhteys Y-Pakin tunnuksiin. |
| Satakunta · [Satakunnan rakennusperintö 2023](https://www.y-pakki.fi/) | Y-Pakin karttavalikossa vuosien 2005 ja 2023 selvitykset ovat erillään. | Vertaa vuoden 2023 kohteita ja rajauksia nykyiseen vuoden 2005 tasoon. Tarkista tunnusten vastaavuus ennen kohdelinkkien siirtoa. | **Ei löytynyt vuodelle 2023.** [Lounaistiedon WMS](https://geoserver.lounaistieto.fi/geoserver/satakunta/wms?service=WMS&request=GetCapabilities) ja [vuoden 2005 aineistokuvaus](https://avoindata.suomi.fi/data/fi/dataset/satakunnan-rakennusperinto-2005) eivät vahvista uudemman selvityksen jakelua. |
| Pirkanmaa · [Pirkanmaan maakuntamuseon Siiri](https://www.vapriikki.fi/museo/pirkanmaan-maakuntamuseo/) | [Siiri](https://siiri.tampere.fi/) sisältää kohteiden ja alueiden paikkatietoja. Museon [inventointiesimerkkejä](https://www.vapriikki.fi/museo/pirkanmaan-maakuntamuseo/rakennettu-ymparisto/) ovat Tampereen Nekala ja Kangasalan Herttuala. | Paikalliset inventoinnit täydentäisivät Pirkanmaan liiton vuoden 2016 aluerajauksia. Selvitä, mitä geometrioita ja selvityslinkkejä saa julkiseen käyttöön. | **Ei löytynyt.** [Tampereen WMS-luettelosta](https://geodata.tampere.fi/geoserver/ows?request=GetCapabilities&service=WMS) ei tunnistettu Siirin inventointitasoa. Museon ylläpitämät paikkatiedot eivät yksin osoita avointa jakelua. |
| Etelä-Karjala · [Lappeenrannan museot](https://www.lappeenranta.fi/fi/kulttuuri-ja-liikunta/lappeenrannan-museot/asiantuntija-ja-vastuumuseopalvelut/rakennusperinto) | [Kaaveli](https://www.kaaveli.fi/) kokoaa rakennuksia, alueita ja kulttuuriympäristöjä, myös kaavoissa suojeltuja rakennuksia. | Selvitä erityisesti kaavasuojellut rakennukset. Vertaa tunnuksia ja rajauksia Museoviraston sekä Etelä-Karjalan liiton kohteisiin. | **Ei löytynyt.** Kaaveli tarjoaa karttahaun. Julkista inventointien rajapintaa ei mainita museon kuvauksessa. |
| Etelä-Savo · [Riihisaaren esittelemä karttakokoelma](https://www.savonlinna.fi/riihisaari/museo/rakennettu-kulttuuriymparisto/) | [Etelä-Savon kulttuuriympäristö kartoilla](https://proagria-mkn.maps.arcgis.com/apps/MapSeries/index.html?appid=373730cfe25244ef9c3c154d6cb9c606) on museon linkittämä ProAgrian karttajulkaisu. | Selvitä tasojen tuottajat ja vertaa sisältöä jo käytössä olevaan ESKUun. Uusia kohteita ei ole vahvistettu. | **Ei vahvistettu.** Museon linkittämän [ArcGIS-julkaisun metatiedot](https://www.arcgis.com/sharing/rest/content/items/373730cfe25244ef9c3c154d6cb9c606?f=pjson) eivät olleet julkisesti saatavilla. Pyydä ajantasainen julkaisulinkki. |
| Itäinen Uusimaa · [Porvoon museon MIP](https://www.porvoonmuseo.fi/ita-uudenmaan-alueellinen-vastuumuseo/porvoon-museon-informaatioportaali-mip/) | Portaaliin voi tallentaa kaivauslöytöjä, rakennusinventointeja ja kulttuuriympäristöselvityksiä. Museo kertoo tavoitteeksi tietojen avaamisen alueittain. | Seuraa julkisten inventointialueiden ja rakennuskohteiden avautumista. Varsinais-Suomen MIP:n käyttöehdoista ei voi päätellä Porvoon ehtoja. | **Ei löytynyt.** Museo kuvaa tunnuksellista tallennusta ja suunniteltua avaamista. Julkisia tasoja ei yksilöidä. |
| Useita maakuntia · [Adoptoi monumentti](https://adoptoimonumentti.fi/kartta/) | Kartta erottaa vapaaehtoisten hoitamat ja hoitajaa etsivät muinaisjäännökset ja rakennukset. Mukana on kohteita muun muassa Pirkanmaalta, Keski-Suomesta ja Uudeltamaalta. | Näytä hoitotilanne ja kohdesivu rekisterikohteen yhteydessä. Tarkista päivitystahti ja suhde Museoviraston hoitohistoriaan. | **Ei löytynyt.** Sivulla on [Google My Maps -upotus](https://www.google.com/maps/d/embed?mid=1KFxx1Ul7_TGq6VAarb1pVrYrgIs). Mahdollista KML-jakelua ei vahvistettu. |

### Paikalliset kartat ja kohdetiedot

| Alue ja lähde | Sisältö ja mahdollinen käyttö | Rajapinta |
|---|---|---|
| Oulu · [Pohjois-Pohjanmaan museon kaupunkiarkeologinen inventointi 2023](https://oulunmuseojatiedekeskus.fi/services/oulun-kaupunkiarkeologia/) | Vuosien 2002 ja 2007 kartat päivitettiin myöhempien tutkimusten perusteella. Tontit, puistot ja katualueet auttaisivat arvioimaan, missä vanhoja kulttuurikerroksia on voinut säilyä. Säilytä vuosiluku ja lähteen luokitus. | **Ei löytynyt vuoden 2023 rajauksille.** Museon sivu kuvaa päivityksen ja linkittää vanhempiin selvityksiin. |
| Vantaa · [Vantaan historian museon entiset ja nykyiset alueet](https://www.arcgis.com/home/item.html?id=0037b7fb71b64129853b379320e4e727) | Pysyväisnäyttelyn karttasovellus ulottuu 1500-luvulta 2020-luvulle. Vertaa aluejakoja ja karttavuosia sivuston Vantaan sarjaan 1749–1980-luku. Selvitä, mitkä kartat on kohdistettu nykykartalle. | **Kyllä, ArcGIS REST.** [Aikajana](https://services-eu1.arcgis.com/4t4OELwas4vH6rxg/arcgis/rest/services/kaupunginmuseo_nayttely_aikajana/FeatureServer/0) ja [rajaviivat](https://services-eu1.arcgis.com/4t4OELwas4vH6rxg/arcgis/rest/services/aluejaot_viivat/FeatureServer/0). [Karttamäärityksessä](https://www.arcgis.com/sharing/rest/content/items/31b2ee05a29f4b6ab3e647605c1f00de/data?f=pjson) aikajanan vuodet ovat 1906, 1923, 1946, 1954, 1966 ja 2015. Vanhempien karttakuvien rajapinta jäi avoimeksi. |
| Helsinki · [Historia Helsingin historiakartta](https://historia.hel.fi/fi/kartta) | [Kaupunginmuseon](https://www.helsinginkaupunginmuseo.fi/keski-uudenmaan-alueellinen-vastuumuseo/) linkittämä palvelu yhdistää historiallisia paikkoja ja karttavertailun. Erityisesti paikkoihin liittyvät artikkelit voisivat täydentää nykyisiä karttatasoja. | **Julkaisun sisällä.** Artikkelipisteet ovat sivun Leaflet-asetuksissa. Erillistä artikkelien paikkatietorajapintaa ei löytynyt. [Karttojen WMS](https://kartta.hel.fi/ws/geoserver/avoindata/wms) on jo käytössä. |
| Helsinki · [Signe Branderin Helsinki](https://www.arcgis.com/home/item.html?id=b5169949e04d4481ade18bd82318b056) | Markus Valon sovelluksessa on 50 kaupunginmuseon kuvaa vuoden 1900 opaskartalla. Kuvauksen mukaan kuvat ja kartta ovat CC BY 4.0. Selvitä erikseen kuvien paikannusten käyttöehdot ja Finna-tunnukset. | **Julkaisun sisällä.** [ArcGIS REST, Web Map JSON](https://www.arcgis.com/sharing/rest/content/items/1a887380d75d4be39b4bcaee76b26c23/data?f=pjson) sisältää kuvauspisteet `featureCollection`-kokoelmana. [MapServer](https://tiles.arcgis.com/tiles/4PuGhqdWG1FwH2Yk/arcgis/rest/services/1900/MapServer) tarjoaa vain pohjakartan. |
| Pori · [Porin piirtäjät](https://storymaps.arcgis.com/stories/49c2b64b88db4d358643b27c8c4bbe4f) | [Satakunnan Museon](https://satakunnanmuseo.pori.fi/museo-verkossa/) kartalla on Fagerholmin ja Nordmanin suunnittelemia rakennuksia, valokuvia ja alkuperäispiirustuksia. Kohdekohtaiset linkit voisivat täydentää Y-Pakin tietoja. | **Julkaisun sisällä.** [ArcGIS REST, StoryMap JSON](https://www.arcgis.com/sharing/rest/content/items/49c2b64b88db4d358643b27c8c4bbe4f/data?f=pjson) sisältää sijainnit `tour-map`-osan `geometries`-kentässä. Lukeminen riippuu tarinakartan rakenteesta. |
| Joensuu · [Joensuun museoiden Siltareitti](https://joensuunmuseot.fi/opi-ja-koe/kulttuurireitit/siltareitti/) | [Reittikartta (PDF)](https://joensuunmuseot.fi/app/uploads/sites/7/2026/05/Siltareitti-1.pdf) ja kuvaukset Pielisjoen rantojen rakennuksista ja kaupunkihistoriasta. Sopii kohdetietojen lähteeksi. Reitin paikkatietojulkaisua ei vahvistettu. | **Ei löytynyt.** Museon julkaisussa on PDF-kartta ja kohdetekstit. |

## Muut ehdokkaat

Paikalliset löydöt kannattaa säilyttää vertailua ja mahdollisia laajempia kokoelmia varten. ArcGIS-palveluista voi tarkistaa koordinaatiston ja tasorakenteen lisäämällä osoitteeseen `?f=pjson`.

| Aineisto | Rajapinta ja palvelin | Ehdot | Havainto tai avoin kysymys |
|---|---|---|---|
| [Turun vanhat kylät](https://avoindata.suomi.fi/data/fi/dataset/turun-kaupungin-vanhat-kylat) | WFS 1.1.0<br>[opaskartta.turku.fi](https://opaskartta.turku.fi/TeklaOGCWeb/WFS.ashx) | CC BY 4.0 | Koekysely palautti kohteen. Tasoa haettaessa käytä WFS-palvelukuvauksen nimeä. Aineistosivulla mainittu nimi palautti virheen. Likimääräiset rajat eivät vastaa tiettyä vuotta tai kylätontteja. |
| [Turun vanhat korttelit 1828](https://avoindata.suomi.fi/data/fi/dataset/turun-kaupungin-vanhat-korttelit) | WFS 1.1.0<br>[opaskartta.turku.fi](https://opaskartta.turku.fi/TeklaOGCWeb/WFS.ashx) | CC BY 4.0 | Korttelialueiden ja nimien kyselyt palauttivat kohteita. Kattaa Engelin asemakaava-alueen. |
| Tampereen ja Pirkkalan historiallinen nimistö | [WFS](https://geodata.tampere.fi/geoserver/maankaytto/ows) · [WMS](https://geodata.tampere.fi/geoserver/ows?request=GetCapabilities&service=WMS)<br>geodata.tampere.fi | Alkuperäislähde mainittava. Nimien vahingollinen käyttö kielletty. Tarkista tarkat ehdot. | WFS palautti pisteitä. Kuvauksessa 10 594 nimeä, mukana sijainnittomia henkilönnimiä. Pirkkalan sijainteja ei ole tarkistettu. |
| [Hyvinkään isojako 1780](https://www.arcgis.com/home/item.html?id=570b6df01f364d549a5444f09bf7e877) | ArcGIS MapServer<br>[tiles-eu1.arcgis.com](https://tiles-eu1.arcgis.com/w7feWkrA4QDSvAFt/arcgis/rest/services/Isojako1780/MapServer) | Ei ilmoitettu | Karttatiili saatiin EPSG:3857-muodossa. Kaksi samannimistä julkaisua. Toinen edellytti tunnistautumista. |
| [Onkijoen isojakokartta, 1700-luvun loppu](https://www.arcgis.com/home/item.html?id=ad7c972057b648378197f7eb692be95a) | ArcGIS MapServer<br>[tiles.arcgis.com](https://tiles.arcgis.com/tiles/vZl98J6G4VVyohc0/arcgis/rest/services/Onkijoki_1700_luvun_loppu_uusi/MapServer) | Ei ilmoitettu | Karttatiili saatiin EPSG:3857-muodossa. Pieni kattavuus. Tarkista julkaisun pysyvyys. |
| [Vaasan satama ja väylät 1762/1804](https://www.arcgis.com/home/item.html?id=07c974d3d70c4cfdb4cfed26b12c3acc) | Vaasan MapServer<br>[geoinfo.vaasa.fi](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat/GeographiskCharta1804_jp2/MapServer) | Ei ilmoitettu | Karttakuva saatiin `/export`-kyselyllä EPSG:3067-muodossa. [Kokoelman muut palvelut](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat) tarkistettava erikseen. |
| [Vaasan saaristo 1727](https://www.arcgis.com/home/item.html?id=e0b22983db5b4872b12e24bb70f4cc29) | Vaasan MapServer<br>[geoinfo.vaasa.fi](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat/Hydrographik_spesial_charta_1727_jp2_comp50/MapServer) | Ei ilmoitettu | Karttakuva saatiin `/export`-kyselyllä EPSG:3067-muodossa. [Kokoelman muut palvelut](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat) tarkistettava erikseen. |
| [Mustasaari, Koivulahti, Raippaluoto ja Sulva, 1890-luku](https://www.arcgis.com/home/item.html?id=3f47c7f3e1174aefad67cc54ac958494) | Vaasan MapServer<br>[geoinfo.vaasa.fi](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat/Mustsor_kvevlags_replot_socknar_1890_jp2_comp50/MapServer) | Ei ilmoitettu | Karttakuva saatiin `/export`-kyselyllä EPSG:3067-muodossa. [Kokoelman muut palvelut](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat) tarkistettava erikseen. |
| Kuhmon ja Lammasperän vanhat tilat | [Kuhmon karttasovellus](https://www.arcgis.com/apps/instant/basic/index.html?appid=59a203eb8f474c7d857daa32bd1f1db0) · [Lammasperän karttasovellus](https://www.arcgis.com/apps/instant/basic/index.html?appid=a62d6473988c4470a0c0dd35f4613666)<br>www.arcgis.com | Julkaisija sallii vapaan käytön kuvauksessa. Tasokohtaiset ehdot tarkistettava. | ArcGIS-sovelluksia. Taustapalvelu, tasotunnukset, ajoitus ja kattavuus selvittämättä. |

## Uusien aineistojen etsintä

[Hakemistot](#hakemistot) · [Karttapalvelimet](#karttapalvelimet) · [Tutkimusaineistot](#tutkimusaineistot) · [Muut tiedontuottajat](#muut-tiedontuottajat) · [Ulkomaiset lähteet](#ulkomaiset-lähteet) · [Tasoluetteloiden seuranta](#tasoluetteloiden-seuranta)

**Ehdotettu hakujärjestys** perustuu siihen, mitä uutta aineisto voisi tuoda [nykyiseen valikoimaan](AINEISTOT.md) ja kuinka helposti sen voisi saada suoraan tuottajalta. Palvelimen rajapinta voi olla avoin vain osalle aineistoista. Tarkista kiinnostavan tason käyttöehdot, mahdollinen avain ja tuotantokäytön hinta erikseen.

| Sija | Kohde | Ensimmäinen selvitettävä asia |
|---|---|---|
| 1 | Nimiarkisto ja Nimisampo | Saako karttanäkymän alueelta nimet, nimimuodot, keruuajat ja sijainnit yhdellä haulla? |
| 2 | Metsähallituksen kulttuuriperintöinventoinnit | Onko valtion metsien inventoinneille julkista kohderajapintaa ja mitä siitä löytyy muinaisjäännösrekisterin lisäksi? |
| 3 | Maakuntaliitot | Mitä historiallisia teitä, asutusta ja maisemia koskevia taustaselvityksiä löytyy kaavatasojen rinnalta? |
| 4 | Löytösampo | Millä tarkkuudella löytöpaikkoja julkaistaan ja miten löydöt yhdistyvät nykyisiin rekisteritietoihin? |
| 5 | Metsäkeskus | Mitkä laserkeilauksesta johdetut tasot soveltuvat pienipiirteisten maastonmuotojen tarkasteluun? |
| 6 | GTK ja Syke | Löytyykö ajoitettuja vesistöjen muutoksia, vanhoja uomia tai rantatasoja? |
| 7 | Kunnat | Mitä vanhoja karttoja, ilmakuvia ja inventointeja saa nykyisten kaupunkisarjojen lisäksi? |
| 8 | Ruotsin aineistot | Mitkä kartat kattavat nykyistä Suomea ja mitä Tornionjokilaaksosta löytyy rajan molemmin puolin? |

### Hakemistot

| Hakupaikka | Käyttö |
|---|---|
| [Paikkatietoikkuna](https://www.paikkatietoikkuna.fi/) ja [Paikkatietohakemisto](https://www.paikkatietohakemisto.fi/) | [MML:n mukaan](https://www.maanmittauslaitos.fi/paikkatietoikkuna) yli 3 000 tasoa noin 70 organisaatiolta. Etsi ensin karttataso, sitten sen tuottaja, metatiedot ja alkuperäinen palveluosoite. |
| [Suomi.fi Avoin data](https://avoindata.suomi.fi/) ja [HRI](https://hri.fi/) | Valtion, kuntien ja maakuntien aineistokuvaukset, jakelutavat ja lisenssit. HRI painottuu pääkaupunkiseutuun. |
| [ArcGIS Online](https://www.arcgis.com/home/search.html) | Hae myös julkaisijan nimellä. Seuraa karttasovelluksesta verkkokarttaan ja edelleen yksittäisten tasojen palveluosoitteisiin. |
| [Paituli](https://paituli.csc.fi/), [Geoportti](https://www.geoportti.fi/) ja [Etsin](https://etsin.fairdata.fi/) | Tutkimushankkeiden paikkatiedot ja aineistokuvaukset. Tarkista, onko tiedostolatauksen rinnalla karttapalvelu. |
| [Lounaistieto](https://www.lounaistieto.fi/) | Alueellisia selvityksiä ja maakuntakaavoja myös Lounais-Suomen ulkopuolelta. |
| [LDF.fi](https://www.ldf.fi/) | Linkitetyn tutkimusdatan kuvaukset ja aineistokohtaiset SPARQL-kyselypalvelut. |

### Karttapalvelimet

Linkit vievät palveluluetteloihin tai tuottajan rajapintaohjeisiin. Viimeisessä sarakkeessa on hakuehdotuksia. Yksittäisten tasojen saatavuutta ei ole tässä kartoituksessa testattu.

| Tuottaja | Palvelu | Mitä etsiä |
|---|---|---|
| Museovirasto | [WFS-tasoluettelo](https://geoserver.museovirasto.fi/geoserver/ows?service=WFS&request=GetCapabilities) | Maakuntamuseoiden inventoinnit, tutkimukset ja arkeologia. Katso [jo löydetyt tasot](#museoviraston-palvelimelta-löytyneet-tasot). |
| Maanmittauslaitos | [Karttojen rajapintapalvelut](https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/aineistot-ja-rajapinnat/karttojen-rajapintapalvelut) | Nimistö ja maastokohteet. Historiallisten ilmakuvien ja rinnevarjosteen [maksullisuus on jo selvitetty](#hylätyt-aineistot-ja-perustelut). |
| GTK | [ArcGIS REST](https://gtkdata.gtk.fi/arcgis/rest/services/) | Harjut, kallioperä, jäätikön vetäytyminen ja muinaisrannat. Tarkista tasokohtaiset luvat. |
| Suomen ympäristökeskus | [WMS, WFS, WCS ja OGC API Features](https://www.syke.fi/fi/ymparistotieto/avoimet-rajapinnat/paikkatietorajapinnat) | Järvien syvyydet, uomaverkosto ja maisemanhoitoalueet. Syke edellyttää pitkäaikaisessa sovelluskäytössä tunnistetta WFS-, WCS- ja OGC API Features -palveluille. |
| Suomen metsäkeskus | [GeoServer](https://www.metsakeskus.fi/fi/metsa-ja-luontotieto/rajapinnat-ja-paikkatietoaineistot/geoserver-rajapinnat) ja [REST](https://www.metsakeskus.fi/fi/metsa-ja-luontotieto/rajapinnat-ja-paikkatietoaineistot/rest-rajapinnat) | Jyrkänteet, korkeuskäyrät ja muut maastonmuodot. Tarkista kunkin aineiston alueellinen peitto. |
| Väylävirasto | [WMS ja WFS](https://vayla.fi/vaylista/aineistot/avoindata/rajapinnat) | Tiet, sillat, kanavat ja vesiväylät. Selvitä, onko mukana ajoituksia tai käytöstä poistuneita linjauksia. |
| CSC | [Paitulin WMS](https://paituli.csc.fi/geoserver/paituli/wms?service=WMS&request=GetCapabilities) | Historialliset kartat ja maankäytön tutkimusaineistot. |
| Lounaistieto | [GeoServer](https://geoserver.lounaistieto.fi/geoserver/) | Maisemahistoria, rakennusperintö ja maakuntakaavojen tausta-aineistot. |
| Ahvenanmaan maakuntahallitus | [ArcGIS REST](https://kartor.regeringen.ax/arcgis/rest/services/) ja [aineistoluettelo](https://www.kartor.ax/datasets) | Kulttuuriperintö, merihistoria ja historialliset kartat. |
| Helsinki | [WMS](https://kartta.hel.fi/ws/geoserver/avoindata/wms?service=WMS&request=GetCapabilities) | Vanhat kartat, rakennukset ja linnoitukset. |
| Tampere | [WMS](https://geodata.tampere.fi/geoserver/ows?request=GetCapabilities&service=WMS) | Historiallinen nimistö ja inventoinnit. |
| Turku ja Turun museopalvelut | [Kaupungin WFS](https://opaskartta.turku.fi/TeklaOGCWeb/WFS.ashx?service=WFS&request=GetCapabilities) ja [MIP:n WFS](https://kartat-mip.turku.fi/geoserver/ows?service=WFS&request=GetCapabilities) | Kylät, korttelit, rakennusinventoinnit ja arkeologia. |
| Vaasa | [ArcGIS REST](https://geoinfo.vaasa.fi/server/rest/services/) ja [VanhatKartat](https://geoinfo.vaasa.fi/server/rest/services/VanhatKartat) | Saariston kartat, satamat ja maankohoaminen. |

### Tutkimusaineistot

| Lähde | Sisältö ja saatavuus |
|---|---|
| [Nimisampo](https://seco.cs.aalto.fi/projects/nimisampo/) ja [Nimiarkisto](https://www.nimiarkisto.fi/) | Kotuksen aineistossa on noin 2,7 miljoonaa paikannimitietoa yli sadan vuoden ajalta. SPARQL-palvelujen kuvaukset löytyvät erikseen [Nimiarkistolle](https://www.ldf.fi/dataset/kotus-names-archive) ja [MML:n paikannimirekisterille](https://www.ldf.fi/dataset/pnr). Tarkista aineistoversio ja päivitystiheys. |
| [Löytösampo](https://findsampo.fi/) | Arkeologiset esinelöydöt ja metallinetsintälöydöt. [Hanke](https://seco.cs.aalto.fi/projects/sualt) kuvaa linkitetyn avoimen datan palvelun. Julkisten sijaintien tarkkuus ja kyselyosoite selvitettävä. |
| [Sotasampo](https://www.sotasampo.fi/) | Sotahistorialliset tapahtumat, paikat ja joukko-osastot. [SPARQL-datapalvelu](https://www.ldf.fi/dataset/warsa). |
| [Sotasurmasampo 1914–1922](https://sotasurmat.narc.fi/) ja [Historiasampo](https://seco.cs.aalto.fi/projects/histo/) | Henkilöt, tapahtumat ja paikat. Selvitä, mitä sijainti kuvaa ja miten sen saa rajapinnasta. |
| [Aalto-yliopiston Sampo-hankkeet](https://seco.cs.aalto.fi/applications/sampo/) | Yli 20 palvelua. Tarkista hankekohtaiset datapalvelut ja käyttöehdot. |

Paikannimiä voisi verrata tunnettuihin muinaisjäännöksiin. Hakusanoiksi sopivat esimerkiksi *Hiisi, Hiidenmäki, Hiidenkiuas, Kalma, Kalmisto, Kalmosaari, Linnamäki, Linnavuori, Käräjämäki, Tuomarinmäki, Uhrikivi, Pyhämäki, Myllymäki, Myllykoski, Autiokylä, Vanhakylä* ja *Kirkkomäki*. Nimi yksin ei osoita paikalla olevan muinaisjäännöstä.

### Muut tiedontuottajat

Seuraavien aiheiden julkisia karttarajapintoja ei ole vahvistettu. Maakuntien osalta lähtökohtana ovat [nykyiset maakuntakohtaiset palveluosoitteet](AINEISTOT.md#rakennusperintö-ja-kulttuuriympäristöt).

| Taho | Mitä etsiä |
|---|---|
| Metsähallitus | Valtion metsien kulttuuriperintöinventoinnit, tervahaudat, kämpät ja pyyntikuopat. |
| Luonnonvarakeskus ja Suomen Metsämuseo Lusto | Metsä- ja viljelyhistoria, uittoreitit ja savottakämpät. |
| Kansallisarkisto | Sotilaskartat, historialliset tilukset ja hallinnolliset rajat. Katso myös [Astian kokoelmat](#kansallisarkiston-kokoelmat). |
| Puolustusvoimat ja Sotamuseo | Linnoitteet, puolustusasemat ja sotilaskartat. |
| Suomen merimuseo ja Traficom | Hylyt, satamat, merikartat, merimerkit ja vanhat väylät. |
| Suomen Sukututkimusseura | Historialliset kylät, talot ja asuinpaikat. |
| Suomalaisen Kirjallisuuden Seura ja Svenska litteratursällskapet i Finland | Tarinapaikat, paikallisperinne, ruotsinkielinen nimistö ja rannikon asutushistoria. |
| Yliopistojen geologian ja maantieteen tutkimusryhmät | Muinaiset vesistöt, rantatasot ja asutushistoria. |
| Maakuntien liitot | Kaavojen taustaselvitykset, historialliset tiet ja kulttuurimaisemat. |

### Ulkomaiset lähteet

| Hakupaikka | Mitä etsiä |
|---|---|
| [Riksantikvarieämbetet](https://www.raa.se/) ja [Fornsök](https://app.raa.se/open/fornsok/) | Ruotsin muinaisjäännösrekisteri ja Tornionjokilaakson kohteet. |
| [Lantmäterietin historialliset kartat](https://historiskakartor.lantmateriet.se/) ja [Ruotsin Riksarkivet](https://riksarkivet.se/) | Suomen alueen kartat Ruotsin vallan ajalta, erityisesti sotilas- ja hallintokartat. |
| [Viron Maa- ja Ruumiamet](https://geoportaal.maaamet.ee/) | Historialliset kartat ja Suomenlahden etelärannikon vertailuaineistot. |
| [OldMapsOnline](https://www.oldmapsonline.org/) ja [Map Warper](#map-warper) | Kansainväliset karttakokoelmat ja kohdistetut kartat. Tarkista lähdekuvan oikeudet ja peitto erikseen. |

### Tasoluetteloiden seuranta

Uusia tasoja voisi seurata vertaamalla palveluluetteloita aiempaan hakuun. Tallenna tuottaja, palveluosoite, tasotunnus, nimi, kuvaus ja tarkistuspäivä. Näin uudet ja muuttuneet tasot löytyvät ilman kokonaisten aineistojen lataamista.

| Palvelu | Mistä tasot löytyvät |
|---|---|
| WMS, WFS ja WMTS | `GetCapabilities`-palvelukuvaus |
| ArcGIS REST | `rest/services?f=pjson`, alikansiot ja palvelujen tasoluettelot |
| OGC API Features | `collections` |

Hae nimistä ja kuvauksista myös ruotsiksi ja englanniksi, esimerkiksi *muinaisjäännös / fornlämning / ancient monument*, *kylätontti / bytomt / village site* ja *historiallinen kartta / historisk karta / historical map*. Vertaa tuloksia nykyisiin ja hylättyihin aineistoihin ennen [jatkoarviointia](#uuden-aineiston-arviointi).

## Tutkimusideat

Seuraavat kysymykset täydentävät [lähdeluetteloa](#uusien-aineistojen-etsintä). Tarkista aineistokohtaisesti alueellinen kattavuus, rajapinta ja käyttöehdot.

| Aihe | Mitä etsiä ja mitä tarkistaa |
|---|---|
| Pitäjän- ja isojakokarttojen laajat kokoelmat | Yliopistojen, maakuntamuseoiden ja tutkimushankkeiden georeferoidut kartat tai automaattisesti vektoroidut kohteet. Selvitä alkuperäinen karttasarja, ajantasainen koneellinen luettelo ja kohdistuksen tarkkuus. |
| Historialliset kylätontit, talot ja autioituneet kylät | Etsi ajoitettuja tontteja ja asutusta ennen isojakoa. Erota kylän alue ja asuinpaikka. |
| Pellot ja niityt ennen 1900-lukua | Etsi Varsinais-Suomen maisemahistoriakarttojen kaltaisia alueellisia tulkintoja. Tarkista digitoinnin lähdevuodet ja puuttuvat alueet. |
| Keskiajan ja uuden ajan alun tiet | Etsi ajoitettuja reittejä ja käytöstä poistuneita linjauksia Viabunduksen rinnalle. Erottele tulkitut ja kartalta tunnetut osuudet. |
| Historialliset myllyt ja sahat | Etsi sijainnit, toimintavuodet ja viitteet alkuperäisiin karttoihin tai asiakirjoihin. |
| Keskiaikaiset kirkot | Etsi rakennusvaiheet, ajoitus, rauniot ja aiemmat kirkkopaikat. |
| Historiallinen paikannimistö | Etsi koordinaatit, nimimuodot, keruuvuodet ja kieliversiot. Tarkista nimikokoelmien käyttöehdot. |

## Hylätyt aineistot ja perustelut

| Aineisto tai toteutustapa | Jakelu ja lisenssi | Miksi hylättiin | Milloin arvioida uudelleen |
|---|---|---|---|
| MML:n historialliset ilmakuvat 1930-luvulta alkaen | [MML:n karttakuvapalvelu](https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/aineistot-ja-rajapinnat/karttojen-rajapintapalvelut/karttakuvapalvelu-wms-0), historiallisten ortokuvien aikasarja | Aikasarjalle ei ole maksutonta karttarajapintaa sivuston tuotantokäyttöön. Käytössä oleva avoin ortokuvataso ei sisällä aikasarjaa. | Jos historiallisia ortokuvia voi hakea maksutta kuvausajan perusteella. |
| MML:n rinnevarjostus | [MML:n karttakuvapalvelu](https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/aineistot-ja-rajapinnat/karttojen-rajapintapalvelut/karttakuvapalvelu-wms-0), rinnevarjoste (korkeusmalli) | Valmiille rinnevarjosteelle ei ole maksutonta karttarajapintaa sivuston tuotantokäyttöön. | Jos rinnevarjoste tulee saataville maksuttomana karttatasona. |
| [Helsingin kaupunginmuseon rakennusinventoinnit](https://hri.fi/data/fi/dataset/helsinkilaisten-rakennusten-historiatietoja) | [Excel-aineisto ZIP-paketissa · www.hel.fi](https://www.hel.fi/hel2/tietokeskus/data/helsinki/kulttuuri/20140226_HKM_rakennusinventoinnit.zip), CC BY 4.0 | Poistettiin sivustolta. Laajasalon, Lauttasaaren, Munkkiniemen ja Pohjois-Haagan tiedot piti muuntaa ja ylläpitää kokonaisina paikallisina kopioina. | Jos tuottaja julkaisee inventoinnit suoraan käytettävästä paikkatietorajapinnasta. |
| SLU, Peltomaa Pohjois-Suomessa 1947–1979 | [Paituli WMS · paituli.csc.fi](https://paituli.csc.fi/geoserver/paituli/wms), [CC BY 4.0](https://www.nic.funet.fi/index/geodata/slu/slu_license.txt) | Vuosien 1947–1979 pellot ovat sivuston historiallisen maankäytön tarkasteluun liian tuoreita. | Jos samalta alueelta löytyy vanhempi aineisto, erityisesti 1700- tai 1800-luvulta. |
| [Kansallisarkiston pitäjänkartasto ja isojakokartat](#kansallisarkiston-kokoelmat) pelkkänä lehtihakemistona tai kuvalinkkeinä | Astia, [Finna · api.finna.fi](https://api.finna.fi/v1/search) ja muut arkistot. Oikeudet kuvakohtaisia. | Lehtiruutu tai kylän nimi auttaa löytämään skannauksen, mutta käyttäjä ei voi selata alkuperäistä karttaa nykykartan päällä. | Kun kartat saa laajalta alueelta valmiiksi kohdistettuina karttatasoina. |
| Pitäjän- ja isojakokarttojen lisääminen paikkakunta kerrallaan | [Map Warper](#map-warper) sekä esimerkiksi [Hyvinkään ja Onkijoen ArcGIS-tasot](#muut-ehdokkaat). Käyttöehdot tarkistettava lähteittäin. | Tuhansien paikallisten karttojen etsiminen, testaaminen ja ylläpito käsin olisi jatkuva työ. Kattavuus jäisi epätasaiseksi. Myös teknisesti toimivat yksittäiset kartat rajattiin tästä syystä pois. | Jos valtakunnallinen tai maakunnallinen palvelu kokoaa kartat yhteen tai julkaisee automaattisesti päivittyvän tasoluettelon. |

### Pois jätetyt kohdelinkit

Nämä päätökset koskevat kohdetietojen linkkejä. Itse maakunta-aineistot ovat [edelleen käytössä](AINEISTOT.md#rakennusperintö-ja-kulttuuriympäristöt).

| Linkki | Miksi jätettiin pois |
|---|---|
| Varsinais-Suomen rakennusperintökohteiden Raati-linkit | Kohteen rakennusperintötietoja ei saatu näkyviin palvelun kartalla. |
| Kanta-Hämeen ja Pohjois-Savon alkuperäiset karttanäkymät | Linkit eivät tarjonneet kävijälle lisätietoja valitusta kohteesta. Kanta-Hämeessä käytetään kohteeseen liittyvää PDF-sivua, kun se löytyy. |
| Paikkatietopalvelun tekninen juurisivu kohdekortissa | Palvelukuvaus ei kerro valitusta kohteesta. Tekniset osoitteet säilytetään aineistoluettelossa. |

## Uuden aineiston arviointi

Ennen uuden lähteen käyttöönottoa tarkista oikeudet, peitto, ajoitus ja sijaintitarkkuus. Kokeile oikeaa karttakuvaa tai kohdekyselyä sovelluksen koordinaatistossa (EPSG:3067). Varmista, että lisäaineiston saa käyttöön suoraan lähdepalvelusta ja että se latautuu vasta käyttäjän valitessa tason.
