const CATEGORIAS = [
  { id: 'todas', nombre: 'Todas' },
  { id: 'citas', nombre: 'Citas' },
  { id: 'templo', nombre: 'Templo' },
  { id: 'familia', nombre: 'Familia' },
  { id: 'iglesia', nombre: 'Iglesia' },
  { id: 'especiales', nombre: 'Especiales' },
];

const MOMENTOS = [
  {
    fecha: 'El inicio de todo',
    titulo: 'Érase una vez',
    texto: `Es interesante que todo iniciará en aquella actividad de ginkana, nisiquiera hablamos ese día pero fue necesario para poder vernos si quiera y saber que existimos jajaja. Eso fue importante para mí porque ya cuando supe de ti con ayuda de Ricardo xd, pues sabia quien eras y tu tambien sabías quien era yo. No se si eso influyo en que me respondieras en IG pero me gusta pensar que si, asi se preparo el camino para que pudiera fluir una conversación, y poco a poco se volvió un daily chat, no se si te diste cuenta de eso pero cuando me di cuenta entendí que si me gustabas, tu forma de ser, tu carisma, tu personalidad, tu forma de pensar y tu madurez. Eres hermosa por fuera y por dentro, creeme. Eso me cautivo y me animó a intentarlo, y digo intentarlo porque no sabía lo que tu sentías. Agradezco que a pesar de todo hallamos seguido hablando y conociendonós más. Y tengo mucho que mencionar de todas las conversaciones que hemos tenido antes de empezar a salir, me gustaba mucho tu esfuerzo en el aspecto espiritual y temporal, a pesar de que se te complicaba ir a actividades por tus clases, siempre seguiste fiel y eso lo admiro mucho. Y ya en su momento escribire mucho más aqui, pero por ahora quiero pasar a aquel domingo de votaciones jajaja. Recuerdas ese día? coincidencia que votemos en el mismo colegio, fue bueno porque pudimos estar juntos en la mañana, y creeme que queria que continuaramos por ahi conversando haciendo cualquier cosa; pero estaba muy nervioso de pedirtelo. Tenia ese pensamiento constantemente en la mente asi que me decidi por invitarte a hacer algo en la tarde/noche, me alegra que hallas aceptado. No sabia si ibas a aceptar o no, me arriesgue mucho ese dia jajajaja, pero queria verte y estar contigo. Lo bueno es que salio el plan, hicimos varias cosas juntos y lo más especial fue ese momento en el cine donde me anime a tocar tu mano, me alegra que halla sido correspondido y aunque en ese momento no lo supe fue especial para mi. Lo demás espero lo recuerdes xd, gracias por la madurez que tuviste para conversar conmigo sobre eso y no dejarlo ahi como si nada hubiera pasado. Tambien gracias porque no eres de las chicas que es normal hacer eso con cualquiera y porque despues de eso empezamos a salir. No te imaginas lo privilegiado que me sentía; ahh y ey no voy a olvidar que hubieron pruebas y dudas, aun las recuerdo pero fuimos lo maduros para conversarlo e intentarlo. Se que hemos hablado muchas veces sobre esas dudas o temor, pero espero que con el tiempo se vayan mitigando. Esto es una prueba de que te quiero como no te lo imaginas, espero puedas sentirlo en cada acción, palabra o gesto que tengo hacia ti. Te quiero mi niña hermosa.`,
    imagen: null,
  },
  {
    fecha: 'Visita a Barranco',
    titulo: 'Celebrando el cumpleaños de mi amorcito',
    texto: `Este día fue muy especial para ti pero también lo fue para mí, el hecho de que dedicaras mucho tiempo de tu día para pasarlo conmigo fue muy lindo y lo aprecio mucho. Fue un bonito date!!. No negaré que fue díficil para mi decidir a donde ir xd, creo que ya has visitado muchos lugares y tenido diferentes experiencias que pensar en un lugar especial se me hacía díficil. Pero recorde que lo que importa no es solo el lugar sino con quien pasas el tiempo en ese lugar; asi que ir a Barranco contigo me parecio una bonita idea, pensando que era uno de tus lugares favoritos como me dijiste en su momento. Creo que en esta visita yo conocí más de lo que tu conociste pero fue muy lindo, espero que lo hallas pasado bonito ese día mi amor.`,
    imagen: 'assets/images/momento1.jpg',
  },
  {
    fecha: 'Visita al templo la Molina',
    titulo: 'Visitando mi lugar favorito con mi persona favorita',
    texto: `Esta fue la primera vez que fuimos al templo juntos, de hecho me encanto que halla sido el de la Molina porque se veía tan lindo contigo ahi. El maravillos templo, unas flores, unos snacks, pinturas y lienzos hicieron que este día sea maravillo. Reimos mucho, comimos mucho también xd y aunque no pudimos encontrar el anillo HLJ que querías la pasamos genial. Honestamente para mi no es común ir en una cita al templo, era nuevo para mí pero me gusto que el plan se fue dando y lo más importante, que ambos tuvieramos los deseos de ir y pasarla bien allí.`,
    imagen: 'assets/images/momento2.jpg',
  },
  {
    fecha: 'Tu Graduación',
    titulo: 'La niña más inteligente y linda que conozco',
    texto: `Se que en este día no estuve presencialmente contigo, pero aún asi espero que hallas sentido mi apoyo. Estoy muy orgullo de ti por lograr graduarte mi niña preciosa, enserio te admiro mucho por tu dedicación y esfuerzo; se que no ha sido fácil pero has sido una chica muy valiente y me llena de orgullo decir que eres mi novia. Días antes pensaba mucho en como llevarte las flores y la verdad me hubiera encantado dartelas yo mismo, pensaba en ir hasta allá pero por no tener entrada me iban a botar xd jajajaja; asi que pense en dartelas con alguien y no te voy a mentir, se me vino a la mente hablar con tu papá pero luego dentro de mí dije que no sería bueno hacer eso sin tu permiso. Gracias a Dios se me vino a la mente Mari y con ella pude entregartelas. Son una pequeña muestra de que de alguna manera estuve ahi, feliz por tu logro!!`,
    imagen: 'assets/images/momento3.jpg',
  },
  {
    fecha: 'Confe Jas',
    titulo: 'Un día con una conversación incómoda, pero necesaria',
    texto: `Este día fue muy significativo para mi porque pensaba que estaba haciendo las cosas bien contigo, pero no era así. Me alegra que hallamos hablado sobre esto porque considero que fue crucial en nuestro crecimiento como salientes y consiguientemente como novios, en ese entonces tenía tanto amor y cariño para darte y no me di cuenta que no lo estaba expresando como quería. Gracias por en ese entonces continuar juntos, mejorando, progresando y dsifrutando de todas las experiencias que hasta ahora hemos tenido. La comunicación es la mejor manera de enfrentar un problema y optamos por ese camino, sigamos haciendolo para que siempre podamos ser nosotros juntos vs el problema. Psdt: aunque no te dieras cuenta buscaba momentos de apreciar tu belleza en toda la confe y me hubiera encantado comerte a besos a cada rato ahi :'c .`,
    imagen: 'assets/images/momento4.jpg',
  },
  {
    fecha: '2da visita al Templo de La Molina',
    titulo: 'El día anhelado',
    texto: `No sabes cuantas veces estuve pensando en el momento y situación perfecta para pedirte ser mi novia, no fue una decisión fácil y tenía muchas ideas en la mente. De hecho, hasta les conte algunas de esas ideas a los chicos para que me ayuden a decidir porque estaban tan emocionado pero a la vez tan nervioso. Quería que todo salga perfecto y que sea en un lugar y momento especial; espero que lo halla sido porque para mi fue un día que nunca olvidare. Recuerdo que al inicio solo nos sentamos a relajarnos y disfrutar del rico sol, pero dentro de mi ya sabía como te lo iba a pedir (por eso te pedi que lleves los lienzos y pinturas xd) asi que dije: Diego enfocate y termina la pintura para que se lo pidas. Asi que me puse a pintar con ese objetivo, de escribir al final que seas mi novia. Previamente también busque la manera de obtener el anillo que para ti significaba mucho en tu primera visita al templo. Con lo triste que te ponias cuando me contabas como lo perdiste me hacia comprender que era muy importante para ti, asi que trate de recrear un poco esa dinámica, de darte uno en el templo (esta vez el de La Molina). Espero que halla sido un dia especial para ti porque para mi lo fue, estoy feliz de que hallas dicho que sí!!!! Te quiero mi niña preciosaaaa.`,
    imagen: 'assets/images/momento5.jpg',
  },
  {
    fecha: 'En la actualidad',
    titulo: 'Un mes después',
    texto: `Y aquí seguimos, sumando historias. Ya un mes desde que paso ese día especial seguimos teniendo nuestras experiencias y vivencias juntos. Salidas al cine, actividades en la iglesia, la vez que fuimos a la playa, la vez que me acompañaste con mi sobrino, conocer a mi familia (conocer a mi madre a las 2am xd) jajajajaja, conocer a tu familia e integrarme poco a poco en ella ha sido muy especial para mi, salidas con los chicos, todas las salidas a nuestros 4 parques especiales, espero que aún recuerdes cuales son aunque ha dos de ellos hemos ido más veces seguidas pero en los otros también pasaron momentos lindos y que no olvidare como la flor que hiciste con pipetas y los dulces que me diste en Pedro Cueva, recuerdo cada una de las historias que hemos ido viviendo juntos y lo guardo con mucho amor en mi corazon cariño. Nuestra última salida al parque de las leyendas y todas las veces que hicimos la engordación llendo a comer a makis, grasita, dulces, panqueques, etc. Quiero que sigamos viviendo diversas experiencias juntos y aqui ire recopilando cada una de ellas.`,
    imagen: 'assets/images/momento6.jpg',
  },
];

const FRASES = [
  {
    texto: 'Yo siempre te tengo presente en mis oraciones, rogando sin cesar a Dios el Padre, en el nombre de su Santo Hijo, Jesús, que por su infinita bondad y gracia te conserve mediante la perseverancia en la fe en su nombre hasta el fin.',
    fuente: 'Moroni 8:3',
  },
  {
    texto: 'Me encanta la persona que eres, una chica con carácter que sabe lo que quiere, que quiere con el corazón, muy linda, alegre, noble, amable, cariñosa, empática, caritativa con todos (incluido animales), servicial, valiente, comprometida en servir a Dios y tantas cualidades que me encantan y enamoran más.',
    fuente: null,
  },
  {
    texto: 'Y algo que quiero que sepas es que incluso tus "defectos" me enamoran, y lo pongo entre comillas porque me cuesta pensar en que tengas algunos xd, pero todo de ti me enamora preciosa. Te elijo a ti!!',
    fuente: null,
  },
];
