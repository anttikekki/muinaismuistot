import { Trans } from "react-i18next"

// The same publisher may have separate dataset pages for different panels.
const uusimaa =
  "https://uudenmaanliitto.fi/tietoa-uudestamaasta/kartat-ja-paikkatieto/"
const sourcePages: Record<string, string> = {
  ahvenanmaa: "https://www.kartor.ax/datasets",
  alandHeritage:
    "https://www.arcgis.com/home/item.html?id=6899f00690e848708e38f1eb6289bed6",
  esku: "https://www.esku.fi/",
  espoo: "https://hri.fi/data/fi/dataset/espoon-ja-kauniaisten-ortoilmakuvat",
  etelaKarjala:
    "https://liitto.ekarjala.fi/maakuntasuunnittelu/luonto-ja-ymparisto/kulttuuriymparisto/",
  etelaPohjanmaa: "https://epliitto.fi/kulttuuriympariston-teemakartta/",
  fortifications:
    "https://hri.fi/data/fi/dataset/helsingin-ensimmaisen-maailmansodan-aikaiset-maalinnoitukset",
  gtk: "https://www.gtk.fi/palvelut/aineistot-ja-verkkopalvelut/rajapintapalvelut/maapera-karttatasot-wms-rajapinnassa/",
  helsinkiBuildings: "https://hri.fi/data/fi/dataset/helsinkilaisten-rakennusten-historiatietoja",
  helsinki: "https://hri.fi/data/fi/dataset/helsingin-historialliset-kartat",
  kainuu:
    "https://avoindata.suomi.fi/data/fi/dataset/kainuun-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa-hame",
  kantaHame:
    "https://hameenliitto.fi/aineistopankki/selvitykset/maakunnallisesti-arvokkaat-rakennetut-kulttuuriymparistot-2019/",
  keskiPohjanmaa:
    "https://avoindata.suomi.fi/data/fi/dataset/keski-pohjanmaan-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa",
  kioski:
    "https://www.jyvaskyla.fi/keskisuomenmuseo/alueellinen-vastuumuseo/rakennettu-kulttuuriymparisto/keski-suomen-museo-tutkii-ja-tallentaa",
  kymenlaakso:
    "https://www.kymenlaakso.fi/aluesuunnittelu/maakuntakaava/selvitykset-mkk",
  lappi:
    "https://avoindata.suomi.fi/data/fi/dataset/lapin-maakuntakaavayhdistelma-yhtenaisessa-tietomallissa-hame",
  lounaistieto: "https://www.lounaistieto.fi/",
  maannousuInfo: "https://maannousu.info/",
  maisemanMuisti: "./maisemanmuisti/",
  mip: "https://avoindata.suomi.fi/data/fi/dataset/varsinais-suomen-rakennusinventointi",
  mml: "https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/aineistot-ja-rajapinnat/tuotekuvaukset",
  models: "./3d/",
  museovirasto:
    "https://www.museovirasto.fi/fi/palvelut-ja-ohjeet/tietojarjestelmat/kulttuuriympariston-tietojarjestelmat/kulttuuriympaeristoen-paikkatietoaineistot",
  oldMaps: "https://www.maanmittauslaitos.fi/suomenvanhatkartat",
  paijatHame:
    "https://storymaps.arcgis.com/stories/b59f4cb90f8149c08d1a103ff47a44b5",
  parishes1938: "https://etsin.fairdata.fi/dataset/657cb245-38de-4296-99f4-109742b9b180",
  pirkanmaa:
    "https://avoindata.suomi.fi/data/fi/dataset/pirkanmaan-maakunnallisesti-arvokkaat-rakennetut-kulttuuriymparistot-2016",
  pohjanmaa:
    "https://www.arcgis.com/home/item.html?id=dedcb3e213ae4d4b9a814cff33e2bda6",
  pohjoisKarjala: "https://www.pohjois-karjala.fi/vaihekaava1/",
  pohjoisPohjanmaa:
    "https://www.pohjois-pohjanmaa.fi/kehittaminen/maakuntakaava/2-vaihemaakuntakaava-lainvoimainen/",
  pohjoisSavo:
    "https://www.pohjois-savo.fi/maakuntakaavat-ja-liikenne/voimassa-olevat-maakuntakaavat/maakuntakaava-2040-2.-vaihe.html",
  turku: "https://www.turku.fi/tietoa-turusta/kartat-ja-paikkatieto",
  uusimaa,
  uusimaaHeritage: uusimaa,
  vantaa: "https://hri.fi/data/fi/dataset/vantaan-historialliset-kartat",
  viabundus:
    "https://www.landesgeschichte.uni-goettingen.de/handelsstrassen/info.php?lang=fin"
}

export const externalLink = <a target="_blank" rel="noreferrer" />

const sharedAttributions: Record<string, string> = {
  oldMaps: "mml",
  fortifications: "helsinki"
}

export function SourceAttribution({ source }: { source: string }) {
  return (
    <Trans
      i18nKey={`mapAttribution.sources.${sharedAttributions[source] ?? source}`}
      components={{
        a: externalLink,
        publisher: (
          <a href={sourcePages[source]} target="_blank" rel="noreferrer" />
        )
      }}
    />
  )
}
