from datetime import date
from pathlib import Path
import shutil

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from catalogo.models import Autor, Libro
from equipo.models import MiembroEquipo
from home.models import BannerCarrusel, PremiosCarrusel, SlideHero
from noticias.models import (
    AlbumGaleria,
    EtiquetaRol,
    MultimediaGaleria,
    Noticia,
    Participacion,
)


AUTORES_DATA = [
    {
        "nombre": "Ruben Dario Higuera",
        "nacionalidad": "Colombia",
        "bio": (
            "Rubén Darío Higuera nació en Bogotá. Ha trabajado como editor y periodista. "
            "Sus crónicas han aparecido en las revistas El Malpensante, SoHo, Don Juan, "
            "Esquire y Bocas. Es autor de las novelas Donde habita el olvido, Pobres "
            "triunfos pasajeros e Insectos. Sus libros abordan temas como el engaño, el "
            "deseo y la naturaleza violenta y sádica del ser humano."
        ),
        "foto": "autores/director.webp",
        "instagram_url": (
            "https://www.instagram.com/rubendariohiguera"
            "?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw%3D%3D"
        ),
    },
    {
        "nombre": "Miguel de unanumo",
        "nacionalidad": "Español",
        "bio": "Don sandalio",
        "foto": "autores/unamuno.webp",
        "instagram_url": None,
    },
    {
        "nombre": "Alberto Rebollo",
        "nacionalidad": "México",
        "bio": (
            "Alberto Rebollo. Nació en Ciudad de México. Estudió Letras inglesas en la UNAM, "
            "creación literaria en la SOGEM y en el Taller de Eusebio Ruvalcaba. En 2002 "
            "ganó el Premio Nacional de Ensayo Literario Malcolm Lowry. Es académico de la "
            "UNAM y el IEMS. En 2024 publicó el libro de crónicas Tepeyólotl y otros dioses "
            "de México. Los demonios del mezcal es su primera novela."
        ),
        "foto": "autores/albertorebollo.webp",
        "instagram_url": None,
    },
    {
        "nombre": "Natalia Álvarez Arenas",
        "nacionalidad": "Colombia",
        "bio": (
            "Natalia Álvarez Arenas es Comunicadora Social y Periodista de la Universidad "
            "Pontificia Bolivariana, Magíster en Gestión Estratégica de la Información y el "
            "Conocimiento, de la Universidad Oberta de Cataluña y Obtuvo su título de "
            "Magíster en Escritura Creativa en la Universidad de Salamanca."
        ),
        "foto": "autores/Nataliaalvarezarenas.webp",
        "instagram_url": None,
    },
    {
        "nombre": "Juana Carolina",
        "nacionalidad": "Colombia",
        "bio": (
            "Juana Carolina nació en Bogotá, Colombia. Es profesional en Creación Literaria "
            "y ha compartido sus cuentos y reseñas en medios como El Espectador, Publímetro "
            "y El País Cali. Su escritura nace de la narrativa contemporánea y la cultura "
            "pop. Instinto de Partida es su primer libro de cuentos."
        ),
        "foto": "autores/Juanacarolina.webp",
        "instagram_url": None,
    },
    {
        "nombre": "Fabiana Bartra",
        "nacionalidad": "Colombia",
        "bio": (
            "Nació en Cali. Es profesional en artes visuales y trabaja en una agencia "
            "publicitaria. Le gusta dibujar rostros femeninos y escribir poemas sobre la "
            "mujer. Yo no maté ese gato es su primer libro."
        ),
        "foto": "",
        "instagram_url": None,
    },
]

ETIQUETAS_ROL_DATA = [
    {"nombre": "Invitado Especial", "color_css": ""},
    {"nombre": "Escritor", "color_css": ""},
    {"nombre": "Invitada Especial", "color_css": ""},
    {"nombre": "Organizador", "color_css": ""},
]

