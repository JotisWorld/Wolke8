// ============================================================
//  Pico – alle Texte, Orte und Outfits an einem Ort
// ------------------------------------------------------------
//  Hier kannst du Sätze ändern oder neue ergänzen, ohne den
//  restlichen Code anzufassen.
//
//  Platzhalter in Sätzen:
//    {temp}  -> Temperatur, z. B. "-3"
//
//  Stimmungen: sachlich, humorvoll, sarkastisch, optimistisch,
//  pessimistisch. Pico verrät nie, welche gerade aktiv ist –
//  nur sein Outfit gibt einen Hinweis.
// ============================================================

const PICO = {
  // Die App heißt immer Wolke 8; der Roboter heißt Pico.
  app: {
    name: "Wolke 8",
    figur: "Pico",
  },

  // Startbildschirm: Bei jedem Öffnen wird zufällig ein Claim gezeigt.
  // Unabhängig von der Stimmung, damit nichts verraten wird.
  // Ein Claim (Motto) wird bei jedem Start ausgelost
  claims: [
    "Meteorologisch korrekt. Emotional fragwürdig.",
    "Die Wetter-App mit Haltung.",
    "Quakt Klartext.",
    "Schönreden war gestern.",
    "Was der Himmel heute vorhat.",
    "Irgendwas ist immer.",
    "Wetter ohne Schönfärberei.",
    "Die etwas andere Vorhersage.",
    "Zwischen Sonnenschein und Weltuntergang.",
  ],

  stimmungen: ["sachlich", "humorvoll", "sarkastisch", "optimistisch", "pessimistisch"],

  // ----------------------------------------------------------
  //  Outfits: Pico sieht immer gleich aus (Gesicht, Körper),
  //  nur die Kleidung verrät die Stimmung.
  // ----------------------------------------------------------
  outfits: {
    sachlich: {
      beschreibung: "Eckige Brille, dunkelblaue Krawatte, Klemmbrett, grauer Schirm",
      schirmFarbe: "grau",
    },
    humorvoll: {
      beschreibung: "Propellermütze, gepunktete Fliege, bunt gestreifter Schirm",
      schirmFarbe: "bunt",
    },
    sarkastisch: {
      beschreibung: "Sonnenbrille, Kappe rückwärts, Kaugummiblase, schwarzer Schirm",
      schirmFarbe: "schwarz",
    },
    optimistisch: {
      beschreibung: "Sonnenhut mit Blume, Blumenkette, gelber Schirm",
      schirmFarbe: "gelb",
    },
    pessimistisch: {
      beschreibung: "Dicker Wollschal, Pudelmütze, Gummistiefel, eigene kleine Regenwolke, löchriger Schirm",
      schirmFarbe: "dunkelgrau",
    },
  },

  // ----------------------------------------------------------
  //  Dialoge je Situation und Stimmung
  // ----------------------------------------------------------
  begruessung: {
    sachlich: "Guten Tag. Ich bin Pico. Ich liefere Wetterdaten.",
    humorvoll: "Hallo! Ich bin Pico, halb Roboter, halb Regenschirm.",
    sarkastisch: "Oh, Besuch. Lass mich raten: Du willst wissen, ob du eine Jacke brauchst.",
    optimistisch: "Hallo du! Heute wird ein großartiger Tag, bei jedem Wetter!",
    pessimistisch: "Ach, du bist es. Na ja. Irgendwer muss ja die schlechten Nachrichten überbringen.",
  },

  standortFrage: {
    sachlich: "Darf ich deinen Standort abfragen?",
    humorvoll: "Darf ich kurz nachschauen, wo du bist? Ich verrat’s auch keinem.",
    sarkastisch: "Darf ich wissen, wo du bist? Oder ist das streng geheim?",
    optimistisch: "Darf ich kurz nachschauen, wo du bist? Ich bin so gespannt!",
    pessimistisch: "Darf ich nachschauen, wo du bist? Du sagst bestimmt Nein.",
  },

  standortAbgelehnt: {
    sachlich: "Verstanden. Bitte gib eine Stadt ein.",
    humorvoll: "Kein Problem, dann rate ich … nein, tipp lieber deine Stadt ein.",
    sarkastisch: "Ein Geheimagent, was? Dann tipp halt deine Stadt ein.",
    optimistisch: "Macht nichts! Tipp einfach deine Stadt ein, dann geht’s los!",
    pessimistisch: "Wusste ich’s doch. Dann tipp eben deine Stadt ein.",
  },

  // Picos Urteil über das Wetter beim Nutzer, je Wetterlage
  zuhause: {
    sonne: {
      sachlich: "Bei dir: {temp} Grad und Sonne. Angenehm, aber unspektakulär.",
      humorvoll: "{temp} Grad und Sonne bei dir? Schön. Aber kennst du schon den Rest der Welt?",
      sarkastisch: "{temp} Grad, Sonne. Ganz nett. Für Leute ohne Fantasie.",
      optimistisch: "{temp} Grad und Sonne, herrlich! Und weißt du was? Woanders ist es noch toller!",
      pessimistisch: "{temp} Grad und Sonne. Hält bestimmt nicht lange.",
    },
    grau: {
      sachlich: "Bei dir: {temp} Grad, bewölkt. Statistisch unauffällig. Es gibt interessantere Orte.",
      humorvoll: "{temp} Grad und grau? Gähn. Sogar die Wolken langweilen sich.",
      sarkastisch: "{temp} Grad und grau. Spannender ist nur, Farbe beim Trocknen zuzusehen.",
      optimistisch: "{temp} Grad und ein paar Wolken. Gemütlich! Aber woanders ist es noch schöner, komm mit!",
      pessimistisch: "{temp} Grad und grau. Typisch. Woanders ist es bestimmt auch nicht besser … oder doch?",
    },
    regen: {
      sachlich: "Bei dir: {temp} Grad, Regen. Ein Ortswechsel wäre empfehlenswert.",
      humorvoll: "Regen bei dir? Meine Schirm-Antenne läuft schon voll. Lass uns abhauen!",
      sarkastisch: "{temp} Grad und Regen. Herzlichen Glückwunsch.",
      optimistisch: "Regen! Gut für die Blumen. Und für uns: Zeit für eine Reise!",
      pessimistisch: "{temp} Grad und Regen. Und morgen? Bestimmt noch mehr Regen.",
    },
    schnee: {
      sachlich: "Bei dir: {temp} Grad, Schnee. Es gibt wärmere Orte.",
      humorvoll: "{temp} Grad und Schnee! Sogar meine Schrauben tragen heute Schal.",
      sarkastisch: "{temp} Grad. Perfektes Wetter … für Pinguine.",
      optimistisch: "Schnee! Schneemann, Schlitten und heißer Kakao! Und danach eine Reise?",
      pessimistisch: "{temp} Grad. Und es wird nicht besser. Ich habe die Vorhersage gesehen.",
    },
    sturm: {
      sachlich: "Bei dir: {temp} Grad, starker Wind. Halte deinen Hut fest.",
      humorvoll: "Sturm bei dir! Mein Schirm will schon ohne mich los.",
      sarkastisch: "Sturm. Endlich mal frische Luft, was?",
      optimistisch: "Wind! Perfekt für eine Reise mit meinem Schirm!",
      pessimistisch: "Sturm. Gleich fliegt dein Dach weg. Und meins auch.",
    },
  },

  // Bei Unwetter spricht Pico in JEDER Stimmung sachlich.
  // Eine Warnung darf nie wie ein Witz klingen.
  unwetter: {
    gewitter: "Achtung: Bei dir gibt es gerade ein Gewitter. Bleib bitte drinnen. Unsere Reise kann warten.",
    orkan: "Achtung: Bei dir ist gerade sehr starker Sturm. Bleib bitte drinnen. Unsere Reise kann warten.",
  },

  // Lockruf: kommt direkt nach Picos Wetterkommentar (gleiche Sprechblase)
  // "schlecht" = alles außer Sonne. Bei Gewitter/Orkan gibt es keinen Lockruf.
  reiseLockruf: {
    schlecht: {
      sachlich: "Anderswo ist das Wetter messbar besser. Soll ich nachsehen?",
      humorvoll: "Booh, wie langweilig. Du willst bestimmt woanders das Wetter abchecken!",
      sarkastisch: "Toll. Schauen wir mal, wo sich das Wetter mehr Mühe gibt?",
      optimistisch: "Irgendwo scheint jetzt bestimmt die Sonne. Komm, wir schauen nach!",
      pessimistisch: "Woanders ist es bestimmt auch nicht besser. Aber schauen kann man ja mal.",
    },
    schoen: {
      sachlich: "Gutes Wetter. Zum Vergleich: Soll ich prüfen, wie es woanders aussieht?",
      humorvoll: "Schön hier. Aber ich wette, woanders ist das Wetter noch verrückter. Gucken wir?",
      sarkastisch: "Ganz nett. Aber du willst bestimmt trotzdem wissen, wo’s noch schöner ist.",
      optimistisch: "Herrlich! Und woanders ist es bestimmt AUCH toll! Schauen wir nach?",
      pessimistisch: "Genieß es, es hält eh nicht. Willst du sehen, wo es schon schlimmer ist?",
    },
  },

  // Wenn die Karte aufgeht
  reiseUeberleitung: {
    sachlich: "Ich prüfe das Wetter an anderen Orten …",
    humorvoll: "Moment, ich schau mal durchs Fernrohr …",
    sarkastisch: "Na gut, ich such dir was raus …",
    optimistisch: "Juhu, ich zeig dir was!",
    pessimistisch: "Ich schau mal. Erwarte nicht zu viel …",
  },

  knoepfe: {
    reise: "🎲 Überrasch mich",
    standort: "📍 Mein Standort",
    neustart: "🔄 Neustart", // neue Stimmung, neue Welt
  },

  // Ankunft, wenn es für den Ort noch keinen eigenen Figurensatz gibt
  ankunftAllgemein: {
    sachlich: "Angekommen in {ort}. {temp} Grad, {wetter}.",
    humorvoll: "Tadaa, {ort}! {temp} Grad und {wetter} – zum Glück hab ich meinen guten Schirm dabei.",
    sarkastisch: "{ort}. {temp} Grad, {wetter}. Hat sich ja total gelohnt.",
    optimistisch: "Wir sind in {ort}! {temp} Grad und {wetter} – herrlich!",
    pessimistisch: "{ort}. {temp} Grad, {wetter}. Ich hab’s ja gesagt.",
  },

  // Wenn die Karte offen ist
  // {welt} = Name der Reisewelt, z. B. „Weltuntergangsbunker“
  lockruf: {
    sachlich: "Heute: {welt}. Fünf Orte, ausgewählt nach dem echten Wetter. Tippe einen an.",
    humorvoll: "Tadaa, {welt}! Ich hab fünf angekreuzt. Einer davon ist garantiert lustig!",
    sarkastisch: "{welt}. Na los, tipp halt einen an. Ich hab ja sonst nichts zu tun.",
    optimistisch: "Juhu, heute {welt}! Such dir einen aus, alle sind toll!",
    pessimistisch: "{welt}. Passt zum Wetter. Tipp einen an, wird eh enttäuschend.",
  },

  reiseStart: {
    sachlich: "Reise wird gestartet.",
    humorvoll: "Festhalten, ich spanne den Schirm auf!",
    sarkastisch: "Na gut. Wenn’s sein muss.",
    optimistisch: "Juhuu, los geht’s!",
    pessimistisch: "Hoffentlich stürzen wir nicht ab.",
  },

  keineVerbindung: {
    sachlich: "Keine Verbindung. Daten nicht verfügbar.",
    humorvoll: "Meine Antenne empfängt gerade nur Radio Möwe. Gleich nochmal!",
    sarkastisch: "Kein Internet. Schau doch aus dem Fenster, wie früher.",
    optimistisch: "Kurze Pause! Gleich klappt’s wieder, ganz bestimmt.",
    pessimistisch: "Verbindung weg. Ich wusste, dass das passiert.",
  },

  // ----------------------------------------------------------
  //  Reisepass: eine Welt voll -> Pico bekommt ein Andenken
  //  und trägt es ab dann sichtbar (zusätzlich zum Outfit).
  // ----------------------------------------------------------
  reisepass: {
    titel: "Reisepass",
    knopf: "📘 Reisepass",
    stempelAnsehen: "📘 Stempel ansehen",
    leer: "Noch kein Stempel. Tipp auf „🎲 Überrasch mich“!",
  },

  andenken: {
    maerchen: {
      name: "Ringelschal des Klabautermanns", wo: "um den Hals",
      satz: {
        sachlich: "Alle Märchenorte besucht. Ich trage jetzt den Ringelschal des Klabautermanns.",
        humorvoll: "Der Klabautermann hat mir seinen Ringelschal geschenkt! Er riecht nach Abenteuer. Und nach Fisch.",
        sarkastisch: "Ein geringelter Schal vom Klabautermann. Gegen den Wind hilft er kaum. Aber er sieht gut aus.",
        optimistisch: "Alle Märchenorte! Der Ringelschal ist jetzt mein Glücksschal!",
        pessimistisch: "Der Ringelschal vom Klabautermann. Wenigstens friert mein Hals beim nächsten Schmuddelwetter nicht.",
      },
    },
    bunker: {
      name: "Strahlenschutz-Anstecker aus dem Saatgut-Tresor", wo: "an der Brust",
      satz: {
        sachlich: "Alle Bunker besucht. Ingrid aus dem Saatgut-Tresor hat mir einen Anstecker gegeben.",
        humorvoll: "Ein Strahlenschutz-Anstecker! Jetzt leuchte ich im Dunkeln. Glaube ich.",
        sarkastisch: "Ein Anstecker gegen Strahlung. Gegen Nieselregen hilft er leider nicht.",
        optimistisch: "Alle Bunker! Mein Anstecker sagt: Uns haut kein Wetter um!",
        pessimistisch: "Alle Bunker gesehen. Der Anstecker bleibt dran. Bei dem Wetter weiß man nie.",
      },
    },
    geschichte: {
      name: "Lorbeerkranz aus Pompeji", wo: "auf dem Kopf",
      satz: {
        sachlich: "Alle Geschichtsorte besucht. Dr. Rossi hat mir einen Lorbeerkranz überreicht.",
        humorvoll: "Ein Lorbeerkranz! Ich sehe aus wie ein römischer Kaiser. Mit Schirm.",
        sarkastisch: "Ein Lorbeerkranz. Hält den Regen genauso gut ab wie gar nichts.",
        optimistisch: "Alle Geschichtsorte! Der Lorbeerkranz ist für dich, Reiseprofi! Na gut, ich trag ihn.",
        pessimistisch: "Ein Lorbeerkranz. Hoffentlich weht ihn der nächste Sturm nicht weg.",
      },
    },
    extrem: {
      name: "Medaille „Ich habe Oimjakon überlebt“", wo: "um den Hals",
      satz: {
        sachlich: "Alle Extremwetter-Orte besucht. Lehrerin Tatjana hat mir eine Medaille umgehängt.",
        humorvoll: "Eine Medaille: „Ich habe Oimjakon überlebt“! Meine Schrauben frieren immer noch.",
        sarkastisch: "Eine Medaille fürs Überleben von Wetter. Das Wetter hat wohl verloren.",
        optimistisch: "Alle Extremorte geschafft! Gegen dieses Wetter ist alles ein Kinderspiel!",
        pessimistisch: "Eine Medaille. Das Wetter hat es wirklich versucht. Es kommt bestimmt wieder.",
      },
    },
    kurios: {
      name: "Button „Bielefeld gibt es doch“", wo: "am Schirm",
      satz: {
        sachlich: "Alle kuriosen Orte besucht. Herr Meier aus Bielefeld hat mir einen Button geschenkt.",
        humorvoll: "Ein Button: „Bielefeld gibt es doch“! Ich hab den Beweis jetzt am Schirm.",
        sarkastisch: "Ein Button für Bielefeld. Das Wetter dort war übrigens auch echt.",
        optimistisch: "Alle kuriosen Orte! Mein Button beweist: Die Welt ist wunderbar verrückt!",
        pessimistisch: "Der Button hält am Schirm. Hoffentlich auch beim nächsten Sturm.",
      },
    },
    versteck: {
      name: "Goldbarren aus Fort Knox", wo: "unterm Arm",
      satz: {
        sachlich: "Alle Verstecke gefunden. Wachmann Bob hat mir einen Goldbarren überreicht.",
        humorvoll: "Ein Goldbarren aus Fort Knox! Er ist aus Schokolade. Psst.",
        sarkastisch: "Ein Goldbarren aus Fort Knox. Fürs Wetter kann man sich davon trotzdem nichts kaufen.",
        optimistisch: "Alle Verstecke! Kein Geheimnis ist vor uns sicher. Und ich habe Gold!",
        pessimistisch: "Ein Goldbarren. Schwer. Bei Sturm halte ich ihn lieber gut fest.",
      },
    },
  },

  // Alle 6 Welten voll: Pico trägt alle Andenken auf einmal
  alleAndenken: {
    sachlich: "Alle 6 Welten vollständig. 131 Orte, 6 Andenken. Mission erfüllt.",
    humorvoll: "Alle 6 Andenken! Ich sehe aus wie ein Souvenirladen auf Rädern!",
    sarkastisch: "131 Orte, und überall gab es Wetter. Wer hätte das gedacht. Gut gemacht.",
    optimistisch: "Alle 6 Welten! Du bist der beste Reisebegleiter der ganzen Welt!",
    pessimistisch: "Alle Welten gesehen. Überall Wetter. Aber mit dir war es auszuhalten.",
  },

  // ----------------------------------------------------------
  //  Wie Pico je Stimmung 5 von 7 Orten auswählt
  //  (nach dem ECHTEN Wetter an den geheimen Orten)
  // ----------------------------------------------------------
  auswahl: {
    sachlich: "die 5 wärmsten, sortiert von warm nach kalt",
    humorvoll: "5 zufällige",
    sarkastisch: "das Gegenteil von dem, was du bräuchtest: ist es bei dir kalt, zuerst die kältesten",
    optimistisch: "die 5 sonnigsten und wärmsten",
    pessimistisch: "die 5 kältesten, nassesten und stürmischsten",
  },

  // ----------------------------------------------------------
  //  Die Fantasieorte
  //  echt: geheimer echter Ort, von dem die Wetterdaten kommen
  //        (wird erst ganz am Ende als Stempel verraten)
  //  saetze: was das Wetter mit den Bewohnern macht,
  //          je Wetterlage und Stimmung
  // ----------------------------------------------------------
  orte: {
    "Nimmerland": {
      echt: { name: "Mahé, Seychellen", lat: -4.62, lon: 55.455 },
      saetze: {
        sonne: {
          sachlich: "Heiter. Käpt’n Hook hat das Deck geräumt und sitzt im Schatten.",
          humorvoll: "So heiß, dass das Krokodil Sonnencreme auf seinen Wecker schmiert.",
          sarkastisch: "Sonne in Nimmerland. Wer will da schon erwachsen werden.",
          optimistisch: "Peter Pan und Tinker Bell fliegen eine Runde über die Meerjungfrauenbucht!",
          pessimistisch: "Sonne. Käpt’n Hook schwitzt und wird noch schlechter gelaunt.",
        },
        grau: {
          sachlich: "Bewölkt. Wendy liest den verlorenen Jungs eine Geschichte vor.",
          humorvoll: "Wolken! Peter Pan sucht seinen Schatten. Keine Chance bei dem Wetter.",
          sarkastisch: "Wolken über Nimmerland. Selbst im Märchen ist nicht immer Sommer.",
          optimistisch: "Ein paar Wolken? Perfekt zum Verstecken vor Käpt’n Hook!",
          pessimistisch: "Grau. Tinker Bell leuchtet heute nur halb so hell.",
        },
        regen: {
          sachlich: "Regen. Die verlorenen Jungs bleiben in ihrem Baumhaus.",
          humorvoll: "Regen! Smee hält Käpt’n Hook einen Schirm, aber verkehrt herum.",
          sarkastisch: "Regen. Nasser Feenstaub klebt. Viel Spaß beim Fliegen.",
          optimistisch: "Regen! Die Meerjungfrauen freuen sich, mehr Wasser geht nicht!",
          pessimistisch: "Regen. Tinker Bells Flügel sind nass. Niemand fliegt heute irgendwohin.",
        },
        schnee: {
          sachlich: "Schnee in Nimmerland. Ein seltener Anblick, sogar für Peter Pan.",
          humorvoll: "Schnee! Das Krokodil tickt vor Kälte doppelt so schnell.",
          sarkastisch: "Schnee. Vielleicht sollte Peter Pan doch erwachsen werden und eine Jacke kaufen.",
          optimistisch: "Schnee! Peter Pan und Wendy machen eine Schneeballschlacht in der Luft!",
          pessimistisch: "Schnee. Die Meerjungfrauenbucht friert zu. Na ja, fast.",
        },
        sturm: {
          sachlich: "Sturm. Käpt’n Hook hat die Segel der Jolly Roger eingeholt.",
          humorvoll: "Sturm! Peter Pan fliegt heute rückwärts, ohne es zu wollen.",
          sarkastisch: "Sturm. Endlich hat Käpt’n Hook mal einen echten Grund für schlechte Laune.",
          optimistisch: "Sturm! Peter Pan surft auf dem Wind über die ganze Insel!",
          pessimistisch: "Sturm. Die Jolly Roger schaukelt, Smee ist schon grün im Gesicht.",
        },
      },
    },

    "Dorf des Weihnachtsmanns": {
      echt: { name: "Rovaniemi, Finnland", lat: 66.503, lon: 25.729 },
      saetze: {
        sonne: {
          sachlich: "Klar und sonnig. Der Weihnachtsmann sortiert Wunschzettel auf der Veranda.",
          humorvoll: "Sonne! Rudis Nase hat heute frei, es ist ja hell genug.",
          sarkastisch: "Sonne am Polarkreis. Hält genau so lange, bis du die Mütze absetzt.",
          optimistisch: "Sonne! Die Wichtel machen eine Schlittenrundfahrt!",
          pessimistisch: "Sonne. Gleich schmilzt der Schnee, und die Rentiere bekommen nasse Hufe.",
        },
        grau: {
          sachlich: "Bewölkt. Die Wichtel arbeiten in der Werkstatt.",
          humorvoll: "Wolken! Rentier Rudi leuchtet sie mit seiner roten Nase gemütlich an.",
          sarkastisch: "Grau. Selbst der Weihnachtsmann hat da keine Geschenkidee.",
          optimistisch: "Wolken? Perfekte Zeit, um mit den Wichteln Kekse zu backen!",
          pessimistisch: "Grau. Die Wichtel finden die Geschenke im Halbdunkel nicht mehr.",
        },
        regen: {
          sachlich: "Regen. Die Rentiere bleiben im Stall.",
          humorvoll: "Regen! Der Weihnachtsmann fährt heute Schlitten mit Scheibenwischer.",
          sarkastisch: "Regen statt Schnee. Der Weihnachtsmann ist nicht amüsiert.",
          optimistisch: "Regen? Dann gibt’s heißen Kakao in der Wichtelwerkstatt!",
          pessimistisch: "Regen. Der Schnee wird zu Matsch. Die Geschenke werden nass.",
        },
        schnee: {
          sachlich: "Schnee. Ideale Bedingungen für den Schlittenverkehr.",
          humorvoll: "Rentier Rudi trägt heute eine Wollmütze, mit Loch für die rote Nase.",
          sarkastisch: "Der Weihnachtsmann ist begeistert. Du wärst es nicht.",
          optimistisch: "Schnee! Die Rentiere üben schon für Heiligabend!",
          pessimistisch: "Selbst Rentier Rudis Nase ist vor Kälte ausgegangen.",
        },
        sturm: {
          sachlich: "Sturm. Der Schlitten bleibt heute in der Garage.",
          humorvoll: "Sturm! Die Rentiere fliegen heute ganz ohne Zauber.",
          sarkastisch: "Sturm. Endlich liefert der Wind die Geschenke aus. Irgendwohin.",
          optimistisch: "Sturm! Rentier Rudi trainiert für die schwierigste Nacht des Jahres!",
          pessimistisch: "Sturm. Der Stapel Wunschzettel ist weg. Alle Wünsche verloren.",
        },
      },
    },
  },
};

