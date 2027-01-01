# Muinaismuistot.info – käytössä olevat aineistot ja rajapinnat

Tilanne 1.1.2027. Luettelo kattaa asetuksista valittavat aineistot, myös oletuksena suljetut. Nykyiset lähteet on koottu sovelluksen asetuksista, karttatasojen toteutuksista ja lähdemerkinnöistä.

**Käytössä** · [Pohjakartat](#pohjakartat) · [Muinaisjäännökset](#muinaisjäännökset-ja-kulttuuriperintö) · [19 maakuntaa](#rakennusperintö-ja-kulttuuriympäristöt) · [Vanhat kartat](#historialliset-kartat-ja-ilmakuvat) · [Asutus ja maankäyttö](#historiallinen-asutus-ja-maankäyttö) · [Maannousu ja maaperä](#maannousu-muinaisrannat-ja-maaperä)

[Mahdolliset ja hylätyt aineistot perusteluineen](AINEISTOEHDOKKAAT.md)

Aineiston nimi vie lähdesivulle. Palvelimen nimi kertoo, mistä sovellus hakee tiedot. WMS ja WMTS tuottavat karttakuvia, WFS palauttaa kohteita. ArcGIS-tasojen linkit osoittavat palveluun tai numeroituun alatasoon. Sovelluksen kartan koordinaatisto on ETRS-TM35FIN (`EPSG:3067`).

Lisenssit perustuvat sivustolla ilmoitettuihin tietoihin. **Ei ilmoitettu** tarkoittaa, ettei aineistolle ole dokumentoitu erillistä lisenssiä. Julkinen rajapinta ei yksin osoita jatkokäyttöoikeutta. Kuvien, raporttien ja muiden linkitettyjen sisältöjen ehdot voivat poiketa paikkatietojen ehdoista. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi) edellyttää lähteen ja muutosten mainitsemista. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fi) edellyttää lisäksi jaettavien muunnelmien lisensointia samoin ehdoin.

## Pohjakartat

