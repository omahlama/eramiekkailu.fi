# Instagram-julkaisut sivustolle

Sivusto näyttää seuran Instagram-julkaisut ilman kolmannen osapuolen widgettiä.
GitHub Action (`.github/workflows/instagram-sync.yml`) hakee julkaisut kerran
päivässä Instagramin virallisesta rajapinnasta, tallentaa kuvat hakemistoon
`img/insta/` ja tiedot tiedostoon `_data/instagram.yml`. Uusi commit käynnistää
GitHub Pagesin päivityksen.

## Aiheet ohjaavat julkaisut sivuille

Julkaisu saa aihetagin, jos kuvatekstissä on hashtag tai jokin avainsanoista
(`scripts/instagram-common.mjs`):

| Aihetagi      | Avainsanoja                          | Näkyy sivulla                     |
|---------------|--------------------------------------|-----------------------------------|
| `eraalkeet`   | alkeis-, avoimet ovet, aloittelija   | Alkeiskurssit                     |
| `erayritys`   | polttarit, yritys, työporukka, tyky  | Yritys- ja kaveriryhmät           |
| `eratreenit`  | treenit, harjoitukset                | Yritys- ja kaveriryhmät (toissijainen) |
| `erakisat`    | kisa, kilpailu, mitali               | (ei vielä käytössä)               |
| (mikä tahansa) |                                     | Etusivun "Salilta"-osio, uusimmat ensin |

Jos sopivia julkaisuja on liian vähän, sivu täyttää paikat uusimmilla julkaisuilla.
Hashtagilla (esim. `#erayritys`) julkaisun voi ohjata sivulle, vaikka avainsanaa ei olisi.

## Julkaisun piilottaminen

Lisää julkaisun tunnus (osoitteen `instagram.com/p/<tunnus>/` loppuosa) tiedostoon
`_data/instagram_piilotetut.yml`. Piilotus säilyy, vaikka julkaisut haetaan uudelleen.

## Tuonti Instaloader-viennistä

Ennen API-tunnusta julkaisut voi tuoda Instaloaderilla ladatusta hakemistosta:

```sh
node scripts/instagram-import.mjs ~/code/personal/instagram-pictures/tapanilanerafencing
```

Tuonti ottaa 24 uusinta julkaisua ja tarvittaessa vanhempia alkeiskurssi- ja
yritysryhmäjulkaisuja (enintään 3 vuotta vanhoja). Kun API-synkronointi otetaan
käyttöön, se korvaa tuodut julkaisut.

## Käyttöönotto (kerran)

Meta muuttaa kehittäjäportaalia usein, joten tarkista vaiheet ajantasaisista
ohjeista: <https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login>.
Vanha Instagram Basic Display API suljettiin joulukuussa 2024, eikä sitä voi käyttää.

1. Muuta @tapanilanerafencing **ammattilaistiliksi** (Business tai Creator):
   Instagram-sovellus → Asetukset → Tilin tyyppi ja työkalut.
2. Luo sovellus osoitteessa <https://developers.facebook.com/apps>
   (tyyppi Business) ja lisää siihen tuote **Instagram** →
   *API setup with Instagram login*.
3. Lisää seuran Instagram-tili sovelluksen testaajaksi (Roles → Instagram testers)
   ja hyväksy kutsu Instagramissa. Omien julkaisujen lukemiseen sovellusta ei
   tarvitse lähettää Metan tarkistukseen.
4. Luo sovelluksen asetuksista tilille **pitkäikäinen access token**
   (oikeus `instagram_business_basic`).
5. Lisää GitHubissa repositorion asetuksiin (Settings → Secrets and variables → Actions):
   - `IG_ACCESS_TOKEN`: edellisen kohdan token
   - `GH_PAT`: fine-grained personal access token tähän repositorioon, oikeus
     *Secrets: Read and write*. Tällä Action uusii Instagram-tokenin kuukausittain,
     jottei se vanhene 60 päivän jälkeen.
6. Käynnistä Actions-välilehdeltä **Instagram sync → Run workflow** ja tarkista,
   että `_data/instagram.yml` päivittyi.

## Ajo omalla koneella

```sh
IG_ACCESS_TOKEN=... node scripts/instagram-sync.mjs
bundle exec jekyll serve
```

## Prototyypin jakaminen

```sh
ruby scripts/build-prototype.rb _prototype
```

Rakentaa sivuston prototyyppitilassa (keltainen palkki, ilmoittautumistilan
vaihdin, ei seurantakoodeja) ja muuttaa linkit suhteellisiksi, jolloin
`_prototype/index.html` toimii ilman palvelinta.
