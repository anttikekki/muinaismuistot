import { MuinaisjaannosTyyppi } from "../museovirasto.types"

const baseUrl = "https://akp.nba.fi"
const categoryUrl = `${baseUrl}/wiki;luokka;`
const categories = {
  transport: `${categoryUrl}liikenne_ja_tiedonkulku`,
  housing: `${categoryUrl}asuminen_ja_oleskelu`,
  burial: `${categoryUrl}hautaaminen`,
  religion: `${categoryUrl}uskonnon_harjoittaminen`,
  defence: `${categoryUrl}puolustus_ja_sodank%C3%A4ynti`,
  livelihoods: `${categoryUrl}elinkeinot`,
  industry: `${categoryUrl}teollisuus`,
  other: `${baseUrl}/muut`
}

const typeLinks = new Map<MuinaisjaannosTyyppi, string>([
  [MuinaisjaannosTyyppi.alustenHylyt, categories.transport],
  [MuinaisjaannosTyyppi.kulkuväylät, categories.transport],
  [MuinaisjaannosTyyppi.asuinpaikat, categories.housing],
  [MuinaisjaannosTyyppi.hautapaikat, categories.burial],
  [MuinaisjaannosTyyppi.kirkkorakenteet, categories.religion],
  [MuinaisjaannosTyyppi.kulttiJaTarinapaikat, categories.religion],
  [MuinaisjaannosTyyppi.puolustusvarustukset, categories.defence],
  [MuinaisjaannosTyyppi.raakaAineenHankintapaikat, categories.livelihoods],
  [MuinaisjaannosTyyppi.työJaValmistuspaikat, categories.livelihoods],
  [MuinaisjaannosTyyppi.tapahtumapaikat, categories.other],
  [MuinaisjaannosTyyppi.taideMuistomerkit, categories.other],
  [MuinaisjaannosTyyppi.teollisuuskohteet, categories.industry]
])

export const getArkeologisenKulttuuriperinnonOpasLinkForType = (
  type: MuinaisjaannosTyyppi
): string | undefined => {
  return typeLinks.get(type)
}

const ahvenanmaaTypeLinks = new Map<string, string>([
  ["Agrara lämningar", categories.livelihoods],
  ["Maanviljelyjäännökset", categories.livelihoods],
  ["Bebyggelselämningar", categories.housing],
  ["Asutusjäännökset", categories.housing],
  ["Befästningsanläggningar", categories.defence],
  ["Puolustusvarustukset", categories.defence],
  ["Boplatser", categories.housing],
  ["Asuinpaikat", categories.housing],
  ["Gravar", categories.burial],
  ["Hautapaikat", categories.burial],
  ["Industriell-/produktionsplatser", categories.industry],
  ["Teollisuus- ja valmistuspaikat", categories.industry],
  ["Jakt och fångst", categories.livelihoods],
  ["Metsästys- ja pyyntijäännökset", categories.livelihoods],
  ["Kommunikations-/maritima lämningar", categories.transport],
  ["Liikenne ja merellinen kulttuuriperintö", categories.transport],
  ["Kult, offer och folktro", categories.religion],
  ["Kultti-, uhri- ja tarinapaikat", categories.religion],
  ["Ristningar och minnesmärken", categories.other],
  ["Hakkaukset ja muistomerkit", categories.other]
])

export const getArkeologisenKulttuuriperinnonOpasLinkForAhvenanmaaType = (
  type?: string
): string | undefined => {
  return type ? ahvenanmaaTypeLinks.get(type) : undefined
}

function articleLink(article?: string): string | undefined {
  return article ? `${baseUrl}/wiki;${encodeURI(article)}` : undefined
}

