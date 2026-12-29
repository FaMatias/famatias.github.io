# KMS CON MATE 🧉

Me cansé de las apps de mapa animado que te dejan la marca de agua si no pagás, así que me hice la mía.

Elegís la ciudad de origen y la de destino, y si querés metés paradas en el medio: una, varias o ninguna. A cada punto le podés poner una foto y, si querés, tu música. La animación sigue la ruta con la cámara, marca los kilómetros y frena en cada punto para mostrar la foto. Al final exportás el video sin marca de agua.

- Formatos para cada red: vertical 9:16 para Shorts, TikTok e historias de Instagram; horizontal 16:9 para YouTube; 4:5 y 1:1 para el feed de Instagram.
- Calidad 1080p, 2K o 4K. Para YouTube conviene subir en 2K o 4K aunque grabes con el teléfono, porque le da mejor códec.
- Seis mapas a elegir: normal de calles, relieve con montañas, satélite, atlas tipo papel, noche, o un esquemático dibujado por mí.
- Más de 90 ciudades cargadas, paradas a mano con coordenadas e importación de rutas GPX de GPS o reloj.
- Tres temas y a elegir quién viaja: auto, mate, moto, bici, avión, a pie, tren o barco.
- Cámara cinematográfica que sigue el viaje con zoom suave, o ruta completa siempre a la vista. Export a 30 o 60 fps.
- El proyecto se guarda en tu navegador o se descarga como archivo.
- Todo pasa en tu equipo: las fotos y la música no suben a ningún servidor, no hay registro ni rastreadores.

El mapa normal y el de relieve usan datos de OpenStreetMap (relieve: OpenTopoMap) y el satélite imágenes de Esri, así que por licencia va el crédito chiquito en una esquina del video. Eso no es marca de agua: es el crédito de quien hizo el mapa. Si querés cero créditos, elegí el esquemático. En auto, moto, bici o a pie la ruta se calcula por la carretera real con datos de OpenStreetMap (OSRM), con los kilómetros y el tiempo de manejo de verdad; solo viajan las coordenadas de las paradas. En avión o barco se dibuja el arco del viaje, y sin conexión queda una curva ilustrativa con km en línea recta. También podés importar tu GPX.

Probala acá: https://famatias.github.io/KmsConMate/

Hecha en un solo archivo HTML con Canvas y las APIs de video del navegador, sin librerías.

También podés poner una foto de portada: sale al principio y al final, con el mapa animado en el medio.

Y si ya tenés un video hecho en otra app, en la sección «Corregir un MP4 automáticamente» lo subís y lo arreglo en tu navegador: detecta barras negras, mejora color y contraste, adapta el formato con fondo borroso, empareja el volumen, recorta una franja inferior si ahí va una marca y lo reexporta listo para subir. Una marca metida en el medio de la imagen no se borra sin que se note; para eso, regenerar el mapa acá sale limpio desde el principio.

Ahora también tiene app para Android, en el apartado «Apps para Android» de mi página: pantalla completa y cada mejora llega sola.

Y la pulí a fondo: a cada parada le podés poner foto o video, un texto y cuánto tiempo queda en pantalla; la portada sale al principio y al final; la música entra y sale con fundido y si grabás tu voz baja sola mientras hablás. El proyecto se guarda solo en tu navegador, con fotos y música incluidas, y al exportar comprueba que el video reproduce antes de descargarlo: si algo salió mal te avisa en vez de dejarte un archivo negro. 1080p es el que anda en todos los móviles.