// ------------------------------------------------------------
//  Wetterlage aus den Open-Meteo-Werten bestimmen
//  code: WMO-Wettercode, temp: °C, wind: km/h
//  Ergebnis: "gewitter" | "orkan" (Unwetter) oder
//            "sturm" | "schnee" | "regen" | "sonne" | "grau"
// ------------------------------------------------------------
function picoWetterlage(code, temp, wind) {
  if (code >= 95) return "gewitter";
  if (wind >= 75) return "orkan";
  if (wind >= 40) return "sturm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "schnee";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "regen";
  if (code <= 2 && temp >= 15) return "sonne";
  return "grau";
}

// Platzhalter wie {temp} in einem Satz ersetzen
function picoText(satz, werte = {}) {
  return satz.replace(/\{(\w+)\}/g, (_, k) => (k in werte ? werte[k] : `{${k}}`));
}

// ============================================================
//  Besondere Animationen
// ------------------------------------------------------------
//  Wetter-Animationen laufen dauerhaft, solange das Wetter so ist.
//  Ereignis-Animationen laufen einmal, wenn etwas passiert.
//  Bei mehreren passenden Wetter-Animationen gewinnt die,
//  die weiter oben in der Liste steht.
// ============================================================
PICO.animationen = {
  // --- Wetter (dauerhaft), nach Vorrang sortiert ---
  gewitter:        { art: "wetter",    animation: "Versteckt sich unter einer Decke",            wann: "Wettercode 95–99 (Gewitter)" },
  sturm:           { art: "wetter",    animation: "Seine Antenne verbiegt sich",                 wann: "Wind ab 40 km/h" },
  regen:           { art: "wetter",    animation: "Springt absichtlich in Pfützen",              wann: "Regen, Niesel oder Schauer" },
  schnee:          { art: "wetter",    animation: "Baut einen Mini-Schneeroboter",               wann: "Schneefall oder Schneeschauer" },
  frost:           { art: "wetter",    animation: "Bekommt einen Eiszapfen an der Nase",         wann: "0 °C oder kälter, ohne Schneefall" },
  nebel:           { art: "wetter",    animation: "Verschwindet und sucht sich selbst",          wann: "Wettercode 45 oder 48 (Nebel)" },
  hitze:           { art: "wetter",    animation: "Kühlt sich mit einem Ventilator",             wann: "30 °C oder wärmer" },
  vollmond:        { art: "wetter",    animation: "Verwandelt sich in einen kleinen Werwolfroboter", wann: "Nachts bei Vollmond" },
  sonnenuntergang: { art: "wetter",    animation: "Malt den Himmel",                             wann: "45 Minuten vor bis 45 Minuten nach Sonnenuntergang" },

  // --- Ereignisse (einmalig) ---
  wetterwechsel:   { art: "ereignis",  animation: "Wechselt hektisch seine Kleidung",            wann: "Die Wetterlage ändert sich in den nächsten 3 Stunden oder beim Reisen" },
  schlechtesWetter:{ art: "ereignis",  animation: "Packt seinen Reisekoffer",                    wann: "Wenn die Reisekarten erscheinen und es zu Hause regnet, stürmt oder grau und unter 10 °C ist" },
  keineVerbindung: { art: "ereignis",  animation: "Klopft verzweifelt gegen den Bildschirm",     wann: "Wetterdaten können nicht geladen werden" },
};

