// ─────────────────────────────────────────────────────────────
// película — caja de DVD en 3D
//
// Arma una caja de DVD con Three.js. La tapa y la contratapa se eligen al azar
// entre tapa1.png … tapa16.png y contra1.png … contra16.png (siempre el mismo
// número para las dos). El lomo es gris.
//
// Con el mouse:
//   · arrastrar  → rota la caja libremente
//   · clic       → abre o cierra la tapa (como un libro)
//   · rueda      → acerca o aleja
//
// El texto interior se imprime sobre la cara interna de la tapa delantera.
// Se lee desde el <script id="texto-interior"> de pelicula.html.
// ─────────────────────────────────────────────────────────────

(() => {
  'use strict';

  if (window.esDispositivoMovil === true) {
    return;
  }

  const contenedor = document.querySelector('#escena3d');
  const fondoTexto = document.querySelector('#texto-fondo');
  const fondoInterior = document.querySelector('.texto-fondo__interior');
  const fondoParrafo = document.querySelector('#texto-fondo-parrafo');
  const textoInterior =
    (document.querySelector('#texto-interior')?.textContent || '').trim() ||
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

  if (!contenedor || !window.THREE) {
    console.warn('[pelicula] falta el contenedor o Three.js');
    return;
  }

  const THREE = window.THREE;

  // ── Medidas de la caja ──────────────────────────────────────
  // En decímetros: 13,5 × 19 × 1,4 cm.
  const ANCHO = 1.35;
  const ALTO = 1.9;
  const PROFUNDIDAD = 0.14;
  const ESPESOR = 0.022;
  const HOLGURA = 0.0008; // separación fina entre las dos mitades, como la unión real
  const PROFUNDIDAD_MARCO = PROFUNDIDAD / 2 - ESPESOR - HOLGURA;
  const Z_MARCO_TRASERO =
    (-PROFUNDIDAD / 2 + ESPESOR - HOLGURA) / 2;
  const Z_MARCO_DELANTERO =
    (HOLGURA + PROFUNDIDAD / 2 - ESPESOR) / 2;

  const CARPETA_TAPAS = 'imagenes/Tapas/';
  const TOTAL_TAPAS = 16;

  // Textos que aparecen detrás de la caja al hacer clic en el disco. La clave
  // es el número de portada (1–16). Mientras no haya un texto propio para esa
  // portada, se usa el texto provisorio.
  //
  // Une todo en un solo texto continuo: sin párrafos ni separadores.
  function limpiarTexto(texto) {
    return texto
      .split('\n')
      .map((linea) => linea.trim())
      .filter((linea) => linea && !/^[-=]{2,}$/.test(linea))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const TEXTOS_DISCO = {
    1: `
      Jóvenes lindos, naturales y dotados, escenarios reales y una historia muy bien contada, es lo que llama la atención de esta segunda película gay de producción totalmente nacional. Como en “Una Noche...” la historia está centrada en tres amigos: Sebas, Leo y Nico.
      En la primera escena lo vemos a Sebas (Gonzalo Forte) haciendo footing por el Rosedal, cuando se cruza con Guido andando en rollers. Se miran, se dan vuelta y se vuelven a mirar. Sin perder un segundo van a la casa de Sebas en San Telmo, para dar rienda suelta a tanta hormona alborotada. Lo que sigue es una sucesión ininterrumpida de franela, besos negros, chupadas de orto y pija que culminan en acabadas espectaculares por parte de los chicos. Un detalle del backstage: 17 son los tatuajes que luce Guido en todo su cuerpo, los que, junto al piercing en la lengua de Sebas, representan una característica muy común en los jóvenes de hoy en día.
      El segundo protagonista del video es Leo (Lionel Carrera), con sus 21 años recién cumplidos. Su rostro es increíblemente hermoso y tierno, pero ése no es su único mérito. Camino a la Facultad de Derecho recibe un llamado de Sebas para concertar una reunión entre los tres. Luego, y antes de ir al aula, Leo se hace un “yirito” por el baño de la facu. ¡Cuántas historias guardadas en esos azulejos empañados por tanto sudor! Allí lo espera un personaje muy exótico y de muy buen cuerpo (Christian Santos). Chris está meando tranquilo, cuando Leo se pone a su lado. La forma en que lo mira es digna de repetirse una y otra vez, y la cámara lo acompaña durante todo ese proceso de seducción que los llevará a una buena culeada, que además está muy bien filmada -mereciendo un elogio especial la excelente iluminación-. El ambiente es archiconocido en el circuito gay; los baños públicos son parte de la fantasías de muchos, y aquí vemos la de Leo hecha realidad. A partir de este encuentro descubrimos otra Gran virtud en nuestro benjamín: su enorme verga, que será degustada ininterrumpidamente por Chris en esta escena tan caliente que ratoneará a más de uno.
      El tercer amigo hace su aparición en el tercer segmento. Nico (Nahuel Aimará) es extrovertido, simpático, divertido y muy calentón. Cuando Leo intenta localizarlo con su móvil, Nico está matándose (sí, leíste bien) en un telo con Matías (San Juan), otro hallazgo del director. Los chicos se muestran tal cual son, sin importar que la cámara los esté filmando. Hacen de todo, una y otra vez, como si fuera La Última Cogida de sus vidas; tanto se revuelcan que se nota la dificultad de la cámara en tomarlos prolijamente. Los pendejos la pasaron de 10. Eso queda claro.
      Para el final se reserva lo mejor. La charla entre los tres amigos es imperdible: levantarse al chongo de la pizzería del barrio es el desafío que los tiene a maltraer. Nuevamente el tema de las fantasías entra en juego. ¿Quién no habrá soñado alguna vez con apretarse al delivery de un comercio? Más aún si tiene porte de macho, como el de esta película (Juan Cruz Real). A diferencia de otros, estos chicos concretan su fantasía. Juan es absolutamente natural, se muestra tal cual es: morboso y calentón. Además de bien dotado, cumple solamente rol de activo, y cuando garcha no se calla nada. Es sucio verbalmente, y esto revienta el bocho de los protagonistas, que maman su pija con mucho deseo. A continuación Juan Cruz se coge a Nico, en primer lugar, y luego a Sebas, en la culeada más grosa de toda la peli. Leo no se queda atrás y arremete con el orto de Nico, en esta memorable orgía que nos depara el final de “Debutantes”, el tan esperado segundo video de Darío Marxxx.
    `,
    2: `
      When Raging Stallion brings together a group of hot men sex is bound to happen in the Heat of the Moment. With a small cast of six, each man is a star. In the beautiful South American sun these six studs, suck and fuck in wild abandon! Pedro, Andres, Sebastian and Felipe are hanging out by the pool when the Austin Wilde and Angelo Marconi arrive. Austin strips and jumps into the pool and when he leaves the pool he's not alone. Andres de la Serna follows Austin to the back of the house and gets onto his knees. Austin is beautiful and dark skinned with an amazing muscular body. As Andre sucks him off another pair arrive and then another. Soon all six men are sucking dick. Each man with a dick in his mouth or in his hand. This lineup is stunning with muscles and hard cock in every direction. Pedro Andreas grabs Angelo and takes him pack by the pool for around of dick sucking and ass fucking. Angelo is thick and built and Pedro is a perfect match. These two kiss and fuck with passion as the afternoon begins.Peter Fill takes a turn sucking and fucking with Pedro. Peter is big and bulky with wide shoulders and a fat uncut cock. Pedro clearly adores him, kissing passionately and fucking aggressively. Andres de la Serna and Sebastian Gola find sometime alone on the porch. Sebastian is an impressive man, tight and mucsley. His fat dick dangles between his legs covered with foreskin. Sebastian gets on his knees and services Andres enthusiastically working the cock deep into his throat before it goes deep into his ass. Austin and Angelo sneak off for a fuck in a nearby bedroom. These boys know each other well and get it on aggressively. The oral is just a quick warm up to the butt fucking. Austin fucks like a Raging Stallion pro, pushing deep and hard into Angelo. Austin then meets up with Sebastian for a round of sucking and fucking. The two studs eat each other up. Sebastian again is on his knees and working Austin's massive dick down his throat. Austin eats Sebastian's ass before pushing his dick deep into him.
      As Sebastian is getting fucked the other boys show up and a fuck fest begins. Each man has picked a partner and they go at it hard. Austin and Angelo are fucking on one end while Sebastian is getting fucked by Andres on the other side of the table. In between them Pedro and Peter are fucking hard and deep. The pairs watch each other as each man is fucking away. The bottoms watch as their buddies take it up the ass and the tops compete with hard fucks.
    `,
    3: `
      The gorgeous Alan Lima heads up the cast of this South American production, and in the first scene he is matched with a stunner named Xavier, for a "real hook-up."
      An interview gets the proceedings going, with Tommy talking about his porn experiences, and then cutie-pie Alan walks in, fluffs Tommy's cock, and gets him ready for Xavier, who enters with his pecs bulging and his cock ready to go. Eventually, Tommy takes over the camera (well, one of them) so that Alan and Xavier can suck and fuck. Alan's beautiful ass takes Xavier's huge cock easily, and Xavier seems to almost be over the moon (yes, I get the pun) with the way it feels inside Alan's ass. After Alan sits on Xavier's dick Tommy joins in for a three-way suck session, eventually getting fucked by Xavier too. Xavier gets creamed by both his scene partners in the end.
      Next, handsome Bruno and tattooed love stud Leandro hook up with kissing, mutual sucking, and a surprise visit from Tommy, too. Tommy shows supreme control of the camera as he's getting his cock sucked, but then he puts it down to be fucked by Bruno. Leandro gets in on the action, too, also fucking Tommy from behind while Tommy sucks Bruno. Bruno then takes a turn on bottom, getting it from Leandro missionary while Tommy sits nearby. Bruno's nipples get erect when he cums, and the load drenches the ring of his foreskin around the head of his cock. Bearded Felix Cohn also gets to play with Bruno, who sucks hims and kisses him to a raging hardon. Bruno puts on a condom and Felix then sits on his dick, groaning all the way. It seems difficult for Felix to take Bruno's cock at first, but by the time Bruno has him on his back, it seems like he's really into it. After Felix shoots, he wields a huge dildo on Bruno's ass, fucking him with it while the big stud jerks his own cock. It's even kind of funny for Felix, who can't stop laughing. Bruno takes it a lot more seriously, grimacing while he shoots another load.
      The very handsome pair Luciano and Lucas go last, and watching these two kiss while they undress each other is a huge turn-on. Brazilian Luciano has a gorgeous, smooth ass, and hunky Argentinian Lucas an ultra-tight body. Lucas eats out Luciano's ass and sucks his cock, while Luciano's bulging pecs and ridged abs stand out. Lucas fucks Luciano and then who should show up but Felix, happily diving into an oral scene with Lucas. Before it's all over, Luciano is in a spit roast, Lucas fucking him while he sucks Felix, but then Lucas goes back to a duo with Luciano, really tearing up his ass in more than one position. Both dudes cum huge at the end, Luciano spewing after Lucas rubs his uncut dick against Luciano's lips.
    `,
    4: `
      Soccer Lads 2 is also dedicated to the lovers of guys in sport gears and their numerous fans. Jockstraps, muscular thighs, round butts… and loads of ball agmes! These young twinks are hard in their shorts, hard in the showers and hard-as-hell as they fuck each other’s brains out. Plenty of boyish and athletic young british lads! As usual with Euroboy Sport, a lot of athletic English lads. In a white-tiled shower room with black doors on the stalls, Andy Clark (red team shirt, black shorts, long black hair, clean shaven) kisses Pablo Thomas (blue team shirt, white shorts, close-cut dark blond hair, line of beard, spiky tattoo on left upper arm); Andy rims Pablo; Pablo sucks Andy; Andy tops Pablo from behind as Pablo leans against the shower stalls. In a narrow white-tiled room with a brown toilet with a green seat, a large mirror, piles of equipment, and rolled-up carpets leaning in the corner, Tobias Blanco (white t-shirt, blue shorts, white jock, left wristwatch, goatee, M tattoo on front of left thigh) kisses Santiago Masur (taller, red and white team shirt, white shorts, orange jock, clean shaven); Santiago sucks and rims Tobias; Tobias tops Santiago from behind as Santiago bends over, then in missionary position on a pile of green mats. On a narrow black stairway between white walls, close to a green door, Tommy Lima (muscular, smooth, red triple X tattoo on left upper arm, yellow shorts, orange jock) sucks an unidentified model (average build, hairy chest, long nose, long narrow slanting tattoo on upper right arm); later, in a white-tiled bathroom, in the shower, Tommy bends over and bottoms. Against a gray cinderblock wall with a low green bench and a large window covered with wire, Federico Gaccia (small, long nose, thick shaggy black hair, left wristband, navy blue shirt with white stripes) sucks an unidentified model (muscular, sky blue shirt with letters Fly Emirates, short dark hair); Federico bends over and bottoms; Federico sits on his friend on the bench. In a dressing room, white above gray below, with a few black lockers, benches around the walls, and a coat rack down the middle, Santiago Masur (red and white team shirt, white shorts, long sideburns, orange jock) makes out with an unidentified model (blue and yellow team shirt, black shorts, short sideburns, black jock; they suck; Santiago tops the other player from behind as he bends over.
    `,
    5: `
      The topic at these hunky, horny and good-looking guys seminar is to research about homosexuality. After they've done their homework by practicing in all possible ways and positions, they have learned that homosexuality is not a sin! In the men’s room (white tiles with blue flower designs) of an underground rail station, at side by side urinals, Felix Cohn (close-cut brown hair, white t-shirt, big tattoo on left side of neck) and Gerardo Bartok (green t-shirt, longish black hair) exchange glances but depart unsatisfied. In a white room, with a black room divider/cabinet and a black table and chairs, with three decorative red strips with black spots on the wall, Diego Santos (pink, close-cut brown hair, ear studs) makes out with Rafael Vivas (dark, curly black hair, long sideburns, mustache and goatee); Diego sucks Rafael; Rafael rims Diego as Diego bends over the table; they j.o. In a white bedroom with bare walls and French doors to the balcony, on a white bed with white pillows, no headboard, between small square black night tables, Gerardo Bartok (longish black hair, heavy eyebrows) and Alan Efron (short spiky hair cut close on the sides, pointed sideburns) kiss; Alan sucks Gerardo; Gerardo sucks Alan; Gerardo rims Alan and applies a pink dildo to him; Gerardo top Alan from behind on his knees; Alan sits on Gerardo. In a small classroom with a greenboard, Felix Cohn (close-cut brown hair, big tattoos on left side of neck, between shoulder blades, and on left shoulder) and Gerardo Bartok (longish shaggy black hair) meet again; with the rest of the class they go out to canvass the neighborhood, black books in hand; Felix enters a modern apartment building and discovers, through a half-open door, Guido Cavas (big tattoo on left upper arm, other tattoos around navel) sucking Bahiano Fox (tall and dark); at the same time another tenant, Salvador Caravan (skinny, close-cut hair, thin mustache, long curving sideburns, blue tank-top, right wristband) comes up the stairs and, seeing Felix’s interest, pushes him inside; soon Felix is on his knees sucking all three of them; on a black leather couch, Guido rims Felix as Felix sucks Bahiano and Salvador; Salvador tops Felix from behind as Felix sucks Bahiano; Felix sits on Bahiano on a couch and sucks Salvador; Salvador changes places with Bahiano; all j.o. on Felix. Meanwhile at another apartment building, Javier Scilla (punky spiky brown hair combed up, black tank-top, nipple rings, winged tattoo on right shoulder blade, spiky tattoo on lower back, left eyebrow piercing) is working out with a barbell beside the rooftop pool; Gerardo Bartok (longish shaggy black hair, white shirt, black tie) comes to his door, is invited in, and soon has Javier sucking enthusiastically on a puffy black leather couch next to a potted palm and a black panel; Gerardo facefucks Javier; Gerardo rims and tops Javier from behind on his knees on the couch, then in missionary position; Javier sits on Gerardo; Gerardo tops Javier again from behind forcefully; both j.o. Felix Cohn (close-cut brown hair, white shirt, black tie, big tattoo on left side of neck) goes to another apartment and finds Andres de la Serna (shaggy black hair, big spiky tattoo on left upper arm, big tattoo on back) sucking Pedro Andres (strip of short hair on top shaved on the sides and back, big green tattoo on upper right arm); Pedro sucks Andres; Pedro rims and tops Andres from behind as Andres bends over a white-topped table; Pedro tops Andres in missionary position on the table; on a puffy black leather chair, Andres sits on Pedro; both j.o. Back at the white class room with a greenboard and a potted palm, Felix Cohn (close-cut dark hair, white shirt, black tie, big tattoo on left side of neck) seeks advice from his teacher, Leandro Braston (short thick black hair, tanned, left eyebrow piercing, big muscles and tattoos, red bird on left upper arm, Gothic letters “Desire” under navel); Felix sucks Leandro; Leandro facefucks Felix; Leandro tops Felix from behind standing; Leandro rims Felix; Leandro tops Felix over some black chairs; Felix sits on Leandro on a black chair; they j.o.
    `,
    6: `
      "Caliente" might as well have been made by the Argentine government to lure tourists. The men here certainly work as picture postcards and they do show off a certain Latino flair that is quite inviting. Different from their outrageously oversexed Brazilian neighbors, they offer more of a slow burn ideal, but one very inviting. If not always scorching, "Caliente" does have enough flame to earn its moniker.
      Alan Efron, officially the last man alive who reads his mail, is doing just that as the movie opens. The spikey-haired guy with busy eyebrows is particularly drawn to a hot picture included in the envelope, so he strips down to an immaculately chiseled body and starts playing with himself. Luckily, he doesn't have to play alone, for Michael Amerika shows up and immediately latches his mouth to various parts of Alan's body. Pale and scruffy, Michael happily nibbles on the parts of Alan's cock he can manage. Alan isn't all that dedicated to sucking either, but Michael's hooked dick provides some dangerous playing ground. Better is when Michael rims Alan's totally hairless ass, really chewing and cramming his whole face up in there. Michael then turns that sweetness into an assault when he fucks Alan. Suddenly the scene has a spark to it as Michael's jerky style fills Alan's hole with the complete amount of cock. Alan and his fluffy cheeks ride as well, both backwards and forwards until he cums. Michael rips off his condom and finishes himself off.
      Beautiful Alan returns, calling in nearly bald Antonio Biaggi to see something on the computer. Manly hairy Antonio is interested only in Alan, so they start making out with feverish excitement. Antonio is notably interested in Alan's nipples, though once again, his whole muscular chest is covered in drool. Alan is then asked to blow Antonio's massive dick. Alan has far more fun with this uncut monster and just as he starts on it, Bruno Burdar arrives, bringing his dark-featured swagger. A suck-chain finds Alan on Antonio on Bruno, with Antonio the most playful. The best part of the oral section has Antonio rimming Alan, soon joined by Bruno so they can lick, suck and kiss together all over Alan's crotch. There's more rimming in a chain, with Antonio in the middle, once again the focus with his unyielding focus. The oral goes on and on in just about every position, with Alan and Antonio doing most of the work. So, it's somewhat surprising that when it's time to fuck, the first bottom is Bruno, sitting himself on Antonio's insane dick. Antonio jostles upwards and Bruno rides, fully hard himself. Then Alan takes over Bruno's spot riding on Antonio's wicked piece, and doing a brave job of it. Alan takes a harsh doggy hammer from Antonio, then Bruno gets it on his back. Everyone cums on Bruno. Also all alone, except for light tango music in the background, is Paul, a lightly bearded he-man with a thick uncut boner. His mind conjures up Rafael Zambelli, a beefy brunet with deep-set eyes. It also conjures up Rafael's dick, which Paul blows into full erection. Since it's Paul's fantasy, he also gets to make a meal of Rafael's meaty rump, another wonder of fluffy muscle. Lickety-split, Paul fucks Rafael. There is really not chemistry between these guys, so things seem very forced. That's not to say that Paul doesn't force lots of his dick into Rafael, but it never seems comfortable or rhythmic. It's a shame too, because these hunks could really be putting on a show. At the very end of the scene, Paul lets loose a winner cum-shot all the way up Rafael's chest that is worth hanging around for!
      Returning from the first scene is cutesy Michael Amerika, a scruffy guy with facial hair and tight curls on his head. The two kiss with the most passion we've seen so far in this strangely passionless flick. The kissing keeps as they undress, Michael to his lean bony body and Lucas to a gorgeous muscular frame. Just look at the size of his biceps when Michael is nearby sucking his nipple! Lucas blows first, but soon Michael has him reclining comfortably so he can orally pleasure him. Michael is particularly good rimming Lucas, but it seems Lucas is the impatient one and likes to be active. His sucking of Michael is very devout, especially when he hits his gag attempting a deep-throat. He does it with rip-snorting fun. Michael thanks him a few times with his able ass-munching. It's Michael who fucks Lucas, which I should have expected from all the rimming. Michael starts sideways and is off like a shot. Sideways fucking shouldn't look so easy, but Michael is agog for Lucas, whom he keeps kissing during the squirrely anal fun. Michael does just as well pushing ahead doggy, fitting in his entire cock smoothly. Then it's hearty couch-rocking missionary until Lucas cums while Michael continues to rage.
      DVD features (2-disc set): Chapters; widescreen; solos (Alan Efron, Michael Amerika, Bruno Bordar, Lucas Serra); bonus scene (from "Passport to Paradise"); trailers ("Passport to Paradise," "Arabesque," "Barback," "Lords of the Jungle," "Mirage," "Nailed and Screwed," "On the Job," "Stoked," "Stoked 2," "Studs," The 4th Floor," "The 5th Floor," "To the Last Man," "Ereccion" and "Hombres"); and no regional coding (playable worldwide).
    `,
    7: `
      Dick is the dish of the day for these Argentine cuties; they came to offer their dick to you. You can suck it, fuck it and take hard in your ass hole. Want Dick? In a white room, on a gray double bed decorated with red and black Chinese characters with matching bolster and green pillows, no headboard, against a wall of green curtains, an unidentified model (white, middle-aged, average build, balding in front) argues with a creepy looking guy in black (Bambu?), who soon departs; he falls asleep and wakes up as Tommy Lima (young, black hair, goatee, spiky tattoo on left upper arm and right shoulder); Adriano Leiva (fleshy muscular build) enters; Tommy sucks Adriano; Adriano tops Tommy from behind on his knees; Tommy sits on Adriano; Adriano tops Tommy in missionary position; Adriano departs; the man in black returns. Against a yellowish wall, on a long couch with white-covered cushions and its back covered with a leopard print cloth, Eragon (bandanna, horned figure tattoo on left chest, other tattoos on upper arms) is sucked by Juan Blas (short black hair, no tattoos, brown dot on right shoulder blade) as Claudio Lopez (round tattoo under right arm on side, tattoo across shoulder blades, left wristwatch) sucks Juan; soon Claudio is on Juan's back licking his spine; Claudio tops Juan prone; Claudio sits on Eragon and sucks Juan; Eragon tops Claudio as Claudio leans over the couch; the man in black returns. On a gray metal stairway with white walls, three models: Bruno Bordas (oldest, stubble, goatee, smooth, dragon tattoo on right groin), Justin Park (young, tanned, frosted brown hair, small hoop earring, tattoo between shoulder blades), and an unidentified model (young, pale, yellow bead necklaces, short curly black hair, hairy chest, left black wristwatch-Fernando Marcos?); Justin kneels and sucks the other two; Bruno sucks the unidentified model; Justin and the unidentified model suck Bruno; Bruno rims and tops the unidentified model from behind standing; the unidentified model sits on Justin and sucks Bruno at the same time. At a brown desk with a blue pottery lamp with a white shade, against a white wall with a sign "Powell Senador," Julian Crezpo (older, dark suit and tie, squarish head) is working at his laptop and interviewing Alex Machine (young, short bleach blond hair, blue shirt, dark tie, tattoo band on upper left arm); next scene, Alex is on his knees, sucking Daniel Trejo (thick shaggy black hair, white shirt, dragon tattoo on right shoulder blade) and Emmanuel (butch haircut shaved on the sides, thin neck chain with medallion, blue and white plaid shirt, left wristwatch) while Julian watches; Daniel sucks Emmanuel who is lying on a small white mattress on the floor; Emmanuel tops Daniel from behind as Daniel kneels and sucks Alex; Alex sits on Emmanuel on the white mattress; the man in black returns. In a white room, on a gray double bed decorated with red and black Chinese characters with matching bolster and green pillows, no headboard, against a wall of green curtains, an unidentified model from scene 1 (white, middle-aged, average build, balding in front) is visited by Reese Diggle (young, light brown, thick black hair, left tragus piercing, white shirt); Reese sucks him; they 69; the unidentified model tops Reese from behind on his knees; Reese sits on him backwards and forwards; the unidentified model tops Reese in missionary position.
    `,
    8: `
      Be careful, boys. They are very sexy, they don't have homes and they are not human beings. There is a need for blood and the mystery goes on... Darkness returns! In a white room, on a red double bed with purple pillows and a tall purple headboard bordered in white, Julian Terra (gray t-shirt, black pants, stubble, tanned, hairy all over, small tattoo on left side of neck, big spiky tattoo on right deltoid) and Martin San Diego (black t-shirt, beige chinos, pale, less stubble, smooth, left bracelet) kiss; Martin sucks Julian; Julian rims and sucks Martin; Martin sits on Julian’s face; Julian tops Martin in missionary position; Martin sits on Julian; Julian tops Martin as Martin stands and leans against the headboard; Julian j.o.’s on Martin. On a small red couch against a white wall, under a red and white unframed abstract, Bruno Bordas (goatee, tattoo on right groin) sucks Gerardo Bartok (long black hair slicked back into a small ponytail); Gerardo sucks Bruno; Abdul (horseshoe-shaped tattoo on upper right arm, flat nose, tuft of hair in center of chest) enters; both suck Abdul; Bruno sucks Gerardo as Gerardo sucks Abdul; Abdul tops Gerardo from behind on his knees; Abdul tops Bruno standing as Gerardo sucks Bruno. In a bedroom with brown paneling halfway up the walls, painted white above, on a white bed under a large white painting with a red smear and a horizontal red stripe, Gonzalo Forte (light blue long-sleeved shirt, right eyebrow piercing, hairy torso, small tattoos on left side of neck and left shoulder, big tattoo on upper right arm) sucks Lucas Ronda (punky hair shaved on the sides, stubble, black short-sleeved shirt, muscles, smooth) and Tomas Huesped (dark blue long-sleeved shirt, curly shaggy hair, tall, skinny, smooth); Tomas tops Gonzalo from behind standing as Lucas sucks Gonzalo; Tomas continues as Gonzalo sucks Lucas; Lucas tops Gonzalo from behind as Gonzalo bends over and sucks Tomas; Lucas and Tomas j.o. on Gonzalo. In a white living room in front of a white dining room with brown wood chairs with white seats, Bruno Bordas (brown t-shirt, goatee, dragon tattoo on right groin, left brown wristband ) kneels and sucks Martin San Diego (red t-shirt, stubble, left black bracelet, black and white briefs); on a beige fainting couch with a bolster and pillows, Martin sucks and rims Bruno who is sitting; from behind Bruno rims and sucks Martin who is kneeling on the couch; Martin tops Bruno from behind as Bruno kneels on the couch; Bruno tops Martin from behind as Martin leans over the back of the couch; Bruno tops Martin in missionary position on the couch. In a bare white living room with white curtains on the windows, on two white leather couches with two red pillows and a purple pillow, 6 models: Andy Hung (slim, smooth, average build, black jock), Gonzalo Forte (small tattoos on left side of neck and left shoulder, big tattoo on upper right arm, hairy chest, black jock), Martin San Diego (left black and silver bracelet, small goatee, thick sideburns), Felix Cohn (almost shaved head, white jock, many tattoos including a line of letters below navel and a panda head on right deltoid), Marco Allende (muscular, white jock, round tattoo on right ribs, right red and green wristband), Bruno Bordas (dragon tattoo on right side, thick goatee); after Bruno Bordas welcomes Martin San Diego to the circle of vampires, they split into two groups of three; Martin sucks Andy and Gonzalo, while Marco sucks Bruno and Felix; Gonzalo and Martin suck Andy; Martin sucks and rims Gonzalo as Gonzalo sucks Andy; Marco sucks and rims Felix as Felix sucks Bruno; Andy tops Bruno from behind as Bruno leans on Felix ;Gonzalo tops Felix from behind on a couch; Bruno rims and tops Martin from behind on a couch as Marco sucks Martin.
    `,
    9: `
      Game, sex, match! When a game is over, these tennis players jump over the net for some raunchy groping and kissing. They have other balls to play with, and the shorts come off to reveal long swollen cocks. Cover boy Harold Zen takes advantage of his fans' eagerness to please by feeding them his juicy load, and Euroboy star Lukas Del Plata bottoms for the first time!
    `,
    10: `
      Studio 2000 decided to take a trip to Argentina to see what type of trouble we could find. Our friend, director Luciano Haas, down in Buenos Aires said there were tons of hot guys so we loaded up our cameras and headed south...way south. And he wasn't kidding. We found dozens of guys we wanted to film. Of course, some took a little more coaxing than others. We managed to come up with 12 great looking guys to perform especially for you. Gorgeous faces, great bodies and delicious uncut cocks were everywhere. In fact, we had such a great time in Buenos Aires, we have decided to start a brand new series called Perfect Pairs. Lucky came to us "straight" from the football field. This young footballer was relatively new to sex with girls, and never even considered sex with guys. But, he couldn't resist the money and said yes. Imagine our surprise to find a big cock on such a cute little boy. I guess by now we shouldn't be surprised. We had to give him a lot of guidance about how to fuck but he got the hang of it. In fact, we think we may have opened a door for him because he has told us he would like to do it again. Of course, it helps to have an experienced bottom like Augusto to plow.
      ------
      [On a pale blue double bed with blue pillows and white pillows, no headboard, against a white wall with a portrait painting, Axel Augusto (longish wavy black hair, orange t-shirt, black running pants with white stripes) sucks Lucky San Angelo (short hair, white t-shirt, maroon running pants with white stripes, tattoo on left forearm); Lucky tops Axel prone, sideways, and on his knees.] True story! In this scene we originally planned to have big, muscular Alejandro top cute skater boy Martin. Little did we know that Alejandro has a soft spot for skater boy tops. Suffice it to say, Martin found the soft spot. We really liked the contrast between these two sexy guys.
      ------
      [Against a white wall, on a green bed with a green pillow, no headboard, Martin Gomes (shaggy black hair, black tank-top, clean-shaven) sucks Alejandro (close-cut hair, goatee, red t-shirt, muscular, line of tattooing tattoo on right deltoid); Alejandro rims Martin; Martin rims Alejandro; they 69; Martin tops Alejandro prone and in missionary position; Alejandro sits on Martin.] Diego is a bodybuilder with a beautiful cock. Juan Cruz is a cute little guy with the eyes of an angel, a goatee and a dick as thick as a beer can. Also, Juan Cruz is very shy. It was fun to watch his face as he got fucked. And also his big cock flopping all over the place. He didn't say a word the whole time but his smile told us a lot.
      ------
      [Against a yellow wall, on a white bed with a white pillow, next to brown bulbous table lamp with a white shade and a small black sculpture hanging on the wall, Juan Cruz (short curly black hair, line of beard, mustache, right black wristband, band of tattooing around right biceps, tattoo on right side of neck, right eyebrow piercing, slim) sucks Diego (green t-shirt, short dark hair, clean shaven, smooth, big muscles); Diego tops Juan from behind on his knees' Juan sits on diego; Diego tops Juan sideways.] These two cuties casually knew each other from the clubs. They were really surprised to find out they would be hooking up together for the first time on camera. We think they are a perfect match. In fact, after the scene was over they both left the studio together to go have some dinner. We like to think they are now in love and fucking like bunnies. Check out the Behind-the-Scenes when Lucho plays with the Fleshlight!
      ------
      [Against a white wall, on a green double bed with a high ornate headboard upholstered in maroon fabric with an interlacing knot design, close to a window covered with heavy brown drapes, Anthony Squillari (white t-shirt, gray running pants with red stripes, short hair, left eyebrow piercing) sucks and rims Lucho (green t-shirt, short hair shaggy in the back); Lucho sucks Anthony; Anthony tops Lucho sideways and on his knees.] Wow! These were on fire for each other the minute they walked into the studio. We had to get them to slow down so that we could get our cameras ready. If you need a lesson in rimming watch Julian do his thing. He definitely knows how to loosen up a tight hairy hole. Julian is a natural born top and fuzzy Jonas couldn't get enough.
      ------
      [In a beige room with white detailing on the woodwork, on a green bed with a puffy purple cover and white pillows, under a green and gold framed drawing of a reclining nude, next to brown bulbous table lamp with a white shade, Juan Tupac (green t-shirt, close-cut black hair, V-shaped hairline, smooth) sucks Jonas (white t-shirt, short hair thinning on top, spiky tattoo on right deltoid, hairy); Juan rims Jonas; they 69; Juan tops Jonas in missionary position and prone; Jonas sits on Juan.] Don't forget the bonus scene between Anthony and Tony. Tony decided he was too straight to fuck a guy, but he did everything else!
    `,
    11: `
      These daddies are hunky and horny for their boys. All theyw want is fucking and getting sweaty! Yes boy, give me that cock! In a white kitchen with gray marble counters, Peko Banda (young, short black hair, left black wristband, neck chain) sucks Jesus Amado (older, muscular, mostly bald); Jesus rims Peko as Peko puts his left leg up on the counter; Jesus tops Peko from behind as Peko leans over the counter, then in missionary position on the counter; Peko sits on Jesus on the floor. In a video store, three models on a black leather chair: Tommy Morris (young, tanned, long neck chain, left eyebrow piercing), Tadeo Vega (young, pale, no chain, horizontal scar on right groin), Karlos Knight (older, muscular); Tommy and Tadeo sucks Karlos; Karlos rims Tadeo; Karlos tops Tadeo from behind as Tadeo bends over and sucks Tommy; Tadeo sucks Tommy as Tommy sits on Karlos; Tadeo sucks Karlos. In a white office with venetian blinds, Roy Front (older, red tan, close-cut dark hair, thinning, left black wristwatch, white shirt) rims and sucks Lukas Branko (young, pale, thick curly dark hair, hairy torso, thick stubble, black t-shirt with white letters); Roy tops Lukas from behind standing; Lukas sucks Roy. In a white living room with black leather furniture, Dominik King (middle-aged, shiny bald on top, black jock, line tattoo around right biceps, big color tattoos on both thighs) sucks Rodrigo Costa (young, slim, pale, short dark hair, black t-shirt, tattoo line around left biceps); Rodrigo applies a pink dildo to Dominik; Rodrigo tops Dominik from behind as Dominik leans over a couch.
    `,
    12: `
      In a white shower with a long metal hose, Lukas Branko (beard, mustache, longish black hair, hairy torso) sucks and gets sucked and rimmed by Marcel Massud (pale, smooth, short bristly black hair, soul patch, tiger's head tattoo on right chest, spider tattoo above navel). Against a white wall with a red, green, brown, and black painting like a flag, on a red couch with an open black frame, Gerardo Bartok (pale, short black hair) sucks Lucas Ronda (dark tan, stubble and goatee, close-cut hair shaved on the sides, big muscles, tattoo on right deltoid, neck chain, nipple rings; Lucas sits on Gerardo On a gray terrazzo counter top, Pablo L. (light brown, mustache and goatee, spiky outline tattoo on right deltoid, lion's head tattoo on left deltoid) sucks Sergio Janio (white, flaming heart tattoo on left chest, sunburst on right deltoid, other tattoos on left upper arm); Sergio rims Pablo. On a green bed with a white pillow with green 4-leaf clovers, Gerardo Bartok (pale, hairy chest, black hair) sucks and gets sucked by the unidentified back cover model on left (white tank-top, average build, average length brown hair combed over forehead, tan lines).
    `,
    13: `
      In a white living room with a white fireplace, on a white leather couch in front of a bunch of dried branches sticking up, Facundo Gravino (yellow t-shirt, flat-top haircut, tattoo band around right biceps) j.o.'s. In a white living room with a white fireplace, on a white leather couch in front of a bunch of dried branches sticking up, Tommy Castiga (mustache and goatee, horizontally striped briefs, fleshy, hairy torso) j.o.'s In a white living room with a white fireplace, on a white leather couch in front of a bunch of dried branches sticking up, Nazareno Martinez (clean-shaven, smooth, slim, right silver bracelet) j.o.'s. In a white living room with a white fireplace, on a green-upholstered dining room chair, in front of a bunch of dried branches sticking up, Sebastian Juares (middle-aged, slim, smooth, close-cut hair) j.o.'s In a white living room, on a green-upholstered dining room chair, close to a pot of dried branches sticking up, Jonny Pool (young, floppy dark hair, smooth, average soft build, yellow briefs, white tank-top, tattoo on upper right arm) j.o.'s. Against a while wall, on a white leather couch, under a small heavily-framed painting, next to a small radiator in the corner and a white pot with tall dried branches sticking up, Agustin de Marco (gray t-shirt, blue jeans, average build, short spiky black hair) j.o.'s.
    `,
    14: `
      Around a small glass coffee table with a brown bamboo frame, at the foot of a flight of rustic stairs, Alex (older, long hair in a ponytail, blue checked short-sleeved shirt) and Nando (young, black sweatshirt with white line down the arms) meet for coffee; upstairs they suck; Nando sits on Alex. In a white room, with inward sloping windows, on a tufted green leather couch with a white pillow and high sides, next to a tall white lamp, doctor Benjamin (older, gray jacket) sucks patient Agustin (blue sweatshirt with white letters, pointed sideburns); Benjamin tops Agustin from behind as Agustin bends over the couch; Agustin tops Benjamin. In a white bedroom with brown louvered sliding doors on one wall and brown railing headboard between beds, Maike (older, muscular and beefy, tattoo band around right biceps, black neck string) bottoms for Tobias (young, punky black hair, slim average build, silver cross on a chain). In a white bedroom with brown louvered sliding doors on one wall, on a green bed, masseur Moyi (older, mustache and goatee, short black hair) sucks Tommy Sanz (young, muscular, hair cut close on the sides with a curly frosted mohawk on top); Tommy tops Moyi from behind on his knees and in missionary position. In the living room against a yellow wall, next to a bare bookcase with a few ceramic jars, Franklye (green t-shirt, pale, muscular, colorful tattoo covering right arm and shoulder, left bracelet) kneels and sucks Ronaldo (black, muscular, right wristband); on a brown open frame bamboo couch with blue and white cushions, Ronaldo sucks Franklye; Franklye tops Ronaldo.
    `,
    15: `
      Llega la producción más esperada y comentada del año. Por primera vez una empresa argentina tomó al género porno gay como algo serio, creyó y apostó a él. El resultado está a la vista: Una película cuidada en todos sus detalles, con 10 chicos (dos de ellos extranjeros) poniendo lo mejor de sí para satisfacer los deseos del espectador, en situaciones reales y cotidianas, lo que hace de este video algo especial y único.
      ========
      Three friends end a sex-filled day with a sex-filled night in the city.
      Alex Mayo watches porn model Ricky jerk off on the hotel's porn channel when the set goes on the blink. Repairman Nacho Salvador cums to the rescue as bellboy Tobias Del Sol jerks off in the hallway while fantasizing that he's joined
      Nacho and Alex who top and bottom for each other. Agustin Murilo goes shopping for a dildo, but gets to dildo and fuck the store clerk Gerardo Agresi as a bonus.
      Lucas Troncoso gets horny during Dr. Federico Porte's dental exam, so he fucks the doc in the consultation lounge. Alex, Agustin and Lucas attend a cabaret where Alex follows Tomas Sebastiani into the john to receive a hot blowjob. Nicolas Rusco models underwear for Tomas on stage. Tomas has secretly slipped Alex a note with his champagne bottle inviting he and his friends to make it a five-man after-orgy. Alex gets to be the middle of a threeway sandwich, then joins Agustin to double penetrate Tomas. A bonus scene features Alex fucking Tomas on the cabaret's bathroom floor.
    `,
    16: `
      Bueno Aires, birthplace of the tango, is an intoxicating city and home to some of the most beautiful and sexy people on the planet. Director Flash Conway took his cameras there and was blown away in more ways than one. Eight sizzling men let loose their uninhibited Latin passion and lust. Stimulating performances include Frankie the Thug, who sets fire to the entire exploding production. Horny Paulo Lima cruises equally horny Luciano Gomez, then the two head back to a convenient apartment where hairy-chested Luciano fucks Paulo in bed. Miguel Lopez keeps a rendezvous with Fernando Ramirez at a local café, then Miguel fucks sweet Fernando passionately in bed back at his efficiency bachelor pad.
      The next scene starts out with the return of Paulo, who gets the pleasure of blowing tattooed Frankie "The Thug." Roberto Martin joins the couple, and he and Frankie take turns fucking Paulo who grins from ear to ear with bliss! Finally, hunky top Marcelo Romano squeezes his blue-jeaned crotch, successfully luring delicious bottom Gustavo Nunez away from the city's blooming botanical garden to be plowed and deflowered in bed (but probably not for the first time.)
      The DVD also includes bonus sensual showering footage featuring Luciano, Fernando and Miguel, Gustavo and Marcelo, and from Flash Conway's Here Comes Santa, Yan Clark and Jeff Lemieux.
      Not since Eva Perón cruised the moonlit streets of Buenos Aires has there been this much fuss over the Argentine tango. The men in director Flash Conway's "Tango City" show off some pretty fancy footwork against the stunning background of one of South America's sexiest cities.
      After Paulo Lima and Luciano Gomez meet on the busy street, it's only a short walk to Paulo's pad for some no-nonsense tricking. Luciano is dirty-blond and hairy-chested, a subtle contrast from Paulo's more traditional Latin looks. Neither man is exceptionally built, but both are toned and pleasantly in-shape. They only stop kissing long enough to undress one another, and in a matter of a few moments, Paulo uncovers quite a prize when he unbuttons his buddy's fly. Luciano's cock has a sexy crookedness, jutting an inch or so from his hips before bending sharply downward. Truth be told, the natural curve makes for some smooth sucking. While Paulo performs his oral ministrations, we're provided some excellent views from underneath, his heavy balls heavy like eggs. Somehow they make it to the bedroom. Paulo continues to cock worship in front of a fuzzily content Luciano. Luciano is not one to reciprocate, instead laying back and taking a more passive role. At one point, he tickles Paulo's hole with his fingertips, making it plain where the action is headed. I've got to hand it to Paulo -- the entire time he's getting banged, he never once loses his hearty erection. Neither top or bottom are especially voracious or vocal here, preferring instead to switch positions often and enjoy some easy fucking. When Luciano gets off, it's hard to miss his tremendous foreskin; as the cum flies, he pulls the skin down tight and then rolls it back up the entire length of his prick.
      Miguel Lopez and Fernando Ramirez might be taking a break between classes. Chatting casually in a city café, they're the type of cheerful youths it's easy to envy. Slinging backpacks over their shoulders, Miguel and Fernando abandon the café and head back to Fernando's to continue chatting. Their absent-minded touches give way to more concentrated kissing. Sex between these two almost seems like an afterthought. Fernando, while not unattractive, is no exceptional beauty. Miguel is somewhat more exotic looking, the dark skin under his eyes making him look almost Indian. Cocksucking is a mere appetizer for the pair. Once Fernando gets on his hands and knees on top of the bed, squatting to expose his tender hole, the main course is served. Miguel lavishes Fernando, spending long minutes pulling Fernando's cheeks apart to get to the treasure buried deep. Fernando doesn't stray from this position and Miguel suits up and dives in. Chewing on the pillow muffles Fernando's happy cries while Miguel humps his buddy. Miguel is a top-in-training and skunks Fernando's back not too long after he really finds his rhythm. Without a doubt, the most tender moment is Miguel giving Fernando a hand -- with a few licks interspersed -- helping him get over the top.
      The third sleepy vignette starts with Paulo Lima and Frankie "The Thug" ducking out of the rain and stoking the fires by drying off. Paulo immediately slides into his comfortable bottom role, bending at the waist and blowing Frankie. Paulo is so intent on his task that he completely misses Frankie's colorful tats which are draped over one arm and shoulder, dipping down the length of one meaty thigh. Strange, but Paulo looks considerably buffer here, and even more delicious than at the top of the film. No question that he's the sexiest man here and it's no surprise that the director uses him twice. Who knows why Roberto Martin drops by the apartment, but without missing a beat, Paulo and Frankie strip him down and welcome him into the fold. Paulo is ever eager to please and opens wide for both Roberto and Frankie, alternating sucks. Roberto has long skinny legs, curiously hairy while his upper torso is smooth. Those legs are impossible to miss as he stands tall near the headboard, encouraging Paulo to take him deeper into his mouth. Then after he gets a workout plugging Paulo's hot ass, he steps aside and lets Frankie take over. With Frankie's hips still slapping against his backside, Paulo jerks out a nasty load onto his flat stomach before the other men follow suit.
      The most erotic session closes the film. Marcelo Romano and Gustavo Nunez meet while cruising one of Buenos Aires' elegant sculpture gardens. Picking up on silent cues, they head back to a quiet spot to make love, looking almost as good with their clothes on as they do with their clothes off. Too often in porn, kissing is overlooked in light of other, more intense activities. Here, Marcelo and Gustavo reminded this horny viewer just how essential kissing is to hot sex. I got considerable enjoyment watching these two kiss and tenderly pat and rub, each man slowly turning up the heat by touching the other. Imagine my utter state of bliss when completely undressed and fell into an achingly sweet 69. Marcelo and Gustavo both have beautifully shaped cocks, impressive without being too long or fat. Both made sure to make a feast of balls and ass during the 69 sequence. From the tips of their pricks to their tender holes, no inch of skin went untasted. Marcello tops here, and the anal sex he shares with Gustavo is a natural extension of their affection. At times, Gustavo completely submits to Marcello. Then he abruptly switches gears and urgently uses Marcello's cock to make himself feel good. Of course the cum-shots are thrilling (but the additional DVD footage has the pair holding each other and scrubbing down in the shower, footage which is as compelling as the rough and tumble fucking).
      The lovemaking in "Tango City," with the exception of the fourth pairing, comes off without urgency. The men enjoy their sex much like they would a good meal or engaging conversation, hooking up without the obvious fanfare. Absent is the precision and sly seduction two dancers employ when dancing an authentic tango, but the steps here are no less sweet to watch. I'd recommend starting at the end and working backwards through the film. Gustavo and Marcello are the over-the-top dessert after a sedate, albeit pleasant, meal.
    `,
  };

  const TEXTO_DISCO_PROVISORIO =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';

  // Texto que se mezcla, en rojo, con el texto de la portada que salga.
  const TEXTO_ROJO = `
    En los últimos años la disidencia sexual queer postpornográfica asiste a una suerte de llamado al orden de la revulsividad de sus devenires monstruosos postidentitarios, que exige credenciales de autenticidad y carta de ciudadanía. Resulta por lo menos curiosa la manera en que ciertos cuerpos que se auto-inscriben dentro de la disidencia sexual reculan a la hora, precisamente, de poner el cuerpo.
    Si la heterosexualidad constituye un régimen político disciplinario, de producción y normalización de los cuerpos y de las subjetividades según un ideal regulatorio que invisibiliza su propia condición contingente, algunos cuerpos que se auto-proclaman queer o que auspician a viva voz la disidencia sexual son hoy, paradójicamente, quienes dejan en atroz evidencia la eficacia del orden disciplinario heteronormativo en su hacerse carne. Este fenómeno de (hetero)normalización conduce finalmente a la tolerancia hetero-friendly: la nueva integración al grito de "Straight is Beautiful" y la cesión sin conflicto de las plataformas políticas de la disidencia sexo-afectiva al orden mayoritario heterosexual. "Go straight to the queer": un juego de mesa que toda la familia puede jugar.
    Siguiendo a David Halperin, no deja de asombrarnos la rapidez con la que la teoría queer se institucionalizó y fue aceptada por la Academia, dispositivo que, como sabemos por Monique Wittig, pertenece fundamentalmente al régimen político heterosexual. Se torna sospechosamente extraña esta rapidez si pensamos que lo queer —no como teoría sino como praxis vital— sostenía una política radical derivada de su postura antiasimilacionista, de su abrazo de choque con lo anormal y lo marginal que ahora parece ser canonizado y absorbido mayormente por instituciones de conocimiento heterosexuales, como nunca lo fueron antes de los "estudios gay-lésbicos", claramente porque quien se denomina así tiene que hacerse cargo políticamente de su existencia contra-heterosexual. Aparentemente, la teoría prevaleció sobre la práctica, y "si es teoría", razonaron los académicos, "es una mera extensión de lo que gente importante ya venía haciendo". Queer como marca registrada para estudios, teorías, eventos, bandas de cumbia y otros géneros, viene a ser un lugar "in" y "fashion" para que algunos cuerpos heteros se diviertan un ratito como putitos sin luego tener miedo de que algún otro hetero los ataque en las calles.
    Nuestro juego de guerra contra el heterocapitalismo es bien otro. En él se tratará, entonces, de escapar de estos enclaves identitarios y de buena conciencia que la llamada al orden de lo hetero-queer también reclama, algo así como movilizar un devenir queer de lo Queer, devenir imperceptibles, el anomal del anormal, que nuestro deseo resista inclasificable, móvil, errante y mutando mutante y que al mismo tiempo no funcione como la coartada para que los heteros puedan estar codo a codo con nosotras sin cuestionar sus prácticas, dado que lo queer permite a-identitariamente que estemos todos juntos en capilla.
    ¿Cómo? No se nos ocurre otra forma que inventando contra-placeres, contra-sexualidades, amistades políticas. Esto supone, claro, coger con todo tipo de cuerpos, no solo con aquellos que la hetero o la homonorma territorializan como “cuerpos deseables”, pero no coger de cualquier forma, coger de las maneras diversas, desgenitalizantes, y abyectas. Coger exige un cómo, una ética sexo-afectiva de desprogramación, cuestión de activar, desde la invención de nuevas prácticas contra-sexuales, derivas deseantes que fisuren, micropolíticamente, el orden molar de las identidades que la heterosexualidad como régimen político nos bioasignó. Y al mismo tiempo un “no coger”, un ascetismo reflexivo de los placeres, porque como ya hemos rezado hasta el hartazgo la gran frase de Foucault, decirle que Sí al sexo no es decirle No al poder. Y por supuesto... dejar de ir a las muestras de arte y dejar de esperar nada del mundo de la Academia...
  `;

  // Divide un texto en oraciones terminadas en . ! o ?. Conserva el signo y
  // las comillas de cierre.
  function dividirOraciones(texto) {
    const limpio = texto.replace(/\s+/g, ' ').trim();
    const oraciones = [];
    const regex = /[^.!?]+[.!?]+["'”’»)]*/g;
    let ultimo = 0;
    let coincidencia;

    while ((coincidencia = regex.exec(limpio))) {
      const oracion = coincidencia[0].trim();

      if (oracion) {
        oraciones.push(oracion);
      }

      ultimo = coincidencia.index + coincidencia[0].length;
    }

    const resto = limpio.slice(ultimo).trim();

    if (resto) {
      oraciones.push(resto);
    }

    return oraciones;
  }

  const ABREVIATURAS = new Set([
    'dr', 'dra', 'sr', 'sra', 'srta', 'mr', 'mrs', 'ms', 'st', 'no',
    'vs', 'etc', 'prof', 'ud', 'uds', 'p', 'pág', 'pag', 'ej', 'av',
    'j', 'o', 's', 'uu',
  ]);

  // Devuelve las posiciones del texto base donde termina una oración y
  // empieza otra, para insertar el texto rojo sin cortar oraciones.
  function buscarCortesDeOracion(texto) {
    const cortes = [];
    const regex = /[.!?]+["'”’»)]*\s+/g;
    let coincidencia;

    while ((coincidencia = regex.exec(texto))) {
      const fin = coincidencia.index + coincidencia[0].length;
      const antes = texto.slice(0, coincidencia.index);
      const despues = texto.slice(fin);
      const palabra =
        (antes.match(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)$/) || [])[1] || '';

      if (ABREVIATURAS.has(palabra.toLowerCase())) {
        continue;
      }

      if (!/^["'“”‘’«(¡¿A-ZÁÉÍÓÚÜÑ0-9]/.test(despues)) {
        continue;
      }

      cortes.push(fin);
    }

    return cortes;
  }

  function elegirIndicesAlAzar(cantidad, total) {
    const indices = Array.from({ length: total }, (_, i) => i);

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    return indices.slice(0, cantidad).sort((a, b) => a - b);
  }

  // Elige un corte por franja para que las partes rojas queden repartidas a lo
  // largo de todo el texto, sin amontonarse en un solo tramo.
  function elegirCortesDistribuidos(cantidad, total) {
    const indices = [];

    for (let i = 0; i < cantidad; i++) {
      const desde = Math.floor((i * total) / cantidad);
      const hasta = Math.floor(((i + 1) * total) / cantidad) - 1;
      const indice = desde + Math.floor(Math.random() * (hasta - desde + 1));
      indices.push(indice);
    }

    return indices;
  }

  // Mezcla una parte aleatoria de las oraciones del texto rojo entre las
  // oraciones del texto base, conservando el orden de las rojas.
  function mezclarTexto(base, rojo) {
    const oracionesRojas = dividirOraciones(limpiarTexto(rojo));
    const cortes = buscarCortesDeOracion(base);

    if (oracionesRojas.length === 0 || cortes.length === 0) {
      return [{ texto: base, rojo: false }];
    }

    const totalRojas = oracionesRojas.length;
    const minimo = Math.max(1, Math.ceil(totalRojas * 0.25));
    const maximo = Math.max(minimo, Math.floor(totalRojas * 0.5));
    let cantidad =
      minimo + Math.floor(Math.random() * (maximo - minimo + 1));

    cantidad = Math.min(cantidad, cortes.length);

    const indicesRojos = elegirIndicesAlAzar(cantidad, totalRojas);
    const indicesCortes = elegirCortesDistribuidos(cantidad, cortes.length);
    const piezas = [];
    let inicio = 0;

    for (let i = 0; i < cantidad; i++) {
      const corte = cortes[indicesCortes[i]];
      const textoBase = base.slice(inicio, corte);

      if (textoBase) {
        piezas.push({ texto: textoBase, rojo: false });
      }

      piezas.push({ texto: oracionesRojas[indicesRojos[i]], rojo: true });
      inicio = corte;
    }

    const resto = base.slice(inicio);

    if (resto) {
      piezas.push({ texto: resto, rojo: false });
    }

    return piezas;
  }

  // ── Renderer ────────────────────────────────────────────────
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    contenedor.innerHTML =
      '<p class="error">No se pudo iniciar el 3D en este navegador.</p>';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  contenedor.append(renderer.domElement);

  // ── Escena y cámara ─────────────────────────────────────────
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(
    35,
    window.innerWidth / window.innerHeight,
    0.1,
    100,
  );

  // ── Luces ───────────────────────────────────────────────────
  const ambiente = new THREE.HemisphereLight(0xffffff, 0x080808, 0.32);
  escena.add(ambiente);

  const clave = new THREE.DirectionalLight(0xffffff, 1.55);
  clave.position.set(2.5, 3.5, 4);
  clave.castShadow = true;
  clave.shadow.mapSize.set(2048, 2048);
  clave.shadow.camera.near = 0.5;
  clave.shadow.camera.far = 20;
  clave.shadow.camera.left = -3;
  clave.shadow.camera.right = 3;
  clave.shadow.camera.top = 3;
  clave.shadow.camera.bottom = -3;
  clave.shadow.bias = -0.0004;
  clave.shadow.normalBias = 0.02;
  escena.add(clave);

  const relleno = new THREE.DirectionalLight(0xb9d2ff, 0.55);
  relleno.position.set(-4, 1.5, 2.5);
  escena.add(relleno);

  const contraluz = new THREE.DirectionalLight(0xffe6c8, 0.65);
  contraluz.position.set(0, -2.5, -4);
  escena.add(contraluz);

  // ── Entorno para los reflejos del plástico ──────────────────
  function crearEntorno() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const fondo = ctx.createLinearGradient(0, 0, 0, 512);
    fondo.addColorStop(0, '#5e5e64');
    fondo.addColorStop(0.3, '#26262a');
    fondo.addColorStop(0.62, '#111113');
    fondo.addColorStop(1, '#040405');
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, 1024, 512);

    function luz(x, y, radio, color) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radio);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }

    luz(210, 110, 250, 'rgba(255, 255, 255, 0.9)');
    luz(830, 150, 210, 'rgba(205, 220, 255, 0.55)');
    luz(520, 420, 300, 'rgba(255, 236, 210, 0.16)');

    const textura = new THREE.CanvasTexture(canvas);
    textura.mapping = THREE.EquirectangularReflectionMapping;
    textura.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const objetivo = pmrem.fromEquirectangular(textura);
    escena.environment = objetivo.texture;

    textura.dispose();
    pmrem.dispose();
  }

  crearEntorno();

  // ── Materiales ──────────────────────────────────────────────
  const materialBorde = new THREE.MeshPhysicalMaterial({
    color: 0x151516,
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.45,
  });

  const materialLomo = new THREE.MeshPhysicalMaterial({
    color: 0x707070,
    roughness: 0.45,
    metalness: 0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.55,
  });

  const materialInterior = new THREE.MeshStandardMaterial({
    color: 0x0b0b0c,
    roughness: 0.9,
    metalness: 0,
  });

  const materialTapa = new THREE.MeshPhysicalMaterial({
    color: 0x2a2a2a,
    roughness: 0.34,
    metalness: 0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.55,
  });

  const materialContra = materialTapa.clone();

  const materialTexto = new THREE.MeshStandardMaterial({
    color: 0x0a0a0b,
    roughness: 0.82,
    metalness: 0,
  });

  // ── Bandeja interior dibujada en un canvas ──────────────────
  function crearTexturaBandeja() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0d0d0f';
    ctx.fillRect(0, 0, 1024, 1440);

    const brillo = ctx.createLinearGradient(0, 0, 1024, 1440);
    brillo.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
    brillo.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    brillo.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
    ctx.fillStyle = brillo;
    ctx.fillRect(0, 0, 1024, 1440);

    const cx = 512;
    const cy = 720;
    const radio = 470;

    const hueco = ctx.createRadialGradient(cx, cy, radio * 0.12, cx, cy, radio);
    hueco.addColorStop(0, '#0a0a0c');
    hueco.addColorStop(0.7, '#1c1c1f');
    hueco.addColorStop(1, '#0b0b0d');
    ctx.fillStyle = hueco;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, Math.PI * 2);
    ctx.stroke();

    // El centro de la bandeja: el cubo donde se engancha el disco.
    const cubo = ctx.createRadialGradient(cx, cy, 34, cx, cy, 150);
    cubo.addColorStop(0, '#0c0c0e');
    cubo.addColorStop(0.55, '#222226');
    cubo.addColorStop(1, '#0a0a0b');
    ctx.fillStyle = cubo;
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#070708';
    ctx.beginPath();
    ctx.arc(cx, cy, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 60, 0, Math.PI * 2);
    ctx.stroke();

    // Tres uñas del centro, como las de una bandeja de DVD.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 5;

    for (let i = 0; i < 3; i += 1) {
      const angulo = (i / 3) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 104, angulo - 0.22, angulo + 0.22);
      ctx.stroke();
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return textura;
  }

  materialInterior.map = crearTexturaBandeja();
  materialInterior.color.set(0xffffff);
  materialInterior.needsUpdate = true;

  // ── Cara del disco, dibujada en un canvas ───────────────────
  function crearTexturaDisco() {
    const tam = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = tam;
    canvas.height = tam;
    const ctx = canvas.getContext('2d');
    const c = tam / 2;
    const r = tam / 2;

    // Base plateada.
    const base = ctx.createRadialGradient(c, c, r * 0.06, c, c, r);
    base.addColorStop(0, '#dcdcdc');
    base.addColorStop(0.28, '#b6bac0');
    base.addColorStop(0.55, '#8f949c');
    base.addColorStop(0.8, '#b8bcc2');
    base.addColorStop(1, '#70757d');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fill();

    // Reflejos iridiscentes, en abanico y muy suaves.
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.55;

    const colores = [
      '#ff6b6b',
      '#ffd166',
      '#8affc1',
      '#5ad2ff',
      '#8a7dff',
      '#ff7ad9',
    ];

    for (let i = 0; i < colores.length; i += 1) {
      const desde = (i / colores.length) * Math.PI * 2;
      const hasta = desde + (Math.PI * 2) / colores.length;
      const medio = (desde + hasta) / 2;
      const grad = ctx.createLinearGradient(
        c,
        c,
        c + Math.cos(medio) * r,
        c + Math.sin(medio) * r,
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.55, colores[i]);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.arc(c, c, r, desde, hasta);
      ctx.closePath();
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Anillos finos, como las pistas del disco.
    for (let i = 0; i < 46; i += 1) {
      const radio = r * (0.16 + i * 0.018);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.025 + (i % 4) * 0.015})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(c, c, radio, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Cubo central, alrededor del agujero.
    const cubo = ctx.createRadialGradient(c, c, r * 0.02, c, c, r * 0.2);
    cubo.addColorStop(0, 'rgba(250, 250, 250, 0.95)');
    cubo.addColorStop(0.45, 'rgba(190, 193, 198, 0.7)');
    cubo.addColorStop(1, 'rgba(120, 124, 130, 0)');
    ctx.fillStyle = cubo;
    ctx.beginPath();
    ctx.arc(c, c, r * 0.2, 0, Math.PI * 2);
    ctx.fill();

    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return textura;
  }

  // ── Texto de la cara interna, dibujado en un canvas ─────────
  function crearTexturaTexto(texto) {
    const ancho = 1240;
    const alto = 1748;
    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0b0b0c';
    ctx.fillRect(0, 0, ancho, alto);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, ancho - 108, alto - 108);

    const margenX = 112;
    const margenY = 124;
    const anchoUtil = ancho - margenX * 2;
    const altoUtil = alto - margenY * 2;
    const interlineado = 1.55;
    const familia = '"Helvetica Neue", Helvetica, Arial, sans-serif';

    const parrafos = texto
      .split(/\n\s*\n/)
      .map((parrafo) => parrafo.replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    function medir(tamano) {
      ctx.font = `400 ${tamano}px ${familia}`;
      const altoLinea = Math.round(tamano * interlineado);
      const lineas = [];

      parrafos.forEach((parrafo, indice) => {
        const palabras = parrafo.split(' ');
        let linea = '';

        for (const palabra of palabras) {
          const prueba = linea ? `${linea} ${palabra}` : palabra;

          if (linea && ctx.measureText(prueba).width > anchoUtil) {
            lineas.push(linea);
            linea = palabra;
          } else {
            linea = prueba;
          }
        }

        if (linea) {
          lineas.push(linea);
        }

        if (indice < parrafos.length - 1) {
          lineas.push('');
        }
      });

      return { lineas, altoLinea };
    }

    let elegido = medir(12);

    for (let tamano = 64; tamano >= 12; tamano -= 2) {
      const prueba = medir(tamano);

      if (prueba.lineas.length * prueba.altoLinea <= altoUtil) {
        elegido = prueba;
        break;
      }
    }

    ctx.fillStyle = '#f4f1ea';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const altoTexto =
      elegido.lineas.reduce(
        (total, linea) => total + (linea ? 1 : 0.6),
        0,
      ) * elegido.altoLinea;
    let y = margenY + Math.max(0, (altoUtil - altoTexto) / 2);

    for (const linea of elegido.lineas) {
      if (!linea) {
        y += elegido.altoLinea * 0.6;
        continue;
      }

      ctx.fillText(linea, margenX, y);
      y += elegido.altoLinea;
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return textura;
  }

  materialTexto.map = crearTexturaTexto(textoInterior);
  materialTexto.color.set(0xffffff);
  materialTexto.needsUpdate = true;

  // ── Caja ────────────────────────────────────────────────────
  const caja = new THREE.Group();
  caja.rotation.order = 'YXZ';
  escena.add(caja);

  const materialesContra = [
    materialBorde,
    materialBorde,
    materialBorde,
    materialBorde,
    materialInterior,
    materialContra,
  ];

  const tapaTrasera = new THREE.Mesh(
    new THREE.BoxGeometry(ANCHO, ALTO, ESPESOR),
    materialesContra,
  );
  tapaTrasera.position.set(0, 0, -PROFUNDIDAD / 2 + ESPESOR / 2);
  tapaTrasera.castShadow = true;
  tapaTrasera.receiveShadow = true;
  caja.add(tapaTrasera);

  // ── Disco apoyado en la bandeja ─────────────────────────────
  const RADIO_DISCO = 0.6;
  const RADIO_AGUJERO = 0.078;
  const ESPESOR_DISCO = 0.006;

  const materialDisco = new THREE.MeshPhysicalMaterial({
    map: crearTexturaDisco(),
    color: 0xffffff,
    metalness: 0.7,
    roughness: 0.25,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1,
    transparent: true,
  });

  const materialCantoDisco = new THREE.MeshPhysicalMaterial({
    color: 0x7d7d82,
    metalness: 0.6,
    roughness: 0.3,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
    side: THREE.DoubleSide,
    transparent: true,
  });

  const POSICION_DISCO = new THREE.Vector3(0, 0, -0.0445);
  const grupoDisco = new THREE.Group();
  grupoDisco.position.copy(POSICION_DISCO);
  caja.add(grupoDisco);

  // Zona invisible en el lugar que ocupa el disco en la bandeja. Se usa para
  // detectar el clic cuando el disco ya salió de la caja.
  const zonaDisco = new THREE.Mesh(
    new THREE.CircleGeometry(RADIO_DISCO, 48),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  zonaDisco.position.copy(POSICION_DISCO);
  caja.add(zonaDisco);

  const caraDisco = new THREE.Mesh(
    new THREE.RingGeometry(RADIO_AGUJERO, RADIO_DISCO, 128),
    materialDisco,
  );
  caraDisco.castShadow = true;
  caraDisco.receiveShadow = true;
  grupoDisco.add(caraDisco);

  const cantoDisco = new THREE.Mesh(
    new THREE.CylinderGeometry(
      RADIO_DISCO,
      RADIO_DISCO,
      ESPESOR_DISCO,
      128,
      1,
      true,
    ),
    materialCantoDisco,
  );
  cantoDisco.rotation.x = Math.PI / 2;
  cantoDisco.position.z = -ESPESOR_DISCO / 2;
  cantoDisco.castShadow = true;
  grupoDisco.add(cantoDisco);

  // Las dos mitades de la caja tienen un marco en los bordes superior,
  // inferior y derecho. Así, cerrada, no se ven huecos: las paredes se tocan
  // en una unión fina, como en una caja de DVD de verdad.
  const anchoMarco = ANCHO - ESPESOR;
  const altoMarco = ALTO - ESPESOR * 2;

  function crearMarco(xCentro, xLateral, zCentro) {
    const grupo = new THREE.Group();

    for (const signo of [1, -1]) {
      const pared = new THREE.Mesh(
        new THREE.BoxGeometry(anchoMarco, ESPESOR, PROFUNDIDAD_MARCO),
        materialBorde,
      );
      pared.position.set(
        xCentro,
        signo * (ALTO / 2 - ESPESOR / 2),
        zCentro,
      );
      pared.castShadow = true;
      pared.receiveShadow = true;
      grupo.add(pared);
    }

    const lateral = new THREE.Mesh(
      new THREE.BoxGeometry(ESPESOR, altoMarco, PROFUNDIDAD_MARCO),
      materialBorde,
    );
    lateral.position.set(xLateral, 0, zCentro);
    lateral.castShadow = true;
    lateral.receiveShadow = true;
    grupo.add(lateral);

    return grupo;
  }

  caja.add(crearMarco(ESPESOR / 2, ANCHO / 2 - ESPESOR / 2, Z_MARCO_TRASERO));

  // El lomo es gris solo en su cara exterior; el resto va oscuro para
  // empalmar con los bordes de la caja.
  const materialLomoCara = [
    materialBorde,
    materialLomo,
    materialBorde,
    materialBorde,
    materialBorde,
    materialBorde,
  ];

  const lomo = new THREE.Mesh(
    new THREE.BoxGeometry(ESPESOR, ALTO, PROFUNDIDAD - 0.001),
    materialLomoCara,
  );
  lomo.position.set(-ANCHO / 2 + ESPESOR / 2 - 0.0005, 0, 0);
  lomo.castShadow = true;
  lomo.receiveShadow = true;
  caja.add(lomo);

  const materialesTapa = [
    materialBorde,
    materialBorde,
    materialBorde,
    materialBorde,
    materialTapa,
    materialTexto,
  ];

  const bisagra = new THREE.Group();
  bisagra.position.set(-ANCHO / 2, 0, 0);
  caja.add(bisagra);

  const tapaDelantera = new THREE.Mesh(
    new THREE.BoxGeometry(ANCHO, ALTO, ESPESOR),
    materialesTapa,
  );
  tapaDelantera.position.set(
    ANCHO / 2,
    0,
    PROFUNDIDAD / 2 - ESPESOR / 2,
  );
  tapaDelantera.castShadow = true;
  tapaDelantera.receiveShadow = true;
  bisagra.add(tapaDelantera);

  bisagra.add(
    crearMarco(
      (ANCHO + ESPESOR) / 2,
      ANCHO - ESPESOR / 2,
      Z_MARCO_DELANTERO,
    ),
  );

  // ── Tapas al azar ───────────────────────────────────────────
  const indiceTapa = Math.floor(Math.random() * TOTAL_TAPAS) + 1;
  const textoDisco = limpiarTexto(
    TEXTOS_DISCO[indiceTapa] || TEXTO_DISCO_PROVISORIO,
  );
  // La mezcla se sortea una sola vez por carga de página.
  const piezasTexto = mezclarTexto(textoDisco, TEXTO_ROJO);
  const cargador = new THREE.TextureLoader();

  function cargarTextura(ruta) {
    return new Promise((resolve, reject) => {
      cargador.load(
        ruta,
        (textura) => {
          textura.colorSpace = THREE.SRGBColorSpace;
          textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
          textura.minFilter = THREE.LinearMipmapLinearFilter;
          textura.magFilter = THREE.LinearFilter;
          resolve(textura);
        },
        undefined,
        reject,
      );
    });
  }

  Promise.all([
    cargarTextura(`${CARPETA_TAPAS}tapa${indiceTapa}.png`),
    cargarTextura(`${CARPETA_TAPAS}contra${indiceTapa}.png`),
  ])
    .then(([tapa, contra]) => {
      materialTapa.map = tapa;
      materialTapa.color.set(0xffffff);
      materialTapa.needsUpdate = true;

      materialContra.map = contra;
      materialContra.color.set(0xffffff);
      materialContra.needsUpdate = true;

      contenedor.classList.add('escena3d--listo');
    })
    .catch((error) => {
      console.warn('[pelicula] no se pudieron cargar las tapas', error);
      contenedor.classList.add('escena3d--listo');
    });

  // ── Cámara: encuadre y zoom ─────────────────────────────────
  let abierta = false;
  let distanciaCerrada = 4;
  let distanciaAbierta = 6;
  let distanciaActual = 4;
  let distanciaObjetivo = 4;
  let zoomObjetivo = 1;
  let xActual = 0;
  let objetivoX = 0;

  function calcularDistancias() {
    const fov = THREE.MathUtils.degToRad(camara.fov);
    const tan = Math.tan(fov / 2);

    function distancia(alto, ancho) {
      const distV = alto / 2 / tan;
      const distH = ancho / 2 / (tan * camara.aspect);
      return Math.max(distV, distH) * 1.1;
    }

    distanciaCerrada = distancia(2.1, 1.6);
    distanciaAbierta = distancia(2.3, 3.4);
    distanciaObjetivo = abierta ? distanciaAbierta : distanciaCerrada;
  }

  calcularDistancias();
  distanciaActual = distanciaCerrada;
  camara.position.set(0, 0, distanciaActual);
  camara.lookAt(0, 0, 0);

  // ── Estado de la interacción ────────────────────────────────
  let anguloObjetivo = 0;
  let rotY = 0.42;
  let rotX = 0.1;
  let velY = 0;
  let velX = 0;
  let arrastrando = false;
  let movido = false;
  let pointerId = null;
  let ultimoX = 0;
  let ultimoY = 0;
  let inicioX = 0;
  let inicioY = 0;
  let textoFondoVisible = false;

  // Créditos: el texto sube desde abajo y vuelve a empezar cuando termina.
  // La velocidad se calcula para que un ciclo completo dure siempre lo mismo.
  const DURACION_CREDITO = 75; // segundos por ciclo
  const VELOCIDAD_MINIMA_CREDITO = 12; // píxeles por segundo
  let creditoY = 0;
  let altoCredito = 0;
  let velocidadCredito = 45;

  // Estado del disco: guardado (en la bandeja), saliendo, fuera o volviendo.
  let discoEstado = 'guardado';
  let discoProgreso = 0;
  const DURACION_DISCO = 1.1; // segundos
  const DISTANCIA_SALIDA_DISCO = 3.4;

  const raycaster = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  const direccionTemporal = new THREE.Vector3();
  const cuaternionInverso = new THREE.Quaternion();

  function medirCredito() {
    if (fondoParrafo) {
      altoCredito = fondoParrafo.offsetHeight;
      velocidadCredito = Math.max(
        VELOCIDAD_MINIMA_CREDITO,
        (altoCredito + window.innerHeight) / DURACION_CREDITO,
      );
    }
  }

  function aplicarCredito() {
    if (fondoInterior) {
      fondoInterior.style.transform = `translate3d(0, ${creditoY}px, 0)`;
    }
  }

  function pintarTextoFondo() {
    if (!fondoParrafo) {
      return;
    }

    fondoParrafo.textContent = '';

    for (const pieza of piezasTexto) {
      if (pieza.rojo) {
        const span = document.createElement('span');
        span.className = 'texto-fondo__rojo';
        span.textContent = pieza.texto;
        fondoParrafo.appendChild(span);
        fondoParrafo.appendChild(document.createTextNode(' '));
      } else {
        fondoParrafo.appendChild(document.createTextNode(pieza.texto));
      }
    }
  }

  function mostrarTextoFondo() {
    if (!fondoTexto || !fondoParrafo) {
      return;
    }

    pintarTextoFondo();
    fondoTexto.classList.add('texto-fondo--visible');
    fondoTexto.setAttribute('aria-hidden', 'false');
    textoFondoVisible = true;

    medirCredito();
    creditoY = window.innerHeight;
    aplicarCredito();
  }

  function ocultarTextoFondo() {
    if (!fondoTexto) {
      return;
    }

    fondoTexto.classList.remove('texto-fondo--visible');
    fondoTexto.setAttribute('aria-hidden', 'true');
    textoFondoVisible = false;
  }

  function actualizarDisco() {
    const suave = discoProgreso * discoProgreso * (3 - 2 * discoProgreso);
    const opacidad = Math.max(0, 1 - Math.max(0, (suave - 0.55) / 0.45));

    // La dirección se calcula en el espacio local de la caja para que el disco
    // siempre salga hacia la derecha de la pantalla, aunque la caja esté girada.
    cuaternionInverso.copy(caja.quaternion).invert();
    direccionTemporal.set(1, 0, 0).applyQuaternion(cuaternionInverso);

    grupoDisco.position
      .copy(POSICION_DISCO)
      .addScaledVector(direccionTemporal, suave * DISTANCIA_SALIDA_DISCO);

    materialDisco.opacity = opacidad;
    materialCantoDisco.opacity = opacidad;
    grupoDisco.visible = opacidad > 0.001;

    caraDisco.castShadow = opacidad > 0.4;
    cantoDisco.castShadow = opacidad > 0.4;
  }

  function activarDisco() {
    mostrarTextoFondo();
    discoEstado = 'saliendo';
  }

  function desactivarDisco() {
    ocultarTextoFondo();
    discoEstado = 'volviendo';
  }

  function reiniciarDisco() {
    discoEstado = 'guardado';
    discoProgreso = 0;
    actualizarDisco();
  }

  const lienzo = renderer.domElement;

  lienzo.addEventListener('pointerdown', (evento) => {
    if (evento.button !== 0) {
      return;
    }

    pointerId = evento.pointerId;
    arrastrando = true;
    movido = false;
    ultimoX = evento.clientX;
    ultimoY = evento.clientY;
    inicioX = evento.clientX;
    inicioY = evento.clientY;
    velY = 0;
    velX = 0;

    contenedor.classList.add('escena3d--arrastrando');

    try {
      lienzo.setPointerCapture(evento.pointerId);
    } catch (error) {
      // Sin captura, el arrastre sigue funcionando dentro del canvas.
    }
  });

  lienzo.addEventListener('pointermove', (evento) => {
    if (!arrastrando || evento.pointerId !== pointerId) {
      return;
    }

    const dx = evento.clientX - ultimoX;
    const dy = evento.clientY - ultimoY;
    ultimoX = evento.clientX;
    ultimoY = evento.clientY;

    rotY += dx * 0.008;
    rotX += dy * 0.008;
    velY = dx * 0.008 * 0.05;
    velX = dy * 0.008 * 0.05;

    if (Math.hypot(evento.clientX - inicioX, evento.clientY - inicioY) > 5) {
      movido = true;
    }
  });

  function soltar(evento) {
    if (!arrastrando || evento.pointerId !== pointerId) {
      return;
    }

    arrastrando = false;
    pointerId = null;
    contenedor.classList.remove('escena3d--arrastrando');

    try {
      lienzo.releasePointerCapture(evento.pointerId);
    } catch (error) {
      // Nada que liberar.
    }

    if (movido || evento.type !== 'pointerup') {
      return;
    }

    const rect = lienzo.getBoundingClientRect();
    puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(puntero, camara);

    if (abierta && raycaster.intersectObject(zonaDisco, true).length > 0) {
      if (discoEstado === 'guardado' || discoEstado === 'volviendo') {
        activarDisco();
      } else {
        desactivarDisco();
      }

      return;
    }

    const impactos = raycaster.intersectObject(caja, true);

    if (impactos.length > 0) {
      abierta = !abierta;
      anguloObjetivo = abierta ? -Math.PI * 0.92 : 0;
      distanciaObjetivo = abierta ? distanciaAbierta : distanciaCerrada;
      objetivoX = abierta ? -0.675 : 0;

      if (!abierta) {
        ocultarTextoFondo();
        reiniciarDisco();
      }
    }
  }

  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  // El cursor cambia sobre el disco, para que se note que se puede clickear.
  lienzo.addEventListener('pointermove', (evento) => {
    if (arrastrando || !abierta) {
      lienzo.style.cursor = '';
      return;
    }

    const rect = lienzo.getBoundingClientRect();
    puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(puntero, camara);

    const sobreDisco =
      raycaster.intersectObject(zonaDisco, true).length > 0;
    lienzo.style.cursor = sobreDisco ? 'pointer' : '';
  });

  lienzo.addEventListener('pointerleave', () => {
    lienzo.style.cursor = '';
  });

  lienzo.addEventListener(
    'wheel',
    (evento) => {
      evento.preventDefault();

      const delta =
        evento.deltaMode === 1 ? evento.deltaY * 16 : evento.deltaY;
      const factor = Math.exp(delta * 0.0011);

      zoomObjetivo = THREE.MathUtils.clamp(
        zoomObjetivo * factor,
        0.55,
        1.8,
      );
    },
    { passive: false },
  );

  // ── Redimensionado ──────────────────────────────────────────
  function alRedimensionar() {
    camara.aspect = window.innerWidth / window.innerHeight;
    camara.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    calcularDistancias();

    if (textoFondoVisible) {
      medirCredito();

      if (altoCredito > 0 && creditoY < -altoCredito) {
        creditoY = window.innerHeight;
      }

      aplicarCredito();
    }
  }

  window.addEventListener('resize', alRedimensionar);

  // ── Loop de animación ───────────────────────────────────────
  const reloj = new THREE.Clock();

  function animar() {
    requestAnimationFrame(animar);

    const dt = Math.min(reloj.getDelta(), 0.05);

    // Créditos: el texto sube y, cuando termina, vuelve a empezar desde abajo.
    if (textoFondoVisible) {
      if (altoCredito <= 0) {
        medirCredito();
      }

      creditoY -= velocidadCredito * dt;

      if (altoCredito > 0 && creditoY <= -altoCredito) {
        creditoY = window.innerHeight;
      }

      aplicarCredito();
    }

    if (!arrastrando) {
      rotY += velY;
      rotX += velX;
      velY *= 0.9;
      velX *= 0.9;

      if (Math.abs(velY) < 0.00005) {
        velY = 0;
      }

      if (Math.abs(velX) < 0.00005) {
        velX = 0;
      }
    }

    caja.rotation.y = rotY;
    caja.rotation.x = rotX;

    if (discoEstado === 'saliendo') {
      discoProgreso = Math.min(1, discoProgreso + dt / DURACION_DISCO);

      if (discoProgreso >= 1) {
        discoEstado = 'fuera';
      }
    } else if (discoEstado === 'volviendo') {
      discoProgreso = Math.max(0, discoProgreso - dt / DURACION_DISCO);

      if (discoProgreso <= 0) {
        discoProgreso = 0;
        discoEstado = 'guardado';
      }
    }

    actualizarDisco();

    bisagra.rotation.y = THREE.MathUtils.damp(
      bisagra.rotation.y,
      anguloObjetivo,
      7,
      dt,
    );

    xActual = THREE.MathUtils.damp(xActual, objetivoX, 5, dt);
    distanciaActual = THREE.MathUtils.damp(
      distanciaActual,
      distanciaObjetivo * zoomObjetivo,
      7,
      dt,
    );

    camara.position.set(xActual, 0, distanciaActual);
    camara.lookAt(xActual, 0, 0);

    renderer.render(escena, camara);
  }

  animar();
})();
