'use strict';
/* Eingebaute Lebensmittel: Durchschnittswerte pro 100 g (Getränke: pro 100 ml), im Zweifel leicht aufgerundet.
   Format: Name|kcal|Protein|Kohlenhydrate|Fett|Einheit:Gramm (optional) */
const DBRAW={
'Obst':`Avocado|170|2|2|16
Apfel|55|0.3|12.5|0.2|Stück:180
Erdbeeren|34|0.8|6|0.4
Banane|93|1|20|0.3|Stück:120
Himbeeren|43|1.3|5|0.5
Heidelbeeren|46|0.7|8.5|0.6
Brombeeren|44|1.3|6.2|0.7
Johannisbeeren, rot|43|1.2|7.3|0.3
Kirschen, süß|63|1|14|0.3
Weintrauben|70|0.7|16|0.3
Birne|58|0.5|12.5|0.3|Stück:170
Orange|47|1|9|0.2|Stück:170
Mandarine|50|0.7|10.5|0.3|Stück:65
Clementine|47|0.8|10|0.2|Stück:65
Grapefruit|42|0.7|8|0.1|Stück:250
Zitrone|35|0.8|4|0.5|Stück:70
Limette|35|0.7|6|0.2|Stück:50
Kiwi|61|1.1|11|0.6|Stück:75
Mango|62|0.7|13.5|0.4|Stück:250
Ananas|55|0.5|12|0.2
Wassermelone|32|0.6|7|0.2
Honigmelone|40|0.7|9|0.1
Pfirsich|42|0.9|9|0.2|Stück:120
Nektarine|46|1.1|9.5|0.3|Stück:130
Aprikose|46|1|9|0.2|Stück:45
Pflaume|48|0.7|10.5|0.2|Stück:35
Granatapfelkerne|80|1.6|15|1
Papaya|40|0.5|8.5|0.2
Maracuja|75|2.2|12|0.6|Stück:20
Litschi|68|0.9|15.5|0.4
Feige, frisch|68|1|14.5|0.4|Stück:50
Kaki|72|0.6|16.5|0.3|Stück:180
Drachenfrucht|55|1.2|10|0.5
Kokosnuss, frisch|360|3.5|6|34
Beerenmischung, tiefgekühlt|42|1|7|0.4
Apfelmus, ungesüßt|50|0.3|11.5|0.2
Datteln, getrocknet|290|2.2|67|0.4|Stück:8
Rosinen|305|3|70|0.6
Cranberrys, getrocknet|330|0.3|78|1.2
Aprikosen, getrocknet|245|3.5|50|0.5|Stück:8
Granny Smith|50|0.4|11|0.2|Stück:180
Blutorange|50|0.9|10|0.2|Stück:170
Pomelo|38|0.8|8.6|0
Cantaloupe-Melone|34|0.8|7.5|0.2
Stachelbeeren|44|0.8|8.5|0.2
Sauerkirschen|53|0.9|11|0.5
Mirabellen|64|0.7|14|0.2
Physalis|53|1.9|10|0.7
Sternfrucht|31|1|6.5|0.3
Guave|68|2.6|14|1
Quitte|57|0.4|13|0.1
Rhabarber|21|0.9|3.5|0.2
Ananas, Dose|60|0.4|14.5|0.1
Pfirsiche, Dose|65|0.5|15|0.1
Mandarinen, Dose|65|0.6|15|0.1
Obstsalat|55|0.6|12.5|0.2
Açaí-Püree, ungesüßt|60|1|2|5
Mango, tiefgekühlt|62|0.7|13.5|0.4
Bananenchips|520|2.3|58|33
Feigen, getrocknet|250|3.5|56|1|Stück:20
Pflaumen, getrocknet|240|2.2|55|0.4|Stück:9
Mango, getrocknet|330|2.5|78|1
Goji-Beeren, getrocknet|350|14|65|0.4
Kokosraspeln|620|6.5|7|62`,
'Gemüse':`Tomate|19|0.9|2.8|0.2|Stück:90
Cherrytomaten|22|1|3.5|0.3
Gurke|14|0.7|2|0.1
Paprika, rot|34|1.1|6|0.4|Stück:160
Paprika, gelb|30|1|5.5|0.3|Stück:160
Paprika, grün|20|1|3|0.2|Stück:160
Karotte|36|0.8|6.8|0.2|Stück:80
Brokkoli|35|3.3|3|0.4
Blumenkohl|26|2|2.8|0.3
Zucchini|20|1.6|2.2|0.3
Aubergine|24|1|3|0.2
Spinat|23|2.8|1|0.4
Feldsalat|20|2|1|0.4
Kopfsalat|14|1.2|1.3|0.2
Eisbergsalat|14|0.9|2|0.1
Rucola|26|2.6|2.1|0.7
Salatmix|17|1.3|1.6|0.3
Zwiebel|38|1.2|7|0.1|Stück:80
Frühlingszwiebel|30|1.8|4.5|0.2
Knoblauch|140|6|28|0.3|Zehe:3
Ingwer, frisch|70|1.7|12|0.8
Süßkartoffel, roh|88|1.6|19|0.1
Süßkartoffel, gebacken|95|2|18.5|0.2
Kartoffeln, gekocht|75|2|15|0.1
Mais, Dose|85|3|15|1.5
Erbsen, tiefgekühlt|80|5.5|11|0.5
Grüne Bohnen|33|2|4.5|0.2
Edamame, ohne Schale|125|11.5|7|5.5
Rote Bete, gekocht|45|1.5|8.5|0.1
Kürbis, Hokkaido|60|1.5|11.5|0.4
Spargel|20|2|2|0.2
Lauch|31|2|4|0.3
Weißkohl|27|1.4|4.2|0.2
Rotkohl|28|1.5|4|0.2
Sauerkraut|20|1.4|2|0.2
Grünkohl|42|4|3|0.9
Rosenkohl|43|4.2|4|0.4
Fenchel|27|1.8|3.5|0.3
Sellerie, Stange|17|1|2.2|0.2
Radieschen|16|0.9|2.2|0.1
Kohlrabi|26|1.8|3.8|0.1
Pak Choi|15|1.5|1.5|0.2
Gemüsemischung, tiefgekühlt|45|2.5|6.5|0.4
Saure Gurken|20|0.8|3.5|0.2
Oliven, grün|145|1.2|1|15|Stück:4
Oliven, schwarz|165|1.2|1.5|17|Stück:4
Getrocknete Tomaten in Öl|210|4.5|14|15
Passierte Tomaten|32|1.4|5|0.3
Champignons|22|3|0.6|0.3
Shiitake|35|2.2|5|0.5
Kräuterseitlinge|35|2.8|3.5|0.4
Chinakohl|13|1.2|1.2|0.2
Wirsing|30|3|3|0.4
Mangold|20|2|2|0.2
Rote Zwiebel|42|1.1|8.5|0.1|Stück:100
Schalotte|72|2.5|14|0.1|Stück:25
Chili, frisch|40|2|7|0.4
Jalapeños, Glas|28|1|5|0.4
Artischockenherzen, Glas|45|2|6|1
Bohnensprossen|30|3|4|0.2
Zuckerschoten|42|2.8|7|0.2
Pastinake|75|1.3|17|0.4
Petersilienwurzel|40|2.3|6|0.5
Steckrübe|38|1.1|8|0.2
Butternut-Kürbis|45|1|10|0.1
Maiskolben|96|3.3|19|1.4|Kolben:200
Tomaten, Dose, gehackt|22|1.2|3.5|0.2
Tomatenmark|85|4.5|14|0.5|EL:15
Blattspinat, tiefgekühlt|23|2.5|1.3|0.4
Rahmspinat|70|3|4|4.5
Erbsen und Möhren|50|3|7.5|0.4
Rotkohl, Glas|60|1|12|0.5
Paprika, gegrillt, Glas|40|1|6|1
Kapern|25|2.4|2|0.9
Kresse|33|4.2|2.5|0.7
Kartoffeln, roh|75|2|15.5|0.1
Ofenkartoffel|95|2.5|20|0.1|Stück:200
Rosmarinkartoffeln|135|2.5|19|5.5
Pommes, Backofen|165|2.7|26|5.5
Süßkartoffel-Pommes|175|2|25|7.5`,
'Milch & Ei':`Skyr natur|65|11|4|.2
Ei|155|13|1|11|Stück:58
Eiklar|50|11|0.8|0.1|Stück:33
Eigelb|345|16|0.5|31|Stück:19
Körniger Frischkäse|100|12.5|3|4
Körniger Frischkäse, light|70|12.5|3.3|0.8
Magerquark|68|12|4|0.2
Quark, 20 %|105|11|3.5|5
Quark, 40 %|150|9.5|3.2|11
Naturjoghurt, 1,5 %|48|3.8|5|1.5
Naturjoghurt, 3,5 %|65|3.7|5|3.6
Griechischer Joghurt, 10 %|125|4.5|4|10
Griechischer Joghurt, 2 %|72|8|4.5|2
Fruchtjoghurt|95|3.5|14|2.7
Skyr mit Frucht|78|8.5|10|0.2
Protein-Pudding|80|10|6.5|1.5
Milch, 1,5 %|47|3.5|4.9|1.5
Milch, 3,5 %|65|3.4|4.8|3.6
Milch, fettarm 0,1 %|35|3.5|5|0.1
Buttermilch|38|3.3|4|0.8
Kefir|62|3.4|4.3|3.5
Sahne, 30 %|292|2.4|3.3|30
Saure Sahne, 10 %|118|3.1|4|10
Schmand, 24 %|240|2.6|3.5|24
Crème fraîche, 30 %|295|2.4|2.8|30.5
Frischkäse, Doppelrahm|255|5.5|3.5|24.5
Frischkäse, light|120|8|5|7.5
Mozzarella|250|18.5|1|19|Kugel:125
Mozzarella, light|160|19.5|1.5|8.5|Kugel:125
Feta (Schafskäse)|270|16.5|1|23
Hirtenkäse, light|160|18|1.5|9
Gouda|360|24|0.1|29.5|Scheibe:30
Emmentaler|385|28.5|0.1|30|Scheibe:30
Cheddar|410|25|0.5|34.5|Scheibe:25
Parmesan|400|33|0.1|29.5
Camembert|300|20|0.3|24.5
Halloumi|325|22|2|26
Ricotta|150|9|3.5|11
Mascarpone|400|4.5|4|41
Harzer Käse|125|29|0.1|0.7
Butter|745|0.7|0.6|83
Haferdrink|45|0.8|7|1.4
Mandeldrink, ungesüßt|15|0.5|0.3|1.2
Sojadrink, ungesüßt|35|3.5|0.5|2
Sojajoghurt, natur|52|4|2|2.5
Naturjoghurt, 0,1 %|36|4.5|4.3|0.1
Skyr Vanille|85|9|11|0.2
Proteinjoghurt|60|10|4|0.2
Proteinmilch|60|8|4|1.5
Kakao, Fertiggetränk|75|3.3|10|2
Ayran|35|1.7|2.5|1.7
Vanillepudding|95|3|15|2.5
Grießpudding|105|3.5|16|3
Sahnejoghurt|135|3|14|7.5
Kräuterquark|140|8|4|10
Spiegelei|195|13.5|0.5|15.5|Stück:60
Burrata|330|14|1|30|Kugel:125
Brie|340|20|0.1|28.5
Ziegenfrischkäse|260|17|1|21
Bergkäse|400|29|0|31.5|Scheibe:30
Gouda, light|265|30|0|16|Scheibe:30
Scheiblettenkäse|260|13|5|21|Scheibe:20
Reibekäse (Pizzakäse)|330|24|0.5|26
Frischkäse mit Kräutern|240|5.5|3.5|22.5
Sprühsahne|260|2.5|9|24
Kondensmilch, 7,5 %|135|6.5|10|7.5|TL:10
Barista Haferdrink|60|1|6.5|3
Kokosjoghurt|110|1|5|9.5
Butterschmalz|900|0|0|99.5|EL:12`,
'Fleisch & Fisch':`Hähnchenbrust ohne Haut, roh|110|23|0|2
Hähnchenbrust, gebraten|165|31|0|4.5
Hähnchenschenkel mit Haut, roh|200|18|0|14
Hähnchenschenkel ohne Haut, roh|135|19.5|0|6.5
Putenbrust, roh|108|24|0|1.3
Rinderhackfleisch, roh|240|19|0|18
Tatar (Rinderhack, mager)|125|21.5|0|4.3
Gemischtes Hackfleisch, roh|265|18|0|21.5
Rindersteak, mager, roh|130|22|0|4.5
Rindergulasch, roh|145|21|0|7
Schweineschnitzel, roh|112|22|0|2.5
Schweinefilet, roh|112|22|0|2.5
Schweinenacken, roh|210|18|0|15.5
Lamm, roh|200|18.5|0|14
Kochschinken|112|20|1|3|Scheibe:20
Putenbrust-Aufschnitt|105|21.5|1.5|1.5|Scheibe:15
Salami|375|21|1|32|Scheibe:8
Speck, roh|330|16|0.5|29.5
Wiener Würstchen|285|13|0.5|26|Stück:50
Bratwurst|300|13|1|27.5|Stück:100
Lachsfilet, roh|200|20|0|13
Räucherlachs|185|22|0.5|10.5
Thunfisch im eigenen Saft|112|25.5|0|1
Thunfisch in Öl, abgetropft|200|25|0|11
Kabeljau, roh|80|18|0|0.7
Seelachs, roh|80|18|0|0.8
Forelle, roh|120|20|0|4.5
Makrele, geräuchert|305|20|0|25
Hering, roh|205|18|0|15
Garnelen|90|20|0.5|1
Fischstäbchen|200|12.5|18|8.5|Stück:30
Hähnchenbrust-Aufschnitt|100|21|1.5|1.2|Scheibe:15
Chicken Nuggets|265|15|18|14.5|Stück:18
Chicken Wings|240|19|0|18
Rinderhack, 5 % Fett|130|21|0|5
Frikadelle|260|15|9|18|Stück:80
Leberkäse|300|12|1|27.5|Scheibe:120
Parmaschinken|265|28|0|17|Scheibe:15
Mortadella|300|15|1|26.5|Scheibe:15
Leberwurst|330|14|1.5|30
Geflügelwurst|180|14|1|13.5|Scheibe:15
Chorizo|455|24|2|39
Pulled Pork|190|20|5|10
Gyros|220|18|2|16
Dönerfleisch|230|18|3|16
Entenbrust|200|19|0|13.5
Thunfischsteak, roh|110|24|0|1.5
Dorade, roh|120|20|0|4.5
Zander, roh|85|19|0|0.9
Pangasius, roh|90|15|0|3.5
Tintenfisch|80|16|1|1
Miesmuscheln|85|12|3|2.5
Sardinen in Öl|210|24|0|12.5
Matjes|250|16|0|21
Surimi|95|8|14|0.8`,
'Vegetarisch & Hülsenfrüchte':`Tofu natur|140|14|2|8.5
Räuchertofu|180|18|2|11
Tempeh|175|19|3|9
Seitan|150|27|5|2
Veganes Hack|175|17|6|8
Falafel|290|9|26|15|Stück:20
Kichererbsen, Dose|125|7|17|2.5
Kichererbsen, getrocknet|345|19.5|45|6
Kidneybohnen, Dose|105|8|14|0.6
Schwarze Bohnen, Dose|105|7.5|14|0.6
Weiße Bohnen, Dose|95|7|13|0.5
Linsen, gekocht|118|9|17|0.5
Rote Linsen, getrocknet|345|25|51|1.7
Linsen, getrocknet|335|24|49|1.6
Hummus|270|7|12|20
Dattel-Curry-Dip|305|3.5|13|26|EL:20
Seidentofu|55|5|2|3
Vegane Würstchen|230|17|5|15.5|Stück:50
Veganes Burger-Patty|230|17|6|15|Stück:113
Vegane Hähnchenstücke|160|20|5|6
Lupinen-Schnetzel|120|15|4|5
Rote Linsen, gekocht|115|9|17|0.4
Baked Beans|80|4.7|13.5|0.3`,
'Reis, Nudeln & Getreide':`Haferflocken|372|13.5|59|7
Reis, gekocht|130|2.7|28|.3
Reis, roh|350|7|78|0.8
Vollkornreis, gekocht|130|2.8|26|1
Basmatireis, gekocht|130|3|28|.3
Quinoa, gekocht|120|4.4|19|1.9
Quinoa, roh|368|14|59|6
Nudeln, gekocht|155|5.5|31|0.8
Nudeln, roh|358|12.5|71.5|1.6
Vollkornnudeln, gekocht|145|5.8|26|1.1
Vollkornnudeln, roh|348|14|62|2.5
Linsennudeln, roh|345|25|50|2
Couscous, gekocht|125|4|24|0.5
Bulgur, gekocht|110|3.5|20|0.4
Hirse, gekocht|120|3.5|23|1
Gnocchi|170|4|36|0.6
Müsli, ungesüßt|365|11|59|7.5
Knuspermüsli|455|8.5|64|17
Cornflakes|378|7|84|0.9
Grieß|345|10.5|72|1
Weizenmehl, Type 405|348|10|72|1
Dinkelmehl, Type 630|350|12|70|1.2
Vollkornmehl|335|12|60|2
Speisestärke|350|0.3|86|0.1
Chiasamen|445|18|3|32|EL:12
Leinsamen|500|22|3|37|EL:10
Jasminreis, gekocht|130|2.7|29|0.2
Wildreis, gekocht|100|4|21|0.3
Sushi-Reis, gekocht|140|2.5|31|0.3
Reisnudeln, gekocht|110|1.8|25|0.2
Glasnudeln, gekocht|95|0.1|23|0.1
Mie-Nudeln, gekocht|140|4.5|27|1.5
Spätzle|155|5.5|28|2.2
Polenta, gekocht|70|1.6|15|0.3
Couscous, roh|355|12.5|72|1.1
Bulgur, roh|345|12|69|1.5
Buchweizen, roh|360|13|71|3.4
Amaranth, roh|370|14|63|7
Haferkleie|345|17|48|7.5
Puffreis|380|8|82|2.5
Tortellini, frisch|260|11|38|7
Ravioli, Dose|90|3|13|2.5`,
'Brot & Gebäck':`Vollkornbrot|210|7|38|1.5|Scheibe:50
Roggenmischbrot|225|6.5|45|1.2|Scheibe:45
Weißbrot|255|8|50|1.8|Scheibe:30
Toastbrot|265|8|48|3.8|Scheibe:25
Vollkorntoast|245|9|41|3.8|Scheibe:25
Eiweißbrot|265|22|9|13.5|Scheibe:45
Brötchen|270|9|54|1.6|Stück:60
Vollkornbrötchen|245|9|43|2.5|Stück:65
Baguette|265|8.5|54|1.3
Ciabatta|265|8.5|50|3
Knäckebrot|350|10|65|2|Scheibe:10
Reiswaffel|385|8|82|2.8|Stück:8
Wrap|310|8|51|7|Stück:62
Laugenbrezel|280|8.5|52|3.5|Stück:85
Bagel|270|10|51|2|Stück:85
Croissant|420|8|45|23|Stück:60
Pfannkuchen|215|7|26|9|Stück:80
Waffel|330|7|40|16|Stück:60
Muffin, Schoko|410|5.5|50|21|Stück:90
Käsekuchen|285|8|28|15.5|Stück:130
Apfelkuchen|235|3|34|9.5|Stück:130
Donut|420|6|48|23|Stück:60
Dinkelbrot|235|8.5|44|2|Scheibe:50
Pumpernickel|190|5.5|38|1|Scheibe:40
Sauerteigbrot|245|8|48|1.5|Scheibe:50
Fladenbrot|265|8.5|52|2
Naan|290|9|48|6.5|Stück:90
Brioche|350|8|50|12.5|Stück:40
Laugenbrötchen|270|8.5|52|2.8|Stück:70
Laugeneck (Butter-Laugencroissant)|385|7.5|45|19.5|Stück:90
Körnerbrötchen|285|10|45|6.5|Stück:70
Eiweißbrötchen|275|22|10|15|Stück:70
Rosinenbrötchen|285|8|52|4.5|Stück:60
Zwieback|395|10|75|5|Stück:10
Blätterteig|395|5.5|35|26
Hefezopf|330|8|50|10|Scheibe:50
Berliner|330|6|45|14|Stück:70
Zimtschnecke|370|6|50|16|Stück:90
Schoko-Croissant|430|7.5|45|24|Stück:70
Butterbrezel|330|8|45|13|Stück:100
Brownie|440|5.5|55|22|Stück:60
Bananenbrot|330|5|46|14|Scheibe:70`,
'Nüsse, Öle & Aufstriche':`Walnüsse|690|15|11|65
Paranüsse|675|14|4|67|Stück:5
Mandeln|615|21|6|54
Haselnüsse|660|14|7|63
Cashewkerne|590|18|28|46
Erdnüsse|600|26|10|49
Pistazien|600|21|17|48
Macadamia|735|8|5|75
Studentenfutter|490|12|38|31
Sonnenblumenkerne|600|21|12|50
Kürbiskerne|590|33|5|48
Sesam|600|19|5|53
Erdnussmus|625|26|12|52|EL:15
Mandelmus|645|21|7|57|EL:15
Nuss-Nougat-Creme|540|6|57|31|EL:15
Honig|325|0.3|80|0|EL:20
Marmelade|250|0.4|60|0.1|EL:20
Ahornsirup|270|0.1|67|0.1|EL:20
Olivenöl|900|0|0|100|EL:12
Rapsöl|900|0|0|100|EL:12
Kokosöl|895|0|0|99|EL:12
Margarine|640|0.2|0.5|71
Pesto, grün|460|5|6|45|EL:15
Mayonnaise|720|1|2|79|EL:15
Ketchup|108|1.3|24|0.2|EL:17
Senf|95|6|5.5|5|EL:15
Sojasauce|65|8|7|0.1|EL:15
Sriracha|110|1.5|23|1|EL:15
Kokosmilch|190|1.8|3|19
Kokosmilch, light|75|0.8|1.5|7.3
Tahini|650|22|10|57|EL:15
Pinienkerne|680|14|4|68
Pekannüsse|700|9|4|72
Hanfsamen|565|31|4|49
Cashewmus|600|18|28|47|EL:15
Haselnussmus|660|14|6|64|EL:15
Erdnüsse, geröstet und gesalzen|600|25|9|50
Leinöl|900|0|0|100|EL:12
Sesamöl|900|0|0|100|EL:12
Guacamole|160|2|6|14
Tzatziki|115|4|4|9
Aioli|700|1|2|76|EL:15
Kräuterbutter|680|1|1|75|TL:8
Pflaumenmus|200|0.6|47|0.3|EL:20
Agavendicksaft|305|0|76|0|EL:20`,
'Süßes & Snacks':`Milchschokolade|540|7|57|31|Stück:5
Zartbitterschokolade, 70 %|580|8.5|36|43|Stück:5
Weiße Schokolade|550|6|58|33|Stück:5
Gummibärchen|343|6.5|77|0.2
Butterkekse|440|8|74|12|Stück:5
Schokokekse|500|6|62|25|Stück:12
Proteinriegel|370|33|33|13|Stück:50
Müsliriegel|420|7|62|15|Stück:25
Chips|540|6|50|34
Salzstangen|385|11|74|4.5
Popcorn, gesalzen|480|9|53|24
Vanilleeis|205|3.5|24|10.5|Kugel:50
Fruchteis, Sorbet|125|0.4|30|0.3|Kugel:50
Zucker|400|0|100|0|TL:5
Whey-Proteinpulver|395|78|7|6.5|Portion:30
Veganes Proteinpulver|385|74|6|6.5|Portion:30
Kakaopulver, ungesüßt|370|20|11|21|EL:8
Lakritz|335|3.5|78|0.5
Marzipan|490|8|56|25
Schokoriegel mit Karamell|480|4.5|65|22|Stück:50
Waffelriegel mit Schokolade|520|6|60|28|Stück:22
Pralinen|520|5|55|31|Stück:12
Schokokuss|395|3|68|12|Stück:20
Haferkekse|460|6|65|19|Stück:12
Löffelbiskuits|390|8|80|4|Stück:6
Lebkuchen|365|5|70|7|Stück:25
Spekulatius|480|6|70|20|Stück:8
Zimtsterne|435|8|60|18|Stück:8
Vanillekipferl|515|6|55|30|Stück:7
Christstollen|400|6|55|17|Scheibe:50
Dominosteine|375|4|65|11|Stück:10
Gebrannte Mandeln|500|14|50|27
Erdnussflips|540|13|50|32
Tortilla-Chips|495|7|60|25
Popcorn, süß|460|5|75|16
Energy Balls|420|10|50|20|Stück:20
Protein-Chips|410|40|35|12
Frozen Yogurt|130|3.5|24|2.5
Softeis|180|3.8|28|6|Portion:120
Eis am Stiel mit Schokolade|330|4|30|22|Stück:80
Wassereis|80|0|20|0|Stück:60
Schokopudding|120|3.3|18|3.8
Tiramisu|280|5|28|16.5
Panna cotta|245|3|20|17
Mousse au Chocolat|305|5.5|28|19
Apfelstrudel|230|3|32|10|Stück:120
Puderzucker|400|0|100|0|EL:10
Brauner Zucker|390|0|97|0|TL:5
Mandelmehl|580|40|8|43
Zartbitter-Kuvertüre|530|6|48|35
Schokotropfen|500|5|60|27`,
'Getränke':`Ingwer-Shot|45|.3|10|0|Shot:60
Kaffee, schwarz|2|0.2|0.3|0|Tasse:200
Cappuccino, Milch 3,5 %|40|2.2|3.2|2.2|Tasse:200
Latte Macchiato, Milch 3,5 %|50|2.8|4|2.8|Glas:300
Orangensaft|45|0.7|9.5|0.2|Glas:200
Apfelsaft|46|0.1|11|0.1|Glas:200
Apfelschorle|26|0.1|6.2|0|Glas:300
Cola|42|0|10.6|0|Glas:300
Cola ohne Zucker|0.4|0|0|0|Glas:300
Eistee|28|0|6.8|0|Glas:300
Energydrink|46|0|11|0|Dose:250
Smoothie, Frucht|56|0.6|12.5|0.2|Glas:250
Kokoswasser|20|0.2|4.7|0|Glas:250
Bier|43|0.5|3.2|0|Flasche:500
Alkoholfreies Bier|26|0.4|5.5|0|Flasche:500
Weißwein, trocken|75|0.1|1.5|0|Glas:200
Rotwein, trocken|80|0.1|1.5|0|Glas:200
Aperol Spritz|95|0|10|0|Glas:250
Wasser|0|0|0|0|Glas:250
Tee, ungesüßt|1|0|0.2|0|Tasse:250
Espresso|2|0.1|0.3|0|Tasse:30
Flat White, Milch 3,5 %|50|2.8|4|2.6|Tasse:180
Cappuccino, Haferdrink|35|0.6|5|1.3|Tasse:200
Matcha Latte, Haferdrink|55|1|9|1.5|Glas:300
Chai Latte|70|2.5|11|1.8|Glas:300
Heiße Schokolade|80|3.3|11|2.5|Tasse:250
Limonade|40|0|10|0|Glas:300
Multivitaminsaft|50|0.3|11.5|0.1|Glas:200
Traubensaft|70|0.2|17|0|Glas:200
Tomatensaft|17|0.8|3|0.1|Glas:200
Kombucha|15|0|3.5|0|Flasche:330
Protein-Shake, fertig|60|8|5|1|Flasche:330
Smoothie, grün|45|1|9|0.4|Glas:250
Isotonisches Getränk|25|0|6|0|Flasche:500
Prosecco|80|0.1|2|0|Glas:150
Hugo|70|0|7|0|Glas:250
Gin Tonic|80|0|7|0|Glas:250
Weizenbier|45|0.5|3.5|0|Flasche:500
Radler|45|0.3|7|0|Flasche:500
Cocktail, fruchtig|110|0.3|14|0|Glas:300
Wodka|230|0|0|0|Shot:20`,
'Gerichte & Imbiss':`Pizza Margherita|245|10|31|8.5|Stück:350
Pizza Salami|265|11|29|11.5|Stück:350
Döner im Brot|220|12|19|10.5|Stück:380
Lahmacun|240|10|30|8.5|Stück:200
Burger|255|13|23|12.5|Stück:220
Pommes|310|3.7|37|16
Lasagne|155|8|13|8
Spaghetti Bolognese|140|7|17|4.5
Spaghetti Carbonara|210|8.5|23|9
Sushi, gemischt|150|5.5|25|3|Stück:28
Curry mit Hähnchen und Reis|145|8|16|5
Chili con Carne|115|8.5|8|5
Kartoffelpüree|100|2|13.5|4.2
Bratkartoffeln|150|2.5|19|7
Kartoffelsalat mit Mayo|155|2|14|10
Caesar Salad|155|8|6|11
Gemüsesuppe|35|1.2|5|0.9
Rührei|180|12|1.2|14
Milchreis|125|3.5|20|3.3
Porridge mit Milch|110|4.5|14|3.7
Cheeseburger|260|13|27|11|Stück:115
Burger, doppelt|250|13|19|13.5|Stück:230
Chicken Burger|250|11|27|11|Stück:190
Hot Dog|260|10|26|13|Stück:120
Currywurst mit Sauce|200|9|9|14|Portion:250
Pommes mit Mayo|330|3.5|33|20
Dürüm Döner|210|11|20|9.5|Stück:400
Falafel-Dürüm|210|6|27|8.5|Stück:350
Pizza Funghi|230|9.5|30|8|Stück:350
Pizza Tonno|250|12|29|9.5|Stück:350
Pizza Hawaii|235|10.5|31|7.5|Stück:350
Flammkuchen|260|8|27|13|Stück:300
Calzone|240|10.5|29|9|Stück:400
Pasta Arrabbiata|135|4|23|3
Pasta mit Pesto|210|6|26|9
Pasta Aglio e Olio|200|5.5|28|7.5
Risotto|145|3.5|20|5.5
Burrito|190|8|23|7|Stück:350
Tacos|220|9|20|11.5|Stück:100
Nachos mit Käse|330|9|35|17.5
Quesadilla|280|12|25|15
Poke Bowl mit Lachs|140|8|17|4.5
Bowl mit Hähnchen|135|9.5|15|4
Gebratene Nudeln|160|5|22|5.5
Gebratener Reis|165|4.5|24|5.5
Pad Thai|170|7|22|6
Ramen|90|4.5|11|3
Pho|60|4.5|7|1.5
Frühlingsrolle|230|5|27|11.5|Stück:60
Maki mit Lachs|150|5|27|2.5|Stück:25
California Roll|155|4|27|3.5|Stück:30
Nigiri|150|7|26|1.5|Stück:35
Dim Sum|200|8|25|7.5|Stück:25
Butter Chicken|150|11|6|9
Chicken Tikka Masala|145|11|6|8.5
Dal|115|6|15|3.5
Schnitzel, paniert|230|18|12|12.5|Stück:150
Gulasch|125|13|4|6
Käsespätzle|240|10|24|11.5
Maultaschen|200|9|24|7.5|Stück:60
Kartoffelgratin|125|3.5|11|7.5
Ofengemüse|80|1.8|8|4.5
Omelett|160|11|1|12.5
Avocado-Toast|230|5.5|22|13.5|Scheibe:110
Overnight Oats|150|6|20|4.5
Brötchen mit Käse|280|12|33|11|Stück:120
Brötchen mit Schinken|240|12|33|6|Stück:120
Toast Hawaii|220|11|20|10.5|Stück:150
Wrap mit Hähnchen|190|11|20|7|Stück:250
Griechischer Salat|110|4|4|8.5
Nudelsalat|190|4.5|20|10.5
Couscous-Salat|150|4|22|5
Tomate-Mozzarella|170|9|3|13.5
Linsensuppe|90|5.5|12|2.5
Kartoffelsuppe|75|2|9|3.5
Tomatensuppe|55|1.2|7|2.5
Hühnersuppe|45|4|4|1.5
Kürbissuppe|60|1.2|6|3.5
Erbseneintopf|90|5.5|10|3`,
'Saucen & Dressings':`Tomatensauce für Pasta|50|1.5|7.5|1.5
Bolognese-Sauce|95|6|5|5.5
Rahmsauce|120|2|5|10
Käsesauce|180|7|6|14
Kokos-Currysauce|140|1.5|7|12
Bratensauce|40|1|5|1.8
Hollandaise|480|1.5|4|51
BBQ-Sauce|150|1|35|0.3|EL:17
Sweet-Chili-Sauce|210|0.4|51|0.3|EL:17
Teriyaki-Sauce|90|5|17|0|EL:15
Curry-Ketchup|115|1.2|25|0.4|EL:17
Erdnusssauce|380|11|20|28|EL:15
Pesto rosso|380|5|10|35|EL:15
Ajvar|90|1.5|8|5.5|EL:15
Sambal Oelek|60|2|5|3|TL:5
Meerrettich|70|2|11|1.5|TL:5
Mayonnaise, light|300|1|8|29|EL:15
Remoulade|500|1|6|52|EL:15
Joghurt-Dressing|120|2|7|9.5|EL:15
Caesar-Dressing|450|2|4|47|EL:15
Vinaigrette|300|0.3|6|30|EL:15
Balsamico-Creme|240|0.5|58|0|EL:15
Gemüsebrühe, zubereitet|5|0.3|0.5|0.2`
};
const IDS={'Avocado':'avo','Skyr natur':'skyr','Ei':'ei','Körniger Frischkäse':'korn','Ingwer-Shot':'ingwer','Haferflocken':'hafer','Banane':'banane','Walnüsse':'walnuss','Paranüsse':'para','Olivenöl':'oel','Reis, gekocht':'reis','Quinoa, gekocht':'quinoa','Kartoffeln, gekocht':'kart','Tofu natur':'tofu','Lachsfilet, roh':'lachs','Hähnchenbrust ohne Haut, roh':'huhn'};
const DB=Object.entries(DBRAW).flatMap(([cat,t])=>t.split('\n').map(l=>{const[n,k,p,c,f,u]=l.split('|');const o={id:IDS[n]||'db:'+n,n,k:+k,p:+p,c:+c,f:+f,cat,typ:1};if(u){const[a,g]=u.split(':');o.u={n:a,g:+g}}return o}));