EQUIPO_DATA = [
    {
        "nombre": "Rubén Dario Higuera",
        "cargo": "Director Web",
        "foto": "team/director.webp",
        "bio": (
            "Le gusta el ajedrez pero se considera un pésimo jugador, toca piano pero no es "
            "pianista. No le gustan los deportes ni la televisión pero disfruta el mar y el "
            "sol del caribe tanto como los libros. Sale a caminar solo en las noches y le "
            "gustan los helados."
        ),
    },
    {
        "nombre": "Oswaldo Alvarez",
        "cargo": "Diseño y Diagramacion",
        "foto": "team/diseñador.webp",
        "bio": (
            "Además del diseño y la invención es un lector asiduo. Al igual que Roberto Arlt, "
            "siempre anda inventando objetos y proyectos quijotescos como una fábrica de ron "
            "de miel o una vega de tabaco en su propia casa. Es fumador de puros y "
            "degustador de rones."
        ),
    },
    {
        "nombre": "Laura Flórez",
        "cargo": "Editora",
        "foto": "team/editora.jpg",
        "bio": (
            "Heredó de su abuelo el amor por los libros y, con los años, convirtió ese legado "
            "en una profunda pasión por la literatura, la historia y el arte. El teatro y la "
            "música alimentan constantemente su imaginación, mientras que la creación de "
            "curiosos muñecos de fieltro le permite dar vida a pequeños universos hechos a "
            "mano. Encuentra en la literatura escrita por mujeres un lugar al que siempre "
            "vuelve, atraída por los personajes complejos y las memorias que resisten el "
            "olvido. Cree que toda historia merece ser contada, especialmente aquellas que "
            "el tiempo ha intentado borrar."
        ),
    },
]

PREMIOS_CARRUSEL_DATA = [
    {
        "titulo": "Convocatoria abierta para escritores",
        "descripcion": "",
        "imagen": "premios_carrusel/plantilla_convocatoria_gimp.png",
        "enlace_url": "",
        "archivo_pdf": None,
        "texto_boton": "",
        "orden": 0,
        "activo": True,
    },
    {
        "titulo": "Premio nacional de novela",
        "descripcion": "",
        "imagen": "premios_carrusel/premio.webp",
        "enlace_url": "",
        "archivo_pdf": None,
        "texto_boton": "",
        "orden": 0,
        "activo": True,
    },
]

SLIDES_HERO_DATA = [
    {
        "titulo_interno": "Nuevo Lanzamiento Pobres Trinfos Pasajeros",
        "imagen_fondo": "home/hero/wp4898267-kali-linux-desktop-wallpapers.png",
        "documento_descarga": "home/hero/documentos/Albert_Camilo_Blanco_Amado_1.pdf",
        "etiqueta": "Lanzamiento",
        "orden": 0,
        "activo": True,
    },
]

BANNERS_CARRUSEL_DATA = [
    {
        "titulo": "Nueva obra Insectos",
        "descripcion": "Conoce la nueva obra del autor Rubén Darío Higuera",
        "imagen": "carrusel/insectoscarrusel.png",
        "enlace_url": "",
        "archivo_pdf": None,
        "texto_boton": "",
        "orden": 0,
        "activo": True,
    },
    {
        "titulo": "Feria del libro Filbogota 2026",
        "descripcion": "Conoce las bases del premio de la filbogota 2026",
        "imagen": "carrusel/2026_FIESTA_VestidoRedes-06.png",
        "enlace_url": "",
        "archivo_pdf": "carrusel/pdfs/Albert_Camilo_Blanco_Amado_2.pdf",
        "texto_boton": "Conoce aqui las bases",
        "orden": 0,
        "activo": True,
    },
]

