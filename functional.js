// Evaluación funcional. Sin datos incrustados ni envío de resultados a terceros.
window.Functional = (() => {
'use strict';
const tests = {
  "C01": {
    "nombre": "Sentadilla sin carga",
    "acceso": "Observación",
    "fuente": "RM · cap. 2 · PDF 214–215; cap. 3 · PDF 285–286",
    "material": "Suelo firme y vídeo frontal y lateral.",
    "registro": "Profundidad cómoda, trayectoria de los pies y desplazamiento de la pelvis. Repite con el mismo calzado.",
    "limite": "Una cámara oblicua o una apertura distinta cambian la comparación. El giro de un pie tiene varias explicaciones.",
    "fin": "Parar ante pinchazo, pérdida de equilibrio o dolor creciente.",
    "contraste": "Sin validación específica revisada para esta secuencia.",
    "protocolo": "De pie con tu apertura habitual, baja despacio hasta un rango cómodo y vuelve. Haz 1–3 repeticiones sin carga. Si grabas, usa la misma vista frontal y lateral en cada control."
  },
  "C02": {
    "nombre": "Balanceo en cuadrupedia",
    "acceso": "Observación",
    "fuente": "UB · cap. 8 · pp. 156–157 · PDF 167–168 · fig. 8.4",
    "material": "Colchoneta y cámara lateral.",
    "registro": "Anota la separación entre las rodillas y el punto en que cambia la posición lumbar. Compara una anchura cada vez.",
    "limite": "Cambiar el punto inicial o desplazar las manos altera el resultado. La postura en carga se comprueba por separado.",
    "fin": "Terminar el recorrido con el primer cambio lumbar o molestia.",
    "contraste": "Sin umbral validado revisado para elegir una apertura.",
    "protocolo": "A cuatro apoyos, mantener la espalda en una posición cómoda. Llevar la pelvis hacia los talones. Repetir con otra separación de rodillas sin forzar."
  },
  "C03": {
    "nombre": "Apoyo sobre una pierna",
    "acceso": "Observación",
    "fuente": "RM · cap. 2 · PDF 215",
    "material": "Cronómetro y soporte estable al alcance.",
    "registro": "Segundos por lado, contactos de apoyo, localización y momento de cualquier síntoma.",
    "limite": "Tocar la pared cambia la tarea. Distinguir pérdida de equilibrio de dolor al cargar.",
    "fin": "Finalizar al apoyar el otro pie, notar dolor o alcanzar 30 s.",
    "contraste": "Estudio sobre dolor lateral de cadera, no sobre equilibrio general · PMID 27633027.",
    "protocolo": "Elevar un pie y observar el apoyo hasta 30 s por lado. Si hay riesgo de caída, omitir la prueba sin supervisión."
  },
  "C04": {
    "nombre": "Sentadilla unilateral sin carga",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 215–216; cap. 3 · PDF 286–290",
    "material": "Superficie firme, observador y vídeo frontal.",
    "registro": "Movimiento de la pelvis, trayectoria de la rodilla, apoyo del pie y equilibrio por lado.",
    "limite": "El desplazamiento de la rodilla también depende de la tarea, el pie y el tronco. Evitar deducir debilidad aislada.",
    "fin": "Detener ante desequilibrio, dolor o necesidad de agarrarse.",
    "contraste": "Limitaciones de las escalas visuales · PMID 31275606 y 37549590."
  },
  "C05": {
    "nombre": "Thomas modificado",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 220–221. Variante en SB · § 7.1",
    "material": "Camilla estable y observador lateral.",
    "registro": "Por lado, posición del muslo respecto a la camilla, apertura, flexión de rodilla y posición de la pelvis.",
    "limite": "Arquear la zona lumbar simula más extensión. La postura aislada no demuestra acortamiento del psoas.",
    "fin": "Interrumpir ante dolor lumbar o inguinal, o pérdida de control pélvico.",
    "contraste": "Control de la pelvis · PMID 27602291."
  },
  "C06": {
    "nombre": "Rotación interna asistida",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 218–219",
    "material": "Camilla y evaluador. Goniómetro opcional.",
    "registro": "Recorrido derecho e izquierdo, método de medida, ángulo de partida y síntomas.",
    "limite": "Levantar la pelvis o cambiar la flexión del muslo altera el rango. Evitar comparar con mediciones a 90°.",
    "fin": "Finalizar con la primera resistencia, molestia o compensación.",
    "contraste": "Sin punto de corte verificado en esta posición."
  },
  "C07": {
    "nombre": "FABER de cadera",
    "acceso": "Clínica",
    "fuente": "RM · cap. 2 · PDF 217–218",
    "material": "Camilla y profesional sanitario.",
    "registro": "Distancia al plano, lado, región del síntoma y elevación de la pelvis opuesta.",
    "limite": "El tamaño del puño y la posición de la pelvis varían. El dato no sirve como umbral diagnóstico.",
    "fin": "Sin sobrepresión. Terminar al moverse la pelvis o aparecer dolor.",
    "contraste": "La precisión clínica depende del contexto · PMID 40692936."
  },
  "C08": {
    "nombre": "FADIR de cadera",
    "acceso": "Clínica",
    "fuente": "RM · cap. 2 · PDF 217",
    "material": "Camilla y profesional sanitario.",
    "registro": "Lado, localización y coincidencia con el síntoma habitual, si aparece.",
    "limite": "La reproducción de un síntoma no identifica la estructura implicada. Evitar la ejecución doméstica con otra persona.",
    "fin": "El profesional limita el recorrido y detiene la maniobra al reproducir el síntoma.",
    "contraste": "La precisión clínica depende del contexto · PMID 40692936."
  },
  "C09": {
    "nombre": "Puente unilateral elevado",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 224–225",
    "material": "Banco bajo estable y cronómetro.",
    "registro": "Por lado, segundos, altura del banco, ángulo de rodilla, zona de esfuerzo y síntomas.",
    "limite": "Arquear la espalda o rotar la pelvis modifica el gesto. La sensación muscular no cuantifica activación.",
    "fin": "Finalizar al perder alineación, sentir dolor o alcanzar 10 s.",
    "contraste": "No se verificó la precisión diagnóstica de esta variante."
  },
  "C10": {
    "nombre": "Sentadilla unilateral con carga",
    "acceso": "Rendimiento",
    "fuente": "B26 · cap. 3 · p. 25 · fig. 3.3",
    "material": "Cajones estables, almohadilla, carga y entrenador.",
    "registro": "Por lado, altura de ambas superficies, grosor del apoyo, tipo de carga, kg y repeticiones válidas.",
    "limite": "Cambiar profundidad, rebote o modo de carga altera la marca. Mantener el resultado separado de C04.",
    "fin": "Termina al deteriorarse la técnica o ante dolor. Excluir en la vuelta inicial tras una recaída.",
    "contraste": "Medición de rendimiento en deportistas familiarizados. No usar para la vuelta tras una recaída."
  },
  "L01": {
    "nombre": "Resistencia en puente lateral",
    "acceso": "Supervisada",
    "fuente": "LD · p. 225, PDF 242. LF · cap. 9, p. 311",
    "material": "Colchoneta, cronómetro y observador.",
    "registro": "Segundos por lado, orden, descanso, posición de pies y motivo de parada.",
    "limite": "Girar el tórax, doblar rodillas o parar por fatiga del hombro cambia lo medido. No mezclar con la variante corta.",
    "fin": "Finalizar al perder la línea corporal o aparecer dolor. Registrar si fue antes del fallo del protocolo.",
    "contraste": "Datos de jóvenes sanos · PMID 10453772. Sin objetivo universal."
  },
  "L02": {
    "nombre": "Flexores del tronco a 60°",
    "acceso": "Supervisada",
    "fuente": "LD · cap. 12 · p. 226, PDF 243",
    "material": "Cuña a 60° sobre el suelo, cinchas, cronómetro y evaluador.",
    "registro": "Segundos, ángulo inicial, sujeción de pies y motivo de fin. Medida global.",
    "limite": "La distancia de la cuña cambia el criterio de fallo. Mantener una serie histórica propia de 60°.",
    "fin": "Terminar al tocar la cuña con la espalda o antes si aparece dolor.",
    "contraste": "Datos de jóvenes sanos · PMID 10453772. Sin objetivo universal."
  },
  "L03": {
    "nombre": "Flexores del tronco a 55°",
    "acceso": "Supervisada",
    "fuente": "LF · cap. 9 · p. 311 · OPS/p3chap3.xhtml",
    "material": "Cuña a 55° sobre el suelo, sujeción de pies y cronómetro.",
    "registro": "Segundos, ángulo, método de fijación y causa de parada. Medida global.",
    "limite": "El ángulo difiere de L02. Queda sin aclarar si el cambio es editorial o metodológico. No convertir tiempos.",
    "fin": "Terminar al tocar la cuña con la espalda o antes si aparece dolor.",
    "contraste": "Sin equivalencia verificada entre 55° y 60°."
  },
  "L04": {
    "nombre": "Extensores de Biering–Sørensen",
    "acceso": "Clínica",
    "fuente": "LD · p. 226, PDF 243. LF · cap. 9, p. 312",
    "material": "Banco de pruebas, fijaciones, apoyo auxiliar y profesional.",
    "registro": "Segundos, forma de fijación, zona de fatiga y causa de parada. Medida global.",
    "limite": "Una fijación distinta o una inclinación del tronco impiden comparar resultados. No improvisar el montaje en casa.",
    "fin": "Terminar al perder la horizontal o aparecer síntomas. Recuperar el apoyo con ayuda.",
    "contraste": "Fiabilidad entre evaluadores · PMID 32365490."
  },
  "T01": {
    "nombre": "Rodilla a la pared",
    "acceso": "Observación",
    "fuente": "SB · § 5.1; RM · cap. 3 · PDF 294–295 · medición progresiva adaptada",
    "material": "Pared, cinta métrica y apoyo acolchado.",
    "protocolo": "De rodillas, adelanta un pie descalzo cerca de la pared. Acerca la rodilla a la pared alineada con los dedos, sin despegar el talón. Aleja el pie poco a poco hasta la última distancia cómoda. Mide del dedo gordo a la pared. Repite al otro lado.",
    "registro": "Centímetros por lado en la misma superficie y postura. Si no puedes arrodillarte con comodidad, omite la prueba.",
    "limite": "Un giro del pie cambia la medida. Una diferencia pequeña puede ser variación de la medición.",
    "fin": "Termina si se levanta el talón, cambia el apoyo o molesta la rodilla o el tobillo.",
    "contraste": "Fiabilidad de la medición en carga · PMID 25704110. Sin umbral diagnóstico."
  },
  "H01": {
    "nombre": "Elevación de brazos tumbado",
    "acceso": "Observación",
    "fuente": "SB · § 9.1 · primera posición adaptada",
    "material": "Colchoneta en suelo firme.",
    "protocolo": "Boca arriba, acerca las rodillas solo hasta donde estés cómodo. Con las palmas hacia arriba y los codos extendidos, lleva ambos brazos hacia el suelo por encima de la cabeza, sin arquear la espalda ni forzar el contacto.",
    "registro": "Compara la altura de las manos y anota si se elevan las costillas. Repite con las rodillas en la misma posición.",
    "limite": "El movimiento combina varias articulaciones. No permite señalar un músculo como responsable.",
    "fin": "Para si aparece dolor, hormigueo o tienes que arquear la espalda.",
    "contraste": "Observación cualitativa. Sin punto de corte verificado."
  },

  "L05": {
    "nombre": "Tolerancia de pie",
    "english": "Standing posture observation",
    "acceso": "Observación",
    "fuente": "RM · cap. 1 · PDF 59–60",
    "material": "Suelo firme y apoyo estable cercano.",
    "protocolo": "Observa una posición de pie habitual, sin adoptar posturas extremas ni prolongarla. Registra cómo te sientes en ese momento; no provoques síntomas.",
    "registro": "Molestias previas, localización, postura y tolerancia cotidiana.",
    "limite": "La postura no diagnostica el origen de un dolor. No hay un tiempo objetivo.",
    "fin": "Detente ante dolor o sensación de debilidad.",
    "contraste": "Observación descriptiva, adaptación conservadora de la app."
  },
  "L06": {
    "nombre": "Tolerancia lumbar a carga (consulta)",
    "english": "Loaded posture screen",
    "acceso": "Clínica",
    "fuente": "RM · cap. 1 · PDF 61–62",
    "material": "Profesional sanitario y montaje controlado.",
    "protocolo": "Solo documentar su existencia. No reproducir la prueba de compresión lumbar sin valoración profesional.",
    "registro": "Informe del evaluador y posiciones toleradas; no provocar dolor para obtener un resultado.",
    "limite": "No determina un diagnóstico ni una autorización para cargar.",
    "fin": "Evaluador decide cuándo interrumpir.",
    "contraste": "Prueba provocativa; excluida de práctica doméstica."
  },
  "H02": {
    "nombre": "Elevación de brazos sentado junto a pared",
    "english": "Seated overhead mobility screen",
    "acceso": "Observación",
    "fuente": "RM · cap. 4 · PDF 388–389",
    "material": "Pared y asiento estable.",
    "protocolo": "Sentado junto a la pared, conserva una posición cómoda de cabeza, espalda y pelvis. Eleva los brazos sin peso hasta el límite cómodo, evitando elevar costillas o doblar codos.",
    "registro": "Alcance y compensaciones. Si comparas, conserva orientación de palmas y apertura de manos.",
    "limite": "Es un movimiento combinado, no mide de forma aislada un músculo.",
    "fin": "Para antes de dolor, hormigueo o pérdida de control.",
    "contraste": "Observación cualitativa; adaptación sin objetivo forzado."
  },
  "H03": {
    "nombre": "Deslizamiento de brazos en pared",
    "english": "Wall arm slide screen",
    "acceso": "Observación",
    "fuente": "RM · cap. 4 · PDF 389–390",
    "material": "Pared, cámara si se desea.",
    "protocolo": "En posición cómoda contra la pared, coloca los codos flexionados y brazos en L. Desliza suavemente hacia abajo sin perder contacto ni arquear la espalda.",
    "registro": "Recorrido, contacto y compensaciones.",
    "limite": "La referencia del libro se refiere a una tarea concreta, no a una meta universal; no compensar para alcanzarla.",
    "fin": "Detente si aparece dolor o no puedes sostener la posición.",
    "contraste": "Registro cualitativo sin umbral clínico."
  },
  "H04": {
    "nombre": "Rotación interna activa de hombro",
    "english": "Standing active shoulder internal rotation",
    "acceso": "Observación",
    "fuente": "RM · cap. 4 · PDF 390–391, 429–430",
    "material": "Espejo o cámara frontal.",
    "protocolo": "De pie, brazos en L y codos flexionados, gira los antebrazos hacia abajo solo dentro del recorrido cómodo; no fuerces hombros ni escápulas.",
    "registro": "Recorrido por lado y si la escápula se adelanta.",
    "limite": "Las diferencias pueden ser adaptaciones normales. No deducir que se necesita ganar movilidad.",
    "fin": "Detén si molesta o aparece inestabilidad.",
    "contraste": "Sin correctivo automático; evaluar contexto antes de estirar."
  },
  "H05": {
    "nombre": "Elevación asistida con escápula estabilizada",
    "english": "Lat/teres major flexibility screen",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 4 · PDF 392–393",
    "material": "Camilla y evaluador.",
    "protocolo": "Solo registrar un resultado de evaluación asistida. Se distinguen las dos posiciones de mano descritas por la fuente.",
    "registro": "Lado, orientación de pulgar, recorrido y molestias.",
    "limite": "La comparación no localiza con certeza el tejido responsable.",
    "fin": "Interrumpir ante síntomas o resistencia.",
    "contraste": "No practicar sobrepresión doméstica."
  },
  "H06": {
    "nombre": "Apertura de codos tumbado",
    "english": "Pectoralis major flexibility observation",
    "acceso": "Observación",
    "fuente": "RM · cap. 4 · PDF 395",
    "material": "Colchoneta; posición que no cause molestias lumbares.",
    "protocolo": "Tumbado en una posición cómoda, manos detrás de la cabeza sin tirar del cuello; deja que los codos desciendan por su propio peso sin empujar.",
    "registro": "Alcance cómodo y diferencias lado a lado.",
    "limite": "No equivale a medir longitud muscular aisladamente.",
    "fin": "Omitir si la posición o los hombros molestan.",
    "contraste": "Observación sin baremo."
  },
  "H07": {
    "nombre": "Estabilidad escapular T",
    "english": "Prone T strength screen",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 4 · PDF 399–400",
    "material": "Camilla, observador.",
    "protocolo": "Registrar el resultado obtenido con un evaluador, sin improvisar resistencia ni repetir pruebas al fallo.",
    "registro": "Lado, resistencia aplicada, control escapular y síntomas.",
    "limite": "No permite aislar un músculo ni comparar fuerzas si cambia la resistencia.",
    "fin": "Detener ante dolor o pérdida de control.",
    "contraste": "Resultado supervisado; no inferir diagnóstico."
  },
  "H08": {
    "nombre": "Estabilidad escapular Y",
    "english": "Prone Y strength screen",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 4 · PDF 399–400",
    "material": "Camilla, observador.",
    "protocolo": "Prueba separada de H07 por posición. Registrar informe supervisado.",
    "registro": "Lado, posición, resistencia y control.",
    "limite": "No combinar resultados T e Y.",
    "fin": "Finalizar si se pierde control o aparecen síntomas.",
    "contraste": "Sin baremo universal."
  },
  "M01": {
    "nombre": "Extensión de muñecas con palmas juntas",
    "english": "Prayer wrist extension screen",
    "acceso": "Observación",
    "fuente": "RM · cap. 5 · PDF 491",
    "material": "Superficie estable; sin carga.",
    "protocolo": "Con las palmas juntas, baja las manos lentamente hasta el recorrido cómodo sin forzar ni separar las palmas.",
    "registro": "Posición de muñecas y diferencias observadas; anota el ángulo solo si fue medido con un método reproducible.",
    "limite": "La referencia de 90° de la fuente no es un objetivo universal ni diagnóstico.",
    "fin": "Detener ante dolor, hormigueo o pérdida de contacto.",
    "contraste": "Observación cualitativa."
  },
  "M02": {
    "nombre": "Pruebas provocativas de codo",
    "english": "Elbow symptom provocation tests",
    "acceso": "Clínica",
    "fuente": "RM · cap. 5 · PDF 485–486",
    "material": "Profesional sanitario.",
    "protocolo": "Consulta bibliográfica; no se ofrecen maniobras de provocación para uso doméstico.",
    "registro": "Informe profesional con lado y respuesta.",
    "limite": "Los síntomas no identifican por sí solos la estructura.",
    "fin": "Profesional determina interrupción.",
    "contraste": "Sin correctivo automático."
  },
  "B01": {
    "nombre": "Dominadas supinas",
    "english": "Chin-up repetitions",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · fig. 3.1 · pp. 21–28 (capítulo)",
    "material": "Barra estable y entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Repeticiones válidas, peso corporal, lastre y agarre.",
    "limite": "No mezclar con agarre prono, ayuda o lastres distintos.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  },
  "B02": {
    "nombre": "Remo invertido en suspensión",
    "english": "Suspension inverted row repetitions",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · fig. 3.2 · pp. 21–28 (capítulo)",
    "material": "Suspensión estable, apoyo de pies y entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Repeticiones válidas, altura de pies y agarres, carga externa.",
    "limite": "Mantener montaje idéntico; no comparar con remo en barra o banco diferente.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  },
  "B03": {
    "nombre": "Flexiones a cadencia 50 BPM",
    "english": "Cadenced push-up test",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · Maximum Number of Push-Ups · pp. 21–28 (capítulo)",
    "material": "Almohadilla de 5 cm, metrónomo, entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Repeticiones válidas, altura de apoyo, peso corporal y lastre. Cadencia de referencia: 50 pulsos/min, dos pulsos por repetición.",
    "limite": "No contar repeticiones que no respetan el recorrido, postura o cadencia.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  },
  "B04": {
    "nombre": "Salto vertical con plataforma de fuerza",
    "english": "Force-plate vertical jump",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · Power and Speed Testing · fig. 3.4 · pp. 21–28 (capítulo)",
    "material": "Plataforma de fuerza y entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Altura medida en cm, equipo, configuración y técnica.",
    "limite": "No combinar con alfombrilla de vuelo ni Vertec.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  },
  "B05": {
    "nombre": "Salto vertical con alfombrilla de vuelo",
    "english": "Jump-mat vertical jump",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · Power and Speed Testing · fig. 3.4 · pp. 21–28 (capítulo)",
    "material": "Alfombrilla y entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Altura medida en cm y modelo de equipo.",
    "limite": "El tiempo en el aire depende de la técnica de aterrizaje. No comparar con otros instrumentos.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  },
  "B06": {
    "nombre": "Salto vertical por alcance",
    "english": "Touch-minus-reach vertical jump",
    "acceso": "Rendimiento supervisado",
    "fuente": "B26 · cap. 3 · Power and Speed Testing · fig. 3.4 · pp. 21–28 (capítulo)",
    "material": "Vertec o instrumento equivalente y entrenador.",
    "protocolo": "Anotar un resultado obtenido con entrenador, cuando sea apropiado. No realizar una prueba máxima por indicación de esta app.",
    "registro": "Diferencia de alcance en cm y método de alcance inicial/final.",
    "limite": "No comparar si cambia la posición inicial, el equipo o la técnica.",
    "fin": "Detener al deteriorarse la técnica o ante dolor. Aplazar durante la readaptación.",
    "contraste": "Sin aplicar baremos de atletas a una persona distinta."
  }

};

Object.assign(tests,{
  "TH01": {
    "nombre": "Rotación torácica sentado",
    "english": "Seated thoracic rotation screen",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 1 · PDF 84–85; cap. 4 · PDF 395–396",
    "material": "Asiento estable, marcas angulares y observador.",
    "protocolo": "Registrar la observación supervisada del giro torácico en sedestación. No forzar el giro lumbar.",
    "registro": "Ángulo a izquierda y derecha si se midió; posición, compensaciones y síntomas.",
    "limite": "El autor utiliza una referencia de 45°; no es un objetivo universal ni diagnóstico.",
    "fin": "Terminar ante dolor, compensación o pérdida de control.",
    "contraste": "Comparación descriptiva, se requiere mismo montaje."
  },
  "K01": {
    "nombre": "Sentadilla unilateral en declive (consulta)",
    "english": "Single-leg decline squat",
    "acceso": "Clínica",
    "fuente": "RM · cap. 3 · PDF 338",
    "material": "Profesional sanitario y plano declinado.",
    "protocolo": "Solo consulta. Prueba de tolerancia tendinosa provocativa; no se indica su ejecución ni se calcula carga automáticamente.",
    "registro": "Informe profesional, tolerancia y respuesta al día siguiente.",
    "limite": "No utilizar para autodiagnóstico ni aplicar reglas de dolor predeterminadas.",
    "fin": "Según criterio profesional.",
    "contraste": "No realizar por cuenta propia."
  },
  "T02": {
    "nombre": "Tolerancia de carga del Aquiles (consulta)",
    "english": "Achilles loading screen",
    "acceso": "Clínica",
    "fuente": "RM · cap. 6 · PDF 526–529",
    "material": "Profesional sanitario.",
    "protocolo": "Solo consulta. La fuente describe variaciones de carga y posiciones; no se proporcionan instrucciones domésticas.",
    "registro": "Resultado profesional, lado, tarea y evolución de síntomas.",
    "limite": "No diferencia con certeza lesiones por sí sola.",
    "fin": "Según criterio profesional.",
    "contraste": "Prueba provocativa."
  },
  "T03": {
    "nombre": "Compresión de pantorrilla (consulta)",
    "english": "Calf squeeze screen",
    "acceso": "Clínica",
    "fuente": "RM · cap. 6 · PDF 525–526",
    "material": "Profesional sanitario.",
    "protocolo": "Solo consulta clínica. No realizar para descartar lesiones por cuenta propia.",
    "registro": "Informe profesional.",
    "limite": "No sustituye una evaluación presencial.",
    "fin": "Según criterio profesional.",
    "contraste": "No se genera correctivo."
  }
});
const oldEnglish={C01:'Bodyweight squat',C02:'Quadruped rock-back',C03:'Single-leg stance',C04:'Single-leg squat screen',C05:'Modified Thomas test',C06:'Assisted hip internal rotation',C07:'FABER',C08:'FADIR',C09:'Elevated single-leg bridge',C10:'Loaded single-leg squat',L01:'Side bridge endurance',L02:'Trunk flexor endurance 60°',L03:'Trunk flexor endurance 55°',L04:'Biering–Sørensen',T01:'Knee-to-wall',H01:'Supine overhead mobility'};
for(const [id,en] of Object.entries(oldEnglish))tests[id].english=en;
const styleSources='B26: Boyle, 3.ª edición publicada 26/10/2026 (©2027). RM: Horschig y Sonthana, 2021. SB: Horschig et al., ©2016. UB: McGill, 4.ª ed. 2009 (histórica; 6.ª de 2017 pendiente de cotejo). LD: McGill 2002. LF: traducción francesa de la 3.ª original (2016). LD y LF son históricas frente a la 4.ª original ©2026. No mezclar protocolos distintos. BM-ES: El mecánico de la espalda, traducción española del original ©2015, cap. 5 pp. 56–57 y cap. 6 pp. 60–62, cotejados directamente. No equivale a Low Back Disorders 4.ª ed.';
const styles=document.createElement('style');
styles.textContent=`.fx{font:14px/1.48 system-ui,sans-serif;color:var(--text);overflow-wrap:anywhere;letter-spacing:normal}
.fx *{box-sizing:border-box}
.fx h2,.fx h3,.fx p{margin:0 0 9px}
.fx h2{font-size:21px;line-height:1.2;letter-spacing:-.4px}
.fx h3{font-size:16px;margin-top:16px}
.fx small,.fx .sub{display:block;color:var(--text2);font-size:13px;font-weight:400}
.fx .kicker{color:var(--green-text);font-size:11px;letter-spacing:1.2px;font-weight:750;text-transform:uppercase}
.fx .bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.fx button,.fx select,.fx input{appearance:auto;min-width:0;min-height:44px;font:inherit;border:1px solid var(--border2);border-radius:11px;color:var(--text);background:var(--bg3);padding:10px 12px;max-width:100%}
.fx button{cursor:pointer;font-weight:600;line-height:1.3}
.fx button:focus-visible{outline:3px solid #2899df}
.fx button.primary{background:#086555;color:white;border-color:#086555}
.fx button.link{background:transparent;color:var(--blue-text);border-color:transparent;padding:5px}
.fx button.remove{color:var(--red-text)}
.fx input,.fx select{width:100%;margin-top:5px;font-size:16px}
.fx label{font-size:13px;font-weight:600;display:block;margin:10px 0}
.fx .row{display:flex;gap:9px}
.fx .row>*{flex:1;min-width:0}
.fx .panel,.fx .flag{padding:13px;border-radius:12px;background:var(--bg3);margin:10px 0}
.fx .flag{background:var(--green-bg);color:var(--green-text)}
.fx .caution{color:var(--orange-text);background:var(--orange-bg)}
.fx .stop{color:var(--red-text);background:var(--red-bg)}
.fx .flag p:last-child{margin-bottom:0}
.fx .entry{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;background:var(--bg);padding:13px 10px;margin-bottom:7px}
.fx .entry i{font-size:21px;font-style:normal;color:var(--green-text)}
.fx details{margin:10px 0}
.fx summary{cursor:pointer;padding:7px 0;font-weight:650}
.fx .metric{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}
.fx .line{height:1px;margin:14px 0;background:var(--border2)}
.fx .wide{width:100%;margin:5px 0}
.fx .muted{color:var(--text2);font-size:13px}
.fx .sheet{padding:16px 18px 26px}
.fx [hidden]{display:none!important}
.fx [aria-invalid=true]{outline:2px solid #c33b36}
.fx [data-error]{font-size:13px;font-weight:600;line-height:1.4;padding:9px}
.fx [data-saved]{border:1px solid currentColor}
.fx [data-saved] .bar{margin-top:12px}
.fx [data-saved] .bar button{flex:1}
.fx [data-entry] input{scroll-margin:90px}
dialog.fx{position:fixed;inset:0;width:min(94vw,570px);height:auto;max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--border);background:var(--bg);margin:auto;border-radius:20px;padding:0}
dialog.fx::backdrop{background:rgba(8,21,31,.64)}
dialog.fx .top{padding:9px 16px;position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--border)}
.fx .chip{display:inline-block;background:var(--bg3);padding:4px 8px;border-radius:7px;font-size:12px;margin:0 0 7px}
.fx .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:15px 0}
.fx .tabs button{flex:1 1 43%;padding:8px 6px;font-size:13px}
.fx .tabs [aria-pressed=true]{background:var(--green-bg);color:var(--green-text);border-color:currentColor}
.fx .result{border-left:3px solid var(--border2);margin:12px 0;padding-left:13px}
.fx .result small{margin:4px 0}.fx .entry small{padding:3px 5px;border-radius:6px;display:inline-block;margin-top:3px}.fx .tabs{flex-wrap:wrap}.fx .tabs button{flex:1 1 28%}
.fx .panel button{background:var(--bg)}
.fx .panel button.primary{background:#086555}
`;
document.head.append(styles);
const home=['L05','C01','C02','C03','T01','H01','H02','H03','H04','H06','M01'];
const guided=['C04','C05','C06','C09','L01','L02','L03','H05','H07','H08','TH01','B01','B02','B03','B04','B05','B06'];
const legacyOnly=['L02','L03'];
const restricted=['C07','C08','C10','L04','L06','M02','K01','T02','T03'];
const fields={
 T01:['cm',2,45], C03:['s',2,30], C09:['s',2,10],
 TH01:['°',2,180],B01:['rep',1,100],B02:['rep',1,100],B03:['rep',1,100],B04:['cm',1,150],B05:['cm',1,150],B06:['cm',1,150],
 C06:['°',2,180],L01:['s',2,3600],L02:['s',1,3600],L03:['s',1,3600]
};
// Una observación orienta una práctica, nunca determina un diagnóstico.
const choices={
 C01:['Se levanta el talón','Me desplazo a un lado','Pierdo control al bajar'],
 C02:['Me desvío a un lado','Cambia pronto la curva lumbar'],
 C03:['Necesito apoyo','Una pierna se siente menos estable'],
 T01:['Menor recorrido cómodo','Los lados difieren'],
 H01:['Arqueo la espalda','Los brazos llegan a distinta altura'],
 C04:['Desplazamiento de la rodilla o la pelvis'],C05:['Diferencia entre lados'],
 C06:['Diferencia de recorrido'],C09:['Pierdo la alineación'],
 L05:['Postura poco cómoda sin dolor'],H02:['Costillas o codos compensan','Alcance diferente'],H03:['Pierdo contacto o compenso'],H04:['Diferencia entre lados'],H05:['Diferencia de recorrido'],H06:['Diferencia de apertura'],H07:['Diferencia de control'],H08:['Diferencia de control'],TH01:['Diferencia de recorrido'],M01:['Recorrido limitado o asimétrico'],
 B01:['Técnica limitada'],B02:['Técnica limitada'],B03:['Cadencia o técnica limitada'],B04:['Montaje o técnica distintos'],B05:['Montaje o técnica distintos'],B06:['Montaje o técnica distintos'],
 L01:['Diferencia de resistencia'],L02:['Dificultad para mantener la postura'],L03:['Dificultad para mantener la postura']
};
const actions={
 ankle:['Tobillo en pared','Sujétate y realiza 5 avances suaves de rodilla por lado con el talón apoyado. Acorta el avance si cambia el apoyo.','ankle1','Repite rodilla a la pared con la misma cinta.'],
 squat:['Sentarse y levantarse','Usa una silla alta y estable. Haz 5 repeticiones lentas con ambos pies apoyados y ayuda de manos si hace falta.','squat','Repite la sentadilla a la misma profundidad cómoda.'],
 hinge:['Bisagra sin carga','De espaldas a una pared cercana, lleva la cadera atrás sin girar el tronco. Haz 5 ensayos cortos.','hinge','Repite el balanceo con idéntica apertura de rodillas.'],
 balance:['Transferencia de peso con apoyo','Sujétate a una encimera y pasa el peso de un pie al otro 4 veces por lado. Mantén ambos pies en el suelo.','balance','Compara el tiempo estable de cada apoyo solo si es seguro.'],
 thoracic:['Rotación torácica sentada, suave','Sentado con apoyo, gira muy poco el tórax, sin inclinarte ni forzar la zona lumbar; 3 movimientos cómodos por lado.','thoracic_reach','Repite el test de pared sin cambiar posición.'],
 wrist:['Movilidad activa de muñeca sin carga','Abre y cierra las manos y mueve las muñecas en un recorrido corto y cómodo, 5 veces. Sin estiramientos forzados.','wrist','Vuelve a observar la extensión de muñecas en el mismo montaje.'],
 arms:['Deslizamiento de brazos','Tumbado con las rodillas flexionadas, desliza los brazos hacia arriba sin arquear la espalda. Haz 6 repeticiones cómodas.','floor_slide','Comprueba si las costillas se mantienen estables en la misma posición.']
};
const map={C01:['ankle','squat','squat'],C02:['hinge','hinge'],C03:['balance','balance'],H01:['arms','arms'],T01:['ankle','ankle'],H02:['thoracic','arms'],H03:['arms'],H06:['arms'],M01:['wrist']};
const actionSources={ankle:'SB § 5.1; RM cap. 3 PDF 294–295 (adaptación conservadora)',squat:'RM cap. 2 PDF 214–215; B26 cap. 7 p. 104 (adaptación propia)',hinge:'UB 2009 cap. 8 pp. 156–157; B26 cap. 6 p. 80 (adaptación propia, referencia histórica)',balance:'RM cap. 2 PDF 215; B26 cap. 7 p. 126 (adaptación propia)',arms:'RM cap. 4 PDF 388–390; SB § 9.1 (adaptación propia)',thoracic:'RM cap. 4 PDF 412 (adaptación sin inclinación ni sobrepresión)',wrist:'RM cap. 5 PDF 491, 506–507 (práctica propia de movilidad sin carga)'};
const names={...Object.fromEntries(Object.entries(tests).map(([id,t])=>[id,t.nombre])),END:'Vuelta a la calma',FLARE:'Episodio lumbar'};
const observed=(id,k)=>['Cómodo y controlado',...(choices[id]||[]),'Molestia o dolor','No concluyente'][k]||'Sin dato';
const reactions=['Mejor','Igual','Peor'];
const safety='Si aparece dolor, hormigueo, inestabilidad o pérdida de fuerza, para. Ante debilidad nueva o progresiva pide atención médica urgente. Con dolor lumbar y pérdida de sensibilidad perineal, cambios de control urinario o intestinal o síntomas en ambas piernas, acude a urgencias.';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>hoyLocal();
const owner=()=>boyleOwner&&boyleOwner===fbUser?.uid?boyleOwner:null;
const key=()=>owner()?'boyle:assessment:1:'+encodeURIComponent(owner()):null;
const fmt=d=>d.split('-').reverse().join('/');
const plus=(day,n)=>fechaMasDias(day,n);
let dialog,scope,day,tab='home',current='',fail=false,notice='',storageVersion='',retestDraft=null,selectedDate=null,clockTimer=null;
// Esquemas de posición propios. La figura no mide ángulos ni representa una amplitud objetivo.
const visuals={
 C01:[
 ['M77 46L77 80 78 109 78 138 97 138','M77 48L89 67 95 85',77,29],
 ['M83 61L57 98 99 104 86 138 105 138','M83 62L109 64 132 64',92,46],
 'Apertura habitual','Baja sin carga','Mira si mantienes todo el pie apoyado sin desplazar la pelvis.'],
 C02:[
 ['M111 83L60 83 63 134 22 134','M111 83L113 110 114 138 127 138',129,81],
 ['M94 93L36 111 64 134 22 134','M94 93L107 115 118 138 131 138',111,89],
 'Cuatro apoyos','Cadera atrás','Fija las manos. Termina el recorrido antes de perder el control de la espalda.'],
 C03:[
 ['M80 48L80 86M72 86H88M72 86L68 138 57 138M88 86L92 138 103 138','M80 49L57 63 43 84M80 49L103 63 117 84',80,30],
 ['M72 48L72 86M64 86H80M64 86L68 138 57 138M80 86L102 106 103 123 114 123','M72 49L52 62 38 84M72 49L95 63 109 84',72,30],
 'Apoyo estable','Un pie libre','Ten una encimera al alcance. Si necesitas agarrarte, termina y anota el tiempo.'],
 T01:[
 ['M56 59L51 99 101 99 101 138 122 138M51 99L48 136 12 136','M56 60L85 72 109 68',61,41],
 ['M95 60L83 101 135 104 101 138 122 138M83 101L62 136 22 136','M95 60L117 72 135 64',105,45],
 'Pie cerca de la pared','Rodilla hacia la pared','Mide del dedo gordo a la pared. El talón permanece apoyado y la rodilla sigue la línea del pie.'],
 L05:[
 ['M80 48L80 85 80 135 96 138','M80 49L63 70 62 94M80 49L96 71 97 94',80,30],
 ['M80 48L80 85 80 135 96 138','M80 49L63 70 62 94M80 49L96 71 97 94',80,30],
 'Postura habitual','Observa sin forzar','Anota tolerancia de pie, no provoques síntomas.'],
 H02:[
 ['M60 51L60 100 105 100 105 137','M60 57L104 57 132 57',60,32],
 ['M60 51L60 100 105 100 105 137','M60 57L75 30 88 8',60,32],
 'Sentado junto a pared','Eleva los brazos','Sin elevar costillas ni arquear la espalda.'],
 H03:[
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L40 53 40 22M80 53L120 53 120 22',80,30],
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L40 80 32 48M80 53L120 80 128 48',80,30],
 'Brazos en L','Desliza sin compensar','No fuerces el contacto ni la amplitud.'],
 H04:[
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L40 53 40 22M80 53L120 53 120 22',80,30],
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L40 53 40 90M80 53L120 53 120 90',80,30],
 'Brazos en L','Rota cómodamente','No adelantes las escápulas ni fuerces el recorrido.'],
 H06:[
 ['M97 127L56 127 74 87 36 83','M97 127L96 83 114 108',114,124],
 ['M97 127L56 127 74 87 36 83','M97 127L133 128 114 108',114,124],
 'Tumbado cómodo','Relaja los codos','No empujes ni tires del cuello.'],
 M01:[
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L50 71 80 54M80 53L110 71 80 54',80,30],
 ['M80 48L80 90M65 90L65 137M95 90L95 137','M80 53L50 89 80 92M80 53L110 89 80 92',80,30],
 'Palmas juntas','Desciende suavemente','No separes las palmas ni fuerces las muñecas.'],
 H01:[
 ['M97 127L56 127 74 87 36 83','M97 127L96 78',114,124],
 ['M97 127L56 127 74 87 36 83','M97 127L134 93',114,124],
 'Rodillas cómodas','Brazos hacia atrás','Mantén las costillas quietas y los codos extendidos. No intentes tocar el suelo a toda costa.']
};
function diagram(id){
 const g=visuals[id];
 if(!g)return '';
 const pose=([body,arms,x,y],i)=>`<g transform="translate(${i*166+1} 0)">
 <rect width="159" height="152" rx="13" fill="#ecf4f3"/>
 <path d="M10 142H149" stroke="#90b3b0" stroke-width="2"/>
 ${id==='T01'?'<path d="M140 18V142" stroke="#67818e" stroke-width="3"/><path d="M122 146H139M122 143v6m17-6v6" stroke="#087e6b" stroke-width="2"/>':''}
 <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${body}" stroke="#193d54" stroke-width="9"/>
 <circle cx="${x}" cy="${y}" r="11" fill="#193d54"/><path d="${arms}" stroke="#087d6c" stroke-width="7"/></g>
 </g>`;
 return '<figure style="margin:12px 0"><svg viewBox="0 0 328 153" style="width:100%;display:block;max-height:210px" role="img" aria-label="'+esc(g.slice(2).join('. '))+'">'+pose(g[0],0)+pose(g[1],1)+'</svg><div class="row" style="text-align:center;margin:6px 0;font-size:12px"><b>1 · '+g[2]+'</b><b>2 · '+g[3]+'</b></div><figcaption class="muted">'+g[4]+'</figcaption></figure>';
}
const variations={
 ankle:['Acerca el pie a la pared. Haz 3 avances cortos con apoyo por lado.','Separa un poco el pie y mantén el talón apoyado. Conserva las 5 repeticiones.'],
 squat:['Usa una silla más alta y ayúdate con ambas manos. Haz 3 repeticiones.','Usa la misma silla y reduce la ayuda de las manos. Conserva las 5 repeticiones.'],
 hinge:['Acércate a la pared y apoya una mano en una encimera. Haz 3 ensayos.','Aléjate ligeramente de la pared manteniendo el control. Repite 5 veces, sin peso.'],
 balance:['Usa ambas manos y desplaza mínimamente el peso 3 veces por lado.','Mantén los dos pies apoyados y reduce a una mano el apoyo en la encimera. Repite 4 veces por lado.'],
 thoracic:['Gira menos con apoyo y sin mover la pelvis. 2 ensayos por lado.','Amplía ligeramente solo si no hay molestias; conserva 3 movimientos.'],
 wrist:['Reduce movimiento, 3 repeticiones.','Mantén 5 repeticiones y aumenta un poco el recorrido cómodo.'],
 arms:['Acorta el recorrido y realiza 3 deslizamientos sin elevar las costillas.','Amplía solo un poco el recorrido si controlas las costillas. Conserva las 6 repeticiones.']
};
function ladder(k){
 const [easy,hard]=variations[k];
 return '<details><summary>Cómo facilitarlo o progresar</summary><p><b>Más fácil</b> · '+easy+'</p><p><b>Progresión</b> · '+hard+'</p><small>Ensaya solo una variante. Progresa cuando sea cómoda y controlada, sin empeorar al día siguiente. Cambia una sola variable. Si hay dolor, detente y revisa la situación antes de repetir.</small></details>';
}
const triggers=['Sin relación clara','Sentadilla','Bisagra o peso muerto','Cargada o movimiento explosivo','Trabajo unilateral','Carrera o cuestas','Tiempo sentado','Otra actividad'];
const timings=['Sin precisar','Antes de entrenar','Durante el esfuerzo','Al terminar','Al día siguiente','En reposo'];
const shifts=['Sin dato','Mañana','Tarde','Noche','Libre'];
function picker(key,label,values,selected=0){
 return '<label>'+label+'<select name="'+key+'">'+values.map((x,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+x+'</option>').join('')+'</select></label>';
}
function flareLog(a){
 const all=a.filter(r=>r.id==='FLARE');
 const recentFlares=all.filter(r=>r.date>=plus(today(),-89)&&r.date<=today());
 const days=new Set(recentFlares.map(r=>r.date)).size;
 const ranking=triggers.map((name,i)=>[name,recentFlares.filter(r=>r.trigger===i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const summary=days?'<div class="panel"><div class="kicker">Últimos 90 días</div><div class="metric">'+(days===1?'1 día con episodios':days+' días con episodios')+'</div>'+ranking.map(([t,n])=>'<div class="bar"><span>'+t+'</span><b>'+(n===1?'1 registro':n+' registros')+'</b></div>').join('')+'<small>Son coincidencias. Sin contar también los días sin molestias, no se puede estimar el riesgo de un ejercicio.</small></div>':'';
 let shift=0,sleep='';
 try{
  const d=boyleRecovery().d;
  shift=({Manana:1,'Mañana':1,Tarde:2,Noche:3,Libre:4})[d.turn]||0;
  if(Number.isFinite(d.sueno_total_min)&&d.sueno_total_min>0&&d.sueno_total_min<=1440)sleep=d.sueno_total_min;
 }catch{}
 return '<h3>Episodios lumbares</h3>'+summary+
  '<p>Registra el comienzo de un episodio, aunque no hayas entrenado. Para el día siguiente utiliza el seguimiento.</p>'+block(safety,'caution')+
  '<details><summary>Observar la tolerancia cotidiana (McGill)</summary><div class="panel"><p>Sin provocar síntomas, distingue las actividades habituales que ya has notado que empeoran las molestias de las que toleras bien. Anota dónde se siente, si varía durante el día y qué postura o pausa te alivia.</p><small>BM-ES · cap. 5, pp. 56–57; cap. 6, pp. 60–62. Adaptación para el registro, no una prueba clínica ni un diagnóstico. No se incluyen maniobras provocativas.</small></div></details>'+
  '<div data-entry="flare" role="group" aria-label="Registrar episodio lumbar"><label>Fecha de inicio<input type="date" name="date" required min="2000-01-01" max="'+today()+'" value="'+today()+'"></label>'+
  picker('trigger','Actividad cercana al inicio',triggers)+picker('phase','Cuándo lo notaste',timings)+
  '<div class="row"><label>Dolor de 0 a 10<input type="number" step="1" min="0" max="10" name="score" required placeholder="Obligatorio"></label><label>Carga en kg, opcional<input type="number" step="0.1" min="0" max="1000" name="kg"></label></div>'+
  '<div class="row">'+picker('shift','Turno',shifts,shift)+'<label>Sueño en minutos<input name="sleep" type="number" min="0" step="1" max="1440" value="'+sleep+'"></label></div><small>Si están disponibles, se proponen el turno y el sueño de hoy. Comprueba los datos antes de guardar.</small>'+
  '<label>Zona, actividad y tolerancia<input name="note" maxlength="150" placeholder="Qué molestó, qué toleraste, qué alivió"></label>'+
  '<div data-error id="fx-save-error" class="flag stop" hidden role="alert"></div><button type="button" class="primary wide" data-fx="save">Guardar episodio</button><small>Si empezó hoy, se priorizará la pausa en Recovery. El registro no determina una causa ni sustituye una valoración.</small></div><h3>Episodios registrados</h3>'+history(all);
}
function flareText(r){
 return esc(triggers[r.trigger])+' · '+esc(timings[r.phase])+' · dolor '+r.score+'/10<small>'+[r.kg!=null?r.kg+' kg':'',r.shift?'Turno · '+shifts[r.shift]:'',r.sleep!=null?'Sueño · '+Math.floor(r.sleep/60)+' h '+r.sleep%60+' min':''].filter(Boolean).join(' · ')+'</small>';
}
function saveFlare(data){
 const num=k=>data.get(k)===''?null:Number(data.get(k));
 if(!data.get('date')||!dateOK(data.get('date'))||data.get('date')<'2000-01-01'||data.get('date')>today())return problem('Elige una fecha válida de hoy o anterior.','date');
 if(!int(num('score'),10))return problem('Indica el dolor con un número entero de 0 a 10.','score');
 if(num('kg')!==null&&!range(num('kg'),1000))return problem('La carga debe estar entre 0 y 1000 kg. También puedes dejarla en blanco.','kg');
 if(num('sleep')!==null&&!int(num('sleep'),1440))return problem('Indica los minutos de sueño entre 0 y 1440 o deja el campo en blanco.','sleep');
 const row={uid:newId(),date:data.get('date'),id:'FLARE',choice:0,values:[],pain:true,note:String(data.get('note')||'').trim().slice(0,150),
 trigger:num('trigger'),phase:num('phase'),shift:num('shift'),score:num('score'),kg:num('kg'),sleep:num('sleep')};
 if(!validRow(row)||row.date>today())return problem('Comprueba la fecha y las medidas del episodio.');
 notice=row.date===today()?'Episodio guardado. Prioriza la pausa hoy.':'Episodio anterior guardado.';
 update(a=>[row,...a],row);
}
const newId=()=>Date.now().toString(36)+(globalThis.crypto?.randomUUID?.()||'');
const idOK=s=>typeof s==='string'&&/^[a-z0-9-]{1,60}$/.test(s);
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const range=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&plus(d,0)===d;
function validRow(r){
 if(!r||!Object.hasOwn(names,r.id)||!idOK(r.uid)||!dateOK(r.date)||!Array.isArray(r.values)||typeof r.pain!=='boolean'||(r.id!=='END'&&typeof r.note!=='string')||r.note?.length>150)return false;
 if(r.review!=null?(!int(r.review,2)||r.reviewDate!==plus(r.date,1)):r.reviewDate!=null)return false;
 if(r.retest!=null){const x=r.retest;if(!home.includes(r.id)||!x||!idOK(x.baseline)||x.baseline===r.uid||!Object.hasOwn(actions,x.action)||!map[r.id]?.includes(x.action)||!['normal','easy','progress'].includes(x.variant)||x.sameSetup!==true)return false;}
 if(r.id==='FLARE')return !r.values.length&&r.pain&&r.choice===0&&int(r.trigger,triggers.length-1)&&int(r.phase,timings.length-1)&&int(r.score,10)&&int(r.shift,4)&&(r.sleep==null||int(r.sleep,1440))&&(r.kg==null||range(r.kg,1000));
 if(r.id==='END')return !r.values.length&&int(r.choice,2)&&r.pain===(r.choice===2);
 if(!choices[r.id]||!int(r.choice,choices[r.id].length+2)||r.pain!==(r.choice===choices[r.id].length+1))return false;
 const f=fields[r.id];
 return (f&&r.choice<=choices[r.id].length)?r.values.length===f[1]&&r.values.every(v=>range(v,f[2])):!r.values.length;
}
function state(data){
 if(Array.isArray(data))data={schema:2,rows:data,removed:[]};
 if(!data||data.schema!==2||!Array.isArray(data.rows)||!Array.isArray(data.removed)||!data.removed.every(idOK)||!data.rows.every(validRow))throw Error('Datos incompatibles');
 const unique=new Set([...data.rows.map(x=>x.uid),...data.removed]);
 if(unique.size!==data.rows.length+data.removed.length)throw Error('Identificadores repetidos');
 const byId=new Map(data.rows.map(r=>[r.uid,r]));
 for(const row of data.rows.filter(r=>r.retest)){const b=byId.get(row.retest.baseline);if(b&&(b.id!==row.id||b.date!==row.date||b.pain||b.retest||map[b.id]?.[b.choice-1]!==row.retest.action))throw Error('Par Test–Retest incompatible');}
 return data;
}
function local(raw){return state(JSON.parse(raw??'[]'))}
function merged(a,b,restore=false){
 const removed=new Set(restore?a.removed:[...a.removed,...b.removed]),rows=new Map();
 for(const r of [...a.rows,...b.rows]){
  if(removed.has(r.uid))continue;
  const old=rows.get(r.uid);
  if(!old){rows.set(r.uid,r);continue}
  if(restore)continue;
  const {review,reviewDate,...x}=old,{review:y,reviewDate:z,...other}=r;
  if(JSON.stringify(x)!==JSON.stringify(other))throw Error('Conflicto de registros');
  // Se conserva siempre la respuesta más prudente si dos dispositivos difieren.
  if((y??-1)>(review??-1))rows.set(r.uid,r);
 }
 const sorted=Array.from(rows.values()).sort((x,y)=>y.date.localeCompare(x.date)||y.uid.localeCompare(x.uid));
 return state({schema:2,rows:sorted,removed:Array.from(removed)});
}
function transfers(){
 if(typeof Vault==='undefined')return '<small>En la demo se omiten las copias privadas y la conexión a Firebase.</small>';
 return '<details><summary>Copias y sincronización</summary><p>Solo incluye evaluaciones, episodios y seguimientos. Usa la misma cuenta y clave en ambos dispositivos. Conserva la clave fuera de la app. Sin ella no podrás abrir los datos cifrados.</p>'+
 '<label>Clave de al menos 12 caracteres<input type="password" id="fx-key" autocomplete="new-password"></label><label>Repetir clave<input type="password" id="fx-repeat" autocomplete="new-password"></label>'+
 button('Descargar copia cifrada','backup','wide')+
 '<label>Copia cifrada de evaluaciones<input type="file" accept=".json,application/json" id="fx-restore"></label>'+button('Restaurar solo datos que faltan','import','wide')+
 '<p>La sincronización manual combina los registros con Firebase y propaga las eliminaciones. Púlsala también en el otro dispositivo. El historial local permanece en este navegador.</p>'+
 button('Sincronizar ahora con mi cuenta','sync','wide')+'<p role="status" id="fx-state"></p></details>';
}
let busy=false;
async function transfer(mode){
 if(busy||!valid())return;
 const initial=storageVersion,uid=owner(),k=scope;
 const field=id=>dialog.querySelector('#fx-'+id),status=field('state');
 const pass=field('key').value;
 if(pass.length<12||pass!==field('repeat').value){status.textContent='Introduce dos veces la misma clave de al menos 12 caracteres.';return}
 const file=field('restore').files?.[0];
 const guard=()=>{
  if(!valid()||scope!==k||uid!==owner()||localStorage.getItem(k)!==initial||!dialog.open||!status.isConnected)throw Error('Sesión o datos modificados. Vuelve a abrir el historial.');
 };
 const decrypt=async text=>state(await Vault.readAssessment(text,pass,uid));
 const seal=async data=>{
  const box=await Vault.writeAssessment(data,pass,uid);
  if(JSON.stringify(await decrypt(box))!==JSON.stringify(data))throw Error('La verificación de la copia ha fallado.');
  return box;
 };
 busy=true;status.textContent='Verificando…';
 field('key').value='';field('repeat').value='';
 try{
  guard();
  const a=local(initial);
  if(mode==='backup'){
   if(!a.rows.length)throw Error('No hay registros para guardar.');
   const text=await seal(a);guard();
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   link.download='Entreno_Evaluacion_'+day+'.json';
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
   status.textContent='Copia verificada. Comprueba el archivo en Descargas.';return;
  }
  let result;
  if(mode==='import'){
   if(!file||file.size>15000000)throw Error('Selecciona una copia válida de menos de 15 MB.');
   const b=await decrypt(await file.text());guard();
   result=merged(a,b,true);
   const count=result.rows.length-a.rows.length;
   if(!count){status.textContent='Sin registros nuevos. Se respetan los datos actuales y las eliminaciones.';return}
   if(!confirm('¿Añadir '+count+' registros locales que faltan sin reemplazar los actuales?')){status.textContent='Restauración cancelada.';return}
  }else if(mode==='sync'){
   if(!navigator.onLine||!fbDb||fbAuth?.currentUser?.uid!==uid)throw Error('Comprueba la conexión y tu cuenta.');
   if(!confirm('¿Combinar este historial privado con el de tu cuenta de Firebase? Se enviará cifrado. Los registros eliminados se quitarán en ambos dispositivos al sincronizar.')){status.textContent='Sincronización cancelada.';return}
   const ref=fbDb.collection(FB_COL_V2).doc(uid).collection('evaluacion').doc('v1');
   result=await fbDb.runTransaction(async tx=>{
    guard();
    const snap=await tx.get(ref);
    const b=snap.exists?await decrypt(snap.data().box):state([]);
    const joined=merged(a,b);
    if(!joined.rows.length&&!joined.removed.length)return joined;
    const box=await seal(joined);
    if(box.length>940000)throw Error('El historial supera el tamaño de sincronización. Guarda una copia cifrada local.');
    guard();
    if(fbAuth.currentUser?.uid!==uid)throw Error('La cuenta ha cambiado.');
    tx.set(ref,{box});return joined;
   });
  }else return;
  guard();
  localStorage.setItem(k,JSON.stringify(result));
  notice=(mode==='import'?'Restauración local completada':'Sincronización completada')+' · '+result.rows.length+' registros.';
  show();refresh();
 }catch(e){
  if(status.isConnected)status.textContent=e.code==='permission-denied'?'Firebase no permite sincronizar las evaluaciones. Usa la copia cifrada.':e.code?'No se pudo completar la operación. Revisa la conexión y el espacio disponible.':String(e.message||'Operación no completada.');
 }finally{busy=false}
}

let readCache=null;
function read(){
 const k=key();
 if(!k){readCache=null;return [];}
 try{
  const raw=localStorage.getItem(k);
  if(readCache&&readCache.k===k&&readCache.raw===raw){fail=false;return readCache.rows;}
  const a=local(raw).rows;readCache={k,raw,rows:a};
  fail=false;
  return a;
 }catch{readCache=null;fail=true;return []}
}
function valid(){return !!scope&&scope===key()&&today()===day}
function problem(message,field,index=0){
 notice='';
 const panel=dialog.querySelector?.('[data-entry]');
 const box=panel?.querySelector('[data-error]')||dialog.querySelector?.('[data-feedback]');
 if(!box)return;
 box.hidden=false;
 box.textContent=message;
 const input=field?panel?.querySelectorAll('[name="'+field+'"]')[index]:null;
 if(input){
  input.setAttribute('aria-invalid','true');
  input.setAttribute('aria-describedby','fx-save-error');
  input.focus({preventScroll:true});
  // En pantallas pequeñas, mantener el aviso junto al control.
  const label=input.closest('label');
  if(label)label.append(box);
 }
 (input||box).scrollIntoView?.({block:'center'});
}
function savedCard(row){
 const title=row.id==='FLARE'?'Episodio guardado':row.id==='END'?'Sensaciones guardadas':'Resultado guardado';
 const summary=row.id==='FLARE'?flareText(row):row.id==='END'?esc(reactions[row.choice]):esc(observed(row.id,row.choice))+measure(row);
 return '<div class="flag" role="status" tabindex="-1" data-saved><h2>✓ '+title+'</h2><b>'+esc(names[row.id])+' · '+fmt(row.date)+'</b><div>'+summary+'</div><p>'+(row.pain&&row.date===today()?'Pausa las pruebas y la fuerza.':row.date===today()?'Mañana podrás registrar cómo sigues.':'Registro añadido al historial.')+'</p><small>Guardado en este navegador.</small><div class="bar">'+button('Ver historial','tab:log','primary')+button('Cerrar','close')+'</div></div>';
}
function update(change,saved){
 if(!valid()){dialog?.close();return}
 const a=read();
 if(fail)return problem('No se puede leer el historial. No se sobrescribió nada.');
 try{
  if(storageVersion!==localStorage.getItem(scope))return problem('El historial cambió en otra ventana. Vuelve a abrir la ficha y revisa los registros antes de guardar.');
  const next=change(a);
  const gone=a.filter(r=>!next.some(x=>x.uid===r.uid)).map(r=>r.uid);
  const old=local(storageVersion);
  const packet=state({schema:2,rows:next,removed:[...old.removed,...gone]});
  const raw=JSON.stringify(packet);
  localStorage.setItem(scope,raw);
  if(localStorage.getItem(scope)!==raw)return problem('No se pudo verificar el guardado. Revisa el historial antes de repetir.');
 }catch{return problem('No se pudo guardar. Comprueba el espacio disponible y los permisos de almacenamiento del navegador.')}
 if(saved?.retest)retestDraft=null;
 show(saved);refresh();
}
function pause(date=today(),rows=read()){
 return rows.some(r=>r.date===date&&r.pain||r.reviewDate===date&&r.review===2);
}
function priority(rows=read()){
 if(pause(today(),rows))return null;
 const seen=new Set();
 for(const r of rows){
  if(!home.includes(r.id)||seen.has(r.id))continue;
  seen.add(r.id);
  if(!r.pain&&r.review!==2&&r.date<=today()&&plus(r.date,28)>today()){
   const a=actions[map[r.id]?.[r.choice-1]];
   if(a)return {r,a};
  }
 }
 return null;
}
const follow=r=>r.date===plus(today(),-1)&&r.review==null;
function reviewDate(date){
 const target=plus(date,28);
 if(typeof turnoEfectivo!=='function')return target;
 try{for(let i=0;i<7;i++){const d=plus(target,i);if(turnoEfectivo(d)==='Libre')return d;}}catch{}
 return target;
}
const due=(r)=>home.includes(r.id)&&!r.pain&&reviewDate(r.date)<=today();
const recent=rows=>home.map(id=>rows.find(r=>r.id===id)).filter(Boolean);
const button=(txt,act,cls='')=>'<button type="button" class="'+cls+'" data-fx="'+esc(act)+'">'+esc(txt)+'</button>';
const block=(txt,cls='')=>'<div class="flag '+cls+'">'+txt+'</div>';
function feedback(r){
 const id=r.id;
 if(r.pain||r.review===2)return block('<b>Detén la prueba y evita el gesto que molesta.</b> Si persiste o se repite, busca valoración presencial antes de retomarlo.','stop');
 if(r.values.length===2&&r.values[0]!==r.values[1]&&!r.choice){
  const less=r.values[0]<r.values[1]?'izquierda':'derecha';
  return block('La medida '+less+' es menor. Repite con las mismas condiciones antes de interpretar el cambio. Si la diferencia se mantiene y limita el gesto, anótala en un nuevo registro.');
 }
 if(!r.choice)return block('Mantén el gesto cómodo. No hace falta añadir ejercicios. Repite en las mismas condiciones si necesitas comprobar cambios.');
 if(r.choice>choices[id].length)return block('Resultado no concluyente. Revisa la postura y las condiciones. No se propone ninguna corrección.','caution');
 if(!home.includes(id))return block('Revisa el resultado con quien supervisó la prueba. Acordad qué práctica toleras, la dosis y cuándo repetirla. No se prescribe a partir de una marca aislada.','caution');
 const key=map[id]?.[r.choice-1],a=actions[key];
 if(!a)return block('No se indica un ejercicio correctivo aislado. Revisa las condiciones y, si persiste una limitación, consulta a un profesional.','caution');
 return block('<b>Práctica opcional · '+a[0]+'</b><p>'+a[1]+'</p><p>'+a[3]+' Si empeoras, detente. Si es más cómodo, conserva esta variante sin aumentar la carga.</p><small>'+esc(actionSources[key])+'</small>','caution')+ladder(key);
}
function ready(){
 if(!owner()||pause()||fail||Warmup.response(today()).active)return false;
 const p=boyleRecovery();
 return p.level==='good'&&p.lumbar==='clear'&&!boyleSyncError&&!boylePending[today()]&&boyleDraft?.date!==today()&&navigator.onLine&&p.confidence!=='Baja';
}
function measure(r){
 const f=fields[r.id];
 if(!f||!r.values.length)return '';
 const [unit,n]=f;
 const m=r.values.map((v,j)=>(n===2?(j?'D ':'I '):'')+Number(v).toLocaleString('es-ES')+' '+unit).join(' · ');
 return '<div class="metric">'+m+'</div>'+(n===2?'<small>Diferencia absoluta · '+Math.abs(r.values[0]-r.values[1]).toLocaleString('es-ES',{maximumFractionDigits:2})+' '+unit+' · descriptiva</small>':'');
}
function statusFor(r){
 if(!r)return ['Pendiente','neutral'];
 if(r.pain||r.review===2)return ['Interrumpida / molestias','stop'];
 if(r.id==='END'||r.id==='FLARE')return ['Registro','neutral'];
 if(r.choice>choices[r.id].length)return ['No concluyente','neutral'];
 return r.choice?['Limitación observada','caution']:['Cómodo y controlado','flag'];
}
function comparablePair(r,rows){
 if(!r.retest)return null;
 const b=rows.find(x=>x.uid===r.retest.baseline);
 if(!b||b.id!==r.id||b.date!==r.date||b.pain||b.retest)return null;
 const numeric=!r.pain&&r.values.length===b.values.length&&r.values.length>0;
 return {baseline:b,delta:numeric?r.values.map((v,i)=>v-b.values[i]):[],stopped:r.pain||r.choice>choices[r.id].length};
}
function pairHtml(r,rows){
 if(!r.retest)return '';
 const found=comparablePair(r,rows);
 const title='<b>Test–Retest · '+esc(actions[r.retest.action][0])+'</b>';
 if(!found)return '<div class="panel">'+title+'<p>Falta el test inicial. No se calcula cambio.</p></div>';
 const unit=fields[r.id]?.[0]||'';
 const outcome=found.stopped?'Prueba detenida o no concluyente. No inferimos mejora.':found.delta.length?'Cambio observado (descriptivo): '+found.delta.map((v,i)=>(found.delta.length===2?(i?'D ':'I '):'')+(v>0?'+':'')+v.toLocaleString('es-ES',{maximumFractionDigits:2})+' '+unit).join(' · '):'Antes: '+observed(r.id,found.baseline.choice)+' · Después: '+observed(r.id,r.choice)+'.';
 return '<div class="panel">'+title+'<p>'+esc(outcome)+'</p><small>Variante '+esc(r.retest.variant==='easy'?'más fácil':r.retest.variant==='progress'?'progresión':'habitual')+' · mismo montaje confirmado. Un cambio inmediato no demuestra una mejora consolidada.</small></div>';
}
function history(a,all=a){
 return a.map((r,j)=>{
  const prior=!r.retest&&r.values.length&&r.note.trim()?a.slice(j+1).find(p=>p.id===r.id&&p.values.length&&!p.pain&&!p.retest&&p.note===r.note):null;
  const label=r.id==='FLARE'?'':r.id==='END'?reactions[r.choice]:observed(r.id,r.choice);
  const delta=prior&&r.values.length&&!r.pain?r.values.map((v,i)=>{const d=v-prior.values[i];return (d>0?'+':'')+d.toLocaleString('es-ES',{maximumFractionDigits:2})}).join(' / '):'';
  const review=follow(r)?'<p><b>¿Cómo estás hoy respecto a ayer?</b></p><div class="bar">'+reactions.map((t,i)=>button(t,'review:'+r.uid+':'+i)).join('')+'</div>':r.review!=null?'<small>Día siguiente · '+esc(reactions[r.review])+'</small>':'';
  return '<div class="result"><small>'+fmt(r.date)+' · '+esc(names[r.id])+'</small><b>'+(r.id==='FLARE'?flareText(r):esc(label))+'</b>'+measure(r)+(delta?'<small>Cambio desde '+fmt(prior.date)+' · '+delta+' '+fields[r.id][0]+' · solo comparable con el mismo montaje</small>':'')+(r.note?'<p>'+esc(r.note)+'</p>':'')+pairHtml(r,all)+review+button('Eliminar','delete:'+r.uid,'link remove')+'</div>';
 }).join('')||'<p>Aún no hay registros.</p>';
}
function list(ids,rows){
 return ids.map(id=>{
  const r=rows.find(x=>x.id===id), t=tests[id];
  const [state,tone]=statusFor(r);
  const status=r?(due(r)?'Revisión pendiente':fmt(r.date))+' · '+state:t.acceso==='Observación'?'Sin registrar':t.acceso;
  return '<button class="entry" data-fx="test:'+id+'"><span>'+esc(t.nombre)+'<small class="'+tone+'">'+esc(status)+'</small></span><i aria-hidden="true">›</i></button>';
 }).join('');
}
function detail(id,rows){
 const t=tests[id],a=rows.filter(r=>r.id===id),r=a[0],pro=guided.includes(id);
 const band='<span class="chip">'+id+' · '+t.acceso+'</span><h2>'+esc(t.nombre)+'</h2><small>'+esc(t.english)+'</small>';
 const info='<details><summary>Fuente y límites</summary><p>'+esc(t.fuente)+'</p><p>'+esc(t.limite)+'</p><p>'+esc(t.contraste)+'</p><small>'+esc(styleSources)+'</small></details>';
 if(legacyOnly.includes(id))return band+block('Referencia histórica. La 4.ª edición de Low Back Disorders (©2026) aún no se ha cotejado. No se permiten registros nuevos de 55° o 60° hasta verificarla. Los resultados históricos se conservan separados.','caution')+info+(a.length?'<h3>Historial</h3>'+history(a,rows):'');
 if(restricted.includes(id))return band+block('Solo consulta. '+(id==='C10'?'Prueba de fuerza con carga para deportistas familiarizados. Requiere entrenador.':'Requiere valoración sanitaria. No la realices por tu cuenta.'),'caution')+'<h3>Qué se observa</h3><p>'+esc(t.registro)+'</p>'+info;
 const rDraft=retestDraft&&rows.find(x=>x.uid===retestDraft.baseline);
 let retestCard='';
 if(rDraft&&rDraft.id===id){
  const key=retestDraft.action;retestCard='<div class="flag" data-retest-panel><div class="kicker">Comparación inmediata</div><b>Test–Retest · '+esc(actions[key][0])+'</b><p>Antes: '+esc(observed(id,rDraft.choice))+'</p>'+measure(rDraft)+'<p>'+esc(actions[key][1])+'</p><small>'+esc(actionSources[key])+'</small>'+ladder(key)+'<p>Ensaya una variante solo si resulta cómoda; después repite exactamente el mismo test.</p>'+button('Ir al registro posterior','entry','primary wide')+'</div>';
 }
 let body=band+retestCard+diagram(id)+(!pro&&!ready()?block('Solo consulta · registra observaciones previas sin realizar ahora la prueba.','caution'):'')+(pro?block('Solo para anotar un resultado obtenido con supervisión. No realices esta prueba en casa.','caution')+'<p>'+esc(t.protocolo||t.material)+'</p>':'<p class="muted">'+esc(t.material)+'</p><p>'+esc(t.protocolo)+'</p>')+'<p><b>Observa</b> · '+esc(t.registro)+'</p><small>'+esc(t.fin)+'</small>'+info;
 if(r&&!rDraft){
  body+='<h3>Último registro · '+fmt(r.date)+'</h3><b>'+esc(observed(id,r.choice))+'</b>'+measure(r);
  if(ready()||pro||r.pain||r.review===2)body+=due(r)?block('Han pasado cuatro semanas. Repite la observación antes de usar la pauta anterior.','caution'):feedback(r);
  if(!pro&&!r.pain)body+='<small>Revisión orientativa · '+fmt(reviewDate(r.date))+' (primer día libre cercano, si hay cuadrante)'+'</small>';
  if(!retestDraft&&canRetest(r))body+=button('Probar correctivo y repetir','retest:'+r.uid,'primary wide');
 }
 if(!pro)body+='<details><summary>Cuándo parar</summary><p>'+safety+'</p></details>';
 if(!ready()&&!pro)body+=block('Hoy solo puedes consultar o anotar una observación que ya hiciste. Revisa Recovery y cualquier molestia antes de practicar.','caution');
 if(id==='C03'&&ready())body+='<div class="panel"><b>Cronómetro de apoyo (máx. 30 s)</b><p data-fx-clock>0 s</p>'+button('Iniciar','clock','link')+button('Detener','clock-stop','link')+'<small>Registra manualmente el tiempo real de cada lado.</small></div>';
 if(id==='B03')body+='<div class="panel"><b>Metrónomo visual · 50 pulsos/min</b><p data-fx-clock>Listo</p>'+button('Iniciar / reanudar','metro','link')+button('Pausar','clock-stop','link')+'<small>Solo en pruebas supervisadas. Dos pulsos por repetición. No mide ni cuenta automáticamente el resultado real.</small></div>';
 const f=fields[id];
 const nums=f?'<div class="row">'+Array.from({length:f[1]},(_,j)=>'<label>'+(f[1]===1?(f[0]==='s'?'Tiempo':f[0]==='rep'?'Repeticiones':'Medida'):j?'Derecha':'Izquierda')+' ('+f[0]+')<input inputmode="decimal" type="number" step="0.1" min="0" max="'+f[2]+'" name="v" placeholder="Medida"></label>').join('')+'</div>':'';
 const options=['Cómodo y controlado',...choices[id],'Molestia o dolor','No concluyente'];
 body+='<div data-entry="test" role="group" aria-label="Registrar resultado"><h3>'+ (pro?'Anotar informe de hoy':r?'Nuevo registro de hoy':'Registrar hoy')+'</h3><label>Qué has observado<select name="choice" required><option value="">Elige una opción</option>'+options.map((v,k)=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'+nums+'<label>Condiciones y lado observado<input maxlength="150" name="note" placeholder="Apoyo, postura, altura o variante"></label>'+(rDraft?'<label>Correctivo realizado<select name="variant"><option value="normal">Habitual</option><option value="easy">Más fácil</option><option value="progress">Progresión</option></select></label><label><input style="width:auto;min-height:0" type="checkbox" name="sameSetup"> Confirmo que el test posterior conserva el mismo montaje, lado y condiciones.</label>':'')+(pro?'<label><input style="width:auto;min-height:0" type="checkbox" name="supervised" required> Resultado obtenido con supervisión</label>':'')+'<div data-error id="fx-save-error" class="flag stop" hidden role="alert"></div><button type="button" class="primary wide" data-fx="save">Guardar resultado</button><small>Las medidas se omiten si hubo dolor o el resultado fue dudoso.</small></div>';
 return body+(a.length?'<h3>Historial</h3>'+history(a,rows):'');
}
function canRetest(r){return !!r&&home.includes(r.id)&&r.date===today()&&!r.retest&&!r.pain&&r.review!==2&&!!actions[map[r.id]?.[r.choice-1]]&&ready();}
function correctives(rows){
 const items=recent(rows).filter(r=>!!actions[map[r.id]?.[r.choice-1]]&&!r.pain&&r.review!==2);
 const safe=ready();
 let html='<h3>Prácticas opcionales según tus observaciones</h3><small>El objetivo es probar tolerancia y control; una compensación no identifica una lesión ni un músculo débil.</small>';
 if(!safe)html+=block('Hoy solo consulta. No se recomienda practicar correctivos hasta que Recovery y las molestias permitan una prueba cómoda.','caution');
 for(const r of items){const key=map[r.id][r.choice-1],a=actions[key];
  html+='<div class="panel"><div class="kicker">'+esc(names[r.id])+' · '+fmt(r.date)+'</div><b>'+esc(a[0])+'</b><p>'+esc(observed(r.id,r.choice))+'</p><small>'+esc(actionSources[key])+'</small>';
  if(due(r))html+='<p>Observación antigua: repite el test antes de reutilizar la pauta.</p>';
  else if(safe){html+='<p>'+esc(a[1])+'</p>'+ladder(key);if(canRetest(r))html+=button('Probar y repetir test','retest:'+r.uid,'primary wide');}
  html+=button('Abrir ficha','test:'+r.id,'link')+'</div>';
 }
 if(!items.length)html+='<p>Aún no hay observaciones que justifiquen una práctica. Registra primero un test cómodo.</p>';
 html+='<details><summary>Biblioteca de correctivos · '+Object.keys(actions).length+'</summary>'+Object.entries(actions).map(([k,a])=>'<div class="panel"><b>'+esc(a[0])+'</b><p>'+esc(a[1])+'</p><small>'+esc(actionSources[k])+' · dosis orientativa propia</small>'+ladder(k)+'</div>').join('')+'</details>';
 return html;
}
function evolution(rows){
 let html='<h3>Evolución por protocolo</h3><small>Series históricas descriptivas. No se comparan protocolos, instrumentos o montajes distintos. No hay puntuación global.</small>';
 const pairs=rows.filter(r=>r.retest);
 if(pairs.length)html+='<h3>Test–Retest inmediatos · '+pairs.length+'</h3>'+pairs.map(r=>'<div class="result"><small>'+fmt(r.date)+' · '+esc(names[r.id])+'</small>'+pairHtml(r,rows)+'</div>').join('');
 for(const id of Object.keys(tests)){
  const a=rows.filter(r=>r.id===id&&!r.pain&&r.choice<= (choices[id]?.length??0));
  if(!a.length)continue;
  const f=fields[id],grouped=new Map();
  if(f)for(const r of a.filter(r=>r.values.length&&!r.retest&&r.note.trim())){if(!grouped.has(r.note))grouped.set(r.note,[]);grouped.get(r.note).push(r);}
  html+='<details><summary>'+esc(names[id])+' · '+a.length+' registros</summary>'+a.slice(0,8).map(r=>'<div class="result"><small>'+fmt(r.date)+'</small>'+esc(observed(id,r.choice))+measure(r)+'</div>').join('');
  for(const [setup,series] of grouped){
   const points=series.slice().reverse().slice(-15);
   if(points.length<2)continue;
   const values=points.flatMap(r=>r.values),min=Math.min(...values),max=Math.max(...values);
   const coords=(v,i)=>[18+i*264/(points.length-1),max===min?55:96-(v-min)*82/(max-min)];
   const colors=['#16866c','#3984d8'];
   const svg=Array.from({length:f[1]},(_,side)=>'<polyline fill="none" stroke="'+colors[side]+'" stroke-width="2.5" points="'+points.map((r,i)=>coords(r.values[side],i).join(',')).join(' ')+'"/>'+points.map((r,i)=>{const [x,y]=coords(r.values[side],i);return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+colors[side]+'"><title>'+fmt(r.date)+' · '+r.values[side]+' '+esc(f[0])+'</title></circle>';}).join('')).join('');
   html+='<div class="panel"><b>Montaje: '+esc(setup)+'</b><svg viewBox="0 0 300 110" style="width:100%" role="img" aria-label="Evolución de medidas">'+svg+'</svg><small>'+fmt(points[0].date)+' → '+fmt(points.at(-1).date)+' · '+esc(f[0])+' · '+(f[1]===2?'verde izquierda / azul derecha':'verde medida')+'</small></div>';
  }
  html+='</details>';
 }
 if(!rows.length)html+='<p>Sin registros todavía.</p>';
 return html;
}
function overview(a){
 const latest=recent(a),q=priority(a),pending=a.filter(follow);
 const tabs=[['home','Tests'],['pro','Supervisión'],['correctives','Correctivos'],['log','Resultados'],['evolution','Evolución'],['flare','Lumbar']];
 let s='<div class="kicker">Evaluación funcional · '+fmt(today())+'</div><h2>¿Qué quieres comprobar?</h2><p>Elige una prueba relacionada con el movimiento que te interesa. Puedes omitir cualquiera.</p>';
 if(pause(today(),a))s+=block('Molestias registradas. Pausa las pruebas y la fuerza hoy.','stop');
 else if(!ready())s+=block('Modo consulta. Comprueba tu valoración de hoy, la conexión y las indicaciones de Recovery antes de probar movimientos.','caution');
 else if(q)s+=block('<b>Prioridad de hoy · '+q.a[0]+'</b><p>'+q.a[1]+'</p>'+button('Ver motivo','test:'+q.r.id,'link'));
 s+='<div class="tabs">'+tabs.map(([k,t])=>'<button data-fx="tab:'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div>';
 if(tab==='home'){
  if(pending.length)s+=button('Valorar cómo sigues · '+pending.length+' pendientes','tab:log','wide');
  s+='<p><b>'+latest.length+' de '+home.length+'</b> con registro · Observaciones sin carga</p><p class="muted">Hazlas solo si te encuentras bien, con apoyo estable y dentro de un recorrido cómodo. Si aparece dolor, para. Repite en las mismas condiciones tras una práctica tolerada o revisa a las cuatro semanas.</p>'+[['Lumbar / pelvis',['L05','C02']],['Cadera, rodilla y equilibrio',['C01','C03']],['Tobillo y pie',['T01']],['Hombro / escápula',['H01','H02','H03','H04','H06']],['Muñeca',['M01']]].map(([label,ids])=>'<h3>'+label+'</h3>'+list(ids,a)).join('');
 }else if(tab==='flare'){s+=flareLog(a)
 }else if(tab==='pro'){
  s+='<p>Registra únicamente resultados obtenidos con supervisión. Los protocolos históricos y las pruebas clínicas son de consulta. No hagas pruebas máximas durante la readaptación.</p>'+list(guided.filter(id=>!id.startsWith('B')&&!legacyOnly.includes(id)),a)+'<h3>Rendimiento · con entrenador</h3>'+list(guided.filter(id=>id.startsWith('B')),a)+'<h3>Referencias históricas · ángulo pendiente</h3>'+list(legacyOnly,a)+'<h3>Solo consulta profesional</h3>'+list(restricted,a);
 }else if(tab==='correctives'){s+=correctives(a);
 }else if(tab==='evolution'){s+=evolution(a);
 }else{
  s+='<p>Compara cada prueba consigo misma. El cambio entre lados no indica por sí solo un problema. La revisión de sensaciones aparece al día siguiente.</p>'+(selectedDate?'<p>Fecha '+fmt(selectedDate)+'</p>'+button('Ver todos','all-results','link'):'')+history(selectedDate?a.filter(r=>r.date===selectedDate):a,a);
  s+=transfers();
  if(a.length)s+=button('Exportar JSON sin cifrar','export','wide');
 }
 return s+'<div class="line"></div><small>Guardado por cuenta en este navegador. Las copias cifradas y la sincronización manual se gestionan desde Historial, aparte de las copias generales. Las prácticas y el plazo de revisión son propuestas de la aplicación.</small>';
}
function stopClock(){if(clockTimer!=null){clearInterval(clockTimer);clockTimer=null;}}
function show(saved){
 stopClock();
 if(!valid()){dialog?.close();return}
 const a=read();
 try{storageVersion=localStorage.getItem(scope)}catch{fail=true}
 const body=fail?block('Historial no disponible. Revisa los permisos de almacenamiento.','stop'):current?detail(current,a):overview(a);
 dialog.innerHTML='<header class="bar top">'+(current?button('‹ Volver','back','link'):'<b>Evaluación</b>')+button('Cerrar','close')+'</header><div class="sheet"><div class="flag stop" data-feedback role="alert" hidden></div>'+(saved&&!fail?savedCard(saved):notice?'<p role="status" class="flag">'+notice+'</p>':'')+body+'<details><summary>Cuándo parar y pedir ayuda</summary><p>'+safety+'</p><small>NHS · Back pain</small></details></div>';
 notice='';dialog.scrollTop=0;
 if(saved)dialog.querySelector?.('[data-saved]')?.focus?.({preventScroll:true});
}
function saveEntry(panel){
 if(!panel||!valid())return;
 const controls=Array.from(panel.querySelectorAll('[name]'));
 const getAll=name=>controls.filter(x=>x.name===name).map(x=>x.value.trim());
 const get=name=>getAll(name)[0]??'';
 const error=panel.querySelector('[data-error]');
 if(error){error.hidden=true;panel.append(error)}
 for(const x of controls){
  x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby');
 }
 if(panel.dataset.entry==='flare'){
  const bad=controls.find(x=>x.validity?.badInput);
  if(bad)return problem('Completa el valor del campo indicado o corrige el formato.',bad.name);
  return saveFlare({get});
 }
 if(!choices[current]||legacyOnly.includes(current)||restricted.includes(current))return problem('Esta ficha no admite nuevos registros.');
 if(get('choice')==='')return problem('Elige qué has observado antes de guardar.','choice');
 const choice=Number(get('choice')),values=getAll('v'),pain=choice===choices[current].length+1;
 const skip=choice>choices[current].length;
 const spec=fields[current];
 if(!skip&&spec){
  for(let i=0;i<spec[1];i++){
   const where=spec[1]===1?'el tiempo':i===0?'la medida izquierda':'la medida derecha';
   if(!values[i]||!range(Number(values[i]),spec[2]))return problem('Introduce '+where+' entre 0 y '+spec[2]+' '+spec[0]+' o selecciona «No concluyente».','v',i);
  }
 }
 if(guided.includes(current)&&!controls.find(x=>x.name==='supervised')?.checked)return problem('Confirma que el resultado se obtuvo con supervisión.','supervised');
 const note=get('note').slice(0,150);
 if(current.startsWith('B')&&!skip&&!note)return problem('Anota el montaje, peso y/o equipo del resultado supervisado.','note');
 const r={uid:newId(),date:today(),id:current,choice,values:skip?[]:values.map(Number),pain,note};
 if(retestDraft){
  const b=read().find(x=>x.uid===retestDraft.baseline);
  if(!b||b.id!==current||b.date!==today()||b.retest||b.pain||map[b.id]?.[b.choice-1]!==retestDraft.action)return problem('El test inicial ya no está disponible. Empieza un nuevo registro.');
  if(!controls.find(x=>x.name==='sameSetup')?.checked)return problem('Confirma que las condiciones del test posterior son las mismas.','sameSetup');
  const variant=get('variant');if(!['normal','easy','progress'].includes(variant))return problem('Selecciona la variante realizada.','variant');
  r.note=b.note;r.retest={baseline:b.uid,action:retestDraft.action,variant,sameSetup:true};
 }

 if(!validRow(r))return problem('Comprueba los datos antes de guardar.');
 update(a=>[r,...a],r);
}
function click(e){
 const action=e.target.closest('[data-fx]')?.dataset.fx;
 if(!action)return;
 if(!valid()){dialog.close();paint();return}
 const [cmd,arg,num]=action.split(':');
 if(cmd==='save'){
  e.preventDefault();
  return saveEntry(e.target.closest('[data-entry]'));
 }
 if(cmd==='close')return dialog.close();
 if(cmd==='entry'){const input=dialog.querySelector('[data-entry] [name=choice]');if(input){input.scrollIntoView({block:'center'});input.focus({preventScroll:true});}return;}
 if(cmd==='clock'||cmd==='metro'){stopClock();let beat=0;const display=dialog.querySelector('[data-fx-clock]');if(!display)return;const tick=()=>{if(cmd==='clock'){display.textContent=beat+' s';if(beat>=30)stopClock();}else display.textContent=beat%2?'Subir':'Bajar';beat++;};tick();clockTimer=setInterval(tick,cmd==='clock'?1000:1200);return;}
 if(cmd==='clock-stop'){stopClock();return;}
 if(cmd==='tab'){tab=arg;current='';retestDraft=null;selectedDate=null;}
 if(cmd==='all-results'){selectedDate=null;}
 if(cmd==='test'){current=arg;retestDraft=null;}
 if(cmd==='back'){current='';retestDraft=null;}
 if(cmd==='retest'){
  const r=read().find(x=>x.uid===arg);if(!canRetest(r))return problem('No hay una observación inicial adecuada de hoy o Recovery no aconseja repetirla.');
  retestDraft={baseline:r.uid,action:map[r.id][r.choice-1]};current=r.id;
 }
 if(cmd==='delete'){
  if(confirm('¿Eliminar este registro y su seguimiento?'))update(a=>a.filter(r=>r.uid!==arg));
  return;
 }
 if(cmd==='review'){
  notice='Seguimiento guardado.';
  return update(a=>a.map(r=>r.uid===arg&&follow(r)?{...r,review:+num,reviewDate:today()}:r));
 }
 if(['backup','sync','import'].includes(cmd))return transfer(cmd);
 if(cmd==='export'){
  if(!confirm('Este archivo contiene datos de salud sin cifrar. ¿Quieres continuar?'))return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,records:read()},null,2)],{type:'application/json'}));
  link.download='Evaluaciones-'+today()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return;
 }
 if(cmd==='finish'){
  const row={uid:newId(),date:day,id:'END',values:[],choice:+arg,pain:+arg===2};
  return update(a=>[row,...a],row);
 }
 show();
}
function open(mode='home',filterDate=null){
 if(!owner())return;
 if(!dialog){
  dialog=document.createElement('dialog');dialog.className='fx';dialog.setAttribute('aria-label','Evaluación funcional');
  dialog.addEventListener('change',e=>{
   const panel=e.target.closest('[data-entry="flare"]');
   if(panel&&e.target.name==='date'){
    panel.querySelector('[name="shift"]').value='0';panel.querySelector('[name="sleep"]').value='';
   }
  });
  dialog.addEventListener('click',click);
  dialog.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.repeat&&!e.isComposing&&e.target.matches('input:not([type="checkbox"])')){
    const panel=e.target.closest('[data-entry]');
    if(panel){e.preventDefault();saveEntry(panel)}
   }
  });
  dialog.addEventListener('close',()=>{if(!dialog.open){stopClock();dialog.replaceChildren();scope=null;notice='';retestDraft=null;selectedDate=null;}});
  document.body.append(dialog);
 }
 scope=key();day=today();current='';tab=mode;retestDraft=null;selectedDate=dateOK(filterDate)?filterDate:null;
 if(mode==='end'){
  try{storageVersion=localStorage.getItem(scope)}catch{return alert('Almacenamiento no disponible.')}
  dialog.innerHTML='<header class="bar top"><b>Fin de sesión</b>'+button('Cerrar','close')+'</header><div class="sheet"><h2>¿Cómo terminas?</h2><p>Compara las molestias al acabar con las del inicio. Si hay dolor nuevo o creciente, elige «Peor».</p><div class="bar">'+reactions.map((t,i)=>button(t,'finish:'+i)).join('')+'</div><p class="muted">'+safety+'</p></div>';tab='log';
 }else show();
 dialog.showModal();
}
function paint(){
 const el=document.getElementById('fx-today');
 if(dialog?.open&&!valid())dialog.close();
 if(!el)return;
 el.hidden=!owner();
 if(el.hidden){if(el._fxMarkup){el.replaceChildren();delete el._fxMarkup;}return}
 const a=read(),latest=recent(a),pending=a.filter(follow).length,n=latest.filter(due).length;
 const markup='<div class="bar"><div><div class="kicker">Movimiento · '+latest.length+'/'+home.length+' autónomos</div><b>Evaluación funcional 1.0</b></div>'+button('Abrir tests','start','primary')+'</div><div class="bar">'+button('Correctivos','correctives','link')+button('Resultados','log','link')+button('Evolución','evolution','link')+'</div><small>'+(fail?'Almacenamiento no disponible':pause(today(),a)?'Pausa hoy por molestias':n?n+' por revisar · repite solo si estás cómodo':'Pruebas, prácticas y evolución')+'</small>'+(pending?button('¿Cómo sigues hoy? · '+pending,'pending','link'):'');
 if(el._fxMarkup===markup)return;el.innerHTML=markup;el._fxMarkup=markup;
 el.onclick=e=>{const k=e.target.closest('[data-fx]')?.dataset.fx;if(k)open(k==='pending'?'log':['correctives','log','evolution'].includes(k)?k:'home')};
}
function countDate(date){if(!owner())return 0;return read().filter(r=>r.date===date&&r.id!=='END'&&r.id!=='FLARE').length;}
function paintDate(date){
 const el=document.getElementById('cal-det-functional');if(!el)return;
 const count=countDate(date),sig=date+'|'+count+'|'+(owner()||'');if(el._fxDate===sig)return;el._fxDate=sig;el.hidden=!count;
 if(!count){el.replaceChildren();return;}
 el.innerHTML='<div class="panel fx"><b>Evaluación funcional · '+count+' registros</b><p><small>Tests y reevaluaciones privados de esta fecha.</small></p>'+button('Ver resultados','date','link')+'</div>';
 el.onclick=e=>{if(e.target.closest('[data-fx]')?.dataset.fx==='date')open('log',date);};
}
function refresh(){
 boyleRecoveryUI();
 if(document.getElementById('s-cal')?.classList.contains('active')&&typeof renders!=='undefined')renders.cal();
 if(document.getElementById('e-enf')?.style.display==='block')renderEnfBody();
 if(document.getElementById('s-entreno')?.classList.contains('trail-mode'))renderTrailWorkout();
}
function focus(c){
 if(c.easy||!c.blocks||c.proposed||c.daily||!ready())return null;
 const q=priority();
 if(!q)return null;
 const [label,cue,id]=q.a;
 const ids=c.blocks.flatMap(b=>b[1]);
 const same={ankle1:['ankle1','ankle'],floor_slide:['floor_slide','slide','wallslide'],hinge:['hinge','kickstand'],squat:['squat'],balance:['balance'],thoracic_reach:['thoracic_reach']}[id]||[];
 const match=same.find(i=>ids.includes(i));
 return {label,cue,match,variant:map[q.r.id][q.r.choice-1],reason:names[q.r.id]+' · '+observed(q.r.id,q.r.choice)};
}
function warm(c){
 const q=focus(c);
 if(!q)return '';
 return '<div class="fx">'+block('<div class="kicker">Según tus tests</div><b>'+esc(q.reason)+'</b><p>'+(q.match?'Prioriza la ficha marcada «Test» sin repetirla.':esc(q.label)+' · '+esc(q.cue))+'</p><small>'+esc(actionSources[q.variant])+' · Solo si es cómodo. Repite la observación con el mismo montaje y registra el cambio.</small>')+ladder(q.variant)+'</div>';
}
function cool(dayName){
 const p=boyleRecovery();
 if(p.level==='low'||p.lumbar==='limited'||pause())return {label:'Pausa por recuperación o molestias',items:[]};
 if(!['good','mid'].includes(p.level)||!['clear','caution'].includes(p.lumbar))return {label:'Sin pauta hasta completar Recovery',items:[]};
 const items=[{n:'Marcha suave',t:'Si ya has reducido el ritmo al terminar el cardio, omite este paso. Camina en llano solo si resulta cómodo.',tm:'4 min'},{n:'Respiración tranquila',t:'En una postura cómoda, deja que la respiración vuelva a su ritmo sin forzarla.',tm:'1 min'}];
 if(!ready()||p.night||p.d?.turn==='Noche'||Warmup.response(today()).active)return {label:'Vuelta suave · opcional',items};
 const q=priority();
 const upper=(getEjs(dayName)||[]).some(n=>/press|remo|row|jalón|chin.up/i.test(getVarianteActual(n)));
 const overhead=q?q.r.id==='H01':upper;
 items.push(overhead?{n:'Movilidad escapular con apoyo',t:'Sentado, acerca y separa suavemente los omóplatos 5 veces. Evita elevar los hombros.',tm:'1 min'}:{n:'Movilidad de tobillo con apoyo',t:'Con ambas manos en una pared, adelanta la rodilla suavemente sin levantar el talón. 4 veces por lado.',tm:'1 min'});
 return {label:'Vuelta a la calma · opcional',items};
}
function footer(){
 const r=read().find(x=>x.id==='END'&&x.date===today());
 const dest=r?'log':'end';
 return `<div class="fx"><div class="line"></div><small>Adaptación de la app. Sin estiramientos forzados. Detente si hay molestias.</small><button class="wide" type="button" onclick="Functional.open('${dest}')">${r?'Ver sensaciones registradas':'Registrar cómo termino'}</button></div>`;
}
window.addEventListener('storage',e=>{if(owner()&&(!e.key||e.key===key()))refresh()});
const catalogue=()=>JSON.parse(JSON.stringify({version:'1.0-beta',sources:styleSources,tests:Object.entries(tests).map(([id,t])=>({id,...t,recordMode:legacyOnly.includes(id)?'historical':restricted.includes(id)?'consultation':guided.includes(id)?'supervised':'observation',measurements:fields[id]||null,choices:choices[id]||[],correctives:map[id]||[],illustration:!!visuals[id]})),correctives:Object.entries(actions).map(([id,a])=>({id,name:a[0],instructions:a[1],warmupId:a[2],retest:a[3],source:actionSources[id],variants:variations[id],doseType:'Adaptación propia conservadora; no prescripción automática'}))}));
return {open,paint,pause,focus,warm,cool,footer,countDate,paintDate,catalogue};
})();
