# Entreno PRO · Functional Assessment 1.0 · V114 beta

Base de integración: producción V113 (ca4761525b7b5a33dc53695de043d21f18ef42cb). Se recuperó V104 r3 sin sustituir el contenedor, el esquema de datos de fuerza, ni los módulos de Trail/Garmin/Fitbit. Los cambios permanecen en una rama beta; producción no cambia.

## Catálogo y alcance
- 37 fichas diferenciadas: 11 observaciones autónomas conservadoras, 15 registros con supervisión, 9 consultas profesionales y 2 referencias históricas bloqueadas para nuevos registros. No son 37 pruebas para realizar por cuenta propia.
- 7 prácticas correctivas opcionales con dosis y progresiones **adaptadas por Entreno PRO**, referencias y criterio de interrupción. No se diagnostica por una compensación.
- El catálogo estructurado `functional_catalog.json` reúne identificadores estables, fuentes, registro, límites, acceso, mediciones y matriz de correctivos. El código usa descripciones propias y esquemas gráficos originales, no imágenes ni páginas de libros.
- La sentadilla, la observación unilateral y la movilidad de tobillo se comparten entre bloques de cadera/rodilla/tobillo, sin duplicarlas. Los tres métodos de salto se conservan separados por instrumento.
- Los protocolos clínicos provocativos son solo consulta. Pruebas de rendimiento solo para anotar resultados supervisados; no se sugieren máximos ni se aplican baremos de atletas. La aplicación no prescribe un retorno a carrera, carga o pliometría.

## Fuentes
- Michael Boyle, *New Functional Training for Sports*, 3.ª edición publicada 26/10/2026, copyright 2027, cap. 3 pp. 21–28 y figuras 3.1–3.4. Capítulo y rango de páginas verificados; posición exacta del marcador de cada subtítulo no verificada en EPUB. Cap. 7 p. 104 y 126, cap. 6 p. 80 según catálogo previo.
- Horschig y Sonthana, *Rebuilding Milo*, Victory Belt 2021: PDF pp. 59–62, 84–86, 214–225, 285–295, 338, 388–396, 399–400, 412, 429–430, 485–491, 506–507, 525–529. Se cotejaron las secciones de observación y se registraron referencias de consulta, sin trasladar reglas diagnósticas ni prescribir dolor.
- Horschig et al., *The Squat Bible*, 2016, §§ 5.1, 7.1, 9.1: referencias previas recuperadas, adaptaciones claramente señaladas.
- McGill, *Ultimate Back Fitness and Performance*, 4.ª edición 2009, cap. 8 pp. 156–157: referencia histórica para la observación en cuadrupedia. [Autor: 6.ª edición de 2017](https://www.backfitpro.com/books/ultimate-back-fitness-and-performance-6th-edition-2017/) todavía no disponible para cotejo.
- McGill, *Low Back Disorders* 2002 cap. 12 pp. 225–227 y traducción francesa de la 3.ª original (2016) cap. 9 pp. 311–312. [Editorial: 4.ª edición ©2026](https://us.humankinetics.com/products/low-back-disorders-4th-edition-with-hkpropel-access). No se pudo verificar el capítulo 9 de esta edición. Los protocolos L02 (60°) y L03 (55°) permanecen separados, con registros históricos legibles y sin nuevos registros. No se declara ninguno como protocolo vigente.
- [NHS · Back pain](https://www.nhs.uk/conditions/back-pain/), criterios generales de consulta urgente; no se reproducen instrucciones clínicas provocativas.

## Flujo y datos
1. Elegir test. Registrar únicamente lo observado, sin forzar; los resultados omitidos no equivalen a cero.
2. Ver una práctica opcional cuando el resultado y Recovery lo permiten. No modifica automáticamente fuerza o calendario de entrenamiento.
3. Iniciar Test–Retest con el test base de hoy. Elegir una variante, confirmar mismo montaje/condiciones y registrar resultado posterior. Se conserva el vínculo, ambos registros y la diferencia descriptiva. Un resultado doloroso o no concluyente no permite inferir mejora.
4. Valoración del día siguiente y revisión orientativa a 28 días, preferentemente primer día libre cercano según cuadrante 6×6. Gráficos solo por protocolo y montaje documentado; no se aplica puntuación global.
5. Evaluación funcional se integra en Evaluación, sin una tarjeta nueva en Hoy. El calendario muestra un recuento privado por fecha; Recovery prioriza molestias y calentamiento identifica correctivos compatibles con el plan Boyle. La sección de evaluación anterior conserva su historial de consulta.
6. Registros locales separados por cuenta, copias cifradas independientes verificadas y restauración en modo de añadir faltantes; sincronización manual cifrada en `usuarios_v2/{uid}/evaluacion/v1` según V104. No se cambiaron reglas ni se escribieron datos reales. Si las reglas no permiten esta ruta, la app informa y mantiene la copia local. Confirmar permisos y sincronización real antes de considerarla cerrada.

## Pendientes de contenido y validación
- Obtener el capítulo 9 de *Low Back Disorders* 4.ª edición y la edición 6.ª de *Ultimate Back Fitness* para cotejar protocolos históricos y nuevas pruebas. Revisar la autoevaluación de *El mecánico de la espalda* escaneado antes de incorporar maniobras; no inventar bibliografía. Falta un protocolo completo de velocidad con distancia, montaje y reglas en fuentes verificadas; Boyle trata medición electrónica pero no se presupone una distancia.
- Añadir ilustraciones específicas para pruebas supervisadas cuando sean pertinentes, dejando claro que no son instrucciones domésticas. Las 11 observaciones incluyen esquema propio de posición inicial/final.
- Validar visualmente móvil real y Firebase del usuario; las pruebas automatizadas simulan datos y dos clientes, no sustituyen ese ensayo. No publicar sin aprobación expresa.