LIBROS_DATA = [
    {
        "titulo": "Pobres Triunfos Pasajeros",
        "slug": "pobres-triunfos-pasajeros",
        "autor_nombre": "Ruben Dario Higuera",
        "genero": "MIS",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 45000,
        "anio": 2023,
        "idioma": "Español",
        "dimensiones": "200 32",
        "isbn": "123123123123123",
        "paginas": 34,
        "imagen": "libros/pobrestriunfospasajeros.webp",
        "etiqueta": "DES",
        "descripcion": "Libro pobres triunfos pasajeros",
        "frase": "AAAAA",
        "separador": True,
        "nuevo": False,
        "destacado": True,
    },
    {
        "titulo": "Don Sandalio Jugador de ajedrez",
        "slug": "don-sandalio-jugador-de-ajedrez",
        "autor_nombre": "Miguel de unanumo",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 45000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "asdasdasdasd",
        "paginas": 45,
        "imagen": "libros/jugadordeajedrez.webp",
        "etiqueta": "DES",
        "descripcion": "Libro destacadao de bajo el volcan sssss",
        "frase": "ssssssssssssssssssssssssssssssss",
        "separador": True,
        "nuevo": False,
        "destacado": True,
    },
    {
        "titulo": "Los Demonios Del Mezcal",
        "slug": "los-demonios-del-mezcal",
        "autor_nombre": "Alberto Rebollo",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 55000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "",
        "isbn": "978-628-01-9010-5",
        "paginas": 135,
        "imagen": "libros/losdemoniosdelmezcal.webp",
        "etiqueta": "DES",
        "descripcion": (
            "Michael Owen, reencarnación del escritor Malcolm Lowry, llega a México en "
            "vísperas de un día de muertos, acompañado de su esposa. Un anciano le ofrece "
            "mezcal y desde entonces Owen adquiere el don de la profecía. Descubre las "
            "cantinas y queda fascinado con las costumbres mexicanas y sobre todo con la "
            "vista de los volcanes Popocatépetl e Iztaccíhuatl. La creación literaria no "
            "cesa. Finaliza la novela y un volcán entra en erupción. Owen ve el volcán como "
            "un espejo de su vida que, poco a poco, se destruye."
        ),
        "frase": (
            "“...esa bebida estaba maldita, no cabía la menor duda. ¿O acaso sería México? "
            "¿Sería la combinación del alcohol, la altura, el país lleno de rituales y "
            "espíritus del pasado lo que invocaba a los demonios?”"
        ),
        "separador": True,
        "nuevo": False,
        "destacado": True,
    },
    {
        "titulo": "Donde habita el olvido",
        "slug": "donde-habita-el-olvido-volver-al-catalogo",
        "autor_nombre": "Ruben Dario Higuera",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 550000,
        "anio": 2026,
        "idioma": "Español",
        "dimensiones": "",
        "isbn": "978-958-XXXX-XX-X",
        "paginas": 168,
        "imagen": "libros/Dondehabitaelolvido.webp",
        "etiqueta": "PRE",
        "descripcion": (
            "Juan atraviesa la vida sin rozarla, vive sin comprometerse. El cinismo es su "
            "armadura contra las consecuencias. Entre la obsesión y la traición, entre el "
            "amor que se va y regresa, la venganza germina en silencio. Juan inicia un "
            "descenso del que no hay retorno. La obsesión y el deseo serán el quiebre; la "
            "fatalidad, la sombra que lo espera al fondo de la caída. Donde habita el olvido "
            "es una novela sobre las pasiones, obsesiones y el alto precio que resulta al "
            "ceder a ellas."
        ),
        "frase": (
            "“Me sentía triste. Una tristeza verdadera, no un capricho sensiblero. En "
            "momentos así no hay nadie, pero uno se acuerda de la existencia de los amigos”."
        ),
        "separador": True,
        "nuevo": True,
        "destacado": False,
    },
    {
        "titulo": "Insectos",
        "slug": "insectos",
        "autor_nombre": "Ruben Dario Higuera",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 55000,
        "anio": 2026,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "9786280226729",
        "paginas": 70,
        "imagen": "libros/Insectos.webp",
        "etiqueta": "NUE",
        "descripcion": (
            "El distanciamiento inesperado de alguien a quien se ama es tan violento y "
            "desalmado como un crimen. Esta novela es un acercamiento a esa violencia, a ese "
            "olvido, ciego e indolente, como la traición. Bajo una atmósfera apacible donde "
            "la imaginación y el arte parecen danzar en calma, se desarrolla una historia "
            "que avanza entre luces y sombras. Dos amantes se encuentran en un mundo que "
            "insiste en separarlos. Un relato en el que la maldad se acentúa en medio del "
            "amor y el deseo."
        ),
        "frase": (
            "“Lo que quiero decir, bichito, es que así me siento: vacío, quizá porque lo que "
            "trato de decirte no lo comprenderás y que el error que me hace diferente a los "
            "demás es el mismo que te impide aceptarme, incluso ahora, incluso después de "
            "tanto: la baba en la pulpa, el sabor compartido, el deleite mutuo.”"
        ),
        "separador": True,
        "nuevo": True,
        "destacado": True,
    },
    {
        "titulo": "Instinto de Partida",
        "slug": "instinto-de-partida",
        "autor_nombre": "Juana Carolina",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 500000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "9786280201979",
        "paginas": 94,
        "imagen": "libros/instintodepartida.webp",
        "etiqueta": "DES",
        "descripcion": (
            "Instinto de Partida es una antología de cuentos que explora la experiencia "
            "femenina y la estética popular colombiana. Cada una de las protagonistas de "
            "esta antología se hace una pregunta sobre ellas mismas, sobre quiénes son, qué "
            "sienten, qué las identifica. La incertidumbre jamás se convierte en certeza, "
            "pero en cada uno de los cuentos existe la valentía suficiente para reflexionar "
            "sobre eso que les quema en su interior."
        ),
        "frase": (
            "“Entierra los dedos entre su cuerpo y se descubre masa madre, vulva voluminosa. "
            "Descubre con sus dedos el centro del placer y se crea a sí misma, desde su "
            "propia masa”."
        ),
        "separador": True,
        "nuevo": False,
        "destacado": True,
    },
    {
        "titulo": "Yo no maté ese gato",
        "slug": "yo-no-mate-ese-gato",
        "autor_nombre": "Fabiana Bartra",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 500000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "9786280178233",
        "paginas": 64,
        "imagen": "libros/yonomateesegato.webp",
        "etiqueta": "DES",
        "descripcion": (
            "Desgarrador relato acerca del dolor, el miedo y la incertidumbre por sobrevivir "
            "en un mundo que está en posesión de la indolencia, la vigilancia extrema y la "
            "anulación del individuo: sus pensamientos, sentimientos, familia e intimidad. "
            "Fabiana habla por todas las mujeres, lo hace con dolor, poéticamente, desde un "
            "corazón quebrado por haber conocido la injusticia y, sobre todo, quebrado por "
            "el engaño, que se vale de igual forma del amor, como de la vida, para tomar "
            "control de la inocencia y así negar la existencia del otro, que en este caso es "
            "ella, pero también somos todos y cada uno de nosotros en un mundo en el que "
            "impera la crueldad y gobierna el odio.."
        ),
        "frase": (
            "“Te miré, como la loba que quiere comerse la presa, como la bruja que invoca su "
            "hechizo, como la puta que se abre para ser usada y te llamé culpable, lo sabes, "
            "culpable, carlitos inocencia, y me mirabas con un cinismo que reconocía que no "
            "era yo quien mató, que no fui yo, ni fue mi padre ausencia ni mi padre culpa ni "
            "mi madre silencio ni mi madre miedo quien mató ese gato”."
        ),
        "separador": True,
        "nuevo": False,
        "destacado": True,
    },
    {
        "titulo": "Fiorella",
        "slug": "fiorella",
        "autor_nombre": "Natalia Álvarez Arenas",
        "genero": "NOV",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 65000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "9786280221496",
        "paginas": 127,
        "imagen": "libros/fiorella.webp",
        "etiqueta": "",
        "descripcion": (
            "Fiorella es una joven que decide quedarse a vivir con su novio en condición de "
            "ilegal en New York. Atrapados en la ilusión de conseguir dinero para vivir su "
            "propio sueño americano, toman decisiones que los llevan a enfrentarse con su "
            "ambición mientras se pone a prueba su relación. Novela en la que la "
            "protagonista ––una mujer capaz de redimirse a partir de la aceptación de sí "
            "misma–– debe reconstruirse para vivir bajo sus propias reglas."
        ),
        "frase": (
            "“El deseo se incrementó. Sus lenguas juguetonas se enredaron suave y locamente. "
            "En un instante todo fue manos, labios, saliva. Se tocaban y rozaban con pasión "
            "hasta perder el sentido.”"
        ),
        "separador": True,
        "nuevo": False,
        "destacado": False,
    },
    {
        "titulo": "Una mujer",
        "slug": "una-mujer",
        "autor_nombre": "Natalia Álvarez Arenas",
        "genero": "CUE",
        "formato": "FIS",
        "editorial": "Bajo el Volcán",
        "precio": 55000,
        "anio": 2025,
        "idioma": "Español",
        "dimensiones": "23423423",
        "isbn": "978-958-XXXX-XX-X",
        "paginas": 168,
        "imagen": "libros/Unamujer.webp",
        "etiqueta": "NUE",
        "descripcion": (
            "Por medio de instantes íntimos y decisiones que alteran el curso de lo cotidiano, "
            "Una mujer explora las múltiples formas del amor: el fraterno, el romántico, la "
            "amistad y también los afectos que sobreviven, silenciosos, en nuestra memoria. "
            "En cada relato hay una mujer que se enfrenta a aquello que la transforma: un "
            "recuerdo que regresa, una situación inesperada, una verdad postergada o un "
            "adiós. Con una mirada sensible y actual, estos cuentos trazan un mosaico de "
            "vidas femeninas donde el amor revela su fuerza, sus contradicciones y sus "
            "heridas."
        ),
        "frase": (
            "“Se abrió un abismo bajo mis pies, sudaron mis manos, me estremecí de emoción. "
            "El escalofrío se apoderó de mi cuerpo y comprendí que ya era el momento... y "
            "entonces, sin darme cuenta, tomé una última bocanada de aire y en un segundo, "
            "volé”."
        ),
        "separador": False,
        "nuevo": False,
        "destacado": False,
    },
]