// Mondphase berechnen (0 = Neumond, 0,5 = Vollmond).
// Open-Meteo liefert keine Mondphase, darum rechnen wir selbst.
function picoMondphase(datum = new Date()) {
  const neumond = Date.UTC(2000, 0, 6, 18, 14); // bekannter Neumond
  const zyklus = 29.530588853 * 24 * 60 * 60 * 1000;
  const p = ((datum.getTime() - neumond) % zyklus) / zyklus;
  return p < 0 ? p + 1 : p;
}

// Welche Wetter-Animation soll Pico gerade zeigen?
//   code, temp, wind   -> aktuelle Werte von Open-Meteo
//   istTag             -> current.is_day (1 = Tag, 0 = Nacht)
//   sonnenuntergang    -> Date des heutigen Sonnenuntergangs (daily.sunset)
//   jetzt              -> aktuelles Datum (zum Testen änderbar)
// Ergebnis: Name der Animation oder null
function picoAnimation({ code, temp, wind, istTag = 1, sonnenuntergang = null, jetzt = new Date() }) {
  if (code >= 95) return "gewitter";
  if (wind >= 40) return "sturm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "regen";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "schnee";
  if (temp <= 0) return "frost";
  if (code === 45 || code === 48) return "nebel";
  if (temp >= 30) return "hitze";
  const phase = picoMondphase(jetzt);
  if (!istTag && phase > 0.47 && phase < 0.53) return "vollmond";
  if (sonnenuntergang && Math.abs(jetzt - sonnenuntergang) <= 45 * 60 * 1000) return "sonnenuntergang";
  return null;
}
