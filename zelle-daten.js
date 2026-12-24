// Fachinhalt des Zell-Versteckspiels (Pflanzenzelle). Hier lassen sich Orte, Tarnungen und Rätsel ändern,
// ohne das Spiel anzufassen. Jede Tarnung nennt die Orte, an denen sie fachlich vorkommt (sites).
// Rätsel beschreiben die Funktion und nennen den Ort nicht. riddle ist für die E-Phase geschrieben, riddleLk ist die
// schwerere Fassung fürs Niveau Leistungskurs. Strukturen mit lk: true gibt es nur auf diesem Niveau.
window.ZELLE = {
  areas: [
    { id: 'wand', name: 'Zellwand', info: 'Feste Hülle außerhalb der Zellmembran. Gibt Form und hält dem Turgor stand.', sites: [
      { id: 'w_primaer', name: 'Primärwand', info: 'Cellulosefibrillen in einer Matrix aus Hemicellulosen und Pektinen' },
      { id: 'w_mittel', name: 'Mittellamelle', info: 'Pektinreiche Schicht zwischen den Wänden zweier Nachbarzellen' },
      { id: 'w_plasmo', name: 'Plasmodesmos', info: 'Kanal durch die Wand, verbindet die Cytoplasmen benachbarter Zellen' } ] },
    { id: 'membran', name: 'Zellmembran', info: 'Plasmalemma: flüssiges Mosaik aus Lipiden und Proteinen, die sich seitlich bewegen.', sites: [
      { id: 'm', name: 'Plasmalemma', info: 'Lipiddoppelschicht mit eingelagerten Proteinen' } ] },
    { id: 'kern', name: 'Zellkern', info: 'Enthält den Großteil der Erbinformation und steuert die Zelle.', sites: [
      { id: 'k_huelle', name: 'Kernhülle', info: 'Doppelmembran mit Kernporen, außen mit Ribosomen besetzt, geht ins ER über' },
      { id: 'k_plasma', name: 'Kernplasma', info: 'Hier liegt das Chromatin, hier wird transkribiert' },
      { id: 'k_nucleolus', name: 'Nucleolus', info: 'Kernkörperchen, dichter Bereich im Kern' } ] },
    { id: 'rer', name: 'Raues ER', info: 'Membransystem mit Ribosomen, schließt an die Kernhülle an.', sites: [
      { id: 'r_membran', name: 'Membran des rauen ER', info: 'Außenseite, mit Ribosomen besetzt' },
      { id: 'r_lumen', name: 'Lumen des rauen ER', info: 'Innenraum der ER-Zisternen' } ] },
    { id: 'ser', name: 'Glattes ER', info: 'Röhrenförmiges Membransystem ohne Ribosomen.', sites: [
      { id: 's', name: 'Membran des glatten ER', info: 'Röhren und Netze ohne Ribosomen' } ] },
    { id: 'golgi', name: 'Golgi-Apparat', info: 'Dictyosomen: Stapel flacher Zisternen, die Vesikel abschnüren.', sites: [
      { id: 'g_zisterne', name: 'Golgi-Zisternen', info: 'Flache Membransäckchen im Stapel' },
      { id: 'g_vesikel', name: 'Golgi-Vesikel', info: 'Abgeschnürte Bläschen auf dem Weg zur Zellmembran' } ] },
    { id: 'mito', name: 'Mitochondrium', info: 'Organell mit zwei Membranen. Die innere ist zu Cristae gefaltet.', sites: [
      { id: 'mi_aussen', name: 'Äußere Mitochondrienmembran', info: 'Glatte Außenhülle' },
      { id: 'mi_innen', name: 'Innere Mitochondrienmembran', info: 'Zu Cristae gefaltet' },
      { id: 'mi_matrix', name: 'Mitochondrienmatrix', info: 'Innenraum, umschlossen von der inneren Membran' } ] },
    { id: 'chloro', name: 'Chloroplast', info: 'Plastide mit zwei Hüllmembranen und einem inneren Thylakoidsystem.', sites: [
      { id: 'c_huelle', name: 'Chloroplastenhülle', info: 'Äußere und innere Hüllmembran' },
      { id: 'c_thyl', name: 'Thylakoidmembran', info: 'Gestapelt zu Grana, verbunden durch Stromathylakoide' },
      { id: 'c_lumen', name: 'Thylakoidinnenraum', info: 'Raum innerhalb der Thylakoide' },
      { id: 'c_stroma', name: 'Stroma', info: 'Grundsubstanz um die Thylakoide herum' } ] },
    { id: 'vakuole', name: 'Zentralvakuole', info: 'Großer Speicherraum, füllt oft den größten Teil der Zelle.', sites: [
      { id: 'v_tono', name: 'Tonoplast', info: 'Membran der Vakuole' },
      { id: 'v_saft', name: 'Zellsaft', info: 'Wässriger Inhalt der Vakuole' } ] },
    { id: 'cyto', name: 'Cytoplasma', info: 'Alles zwischen Zellmembran und Organellen. Es strömt um die Vakuole.', sites: [
      { id: 'y_sol', name: 'Cytosol', info: 'Flüssige Grundsubstanz' },
      { id: 'y_skelett', name: 'Cytoskelett', info: 'Netz aus Proteinfäden und -röhren' } ] },
    { id: 'perox', name: 'Peroxisom', info: 'Kleines Bläschen mit einer Membran, oft dicht an Chloroplasten.', sites: [
      { id: 'p', name: 'Peroxisom-Matrix', info: 'Innenraum des Peroxisoms' } ] }
  ],
  structs: [
    { id: 'cellulose', name: 'Cellulosefibrille', sites: ['w_primaer'], riddle: 'Ich bin ein langer Faden aus vielen Glucosebausteinen und mache die Hülle der Pflanzenzelle reißfest.', riddleLk: 'Ich bin ein Bündel langer Glucoseketten, β-1,4-verknüpft, und mache etwas zugfest.' },
    { id: 'pektin', name: 'Pektin', sites: ['w_mittel', 'w_primaer', 'g_zisterne', 'g_vesikel'], riddle: 'Ich bin ein klebriger Kitt aus Zuckern und halte benachbarte Pflanzenzellen zusammen. Gebaut werde ich in flachen Membranstapeln.', riddleLk: 'Ich bin ein gelbildendes Polysaccharid und kitte Nachbarzellen aneinander.' },
    { id: 'desmotubulus', name: 'Desmotubulus', sites: ['w_plasmo'], riddle: 'Ich bin ein dünner Schlauch aus ER-Membran und führe durch einen Kanal in der Zellwand bis in die Nachbarzelle.', riddleLk: 'Ich bin ein schmaler ER-Schlauch und ziehe hinüber zur Nachbarzelle.' },
    { id: 'sterol', lk: true, name: 'Phytosterol', sites: ['m'], riddle: 'Ich stecke zwischen Fettsäureschwänzen und dämpfe, wie flüssig meine Umgebung bei Wärme und Kälte wird.' },
    { id: 'hatpase', lk: true, name: 'Protonenpumpe (H⁺-ATPase)', sites: ['m'], riddle: 'Ich verbrauche ATP, um Protonen aus der Zelle zu pumpen, und baue so ein Membranpotenzial auf.' },
    { id: 'aquaporin', name: 'Aquaporin', sites: ['m', 'v_tono'], riddle: 'Ich bin ein Tunnel in einer Membran, durch den Wasser schnell hindurchkommt. Ohne mich ginge die Osmose viel langsamer.', riddleLk: 'Ich bin ein Kanal, durch den Wassermoleküle rasch durch eine Membran strömen.' },
    { id: 'csc', lk: true, name: 'Cellulose-Synthase-Komplex', sites: ['m'], riddle: 'Ich bin eine Rosette aus Proteinen und spinne Glucoseketten nach außen.' },
    { id: 'kernpore', name: 'Kernporenkomplex', sites: ['k_huelle'], riddle: 'Ich bin ein Tor in einer Doppelmembran. Die mRNA, die Bauanleitung für Proteine, geht durch mich hinaus.', riddleLk: 'Ich lasse mRNA hinaus und Proteine hinein.' },
    { id: 'chromatin', name: 'Chromatin', sites: ['k_plasma'], riddle: 'Ich bin aufgewickelte DNA, also die Erbinformation, und liege dort, wo die Zelle gesteuert wird.', riddleLk: 'Ich bin DNA, um Histone gewickelt, und trage den Großteil der Erbinformation.' },
    { id: 'rnapol', name: 'RNA-Polymerase', sites: ['k_plasma', 'mi_matrix', 'c_stroma'], riddle: 'Ich lese DNA ab und schreibe eine Abschrift als RNA. Mich gibt es überall, wo DNA liegt.', riddleLk: 'Ich lese DNA ab und baue danach eine RNA.' },
    { id: 'untereinheit', name: 'Ribosomen-Untereinheit im Aufbau', sites: ['k_nucleolus'], riddle: 'Ich bin ein halbes Ribosom und werde im Kernkörperchen zusammengebaut. Arbeiten kann ich erst draußen.', riddleLk: 'Ich bestehe aus rRNA und Proteinen und bin noch nicht fertig. Komplett werde ich erst draußen.' },
    { id: 'ribo80', name: 'Ribosom (80S)', sites: ['r_membran', 'y_sol', 'k_huelle'], riddle: 'Ich baue nach der Anleitung der mRNA Proteine zusammen, frei im Plasma oder auf einer Membran sitzend.', riddleLk: 'Ich übersetze mRNA in eine Aminosäurekette.' },
    { id: 'ribo70', name: 'Ribosom (70S)', sites: ['mi_matrix', 'c_stroma'], riddle: 'Ich baue auch Proteine, bin aber kleiner und gleiche denen der Bakterien. Ich arbeite in Organellen mit eigener DNA.', riddleLk: 'Ich übersetze mRNA, bin aber kleiner als meine Verwandten im Cytoplasma und ähnle denen der Bakterien.' },
    { id: 'chaperon', lk: true, name: 'Chaperon (BiP)', sites: ['r_lumen'], riddle: 'Ich helfe frisch gebauten Proteinen, sich richtig zu falten, gleich nachdem sie durch eine Membran gefädelt wurden.' },
    { id: 'lipidenzym', lk: true, name: 'Enzym der Phospholipidsynthese', sites: ['s'], riddle: 'Ich baue Phospholipide für neue Membranen.' },
    { id: 'glykosyl', lk: true, name: 'Glykosyltransferase', sites: ['g_zisterne'], riddle: 'Ich hänge Zuckerbausteine aneinander und baue so Hemicellulosen und Pektine.' },
    { id: 'porin', lk: true, name: 'Porin', sites: ['mi_aussen'], riddle: 'Ich bilde eine große Pore, durch die kleine Moleküle in einen schmalen Zwischenraum gelangen.' },
    { id: 'atpsynthase', name: 'ATP-Synthase', sites: ['mi_innen', 'c_thyl'], riddle: 'Ich bin eine winzige Turbine in einer Membran und stelle ATP her, den Energieträger der Zelle.', riddleLk: 'Protonen strömen durch mich ihrem Gefälle nach. Dabei drehe ich mich wie ein Rotor und baue ATP.' },
    { id: 'komplex4', lk: true, name: 'Cytochrom-c-Oxidase', sites: ['mi_innen'], riddle: 'Ich gebe Elektronen am Ende einer Kette an Sauerstoff weiter. Dabei entsteht Wasser.' },
    { id: 'citrat', lk: true, name: 'Citrat-Synthase', sites: ['mi_matrix'], riddle: 'Ich verknüpfe Acetyl-CoA mit Oxalacetat und starte damit einen Kreislauf.' },
    { id: 'ringdna', name: 'Ringförmige DNA', sites: ['mi_matrix', 'c_stroma'], riddle: 'Ich bin ein DNA-Ring wie bei Bakterien und liege in Organellen mit zwei Hüllmembranen.', riddleLk: 'Ich bin ein DNA-Ring ohne Histone, ein Erbe bakterieller Vorfahren.' },
    { id: 'tpt', lk: true, name: 'Triosephosphat-Translokator', sites: ['c_huelle'], riddle: 'Ich tausche Triosephosphat gegen Phosphat und versorge das Cytoplasma mit Zuckerbausteinen.' },
    { id: 'ps2', lk: true, name: 'Photosystem II', sites: ['c_thyl'], riddle: 'Ich nutze Lichtenergie, um Wasser zu spalten. Dabei wird Sauerstoff frei.' },
    { id: 'lhc', lk: true, name: 'Lichtsammelkomplex', sites: ['c_thyl'], riddle: 'Ich bin voller Chlorophyll und Carotinoide und leite eingefangene Lichtenergie weiter.' },
    { id: 'plastocyanin', lk: true, name: 'Plastocyanin', sites: ['c_lumen'], riddle: 'Ich bin ein kleines kupferhaltiges Protein und bringe Elektronen zum Photosystem I.' },
    { id: 'rubisco', name: 'RuBisCO', sites: ['c_stroma'], riddle: 'Ich bin ein Enzym der Fotosynthese und baue CO₂ aus der Luft in Zucker ein.', riddleLk: 'Ich hänge CO₂ an einen Zucker mit fünf C-Atomen und bin wohl das häufigste Protein der Erde.' },
    { id: 'staerke', name: 'Stärkekorn', sites: ['c_stroma'], riddle: 'Ich bin ein Vorrat aus vielen Glucosebausteinen und werde dort angelegt, wo tagsüber Zucker entsteht.', riddleLk: 'Ich speichere tagsüber frisch gebildete Zucker und werde nachts wieder abgebaut.' },
    { id: 'vatpase', lk: true, name: 'V-ATPase', sites: ['v_tono'], riddle: 'Ich pumpe unter ATP-Verbrauch Protonen in einen Raum hinein und säuere ihn an.' },
    { id: 'anthocyan', name: 'Anthocyan', sites: ['v_saft'], riddle: 'Ich bin ein roter bis blauer Farbstoff, gelöst im großen Wasserspeicher der Zelle.', riddleLk: 'Ich bin ein Farbstoff und färbe Blüten rot bis blau, je nach pH-Wert.' },
    { id: 'osmotika', name: 'Gelöste Ionen und Zucker', sites: ['v_saft'], riddle: 'Wir sind gelöste Teilchen und ziehen durch Osmose Wasser an. So bleibt die Zelle prall (Turgor).', riddleLk: 'Wir ziehen osmotisch Wasser an und sorgen so für den Turgor.' },
    { id: 'glykolyse', name: 'Enzym der Glykolyse', sites: ['y_sol'], riddle: 'Ich helfe beim ersten Schritt des Zuckerabbaus und arbeite in der flüssigen Grundsubstanz der Zelle.', riddleLk: 'Ich helfe, Glucose schrittweise zu Pyruvat abzubauen.' },
    { id: 'aktin', name: 'Aktinfilament', sites: ['y_skelett'], riddle: 'Ich bin ein dünner Proteinfaden. Motorproteine laufen an mir entlang und bringen das Plasma zum Strömen.', riddleLk: 'Myosin läuft an mir entlang und treibt die Plasmaströmung an.' },
    { id: 'mikrotubulus', name: 'Mikrotubulus', sites: ['y_skelett'], riddle: 'Ich bin ein hohles Röhrchen aus Protein und gebe der Zelle von innen Halt, wie ein Gerüst.', riddleLk: 'Ich bin ein hohles Röhrchen aus Tubulin und lenke, in welche Richtung neue Cellulose abgelagert wird.' },
    { id: 'phospholipid', name: 'Phospholipid', sites: ['m', 'k_huelle', 'r_membran', 's', 'g_zisterne', 'g_vesikel', 'mi_aussen', 'mi_innen', 'c_huelle', 'c_thyl', 'v_tono'], riddle: 'Ich habe einen wasserliebenden Kopf und zwei wasserscheue Schwänze. Mit vielen anderen bilde ich jede Membran.' },
    { id: 'chlorophyll', name: 'Chlorophyll', sites: ['c_thyl'], riddle: 'Ich bin der grüne Farbstoff und fange Licht für die Fotosynthese ein.' },
    { id: 'glucose', name: 'Glucose', sites: ['y_sol', 'v_saft'], riddle: 'Ich bin ein kleiner Zucker mit sechs C-Atomen, gelöst in Flüssigkeit, und liefere der Zelle Energie.' },
    { id: 'mrna', name: 'mRNA', sites: ['k_plasma', 'y_sol'], riddle: 'Ich bin die Abschrift eines Gens und trage die Bauanleitung vom Zellkern zu den Ribosomen.' },
    { id: 'exportprotein', name: 'Neu gebautes Protein für den Export', sites: ['r_lumen', 'g_zisterne', 'g_vesikel'], riddle: 'Ich bin frisch gebaut und soll die Zelle verlassen. Mein Weg führt durch Membransysteme bis zur Zellmembran.' },
    { id: 'sauerstoff', name: 'Sauerstoff (O₂)', sites: ['c_lumen'], riddle: 'Ich entstehe, wenn bei der Fotosynthese mit Lichtenergie Wasser gespalten wird.' },
    { id: 'katalase', name: 'Katalase', sites: ['p'], riddle: 'Ich zerlege giftiges Wasserstoffperoxid in Wasser und Sauerstoff, und zwar in einem kleinen Bläschen.', riddleLk: 'Ich zerlege giftiges Wasserstoffperoxid in Wasser und Sauerstoff.' }
  ]
};