NOTICIAS_DATA = [
    {
        "titulo": "Presentación de libros con autores",
        "slug": "presentacion-de-libros-con-autores",
        "categoria": "evento",
        "fecha": "2026-05-14",
        "resumen": "Presentacion de libros con Juana carolina, Natalia Álvarez arenas y Rubén Darío Higuera",
        "contenido": (
            "Así fue la participación de nuestra escritora @juanacxrolina en la @filbogota "
            "2026 en la presentación de su libro de cuentos Instinto de Partida.\r\n"
            "@cceindependiente @leoindependiente.co @bibliotecanalco"
        ),
        "imagen": "noticias/portadas/presentacionlibros.webp",
        "enlace_pdf": None,
    },
    {
        "titulo": "Convocatoria abierta para escritores",
        "slug": "convocatoria-abierta-para-escritores",
        "categoria": "convocatoria",
        "fecha": "2026-09-30",
        "resumen": "Convocatoria para escritores Novela y Libro",
        "contenido": "Envía tu manuscrito al correo: Bajoelvolcane@gmail.com",
        "imagen": "noticias/portadas/plantilla_convocatoria_gimp.png",
        "enlace_pdf": None,
    },
]

ALBUMES_DATA = [
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "titulo": (
            "Palabras de nuestros escritores Juana Carolina, Natalia Alvarez Arenas "
            "y Rubén Darío Higuera en la filbogota 2026"
        ),
        "libro": "Insectos",
        "autor_nombre": "Ruben Dario Higuera",
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "titulo": "Palabras de Natalia Álvarez Arenas en su libro:",
        "libro": "Una mujer",
        "autor_nombre": "Natalia Álvarez Arenas",
    },
]