| Aineisto ja lähde | Rajapinta ja palvelin | Sisältö ja huomautukset | Lisenssi |
|---|---|---|---|
| [Maanmittauslaitos](https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/aineistot-ja-rajapinnat/tuotekuvaukset) | [WMTS](https://avoin-karttakuva.maanmittauslaitos.fi/avoin/wmts?) · [Palvelukuvaus](https://avoin-karttakuva.maanmittauslaitos.fi/avoin/wmts/1.0.0/WMTSCapabilities.xml)<br>avoin-karttakuva.maanmittauslaitos.fi | Taustakartta, maastokartta ja ortokuva. Kuvakutsut vaativat MML:n API-avaimen. | CC BY 4.0 |
| [MML / CSC Paituli](https://paituli.csc.fi/webservices.html) | WMTS<br>[paituli.csc.fi](https://paituli.csc.fi/geoserver/paituli/gwc/service/wmts?request=GetCapabilities&service=WMTS) | Korkeusmalli 25 m (2000) | CC BY 4.0 |

## Muinaisjäännökset ja kulttuuriperintö

| Aineisto ja lähde | Rajapinta ja palvelin | Sisältö ja huomautukset | Lisenssi |
|---|---|---|---|
| [Museoviraston rekisterit](https://www.museovirasto.fi/fi/palvelut-ja-ohjeet/tietojarjestelmat/kulttuuriympariston-tietojarjestelmat/kulttuuriympaeristoen-paikkatietoaineistot) | [PMTiles · muinaismuistot.info](https://muinaismuistot.info/api/museovirasto/pmtiles)<br>[WMS/WFS · geoserver.museovirasto.fi](https://geoserver.museovirasto.fi/geoserver/ows) | Päivittäinen [GeoPackage-tuonti (mverkkodatashare.blob.core.windows.net)](https://mverkkodatashare.blob.core.windows.net/share/tutkija.zip). [Aineiston päiväys](https://muinaismuistot.info/api/museovirasto/meta). | CC BY 4.0 |
| [Ahvenanmaan maakuntahallitus](https://www.kartor.ax/datasets) | [ArcGIS MapServer · kartor.regeringen.ax](https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/Fornminnen/MapServer)<br>[Tyyppi ja ajoitus · opendata.arcgis.com](https://opendata.arcgis.com/datasets/4fa828b46a0740b18960cf3e91d35431_2.geojson) | Muinaisjäännökset maalla ja merellä. | CC BY 4.0 |
| [Maiseman muisti](https://muinaismuistot.info/maisemanmuisti/) | GeoJSON<br>[muinaismuistot.info](https://muinaismuistot.info/maisemanmuisti/maisemanmuisti.json) | Paikallinen kohdeluettelo, kirjan painos 2001. | © Museovirasto. Lupaa pyydetty, vahvistusta ei kirjattu. |
| [Kulttuuriperinnön 3D-mallit](https://muinaismuistot.info/3d/) | GeoJSON<br>[muinaismuistot.info](https://muinaismuistot.info/3d/3d.json) | Paikallinen hakemisto yhdistää karttakohteet Sketchfab-malleihin. | Mallikohtainen |
| [Helsingin maalinnoitukset 1914–1918](https://hri.fi/data/fi/dataset/helsingin-ensimmaisen-maailmansodan-aikaiset-maalinnoitukset) | WMS<br>[kartta.hel.fi](https://kartta.hel.fi/ws/geoserver/avoindata/wms) | Linnoitusyksiköt, kohteet, rajaukset ja karttatekstit. | CC BY 4.0 |

### Museoviraston aineistot

- Arkeologiaan kuuluvat muinaisjäännökset ja niiden alakohteet, mahdolliset ja poistetut kiinteät muinaisjäännökset, löytöpaikat, havaintokohteet, luonnonmuodostumat ja muut kohteet.
- Mukana ovat myös suojellut rakennukset, maailmanperintökohteet, muut kulttuuriperintökohteet, valtakunnallisesti merkittävät rakennetut kulttuuriympäristöt (RKY) ja valtakunnallisesti merkittävät arkeologiset kohteet (VARK).

Kartta, haku ja kohdetiedot perustuvat samaan [aineistoputkeen](infra/museovirasto-map-data/README.md). Kartan oletus on PMTiles. WMS ja WFS ovat varavaihtoehtoja.

## Rakennusperintö ja kulttuuriympäristöt

Maakunnan nimi vie lähdekuvaukseen. Sisältö-sarakkeen linkit vievät rajapintoihin. Selvitysvuosi kertoo aineiston iän, vaikka sovellus hakee tiedot suoraan palvelusta.

| Maakunta | Rajapinta ja palvelin | Sisältö | Lähde, ajankohta ja rajaukset | Lisenssi |
|---|---|---|---|---|
| [Ahvenanmaa](https://www.arcgis.com/home/item.html?id=6899f00690e848708e38f1eb6289bed6) | ArcGIS REST<br>kartor.regeringen.ax | [Rakennusmuistomerkit](https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/ByggnadsarvKulturmiljo/MapServer/2)<br>[Kirkolliset rakennukset](https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/ByggnadsarvKulturmiljo/MapServer/3)<br>[Kulttuuriympäristöt](https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/ByggnadsarvKulturmiljo/MapServer/4)<br>[Maakunnallisesti merkittävät maisema-alueet](https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/ByggnadsarvKulturmiljo/MapServer/5) | Ahvenanmaan maakuntahallitus. Arkeologia on erillinen palvelu. | CC BY 4.0 |
| [Etelä-Karjala](https://liitto.ekarjala.fi/maakuntasuunnittelu/luonto-ja-ymparisto/kulttuuriymparisto/) | ArcGIS REST<br>services-eu1.arcgis.com | [Maakunnallisesti merkittävät kohteet](https://services-eu1.arcgis.com/SQ1Ia83RjrWo1L7w/arcgis/rest/services/EKMK20240LuonnosAGOLIIN_12_2026/FeatureServer/2)<br>[Historialliset tiet](https://services-eu1.arcgis.com/SQ1Ia83RjrWo1L7w/arcgis/rest/services/EKMK20240LuonnosAGOLIIN_12_2026/FeatureServer/4)<br>[Maakunnallisesti merkittävät alueet](https://services-eu1.arcgis.com/SQ1Ia83RjrWo1L7w/arcgis/rest/services/EKMK20240LuonnosAGOLIIN_12_2026/FeatureServer/3) | Maakuntakaavan 2040 luonnos. Täydennys 2022–2024, PDF-linkit vuoden 2008 selvitykseen. | Ei ilmoitettu |
| [Etelä-Pohjanmaa](https://epliitto.fi/kulttuuriympariston-teemakartta/) | ArcGIS REST<br>services-eu1.arcgis.com | [Kohteet](https://services-eu1.arcgis.com/xM2WJiK1dblL5hkv/arcgis/rest/services/MKY_piste/FeatureServer/0)<br>[Historialliset tiet](https://services-eu1.arcgis.com/xM2WJiK1dblL5hkv/arcgis/rest/services/MKY_viiva/FeatureServer/0)<br>[Alueet](https://services-eu1.arcgis.com/xM2WJiK1dblL5hkv/arcgis/rest/services/MKY_ALUE2/FeatureServer/0) | Etelä-Pohjanmaan liitto. Myös valokuvien ehdot avoinna. | Ei ilmoitettu |
| [Etelä-Savo](https://www.esku.fi/) | WFS<br>geoserver.museovirasto.fi | [Inventoidut kohteet, inventoidut alueet](https://geoserver.museovirasto.fi/geoserver/ows) | Etelä-Savon kulttuuriperintötietokanta. Museovirasto välittää tiedot. Kohdekortit [Etelä-Savon rekisterissä](https://www.esku.fi/). | Oma lisenssi puuttuu¹ |
| [Kainuu](https://avoindata.suomi.fi/data/fi/dataset/kainuun-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa-hame) | WFS<br>geoserver.lounaistieto.fi | [Maakunnallisesti arvokkaat kulttuurihistorialliset kohteet](https://geoserver.lounaistieto.fi/geoserver/hame_kainuu/ows) | Kainuun liitto / Lounaistieto. Täydennyksiä vuoden 2018 selvityksestä. | CC BY 4.0 |
| [Kanta-Häme](https://hameenliitto.fi/aineistopankki/selvitykset/maakunnallisesti-arvokkaat-rakennetut-kulttuuriymparistot-2019/) | ArcGIS REST<br>services3.arcgis.com | [Kohteet](https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services/KH_MRKY_2019_pisteet/FeatureServer/0)<br>[Historialliset tiet ja museorautatie](https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services/KH_MRKY_2019_viiva/FeatureServer/0)<br>[Alueet](https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services/KH_MRKY_2019_alueet/FeatureServer/0) | Hämeen liitto 2019. Niukat ominaisuustiedot, PDF-linkitys kun osuma löytyy. Käyttöehdoista lähetetty kysely. | Ei ilmoitettu |
| [Keski-Pohjanmaa](https://avoindata.suomi.fi/data/fi/dataset/keski-pohjanmaan-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa) | WFS<br>geoserver.lounaistieto.fi | [Rakennetut kulttuuriympäristöt, kulttuurihistorialliset tiet ja reitit, arvokkaat maisema-alueet](https://geoserver.lounaistieto.fi/geoserver/hame_keski_pohjanmaa/ows) | Keski-Pohjanmaan liitto / Lounaistieto. Vaihekaava 2016, 1:200 000. Sijainnit suuntaa antavia. | CC BY 4.0 |
| [Keski-Suomi](https://www.jyvaskyla.fi/keskisuomenmuseo/alueellinen-vastuumuseo/rakennettu-kulttuuriymparisto/keski-suomen-museo-tutkii-ja-tallentaa) | WFS<br>geoserver.museovirasto.fi | [Inventoidut kohteet, inventoidut alueet](https://geoserver.museovirasto.fi/geoserver/ows) | Keski-Suomen museo. Museovirasto välittää tiedot. | Oma lisenssi puuttuu¹ |
| [Kymenlaakso](https://www.kymenlaakso.fi/aluesuunnittelu/maakuntakaava/selvitykset-mkk) | ArcGIS REST<br>services-eu1.arcgis.com | [Maakunnallisesti merkittävät kohteet](https://services-eu1.arcgis.com/b0Clqcq2fVZuSYp2/arcgis/rest/services/kaava2060_luonnos/FeatureServer/1)<br>[Maakunnallisesti merkittävät alueet](https://services-eu1.arcgis.com/b0Clqcq2fVZuSYp2/arcgis/rest/services/kaava2060_luonnos/FeatureServer/3) | Vaihemaakuntakaavan 2060 luonnos, selvitys 2026. | Ei ilmoitettu |
| [Lappi](https://avoindata.suomi.fi/data/fi/dataset/lapin-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa-hame) | WFS<br>geoserver.lounaistieto.fi | [Rakennusperintö- ja kulttuuriympäristökohteet, historialliset tiet ja reitit, kulttuuriympäristöt ja maisema-alueet](https://geoserver.lounaistieto.fi/geoserver/hame_lappi/ows) | Lapin liitto / Lounaistieto. Eri maakuntakaavoja, sijainnit suuntaa antavia. | CC BY 4.0 |
| [Pirkanmaa](https://avoindata.suomi.fi/data/fi/dataset/pirkanmaan-maakunnallisesti-arvokkaat-rakennetut-kulttuuriymparistot-2016) | ArcGIS REST<br>services-eu1.arcgis.com | [Rakennuskulttuurin ydinalueet kulttuurimaisemissa (2016)](https://services-eu1.arcgis.com/Wd6XGXvnPuLuEzzr/arcgis/rest/services/Rakennuskulttuurin_ydinalueet_kulttuurimaisema_alueilla__Pirkanmaan_liitto_2016_/FeatureServer/7)<br>[Maakunnallisesti arvokkaat kulttuuriympäristöt (2016)](https://services-eu1.arcgis.com/Wd6XGXvnPuLuEzzr/arcgis/rest/services/MKY__Maakunnallisesti_arvokkaat_rakennetut_kulttuuriympäristöt_PL_2016/FeatureServer/9) | Pirkanmaan liitto 2016. Myös [maaseudun kulttuurimaisemat](https://avoindata.suomi.fi/data/fi/dataset/pirkanmaan-maaseudun-kulttuurimaisemat-2016). | CC BY 4.0 |
| [Pohjanmaa](https://www.arcgis.com/home/item.html?id=dedcb3e213ae4d4b9a814cff33e2bda6) | ArcGIS REST<br>services-eu1.arcgis.com | [Rakennetut kulttuuriympäristöt (maakuntakaava 2040)](https://services-eu1.arcgis.com/z24C2b6GIPePq4fS/arcgis/rest/services/Kulturmiljöobjektens_områdesavgränsning/FeatureServer/0) | Pohjanmaan liitto, maakuntakaava 2040. | Ei ilmoitettu |
| [Pohjois-Karjala](https://www.pohjois-karjala.fi/vaihekaava1/) | ArcGIS REST<br>services-eu1.arcgis.com | [Maakunnallisesti merkittävät kohteet](https://services-eu1.arcgis.com/CgK8YL98yyUw8PlU/arcgis/rest/services/Maakuntakaavayhdistelmä/FeatureServer/1)<br>[Maakunnallisesti merkittävät alueet](https://services-eu1.arcgis.com/CgK8YL98yyUw8PlU/arcgis/rest/services/Maakuntakaavayhdistelmä/FeatureServer/3) | Selvitys 2014, kuntien kohdekortit ja Heinäveden kaavaselostus. | Ei ilmoitettu |
| [Pohjois-Pohjanmaa](https://www.pohjois-pohjanmaa.fi/kehittaminen/maakuntakaava/2-vaihemaakuntakaava-lainvoimainen/) | ArcGIS REST<br>services3.arcgis.com | [Historialliset tiet ja rautatiereitit](https://services3.arcgis.com/NqGokVvI0NQ6O9Jf/arcgis/rest/services/Pohjois_Pohjanmaan_maakuntakaava_maiskultymp/FeatureServer/37)<br>[Arvokkaat rakennetut kulttuuriympäristöt](https://services3.arcgis.com/NqGokVvI0NQ6O9Jf/arcgis/rest/services/Pohjois_Pohjanmaan_maakuntakaava_maiskultymp/FeatureServer/36) | Maakuntaliitto ja Ramboll. Inventointi 2015 sekä Vaalan päivitys. | Ei ilmoitettu |
| [Pohjois-Savo](https://www.pohjois-savo.fi/maakuntakaavat-ja-liikenne/voimassa-olevat-maakuntakaavat/maakuntakaava-2040-2.-vaihe.html) | ArcGIS REST<br>www.arcgis.com | [Moderni rakennettu kulttuuriympäristö, ortodoksinen rakennusperintö](https://www.arcgis.com/sharing/rest/content/items/1ad675be10464919867fc9f989b7283e/data?f=json) | Pohjois-Savon liitto. Web Mapin sisäiset kohteet ja kuvaustekstit, koordinaatit EPSG:3857. | Ei ilmoitettu |
| [Päijät-Häme](https://storymaps.arcgis.com/stories/b59f4cb90f8149c08d1a103ff47a44b5) | ArcGIS REST<br>services3.arcgis.com | [Maakunnallisesti merkittävät rakennetut kulttuuriympäristöt (2024)](https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services/Maakunnallisesti_merkittävä_rakennettu_kulttuuriympäristö_PH/FeatureServer/0) | Päijät-Hämeen liitto, Lahden museot ja ProAgria. Kortit 2024, rajaukset 2025. | Ei ilmoitettu |
| [Satakunta](https://avoindata.suomi.fi/data/fi/dataset/satakunnan-rakennusperinto-2005) | WMS ja WFS<br>geoserver.lounaistieto.fi | [Alueet, taajamat ja kohteet](https://geoserver.lounaistieto.fi/geoserver/satakunta/ows) | Satakuntaliitto / Lounaistieto 2005. Kohdelinkit [Y-Pakkiin](https://www.y-pakki.fi/). | CC BY 4.0 |
| [Uusimaa](https://uudenmaanliitto.fi/tietoa-uudestamaasta/kartat-ja-paikkatieto/) | ArcGIS REST<br>kartta.uudenmaanliitto.fi | [Maakunnallisesti arvokkaat kulttuuriympäristöt (2022)](https://kartta.uudenmaanliitto.fi/arcgis/rest/services/AvoimetAineistot/Kulttuuriympäristöt/MapServer/1) | Uudenmaan liitto, selvitys 2022. Maksutta julkiseen käyttöön. | Ei ilmoitettu |
| [Varsinais-Suomi](https://avoindata.suomi.fi/data/fi/dataset/varsinais-suomen-rakennusinventointi) | WFS<br>kartat-mip.turku.fi | [Inventoidut kiinteistöt, inventoidut alueet, arvoalueet](https://kartat-mip.turku.fi/geoserver/ows) | Turun kaupunki / Varsinais-Suomen alueellinen vastuumuseo. Kuvien osoitteet alkavat polulla `https://rest-mip.turku.fi/api/raportti/kuva/`. | CC BY 4.0 |

¹ Museoviraston paikkatietojen yleinen lisenssi on CC BY 4.0. Keski-Suomen ja Etelä-Savon inventointien omia ehtoja ei ole vahvistettu. Etelä-Karjalan, Kymenlaakson ja Pohjois-Karjalan kuntatietojen taustalla ovat Tilastokeskuksen vuoden 2026 kuntarajat (1:1 000 000, CC BY 4.0).

Sovellus näyttää maakuntakaavoista valikoituja kulttuuriperintömerkintöjä. Tarkat [kyselyrajaukset ja Varsinais-Suomen kuntaluettelo](src/map/layer/InventoryLayers.ts) löytyvät lähdekoodista.

## Historialliset kartat ja ilmakuvat

Vuosiväli kuvaa valikoiman ääripäitä. Yksittäisen vuoden kartta voi kattaa vain osan alueesta. Erityisesti MML:n topografisten karttojen peitto vaihtelee lehdittäin. [MML:n kuvaus karttasarjoista (PDF)](https://www.maanmittauslaitos.fi/sites/maanmittauslaitos.fi/files/attachments/2024/04/Vanhatkartat2024_verkkoon.pdf).

| Aineisto ja lähde | Rajapinta ja palvelin | Sisältö ja huomautukset | Lisenssi |
|---|---|---|---|
| [MML / Paituli 1863–2020](https://www.maanmittauslaitos.fi/suomenvanhatkartat) | WMS<br>[paituli.csc.fi](https://paituli.csc.fi/geoserver/paituli/wms) | Yleis-, pitäjä-, taloudelliset ja topografiset kartat sekä maasto- ja peruskartat. | CC BY 4.0 |
| [Turun yliopisto, Kalmberg 1856](https://avoindata.suomi.fi/data/fi/dataset/kalmbergin-kartat-v-1856) | WMS<br>[geoserver.lounaistieto.fi](https://geoserver.lounaistieto.fi/geoserver/vsl_rasterit/ows) | Kalmbergin kartasto Satakunnasta | CC BY 4.0 |
| [Satakuntaliitto](https://avoindata.suomi.fi/data/fi/dataset/satakunnan-senaatin-kartasto) ja [Varsinais-Suomen ELY-keskus](https://avoindata.suomi.fi/data/fi/dataset/varsinais-suomen-senaatin-kartat) | WMS<br>[geoserver.lounaistieto.fi](https://geoserver.lounaistieto.fi/geoserver/senaatinkartat/wms) | Senaatin kartat Satakunnasta noin 1900 ja Varsinais-Suomesta 1886–1914. | CC BY 4.0 |
| [Espoo 1950–1996](https://hri.fi/data/fi/dataset/espoon-ja-kauniaisten-ortoilmakuvat) | WMS<br>[kartat.espoo.fi](https://kartat.espoo.fi/teklaogcweb/WMS.ashx) | Ortokuvat, [kartta 1958](https://hri.fi/data/fi/dataset/espoon-kartta-vuodelta-1958), opaskartat [1973](https://hri.fi/data/fi/dataset/espoon-opaskartta-vuodelta-1973) ja [1976](https://hri.fi/data/fi/dataset/espoon-opaskartta-vuodelta-1976). 1950 © Puolustusvoimien Tiedustelukeskus, 1969 © BLOM. | CC BY 4.0 |
| [Helsinki 1749–1999](https://hri.fi/data/fi/dataset/helsingin-historialliset-kartat) | WMS<br>[kartta.hel.fi](https://kartta.hel.fi/ws/geoserver/avoindata/wms) | Kaupunkikartat, kaavat, [opaskartat](https://hri.fi/data/fi/dataset/helsingin-historialliset-opaskartat) ja [ortokuvat](https://hri.fi/data/fi/dataset/helsingin-ortoilmakuvat). | CC BY 4.0 |
| [Turku 1939–1998](https://www.turku.fi/tietoa-turusta/kartat-ja-paikkatieto) | WMS<br>[turku.asiointi.fi](https://turku.asiointi.fi/TeklaOGCWeb/WMS.ashx) | Osoite-, virasto- ja yleiskaavakartat sekä ilmakuvat. | CC BY 4.0 |
| [Vantaa 1749–1980-luku](https://hri.fi/data/fi/dataset/vantaan-historialliset-kartat) | WMS<br>[gis.vantaa.fi](https://gis.vantaa.fi/geoserver/wms) | Pitäjänkartat 1749 ja 1933, Kuninkaan kartasto, Senaatin kartta, muut kartat ja [ortokuvat](https://hri.fi/data/fi/dataset/vantaan-ortoilmakuvat). | CC BY 4.0 |

### Maanmittauslaitoksen karttasarjat

| Karttasarja | Mittakaava | Vuodet |
|---|---|---|
| Venäläinen topografinen kartta | 1:21 000 | 1871–1919 |
| Venäläinen topografinen kartta | 1:42 000 | 1870–1944, 1920-luku |
| Venäläinen topografinen kartta | 1:84 000 | 1916–1917 |
| Yleiskartta | 1:400 000 | 1863–1879, 1880–1899, 1900–1919, 1920–1939, 1940–1972, 1954–1975, 1983–1992 |
| Yleiskartta | 1:500 000 | 1996, 2000 |
| Pitäjäkartta | 1:20 000 | 1912–1968 |
| Taloudellinen kartta | 1:100 000 | 1911–1970 |
| Maasto-, perus- tai topografinen kartta | 1:100 000 | 1928–1947, 1948–1989 |
| Maasto-, perus- tai topografinen kartta | 1:20 000 | 1924–1948, 1947–1959, 1960–1969, 1970–1979, 1980–1997 |
| Maasto-, perus- tai topografinen kartta | 1:50 000 | 1922–1946, 1964–2006, 2005–2020 |

## Historiallinen asutus ja maankäyttö

| Aineisto ja lähde | Rajapinta ja palvelin | Sisältö ja huomautukset | Lisenssi |
|---|---|---|---|
| [Viabundus 1350–1650](https://www.landesgeschichte.uni-goettingen.de/handelsstrassen/info.php?lang=fin) | GeoJSON<br>[muinaismuistot.info](https://muinaismuistot.info/viabundus/Viabundus-finland.geojson) | Suomen tiet, paikat ja kaupunkirajaukset. Paikallinen, käsin päivitettävä versio 2.1, julkaistu 1.12.2026. | CC BY-SA 4.0 |
| [Satakunnan maantiet](https://avoindata.suomi.fi/data/fi/dataset/satakunnan-maantiet-1900-luvun-alun-senaatinkartassa) ja [rantaviiva](https://avoindata.suomi.fi/data/fi/dataset/satakunnan-rantaviiva-1900-luvun-alun-senaatinkartassa) | WMS<br>[geoserver.lounaistieto.fi](https://geoserver.lounaistieto.fi/geoserver/satakunta/ows) | Satakuntaliitto / Lounaistieto, 1900-luvun alun Senaatin kartoilta. | CC BY 4.0 |
| [Suomen pitäjärajat 1938](https://etsin.fairdata.fi/dataset/657cb245-38de-4296-99f4-109742b9b180) | WFS 1.1.0<br>[paituli.csc.fi](https://paituli.csc.fi/geoserver/paituli/ows) | Kotus / Paituli. Aluerajat ja nimet, mukana luovutettu Karjala. | CC BY 4.0 |
| [Uudenmaan liitto, Kuninkaan kartaston maankäyttöanalyysi 1776–1805](https://uudenmaanliitto.fi/tietoa-uudestamaasta/kartat-ja-paikkatieto/) | ArcGIS MapServer<br>[kartta.uudenmaanliitto.fi](https://kartta.uudenmaanliitto.fi/arcgis/rest/services/AvoimetAineistot/Kuninkaan_kartasto/MapServer) | Historiallisista kartoista tulkitut paikat, tiet ja maankäyttöalueet. Sijainnit ovat suuntaa antavia. | Maksutta julkiseen käyttöön. Erillistä lisenssiä ei ilmoitettu. |
| [Varsinais-Suomen maisemahistoriakartat noin 1800](https://avoindata.suomi.fi/data/fi/dataset/maisemahistoria) | [WMS](https://geoserver.lounaistieto.fi/geoserver/maisemahistoria/ows) · [Peitto (WMS)](https://geoserver.lounaistieto.fi/geoserver/maisema/ows)<br>geoserver.lounaistieto.fi | Alueellinen vastuumuseo ja Varsinais-Suomen liitto / Lounaistieto. Isojakokarttojen maankäyttötulkinta ja aineiston kattavuus. | CC BY 4.0 |

## Maannousu, muinaisrannat ja maaperä

| Aineisto ja lähde | Rajapinta ja palvelin | Sisältö ja huomautukset | Lisenssi |
|---|---|---|---|
| [GTK, maaperä 1:200 000](https://www.gtk.fi/palvelut/aineistot-ja-verkkopalvelut/rajapintapalvelut/maapera-karttatasot-wms-rajapinnassa/) | ArcGIS MapServer<br>[gtkdata.gtk.fi](https://gtkdata.gtk.fi/arcgis/rest/services/Rajapinnat/GTK_Maapera_WMS/MapServer) | Maaperän maalajit | CC BY 4.0 |
| [GTK, muinaisrannat](https://www.gtk.fi/palvelut/aineistot-ja-verkkopalvelut/rajapintapalvelut/maapera-karttatasot-wms-rajapinnassa/) | ArcGIS MapServer<br>[gtkdata.gtk.fi](https://gtkdata.gtk.fi/arcgis/rest/services/Rajapinnat/GTK_Maapera_WMS/MapServer) | Muinaiset rantamuodostumat | [GTK:n peruslisenssi](https://www.gtk.fi/peruslisenssi/), palvelulle erillislupa 15.1.2021. |
| [Maannousu.info](https://maannousu.info/integration) | GeoTIFF [maasto](https://maannousu.info/api/v2/-6000) ja [jäätikkö](https://maannousu.info/api/v2/ice/-9000)<br>maannousu.info | `https://maannousu.info/api/v2/{vuosi}` (−10000…1900) ja `/api/v2/ice/{vuosi}` (−10000…−8250). [Valittavat vuodet](src/common/layers.types.ts) ovat erillisiä aikaleikkeitä. WebGL vaaditaan. | CC BY 4.0 |

## Kohdetietoja täydentävät lähteet

[Finnasta (api.finna.fi)](https://api.finna.fi/api/v1/search) haetaan kuvatulosten lukumäärä muinaisjäännöstunnuksella. [Kyppi](https://www.kyppi.fi/), [RKY](https://www.rky.fi/), [Y-Pakki](https://www.y-pakki.fi/), [ESKU](https://www.esku.fi/) ja maakuntien selvitysraportit täydentävät kohdetietoja. Linkki kohdekortille tai PDF-sivulle riippuu kohteen tunnisteesta ja saatavilla olevista tiedoista. Nämä linkit eivät muodosta erillisiä karttatasoja.

## Luettelon ylläpito

Kun lähde muuttuu, tarkista [asetussivun ryhmät](src/ui/page/settingsPage/SettingsPage.tsx), [tasotunnukset](src/common/layers.types.ts), [palveluosoitteet](src/store/initialSettings.ts), [ArcGIS-tasot](src/common/inventory.ts), [karttatasojen toteutukset](src/map/layer/), [lähdesivut](src/ui/component/SourceAttribution.tsx) ja [lisenssimerkinnät](src/ui/page/settingsPage/component/DatasetInfo.tsx). Päivitä samalla tämän tiedoston päiväys.
