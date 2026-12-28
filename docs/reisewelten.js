// ============================================================
//  Reisewelten – welche Orte es gibt und woher ihr Wetter kommt
// ------------------------------------------------------------
//  Jede Welt gehört zu einer Stimmung. Pico wählt daraus 5 Ziele
//  nach dem echten Wetter (siehe weltkarte.js).
//
//  Pro Ort:
//    name  – was auf der Karte steht
//    echt  – woher die Wetterdaten kommen (bei Fantasieorten geheim)
//    lat, lon – Koordinaten des echten Orts
//    art   – "insel": darf im Wasser liegen (kleine Insel)
//            "geheim": darf im Wasser/Vulkan liegen (Versteck)
//    fantasie – true: echter Ort wird erst bei der Auflösung verraten
//    fakt  – bei echten Orten: verrückte Tatsache für den Stempel
// ============================================================

const REISEWELTEN = {
  maerchen: {
    name: "Märchenorte",
    stimmung: "optimistisch",
    orte: [
      { name: "Die Schatzinsel", echt: "Nukuʻalofa, Tonga", lat: -21.139, lon: -175.204, art: "insel", fantasie: true },
      { name: "Nils Holgerssons Hof", echt: "Vimmerby, Schweden", lat: 57.666, lon: 15.855, fantasie: true },
      { name: "Insel des Klabautermanns", echt: "Helgoland, Deutschland", lat: 54.182, lon: 7.886, art: "insel", fantasie: true },
      { name: "Nimmerland", echt: "Mahé, Seychellen", lat: -4.62, lon: 55.455, art: "insel", fantasie: true },
      { name: "Nixenbucht", echt: "Naantali, Finnland", lat: 60.468, lon: 22.026, fantasie: true },
      { name: "Schottisches Spukschloss", echt: "Glenfinnan, Schottland", lat: 56.872, lon: -5.438, fantasie: true },
      { name: "Dorf des Weihnachtsmanns", echt: "Rovaniemi, Finnland", lat: 66.503, lon: 25.729, fantasie: true },
      { name: "Goldgräberstadt", echt: "San Francisco, USA", lat: 37.775, lon: -122.419, fantasie: true },
      { name: "Dorf der Heinzelmännchen", echt: "La Roche-en-Ardenne, Belgien", lat: 50.183, lon: 5.576, fantasie: true },
      { name: "Trollwald", echt: "Sevedstorp, Schweden", lat: 57.62, lon: 15.98, fantasie: true },
      { name: "Robin Hoods Wald", echt: "Edwinstowe, England", lat: 53.195, lon: -1.066, fantasie: true },
      { name: "Halle des Bergkönigs", echt: "Bergen, Norwegen", lat: 60.392, lon: 5.324, fantasie: true },
      { name: "Kapitän Nemos Nautilus", echt: "Bikini-Atoll, Südsee", lat: 11.6, lon: 165.38, art: "insel", fantasie: true },
      { name: "Liliput", echt: "Matamata, Neuseeland", lat: -37.81, lon: 175.77, fantasie: true },
      { name: "Land von Oz", echt: "Salina, Kansas, USA", lat: 38.84, lon: -97.61, fantasie: true },
      { name: "Wunderland", echt: "Oxford, England", lat: 51.752, lon: -1.258, fantasie: true },
      { name: "Reich von Väterchen Frost", echt: "Kiruna, Schweden", lat: 67.856, lon: 20.225, fantasie: true },
      { name: "Ali Babas Räuberhöhle", echt: "Marrakesch, Marokko", lat: 31.629, lon: -7.981, fantasie: true },
      { name: "Palast des Drachenkönigs", echt: "Guilin, China", lat: 25.274, lon: 110.29, fantasie: true },
      { name: "Rapunzels Märchenwald", echt: "Trendelburg, Reinhardswald", lat: 51.573, lon: 9.42, fantasie: true },
      { name: "Dornröschenschloss", echt: "Sababurg, Reinhardswald", lat: 51.546, lon: 9.538, fantasie: true },
      { name: "Haus der sieben Zwerge", echt: "Bergfreiheit, Hessen", lat: 51.05, lon: 9.08, fantasie: true },
      { name: "Stadt des Rattenfängers", echt: "Hameln, Deutschland", lat: 52.104, lon: 9.357, fantasie: true },
      { name: "Blocksberg der Hexen", echt: "Brocken, Harz", lat: 51.799, lon: 10.615, fantasie: true },
      { name: "Draculas Schloss", echt: "Bran, Rumänien", lat: 45.515, lon: 25.367, fantasie: true },
      { name: "Hütte der Baba Jaga", echt: "Kostroma, Russland", lat: 57.768, lon: 40.927, fantasie: true },
      { name: "Palast der Schneekönigin", echt: "Kautokeino, Norwegen", lat: 69.012, lon: 23.041, fantasie: true },
      { name: "Sindbads Hafen", echt: "Sohar, Oman", lat: 24.347, lon: 56.709, fantasie: true },
      { name: "Sleepy Hollow", echt: "Sleepy Hollow, New York, USA", lat: 41.086, lon: -73.859, fantasie: true },
      { name: "Atlantis", echt: "Santorini, Griechenland", lat: 36.393, lon: 25.461, art: "insel", fantasie: true },
    ],
  },

  bunker: {
    name: "Weltuntergangsbunker",
    stimmung: "pessimistisch",
    orte: [
      { name: "Saatgut-Tresor", echt: "Spitzbergen, Norwegen", lat: 78.236, lon: 15.491, fakt: "Hier lagern über eine Million Saatgutproben – als Notvorrat für die ganze Welt." },
      { name: "Regierungsbunker Ahrweiler", echt: "Ahrweiler, Deutschland", lat: 50.54, lon: 7.09, fakt: "Die Tunnel waren über 17 Kilometer lang. Ein kleines Stück ist heute Museum." },
      { name: "Cheyenne Mountain", echt: "Colorado Springs, USA", lat: 38.744, lon: -104.846, fakt: "Die Gebäude im Berg stehen auf über 1.300 riesigen Stahlfedern – gegen Erschütterungen." },
      { name: "Diefenbunker", echt: "Carp, Kanada", lat: 45.35, lon: -76.05, fakt: "Vier Stockwerke – alle unter der Erde." },
      { name: "Burlington-Bunker", echt: "Corsham, England", lat: 51.43, lon: -2.19, fakt: "Gebaut für 4.000 Menschen – mit eigenem Telefonamt und BBC-Studio." },
      { name: "U-Boot-Bunker Valentin", echt: "Bremen-Farge, Deutschland", lat: 53.2, lon: 8.52, fakt: "Die Betondecke ist bis zu 7 Meter dick." },
      { name: "Sonnenberg-Bunker", echt: "Luzern, Schweiz", lat: 47.05, lon: 8.29, fakt: "Ein Autobahntunnel, der im Notfall 20.000 Menschen schützen sollte." },
      { name: "Greenbrier-Bunker", echt: "White Sulphur Springs, USA", lat: 37.79, lon: -80.31, fakt: "Über 30 Jahre lang lag er geheim unter einem Luxushotel." },
      { name: "Bunk’Art", echt: "Tirana, Albanien", lat: 41.35, lon: 19.85, fakt: "Albanien hat rund 170.000 Bunker gebaut." },
      { name: "Metro-2-Bunker", echt: "Moskau, Russland", lat: 55.7, lon: 37.5, fakt: "Eine geheime zweite U-Bahn unter Moskau – offiziell gibt es sie gar nicht." },
      { name: "Raven Rock", echt: "Pennsylvania, USA", lat: 39.734, lon: -77.42, fakt: "Das Ersatz-Pentagon im Inneren eines Berges." },
      { name: "Titos Bunker", echt: "Konjic, Bosnien", lat: 43.63, lon: 17.99, fakt: "26 Jahre lang heimlich gebaut – für nur 350 Menschen." },
      { name: "Churchills Kriegsräume", echt: "London, England", lat: 51.502, lon: -0.129, fakt: "Das Geheimtelefon zum US-Präsidenten war als Toilette getarnt." },
      { name: "Tunnel von Củ Chi", echt: "Vietnam", lat: 11.143, lon: 106.462, fakt: "Das Tunnelnetz war rund 250 Kilometer lang." },
      { name: "Unterirdisches Peking", echt: "Peking, China", lat: 39.898, lon: 116.41, fakt: "Bürger gruben hier einen riesigen Schutzbunker unter der Stadt." },
      { name: "Pionen", echt: "Stockholm, Schweden", lat: 59.312, lon: 18.085, fakt: "Ein Atombunker – heute Rechenzentrum mit Pflanzen und Wasserfällen." },
      { name: "Luxusbunker", echt: "Kansas, USA", lat: 39.5, lon: -97.6, fakt: "Eigentumswohnungen im alten Raketensilo – mit Pool." },
      { name: "Derinkuyu", echt: "Kappadokien, Türkei", lat: 38.373, lon: 34.735, fakt: "Eine uralte Stadt unter der Erde für bis zu 20.000 Menschen." },
      { name: "Schwimmbad-Bunker", echt: "Helsinki, Finnland", lat: 60.21, lon: 25.08, fakt: "Im Alltag ein Hallenbad, im Notfall ein Schutzraum." },
      { name: "Maginot-Festung", echt: "Hackenberg, Frankreich", lat: 49.341, lon: 6.366, fakt: "Unter der Erde fährt eine eigene kleine Eisenbahn." },
    ],
  },

  geschichte: {
    name: "Geschichtsorte",
    stimmung: "sachlich",
    orte: [
      { name: "Pompeji", echt: "Pompeji, Italien", lat: 40.749, lon: 14.485, fakt: "An den Wänden kleben noch fast 2.000 Jahre alte Wahlplakate." },
      { name: "Stonehenge", echt: "Amesbury, England", lat: 51.179, lon: -1.826, fakt: "Einige Steine kamen aus Wales – über 200 Kilometer entfernt." },
      { name: "Pyramiden von Gizeh", echt: "Gizeh, Ägypten", lat: 29.979, lon: 31.134, fakt: "Die Cheops-Pyramide war fast 3.800 Jahre lang das höchste Bauwerk der Welt." },
      { name: "Machu Picchu", echt: "Machu Picchu, Peru", lat: -13.163, lon: -72.545, fakt: "Die Mauern halten ganz ohne Mörtel – sogar bei Erdbeben." },
      { name: "Chinesische Mauer", echt: "Mutianyu, China", lat: 40.432, lon: 116.57, fakt: "Vom Mond aus sieht man sie mit bloßem Auge nicht – das ist ein Mythos." },
      { name: "Petra", echt: "Petra, Jordanien", lat: 30.329, lon: 35.444, fakt: "Die ganze Stadt wurde direkt in den roten Fels gemeißelt." },
      { name: "Angkor Wat", echt: "Siem Reap, Kambodscha", lat: 13.412, lon: 103.867, fakt: "Der Tempel ist so berühmt, dass er auf Kambodschas Flagge steht." },
      { name: "Chichén Itzá", echt: "Yucatán, Mexiko", lat: 20.684, lon: -88.568, fakt: "Wer vor der Pyramide klatscht, hört ein Echo wie Vogelgezwitscher." },
      { name: "Akropolis", echt: "Athen, Griechenland", lat: 37.971, lon: 23.726, fakt: "Der Parthenon hat fast keine geraden Linien – das sieht nur so aus." },
      { name: "Kolosseum", echt: "Rom, Italien", lat: 41.89, lon: 12.492, fakt: "Angeblich konnte man es für Seeschlachten sogar fluten." },
      { name: "Osterinsel", echt: "Rapa Nui, Chile", lat: -27.113, lon: -109.35, art: "insel", fakt: "Viele Steinköpfe haben einen Körper – er steckt nur in der Erde." },
      { name: "Taj Mahal", echt: "Agra, Indien", lat: 27.175, lon: 78.042, fakt: "Der Marmor wechselt mit dem Tageslicht seine Farbe." },
      { name: "Felsen der Aphrodite", echt: "Paphos, Zypern", lat: 34.664, lon: 32.627, fakt: "Hier soll Aphrodite, die Göttin der Liebe, aus dem Meer gestiegen sein." },
      { name: "Kleopatras Palast", echt: "Alexandria, Ägypten", lat: 31.21, lon: 29.905, fakt: "Das Grab von Kleopatra und Marcus Antonius wurde bis heute nicht gefunden." },
      { name: "Troja", echt: "Hisarlık, Türkei", lat: 39.957, lon: 26.239, fakt: "Hier liegen mindestens neun Städte übereinander – eine auf der anderen." },
      { name: "Hängende Gärten", echt: "Babylon, Irak", lat: 32.542, lon: 44.421, fakt: "Das einzige antike Weltwunder, von dem niemand sicher weiß, ob es das gab." },
      { name: "Abu Simbel", echt: "Abu Simbel, Ägypten", lat: 22.337, lon: 31.626, fakt: "Der ganze Tempel wurde zersägt und 65 Meter höher wieder aufgebaut." },
      { name: "Labyrinth des Minotaurus", echt: "Knossos, Kreta", lat: 35.298, lon: 25.163, fakt: "Im Palast gab es schon vor über 3.000 Jahren eine Art Toilette mit Wasserspülung." },
      { name: "Terrakotta-Armee", echt: "Xi’an, China", lat: 34.384, lon: 109.279, fakt: "Bauern entdeckten die Armee 1974 zufällig beim Graben eines Brunnens." },
      { name: "Göbekli Tepe", echt: "Şanlıurfa, Türkei", lat: 37.223, lon: 38.922, fakt: "Über 11.000 Jahre alt – tausende Jahre älter als Stonehenge." },
      { name: "Teotihuacán", echt: "bei Mexiko-Stadt, Mexiko", lat: 19.692, lon: -98.844, fakt: "Niemand weiß, wie die Stadt ursprünglich hieß. Den Namen gaben ihr die Azteken." },
    ],
  },

  extrem: {
    name: "Extremwetter-Orte",
    stimmung: "sarkastisch",
    orte: [
      { name: "Oimjakon", echt: "Oimjakon, Russland", lat: 63.46, lon: 142.79, fakt: "Hier wurden schon minus 67,7 Grad gemessen." },
      { name: "Death Valley", echt: "Death Valley, USA", lat: 36.46, lon: -116.87, fakt: "Weltrekord: 56,7 Grad im Schatten, gemessen 1913." },
      { name: "Mawsynram", echt: "Mawsynram, Indien", lat: 25.3, lon: 91.58, fakt: "Einer der nassesten Orte der Welt: rund 11.000 Millimeter Regen im Jahr." },
      { name: "Mount Washington", echt: "New Hampshire, USA", lat: 44.27, lon: -71.3, fakt: "1934 wurde hier eine Windböe mit 372 km/h gemessen." },
      { name: "Dallol", echt: "Dallol, Äthiopien", lat: 14.24, lon: 40.3, fakt: "Im Jahresmittel rund 35 Grad – einer der heißesten Orte der Erde." },
      { name: "Barrow", echt: "Utqiaġvik, Alaska, USA", lat: 71.29, lon: -156.79, fakt: "Im Winter geht hier rund zwei Monate lang die Sonne nicht auf." },
      { name: "Ahvaz", echt: "Ahvaz, Iran", lat: 31.32, lon: 48.67, fakt: "Im Sommer wurden hier schon über 50 Grad gemessen." },
      { name: "Quibdó", echt: "Quibdó, Kolumbien", lat: 5.69, lon: -76.66, fakt: "Eine der regenreichsten Städte der Welt – es regnet fast jeden Tag." },
      { name: "Arica", echt: "Arica, Chile", lat: -18.48, lon: -70.31, fakt: "Hier fällt im Schnitt weniger als ein Millimeter Regen im Jahr." },
      { name: "Wellington", echt: "Wellington, Neuseeland", lat: -41.29, lon: 174.78, fakt: "Gilt als windigste Hauptstadt der Welt." },
      { name: "Zugspitze", echt: "Zugspitze, Deutschland", lat: 47.421, lon: 10.985, fakt: "Deutschlands höchster Berg – mit Wetterstation seit 1900." },
      { name: "Coober Pedy", echt: "Coober Pedy, Australien", lat: -29.01, lon: 134.75, fakt: "Wegen der Hitze wohnen viele Menschen unter der Erde." },
      { name: "Wostok-Station", echt: "Wostok-Station, Antarktis", lat: -78.464, lon: 106.837, art: "insel", fakt: "Kälterekord am Boden: minus 89,2 Grad, gemessen 1983." },
      { name: "Mount Everest", echt: "Nepal und China", lat: 27.988, lon: 86.925, fakt: "Oben hat die Luft nur etwa ein Drittel des Sauerstoffs." },
      { name: "Catatumbo-Blitze", echt: "Maracaibo-See, Venezuela", lat: 9.3, lon: -71.7, fakt: "Nirgendwo auf der Welt blitzt es so oft wie hier." },
      { name: "Kap Hoorn", echt: "Kap Hoorn, Chile", lat: -55.98, lon: -67.27, art: "insel", fakt: "Vor dem Kap liegen Hunderte gesunkene Schiffe." },
      { name: "Tornado-Stadt Moore", echt: "Oklahoma, USA", lat: 35.339, lon: -97.487, fakt: "1999 raste hier ein Tornado mit rund 480 km/h durch." },
      { name: "Wüste Lut", echt: "Wüste Lut, Iran", lat: 30.6, lon: 59.07, fakt: "Satelliten haben am Boden schon rund 80 Grad gemessen." },
      { name: "La Rinconada", echt: "La Rinconada, Peru", lat: -14.631, lon: -69.446, fakt: "Die höchste Stadt der Welt – auf über 5.000 Metern." },
      { name: "Stromboli", echt: "Stromboli, Italien", lat: 38.789, lon: 15.213, art: "insel", fakt: "Der Vulkan spuckt seit über 2.000 Jahren fast ohne Pause." },
      { name: "Riesenwellen von Nazaré", echt: "Nazaré, Portugal", lat: 39.605, lon: -9.085, fakt: "Hier surfte ein Mensch auf einer 26 Meter hohen Welle." },
      { name: "Aomori", echt: "Aomori, Japan", lat: 40.822, lon: 140.747, fakt: "Eine der schneereichsten Großstädte der Welt." },
    ],
  },

  kurios: {
    name: "Kuriose Orte",
    stimmung: "humorvoll",
    orte: [
      { name: "Timbuktu", echt: "Timbuktu, Mali", lat: 16.77, lon: -3.0, fakt: "Timbuktu gibt es wirklich – mit uralten Moscheen aus Lehm." },
      { name: "Buxtehude", echt: "Buxtehude, Deutschland", lat: 53.47, lon: 9.69, fakt: "Hier soll der Hase das Wettrennen gegen den Igel verloren haben." },
      { name: "Llanfairpwll…", echt: "Anglesey, Wales", lat: 53.22, lon: -4.2, fakt: "Der ganze Ortsname hat 58 Buchstaben." },
      { name: "Truth or Consequences", echt: "New Mexico, USA", lat: 33.13, lon: -107.25, fakt: "Die Stadt hat sich 1950 nach einer Quizshow umbenannt." },
      { name: "Hell", echt: "Hell, Norwegen", lat: 63.44, lon: 10.9, fakt: "Hier friert die Hölle im Winter wirklich zu." },
      { name: "Bielefeld", echt: "Bielefeld, Deutschland", lat: 52.02, lon: 8.53, fakt: "Die Stadt gibt es wirklich – auch wenn das Internet etwas anderes behauptet." },
      { name: "Kalifornien", echt: "Schönberg, Ostsee", lat: 54.42, lon: 10.43, fakt: "Ein Ostseebad in Schleswig-Holstein – gleich neben Brasilien." },
      { name: "Batman", echt: "Batman, Türkei", lat: 37.88, lon: 41.13, fakt: "Die Stadt heißt wirklich so – und liegt am Fluss Batman." },
      { name: "Wagga Wagga", echt: "New South Wales, Australien", lat: -35.12, lon: 147.37, fakt: "Der Name bedeutet ungefähr „Ort der vielen Krähen“." },
      { name: "Boring", echt: "Oregon, USA", lat: 45.43, lon: -122.37, fakt: "Partnerstadt von Dull in Schottland: Boring und Dull." },
      { name: "Ouagadougou", echt: "Burkina Faso", lat: 12.37, lon: -1.53, fakt: "Gesprochen etwa „Wa-ga-du-gu“ – Hauptstadt von Burkina Faso." },
      { name: "Å", echt: "Lofoten, Norwegen", lat: 67.879, lon: 12.983, fakt: "Der Ortsname hat nur einen einzigen Buchstaben." },
      { name: "Katzeninsel", echt: "Tashirojima, Japan", lat: 38.295, lon: 141.42, art: "insel", fakt: "Hier leben mehr Katzen als Menschen." },
      { name: "Schweinestrand", echt: "Exuma, Bahamas", lat: 24.183, lon: -76.457, art: "insel", fakt: "Die Schweine schwimmen den Booten entgegen – sie hoffen auf Futter." },
      { name: "Tomatenschlacht", echt: "Buñol, Spanien", lat: 39.418, lon: -0.79, fakt: "Jedes Jahr im August bewirft sich hier die ganze Stadt mit Tomaten." },
      { name: "Käserennen", echt: "Cooper’s Hill, England", lat: 51.83, lon: -2.158, fakt: "Wer den Hügel als Erster unten ist, gewinnt den Käse." },
      { name: "Monowi", echt: "Nebraska, USA", lat: 42.831, lon: -98.33, fakt: "Jahrelang gab es nur eine Einwohnerin – Bürgermeisterin und Wirtin zugleich." },
      { name: "Whittier", echt: "Alaska, USA", lat: 60.773, lon: -148.684, fakt: "Fast die ganze Stadt wohnt in einem einzigen Hochhaus." },
      { name: "Puppendorf", echt: "Nagoro, Japan", lat: 33.857, lon: 134.02, fakt: "Hier gibt es viel mehr lebensgroße Puppen als Menschen." },
      { name: "Roswell", echt: "New Mexico, USA", lat: 33.394, lon: -104.523, fakt: "1947 soll hier ein Ufo abgestürzt sein. Offiziell war es ein Ballon." },
      { name: "Fugging", echt: "Oberösterreich", lat: 48.067, lon: 12.864, fakt: "Bis Ende 2020 mit „ck“ statt „gg“. Touristen klauten ständig das Ortsschild." },
    ],
  },

  versteck: {
    name: "Geheime Verstecke",
    stimmung: "sachlich", // jedes 6. Mal statt der Geschichtsorte
    orte: [
      { name: "Versunkene Piratenstadt", echt: "Port Royal, Jamaika", lat: 17.937, lon: -76.841, art: "insel", fakt: "1692 versank die Piratenstadt bei einem Erdbeben im Meer." },
      { name: "Fort Knox", echt: "Fort Knox, Kentucky", lat: 37.89, lon: -85.96, fakt: "Hier lagern über 4.000 Tonnen Gold." },
      { name: "Dorf der Ninjas", echt: "Iga, Japan", lat: 34.769, lon: 136.13, fakt: "Aus Iga kamen berühmte Ninjas. Heute gibt es dort ein Ninja-Museum." },
      { name: "Geheimlager Genf", echt: "Genf, Schweiz", lat: 46.19, lon: 6.13, fakt: "Hier lagert Kunst für Milliarden, die kaum jemand zu sehen bekommt." },
      { name: "Bermuda-Dreieck", echt: "westlicher Atlantik", lat: 27.0, lon: -71.0, art: "geheim", fakt: "Hier verschwinden nicht mehr Schiffe als anderswo auf dem Meer." },
      { name: "Geheimtunnel von Dover", echt: "Dover, England", lat: 51.129, lon: 1.321, fakt: "Unter der Burg wurde 1940 die Rettung aus Dünkirchen geplant." },
      { name: "Schatz von Oak Island", echt: "Nova Scotia, Kanada", lat: 44.513, lon: -64.295, art: "insel", fakt: "Seit über 200 Jahren wird hier nach einem Schatz gegraben. Vergeblich." },
      { name: "Area 51", echt: "Nevada, USA", lat: 37.235, lon: -115.811, fakt: "Die CIA gab erst 2013 offiziell zu, dass es sie gibt." },
      { name: "Geheimarchiv des Papstes", echt: "Vatikan", lat: 41.905, lon: 12.454, fakt: "Die Regale sind rund 85 Kilometer lang." },
      { name: "North Sentinel", echt: "Andamanen, Indien", lat: 11.55, lon: 92.24, art: "insel", fakt: "Betreten verboten: Die Bewohner wollen keinen Kontakt zur Welt." },
      { name: "Schlangeninsel", echt: "Queimada Grande, Brasilien", lat: -24.488, lon: -46.675, art: "insel", fakt: "Wegen Tausender Giftschlangen ist sie für Besucher gesperrt." },
      { name: "Bletchley Park", echt: "Milton Keynes, England", lat: 51.997, lon: -0.741, fakt: "Hier wurde der Enigma-Code geknackt. Jahrzehntelang wusste das keiner." },
      { name: "Geheimstadt Oak Ridge", echt: "Tennessee, USA", lat: 36.01, lon: -84.27, fakt: "Rund 75.000 Menschen lebten hier – und die Stadt stand auf keiner Karte." },
      { name: "Pine Gap", echt: "Alice Springs, Australien", lat: -23.799, lon: 133.737, fakt: "Eine Abhörstation mitten in der Wüste." },
      { name: "Teufelsberg", echt: "Berlin, Deutschland", lat: 52.497, lon: 13.241, fakt: "Eine alte Spionagestation auf einem Berg aus Kriegstrümmern." },
      { name: "Höhle von Lascaux", echt: "Montignac, Frankreich", lat: 45.054, lon: 1.168, fakt: "Seit 1963 geschlossen. Besucher sehen nur eine Kopie." },
      { name: "Grab des Dschingis Khan", echt: "Chentii-Gebirge, Mongolei", lat: 48.76, lon: 109.0, fakt: "Bis heute weiß niemand, wo es liegt." },
    ],
  },
};

// Welche Welt zeigt Pico? Die Stimmung entscheidet.
// Sachlich: jedes 6. Mal die geheimen Verstecke statt der Geschichtsorte.
function reiseweltFuer(stimmung) {
  const welt = { optimistisch: "maerchen", pessimistisch: "bunker", sarkastisch: "extrem", humorvoll: "kurios", sachlich: "geschichte" }[stimmung];
  if (welt !== "geschichte") return welt;
  const zaehler = Number(localStorage.getItem("sachlichReisen") || 0) + 1;
  localStorage.setItem("sachlichReisen", String(zaehler));
  return zaehler % 6 === 0 ? "versteck" : "geschichte";
}