MULTIMEDIA_DATA = [
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": (
            "Palabras de nuestros escritores Juana Carolina, Natalia Alvarez Arenas "
            "y Rubén Darío Higuera en la filbogota 2026"
        ),
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image1_nOz5X6d.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image1.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": (
            "Palabras de nuestros escritores Juana Carolina, Natalia Alvarez Arenas "
            "y Rubén Darío Higuera en la filbogota 2026"
        ),
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image4_dmHedNa.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image4.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": (
            "Palabras de nuestros escritores Juana Carolina, Natalia Alvarez Arenas "
            "y Rubén Darío Higuera en la filbogota 2026"
        ),
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image6_sWMXtx0.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image6.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": (
            "Palabras de nuestros escritores Juana Carolina, Natalia Alvarez Arenas "
            "y Rubén Darío Higuera en la filbogota 2026"
        ),
        "tipo": "video",
        "imagen": None,
        "video_archivo": "noticias/galeria/videos/WhatsApp_Video_2026-08-24_at_10_QhVx9IS.36.57_PM.mp4",
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "WhatsApp Video 2026-08-24 at 10.36.57 PM.mp4",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": "Palabras de Natalia Álvarez Arenas en su libro:",
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image2_ofU5BHh.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image2.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": "Palabras de Natalia Álvarez Arenas en su libro:",
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image3_5mUCOi5.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image3.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": "Palabras de Natalia Álvarez Arenas en su libro:",
        "tipo": "imagen",
        "imagen": "noticias/galeria/imagenes/image5_SSduYbB.webp",
        "video_archivo": None,
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "image5.webp",
        "orden": 0,
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "album_titulo": "Palabras de Natalia Álvarez Arenas en su libro:",
        "tipo": "video",
        "imagen": None,
        "video_archivo": "noticias/galeria/videos/WhatsApp_Video_natalia_2026-08-24_at_10_lzDEgZZ.36.57_PM.mp4",
        "video_url": None,
        "archivo_documento": None,
        "titulo_o_descripcion": "WhatsApp Video natalia 2026-08-24 at 10.36.57 PM.mp4",
        "orden": 0,
    },
]