const subtypeArticles = new Map<string, string>([
  ["aallonmurtajat", "satama"],
  ["asumuspainanteet", "asumuspainanne"],
  ["eräsijat", "eräsija"],
  ["haaksirikkopaikat", "hylky"],
  ["hakkaukset", "kalliohakkaus"],
  ["hangakset", "pyyntikuoppa"],
  ["hautakummut", "hautakumpu"],
  ["hautaröykkiöt", "hautaröykkiö"],
  ["hautasaaret", "hautasaari"],
  ["hautausmaat", "hautausmaa"],
  ["hiilimiilut", "hiilimiilu"],
  ["hylyt (metalli)", "hylky"],
  ["hylyt (puu)", "hylky"],
  ["höyrysahat", "höyrysaha"],
  ["jatulintarhat", "jatulintarha"],
  ["jätinkirkot", "jätinkirkko"],
  ["kaiverrukset", "kalliohakkaus"],
  ["kaivokset", "kaivos"],
  ["kaivot", "kaivo"],
  ["kalastuspaikat", "kalastuspaikka"],
  ["kalkkiuunit", "kalkkiuuni"],
  ["kalliomaalaukset", "kalliomaalaus"],
  ["kalliopiirrokset", "kalliohakkaus"],
  ["kanavat", "kanava"],
  ["kapulatiet", "tie"],
  ["karsikkopaikat", "karsikko"],
  ["kartanot", "kartano"],
  ["kaskiröykkiöt", "viljelyröykkiö"],
  ["kaupungit", "kaupunki"],
  ["kellarit", "kellari"],
  ["kellotapulinpaikat", "kirkko"],
  ["kentät (gieddi)", "kenttä"],
  ["kestikievarit", "tie"],
  ["kesähaudat", "hautasaari"],
  ["kiinnitysrenkaat", "satama"],
  ["kirkkohaudat", "kirkkohauta"],
  ["kirkkomaat", "kirkkomaa"],
  ["kirkonpaikat", "kirkko"],
  ["kirkonrauniot", "kirkko"],
  ["kiukaat", "kiuas"],
  ["kiviaidat", "kiviaita"],
  ["kivilatomukset", "hautalatomus"],
  ["kivilinnat", "keskiaikainen-linna"],
  ["kodanpohjat", "kotasija"],
  ["kompassiruusut", "kivikompassi"],
  ["kullanhuuhdonnan jäännökset", "kullanhuuhdontapaikka"],
  ["kummelit", "merimerkki"],
  ["kuninkaankartanot", "kuninkaankartano"],
  ["kuppikivet", "kuppikivi"],
  ["kylänpaikat", "kylänpaikka"],
  ["käräjäpaikat", "käräjäympyrä"],
  ["laiturit", "satama"],
  ["laivalatomukset", "laivalatomus"],
  ["laivanrakennuspaikat", "laivanrakennuspaikka"],
  ["lapinpadot", "kalastusrakenne"],
  ["lapinrauniot", "lapinraunio"],
  ["lasitehtaat", "lasitehdas"],
  ["liesikiveykset", "tulisija"],
  ["liesilatomukset (árran)", "liesilatomus"],
  ["linnakkeet", "linnake-1500-ja-1600-luku"],
  ["linnamalmit", "keskiaikainen-linna"],
  ["linnat", "keskiaikainen-linna"],
  ["linnavuoret", "muinaislinna"],
  ["linnoitukset", "bastionilinnoitus"],
  ["louhokset", "louhos"],
  // TODO: Luonnonmuodostumille sopisi luola (1000008403). Nykyinen linkki koskee puolustusvarustuksia (1000007754).
  ["luolat", "louhittu-luola"],
  ["luostarinpaikat", "luostari"],
  ["lähteet", "uhrilähde"],
  ["maanmittauspisteet", "kalliohakkaus"],
  ["majakat", "merimerkki"],
  ["manufaktuurit", "rautaruukki"],
  ["markkinapaikat", "markkinapaikka"],
  ["masuunit", "masuuni"],
  ["merimerkit", "merimerkki"],
  ["merkkikivet", "karsikko"],
  ["merkkipuut", "karsikko"],
  ["miekanhiontakivet", "miekanhiontakivi"],
  ["muinaislinnat", "muinaislinna"],
  ["muinaispellot", "muinaispelto"],
  ["muistomerkit", "muistomerkki"],
  ["muistopaikat", "karsikko"],
  ["mäkituvat", "mäkitupa"],
  ["nauriskuopat", "nauriskuoppa"],
  ["optiset lennätinasemat", "optinen-lennätinasema"],
  ["ortodoksikalmistot", "kyläkalmisto"],
  ["painolastipaikat", "satama"],
  ["pajat", "paja"],
  ["palokuoppahaudat", "palokuoppahauta"],
  ["panssariesteet", "panssarieste"],
  ["paperitehtaat", "paperitehdas"],
  ["pappilat", "pappila"],
  ["piilopirtit", "piilopirtti"],
  ["piiskauspetäjät", "rangaistuspaikka"],
  ["pikiruukit", "pikiruukki"],
  ["pitkospuut", "tie"],
  ["polttokenttäkalmistot", "polttokenttäkalmisto"],
  ["polut", "polku"],
  ["poroaidat", "poroerotuspaikka"],
  ["puistot", "puutarha"],
  ["purnut", "purnu"],
  ["puutarhat", "puutarha"],
  ["pyyntikuopat", "pyyntikuoppa"],
  ["pyyntitukikohdat", "tomtning"],
  ["rajamerkit", "rajamerkki"],
  ["rakkakuopat", "rakkakuoppa"],
  ["rangaistuspaikat", "rangaistuspaikka"],
  ["ratapohjat", "rautatie"],
  ["raudanvalmistuspaikat", "paja"],
  ["rautaruukit", "rautaruukki"],
  ["ristikivet", "karsikko"],
  ["ruuhet", "hylky"],
  ["ruumiskalmistot", "ruumishauta"],
  ["ruttohautausmaat", "ruumishauta"],
  ["ryssänuunit", "kiviuuni"],
  ["röykkiöt", "hautaröykkiö"],
  ["salpietarikeittimöt", "salpietarikeittimö"],
  ["satamat", "satama"],
  ["seidat", "seita"],
  ["sillanpaikat", "silta"],
  ["sillat", "silta"],
  ["sotilasleirit", "sotilasleiri"],
  ["suojahuoneet", "suojahuone"],
  ["taistelukaivannot", "taisteluhauta"],
  ["taistelupaikat", "taistelupaikka"],
  ["talonpohjat", "talonpohja"],
  ["tarhakalmistot", "tarha"],
  ["tarinapaikat", "tarinapaikka"],
  ["telakat", "laivanrakennuspaikka"],
  ["tervahaudat", "tervahauta"],
  ["tienpohjat", "tie"],
  ["tiilenpolttouunit", "tiilenpolttouuni"],
  ["tiilitehtaat", "tiilitehdas"],
  ["tomtning-jäännökset", "tomtning"],
  ["torpat", "torppa"],
  ["tsasounanpaikat", "kirkko"],
  ["tulisijat", "tulisija"],
  ["tupasijat", "tupasija"],
  ["tuulimyllyt", "tuulimylly"],
  ["tykkiasemat", "tykkiasema"],
  ["tykkitiet", "tie"],
  ["tähystysasemat", "tähystysasema"],
  ["uhrikivet", "uhrikivi"],
  ["uhrilehdot", "tarinapaikka"],
  ["uhripuut", "uhripuu"],
  ["uunit", "uuni"],
  ["valkamat", "satama"],
  ["vallihaudat", "vallihauta"],
  ["valonheitinasemat", "valonheitinasema"],
  ["veneenvetopaikat", "kanava"],
  ["vesimyllyt", "vesimylly"],
  ["vesisahat", "vesisaha"],
  ["viljelyröykkiöt", "viljelyröykkiö"],
  ["virstanpylväät", "tie"],
  ["yhdyshaudat", "yhdyshauta"]
])

