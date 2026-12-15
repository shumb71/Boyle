# Boyle Body Composition 1.0

## Uso

Abre **Nutrición**. El selector permite revisar o completar un día anterior. Registra el peso a diario y la cintura una vez por semana si tienes una medición. El peso manual tiene prioridad sobre la pesada de la báscula sincronizada del mismo día. La cintura se conserva con su fecha.

Puedes introducir los totales del día o usar **Usar totales de alimentos** para copiar el registro detallado de Nutrición. Esta acción reemplaza los totales del formulario y deja desmarcada la confirmación de ingesta completa. Registra todas las comidas y bebidas antes de marcarla. Los menús planificados sin alimentos fechados quedan fuera de la estimación. Los totales diarios nunca se suman a las entradas de alimentos.

## Configuración privada

La primera visita solicita el perfil inicial, el objetivo y los macros. Se guardan con la sesión autenticada de Boyle. Edad y altura contextualizan el perfil. El gasto se estima con registros, sin fórmula demográfica. Los macros iniciales se conservan tal como se introducen. Después de confirmar un cambio, proteína y grasas quedan fijas y los carbohidratos se redondean con `(kcal − 4 × proteína − 9 × grasas) / 4`.

## Peso, gasto y decisiones

- Las medias de 7, 14 y 28 días se calculan con las pesadas disponibles en días naturales hasta la fecha consultada inclusive. Se requieren dos pesadas por media y se muestra el número observado. El gráfico cubre hasta 90 días y muestra puntos de peso, media de siete días y meta. Los dos hitos intermedios se sitúan aproximadamente al 30 % y al 65 % del recorrido. El primer registro visible dentro de la ventana determina el inicio del eje. Los hitos se marcan con la media de siete días.
- Para calibrar se prueban 21, 28 y 14 días consecutivos, por ese orden. Se exige una ingesta positiva marcada como completa en todos los días del intervalo, peso en al menos el 60 % y tres pesadas en cada extremo de siete días. Si ninguna ventana cumple, la calibración continúa. La fecha actual se excluye del gasto hasta cerrar el día natural. Las consultas históricas excluyen días posteriores a la selección.
- Se estima la pendiente diaria dividiendo la diferencia entre el peso medio de los últimos y primeros siete días de la ventana por la distancia entre sus fechas medias observadas. El gasto es `ingesta media − 7.700 × pendiente kg/día`. Se presenta redondeado a 50 kcal. Se descartan resultados fuera de 1.200–4.500 kcal/día o con cambio superior a 1,4 kg/semana en valor absoluto. El coeficiente es una aproximación de balance energético a corto plazo. Los cambios de agua y composición corporal pueden desplazar el resultado.
- La adherencia usa siete días cerrados. Se cuenta cuántos tienen ingesta completa, cuántos quedan dentro del ±10 % del objetivo de su fecha y, si hay proteína registrada, cuántos alcanzan el objetivo de proteína del perfil.
- El objetivo energético solo genera propuestas con al menos seis días completos y cinco dentro del margen en esa semana, y con recuperación buena y sin limitación lumbar declarada. Con tendencia de pérdida inferior a 0,2 kg/semana y déficit estimado menor de 250 kcal/día, propone bajar 100 kcal. Con pérdida superior a 0,65 kg/semana propone subir 100 kcal. Los objetivos propuestos quedan entre 1.800 y 2.800 kcal. Se esperan 14 días entre cambios y se suspenden propuestas al alcanzar el peso objetivo en la media de siete días. Cada cambio requiere pulsar **Confirmar** y se registra con fecha de efecto.
- Los pasos y los minutos se leen de las integraciones ya mezcladas por Boyle. Si hay al menos cinco días con pasos y recuperación favorable, se propone aumentar la media observada en unos 500 pasos hacia el objetivo del perfil. Los huecos quedan sin dato. La actividad registrada no se suma al cálculo de gasto cuando ya está reflejada en el peso y la ingesta.
- Para seguir la fuerza se comparan marcas a las mismas repeticiones del mismo ejercicio en dos periodos consecutivos de 14 días. Se usan sesiones completadas y la carga máxima comparable registrada. El indicador sigue el rendimiento y la frecuencia de fuerza. La app no mide masa muscular a partir de esas marcas.
- Boyle Recovery aporta la señal del día y la valoración lumbar existentes. La evaluación del Recovery por fecha conserva la lógica de turnos y el registro manual de sensaciones.

## Arquitectura y almacenamiento

Boyle es una aplicación estática con un núcleo en `index.html`, Chart.js ya integrado y Firebase Auth/Firestore. El módulo añade `body-composition.js` y utiliza Nutrición como su entrada. Peso, entrenamientos, wearables y Recovery se consumen mediante sus funciones existentes. Se reutiliza el registro por alimentos como fuente opcional y continúa accesible en un desplegable.

Las escrituras usan la ruta autenticada existente `usuarios_v2/{uid}` y se limitan a `bodyCompositionV1.profile`, `bodyCompositionV1.days.<fecha>` y `bodyCompositionV1.targets.<fecha>`. Se usa una transacción con mezcla y verificación de revisión para evitar sobrescrituras entre dispositivos. No hay nuevas credenciales, rutas públicas, migraciones de históricos ni cambios de reglas. La primera lectura requiere confirmación del servidor antes de habilitar guardado. Una escritura fallida deja los datos en el formulario para reintentar. El mapa comparte el límite de tamaño del documento Firestore existente. Si el volumen crece de forma importante, deberá revisarse la separación por documentos con sus propias reglas antes de migrar. Las exportaciones antiguas de Boyle no incluyen el nuevo mapa.

## Referencias

- [MacroFactor: registros parciales y estimación de gasto](https://help.macrofactorapp.com/en/articles/241-what-is-partial-logging). Referencia conceptual para vincular registros completos y tendencia de peso.
- [Hall y colaboradores, Lancet, 2011](https://pubmed.ncbi.nlm.nih.gov/21872751/). Los modelos dinámicos explican las limitaciones de los coeficientes energéticos constantes.
- [Firebase: operaciones atómicas y transacciones](https://firebase.google.com/docs/firestore/manage-data/transactions).


## Energy Balance 1.0

Los importadores privados consultan total-calories de Fitbit y totalKilocalories y activeKilocalories de Garmin. El panel lee cada fuente por separado. No combina el total de una con la actividad de la otra. La diferencia entre total y activas de Garmin solo se dibuja si ambos valores son válidos y compatibles. No equivale a una medición de metabolismo basal. La información disponible no identifica por separado el gasto cotidiano ni el efecto térmico de la comida.

El balance usa el gasto adaptativo medio que ya estima Boyle para cada fecha y la ingesta confirmada en Body Composition. Cada fecha histórica usa las observaciones disponibles hasta ese día. Los saldos positivos representan déficit. Los acumulados suman solo días cerrados con ambas cifras y señalan la cobertura. Los huecos no cuentan como ceros. El día en curso muestra un balance provisional si se ha confirmado la ingesta.

Para validar la aritmética se ejecuta `node tests/energy.cjs`. Las pruebas del emulador cubren sesiones duplicadas, el objetivo nutricional, el calendario y la selección de periodos.