PARTICIPACIONES_DATA = [
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "autor_nombre": "Ruben Dario Higuera",
        "etiqueta_nombre": "Invitado Especial",
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "autor_nombre": "Natalia Álvarez Arenas",
        "etiqueta_nombre": "Invitada Especial",
    },
    {
        "noticia_slug": "presentacion-de-libros-con-autores",
        "autor_nombre": "Juana Carolina",
        "etiqueta_nombre": "Invitada Especial",
    },
    {
        "noticia_slug": "convocatoria-abierta-para-escritores",
        "autor_nombre": "Ruben Dario Higuera",
        "etiqueta_nombre": "Organizador",
    },
]


class Command(BaseCommand):
    help = (
        "Puebla de forma idempotente el contenido editorial real de Bajo el Volcán "
        "Ediciones y copia los archivos multimedia desde seed_media/ hacia MEDIA_ROOT."
    )

    def _preparar_media(self, rel_path, media_stats):
        """Copia un archivo desde seed_media/ a MEDIA_ROOT si aún no existe."""
        if not rel_path:
            return rel_path

        seed_root = Path(settings.BASE_DIR) / "seed_media"
        media_root = Path(settings.MEDIA_ROOT)
        src = seed_root / rel_path
        dst = media_root / rel_path

        if dst.exists():
            media_stats["existentes"] += 1
            return rel_path

        if src.exists() and src.is_file():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            media_stats["copiados"] += 1
            return rel_path

        media_stats["faltantes"] += 1
        self.stdout.write(
            self.style.WARNING(
                f"Advertencia: archivo multimedia no encontrado en seed_media/: {rel_path}"
            )
        )
        return rel_path

    def _registrar(self, resumen, nombre_modelo, created):
        creados, actualizados = resumen.get(nombre_modelo, (0, 0))
        if created:
            resumen[nombre_modelo] = (creados + 1, actualizados)
        else:
            resumen[nombre_modelo] = (creados, actualizados + 1)

    def handle(self, *args, **options):
        resumen = {}
        media_stats = {"copiados": 0, "existentes": 0, "faltantes": 0}

        with transaction.atomic():
            # 1. Modelos padre / independientes
            autores_por_nombre = {}
            for row in AUTORES_DATA:
                foto = self._preparar_media(row["foto"], media_stats)
                autor, created = Autor.objects.update_or_create(
                    nombre=row["nombre"],
                    defaults={
                        "nacionalidad": row["nacionalidad"],
                        "bio": row["bio"],
                        "foto": foto or "",
                        "instagram_url": row["instagram_url"],
                    },
                )
                autores_por_nombre[autor.nombre] = autor
                self._registrar(resumen, "catalogo.Autor", created)

            etiquetas_por_nombre = {}
            for row in ETIQUETAS_ROL_DATA:
                etiqueta, created = EtiquetaRol.objects.update_or_create(
                    nombre=row["nombre"],
                    defaults={"color_css": row["color_css"]},
                )
                etiquetas_por_nombre[etiqueta.nombre] = etiqueta
                self._registrar(resumen, "noticias.EtiquetaRol", created)

            for row in EQUIPO_DATA:
                foto = self._preparar_media(row["foto"], media_stats)
                _, created = MiembroEquipo.objects.update_or_create(
                    nombre=row["nombre"],
                    defaults={
                        "cargo": row["cargo"],
                        "foto": foto or "",
                        "bio": row["bio"],
                    },
                )
                self._registrar(resumen, "equipo.MiembroEquipo", created)

            for row in PREMIOS_CARRUSEL_DATA:
                imagen = self._preparar_media(row["imagen"], media_stats)
                archivo_pdf = self._preparar_media(row["archivo_pdf"], media_stats)
                _, created = PremiosCarrusel.objects.update_or_create(
                    titulo=row["titulo"],
                    defaults={
                        "descripcion": row["descripcion"],
                        "imagen": imagen or "",
                        "enlace_url": row["enlace_url"],
                        "archivo_pdf": archivo_pdf,
                        "texto_boton": row["texto_boton"],
                        "orden": row["orden"],
                        "activo": row["activo"],
                    },
                )
                self._registrar(resumen, "home.PremiosCarrusel", created)

            for row in SLIDES_HERO_DATA:
                imagen_fondo = self._preparar_media(row["imagen_fondo"], media_stats)
                documento = self._preparar_media(row["documento_descarga"], media_stats)
                _, created = SlideHero.objects.update_or_create(
                    titulo_interno=row["titulo_interno"],
                    defaults={
                        "imagen_fondo": imagen_fondo or "",
                        "documento_descarga": documento,
                        "etiqueta": row["etiqueta"],
                        "orden": row["orden"],
                        "activo": row["activo"],
                    },
                )
                self._registrar(resumen, "home.SlideHero", created)

            for row in BANNERS_CARRUSEL_DATA:
                imagen = self._preparar_media(row["imagen"], media_stats)
                archivo_pdf = self._preparar_media(row["archivo_pdf"], media_stats)
                _, created = BannerCarrusel.objects.update_or_create(
                    titulo=row["titulo"],
                    defaults={
                        "descripcion": row["descripcion"],
                        "imagen": imagen or "",
                        "enlace_url": row["enlace_url"],
                        "archivo_pdf": archivo_pdf,
                        "texto_boton": row["texto_boton"],
                        "orden": row["orden"],
                        "activo": row["activo"],
                    },
                )
                self._registrar(resumen, "home.BannerCarrusel", created)

            # 2. Libros y Noticias
            for row in LIBROS_DATA:
                imagen = self._preparar_media(row["imagen"], media_stats)
                autor = autores_por_nombre[row["autor_nombre"]]
                _, created = Libro.objects.update_or_create(
                    slug=row["slug"],
                    defaults={
                        "titulo": row["titulo"],
                        "autor": autor,
                        "genero": row["genero"],
                        "formato": row["formato"],
                        "editorial": row["editorial"],
                        "precio": row["precio"],
                        "anio": row["anio"],
                        "idioma": row["idioma"],
                        "dimensiones": row["dimensiones"],
                        "isbn": row["isbn"],
                        "paginas": row["paginas"],
                        "imagen": imagen or "",
                        "etiqueta": row["etiqueta"],
                        "descripcion": row["descripcion"],
                        "frase": row["frase"],
                        "separador": row["separador"],
                        "nuevo": row["nuevo"],
                        "destacado": row["destacado"],
                    },
                )
                self._registrar(resumen, "catalogo.Libro", created)

            noticias_por_slug = {}
            for row in NOTICIAS_DATA:
                imagen = self._preparar_media(row["imagen"], media_stats)
                noticia, created = Noticia.objects.update_or_create(
                    slug=row["slug"],
                    defaults={
                        "titulo": row["titulo"],
                        "categoria": row["categoria"],
                        "fecha": date.fromisoformat(row["fecha"]),
                        "resumen": row["resumen"],
                        "contenido": row["contenido"],
                        "imagen": imagen or "",
                        "enlace_pdf": row["enlace_pdf"],
                    },
                )
                noticias_por_slug[noticia.slug] = noticia
                self._registrar(resumen, "noticias.Noticia", created)

            # 3. Álbumes de galería (dependen de Noticia y Autor)
            albumes_por_clave = {}
            for row in ALBUMES_DATA:
                noticia = noticias_por_slug[row["noticia_slug"]]
                autor = (
                    autores_por_nombre[row["autor_nombre"]]
                    if row["autor_nombre"]
                    else None
                )
                album, created = AlbumGaleria.objects.update_or_create(
                    noticia=noticia,
                    titulo=row["titulo"],
                    defaults={
                        "libro": row["libro"],
                        "autor": autor,
                    },
                )
                albumes_por_clave[(row["noticia_slug"], row["titulo"])] = album
                self._registrar(resumen, "noticias.AlbumGaleria", created)

            # 4. Multimedia de galería y Participaciones (hijos / relación M2M)
            for row in MULTIMEDIA_DATA:
                album = albumes_por_clave[(row["noticia_slug"], row["album_titulo"])]
                imagen = self._preparar_media(row["imagen"], media_stats)
                video = self._preparar_media(row["video_archivo"], media_stats)
                documento = self._preparar_media(row["archivo_documento"], media_stats)
                _, created = MultimediaGaleria.objects.update_or_create(
                    album=album,
                    tipo=row["tipo"],
                    titulo_o_descripcion=row["titulo_o_descripcion"],
                    defaults={
                        "imagen": imagen,
                        "video_archivo": video,
                        "video_url": row["video_url"],
                        "archivo_documento": documento,
                        "orden": row["orden"],
                    },
                )
                self._registrar(resumen, "noticias.MultimediaGaleria", created)

            for row in PARTICIPACIONES_DATA:
                noticia = noticias_por_slug[row["noticia_slug"]]
                autor = autores_por_nombre[row["autor_nombre"]]
                etiqueta = (
                    etiquetas_por_nombre[row["etiqueta_nombre"]]
                    if row["etiqueta_nombre"]
                    else None
                )
                _, created = Participacion.objects.update_or_create(
                    noticia=noticia,
                    autor=autor,
                    defaults={"etiqueta": etiqueta},
                )
                self._registrar(resumen, "noticias.Participacion", created)

        total_creados = sum(c for c, _ in resumen.values())
        total_actualizados = sum(u for _, u in resumen.values())

        self.stdout.write(self.style.SUCCESS("\n=== Resumen de poblar_bd ==="))
        for modelo, (creados, actualizados) in resumen.items():
            self.stdout.write(
                f"  - {modelo:<28} creados: {creados:<3} | actualizados: {actualizados}"
            )
        self.stdout.write(
            self.style.SUCCESS(
                f"Total registros -> creados: {total_creados} | actualizados: {total_actualizados}"
            )
        )
        self.stdout.write(
            f"Multimedia -> copiados: {media_stats['copiados']} | "
            f"ya existentes: {media_stats['existentes']} | "
            f"faltantes: {media_stats['faltantes']}"
        )