export const getArkeologisenKulttuuriperinnonOpasLinkForSubType = (
  subtype: string
): string | undefined => {
  return articleLink(subtypeArticles.get(subtype))
}

const ahvenanmaaSubtypeArticles = new Map<string, string>([
  ["artilleriställning", "tykkiasema"], // tykkiasema
  ["avrättningsplats", "rangaistuspaikka"], // teloituspaikka
  ["befästning", "kestolinnoite"], // linnoitus
  ["begravningsplats", "hautausmaa"], // hautausmaa
  ["bevakning/signalering", "tähystysasema"], // tähystys/viestintä
  ["boplats", "kivikautinen-asuinpaikka"], // asuinpaikka
  ["brokista", "hirsiarkku"], // kiviarkku
  ["brott/täkt", "louhos"], // louhos/kaivanto
  ["brunn/kallkälla", "kaivo"], // kaivo/lähde
  ["bytomt/gårdstomt", "kylänpaikka"], // kylänpaikka/tilanpaikka
  ["domarring", "käräjäympyrä"], // käräjäkivet
  ["flygstation", "lentokenttä"], // lentoasema
  ["fornborg", "muinaislinna"], // muinaislinna
  ["fossil åker", "muinaispelto"], // muinaispelto
  ["fältbefästning", "kenttälinnoitteet"], // kenttälinnoitus
  ["fångstgrop", "pyyntikuoppa"], // pyyntikuoppa
  ["förtöjningsanordning", "satama"], // kiinnityslaite
  ["förvaringsanläggning", "rakkakuoppa"], // säilytyskuoppa
  ["grav", "ruumishauta"], // hautapaikka
  ["gravhög", "hautakumpu"], // hautakumpu
  ["gravröse", "hautaröykkiö"], // hautaröykkiö
  ["gruvlämning", "kaivos"], // kaivos
  ["gränsmärke", "rajamerkki"], // rajamerkki
  ["hamnanläggning", "satama"], // satamat
  ["husgrund", "talonpohja"], // rakennusjäännös
  ["hägnad", "kiviaita"], // aita
  ["höggravfält", "hautakumpu"], // kumpukalmisto
  ["industrilämning", "luokka;teollisuus"], // teollisuuskohde
  ["kastalgrund", "keskiaikainen-linna"], // kastelli
  ["kyrka/kapell", "kirkko"], // kirkko/kappeli
  ["labyrint", "jatulintarha"], // jatulintarha
  ["minnesmärke", "muistomerkki"], // muistomerkki
  ["offerplats", "uhrikivi"], // uhripaikka
  ["ristning", "kalliohakkaus"], // kalliohakkaus
  ["röjningsröse", "viljelyröykkiö"], // peltoröykkiö
  ["rösegravfält", "hautaröykkiö"], // röykkiökalmisto
  ["sjömärke", "merimerkki"], // merimerkki
  ["skeppssättning", "laivalatomus"], // laivalatomus
  ["skärvstenshög", "pronssikautinen-asuinpaikka"], // palokiviröykkiö
  ["slott", "keskiaikainen-linna"], // linna
  ["stenkompass", "kivikompassi"], // kompassiruusu
  ["stenugn", "kiviuuni"], // kiviuuni
  ["tomtning", "tomtning"], // tomtning-jäännös
  ["traditionsplats", "tarinapaikka"], // tarinapaikka
  ["transport/förråd", "kestolinnoite"], // kuljetus/säilytys
  ["varv", "laivanrakennuspaikka"], // laivanrakennuspaikka
  ["väglämning", "tie"] // tiejäännös
])

export const getArkeologisenKulttuuriperinnonOpasLinkForAhvenanmaaSubType = (
  subtype?: string | null
): string | undefined => {
  return subtype
    ? articleLink(ahvenanmaaSubtypeArticles.get(subtype))
    : undefined
}
