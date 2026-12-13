# Recovery 2.0 · beta 1

## Diagnóstico y prioridades

Base 7f5ecee, vEXT_077. El HTML servido coincidía con el repositorio. Reproducción inicial con el motor original, historial de Fitbit, sin valoraciones, sesiones privadas ni ajuste laboral. La variable de fuente por día admitía contaminación de Garmin y la fusión conservaba campos ausentes. El cálculo de sueño daba un 70 % a la última fecha. La evaluación mezclaba sensaciones y fisiología. Las ponderaciones de carga y turno no tenían valor. El importador escribía solo el último episodio procesado por fecha y no consultaba el tiempo en zonas. La actividad de intensidad y los minutos ponderados son magnitudes distintas de los minutos reales.

1. Integridad. La vista usa instantáneas de cada proveedor en memoria tras autenticación. No puntúa la caché mixta restaurada desde Firestore, el almacenamiento local o la importación manual. Se mantiene la caché de compatibilidad para el resto de Boyle. Revisar por separado los informes antiguos, Sheets y sus exportaciones antes de extender esta garantía a toda la aplicación.
2. Cálculo y presentación. Exigir cobertura, mostrar incertidumbre y preservar las decisiones del usuario. Aceptación técnica con pruebas locales y revisión móvil.
3. Integración real pendiente. Contrastar dos dispositivos, zona horaria, sueño tras noche, siestas, zonas, persistencia, conflictos y latencia. Verificar los dos recolectores en entorno aislado con los permisos del titular. Las tareas tienen cron diario y disparo manual. El sondeo de cinco minutos solo vuelve a leer los archivos.
4. Calibrar de forma prospectiva. Recoger valoración previa, turno, sesión realizada, RPE global posterior y tolerancia al día siguiente. Comparar por nivel con cobertura y tamaño muestral, reservar un periodo posterior independiente y no ajustar con una sola jornada. Sin validación clínica ni predicción de lesión.
5. Antes de publicar, revisar cambios concurrentes, renovar copia, reconciliar las últimas sincronizaciones, comprobar los datos privados y pedir autorización. La privacidad se aborda por separado según la prioridad elegida. No fusionar JSON históricos de la rama sobre versiones recientes.

## Contrato de datos

- El valor es del día consultado. El histórico se recalcula con el objetivo local actual y datos disponibles ahora. No representa una captura de lo que se conocía entonces. El día se asigna al despertar con offset del proveedor o Europe/Madrid. Navegar con el dispositivo en hora peninsular para la comparación. Viajes y cambios de fecha con la pantalla suspendida requieren prueba.
- VFC en ms, pulso en lpm, sueño y zonas en min, pasos y peso en kg son de Fitbit. El origen anterior al corte de archivo se muestra como histórico. La atribución exacta al modelo físico depende de la API. Sin hora individual, se marca parcial. El sello de importación no es la hora de medición. En esquema 2, un campo actual ausente en el último intento queda sin verificar. Si el sello supera 24 horas, es futuro en más de cinco minutos o falla la descarga no hay puntuación actual. No se imputan ceros en Recovery. Los límites de formato se enumeran en recovery2.js y no son umbrales de entrenamiento.
- La sincronización de sueño agrupa fases dormidas y une solapamientos por fecha. No reconstruye episodios perdidos en el histórico. La opción BOYLE_PRIVATE_SENSOR_OUTPUT se reserva a salidas aisladas, nunca se debe habilitar en el flujo público. Añade tramos para consultar minutos observados en 24 y 72 h y el inicio de Garmin para comparar actividades. No hay tramos completos en la rama de referencia. Los cálculos de puntuación utilizan días civiles. La variabilidad de duración no mide regularidad de horarios.
- Zonas mediante dailyRollUp de time-in-heart-rate-zone, familia google-wearables, en segundos convertidos a minutos. Se exigen las tres zonas para sumar el día. Verificar respuesta y permisos en vivo. Referencia https://developers.google.com/health/data-types
- Los ID repetidos dentro de un proveedor se agrupan. Entre proveedores se prioriza Garmin con categoría coincidente, duración dentro del máximo de tres minutos y 20 %, e inicio dentro del mínimo de cinco minutos y 20 %. Se empareja una vez. Sin hora, los casos parecidos quedan dudosos y el total conservador puede infravalorar actividad. El día de fuerza cuenta una vez. Las series con repeticiones, distancia o tiempo se cuentan como registradas. Efectiva y RIR requieren datos explícitos, sin deducirlos de pesos o RPE. La interfaz previa no los registra de forma sistemática. Carga interna en unidades arbitrarias = minutos de sesión Boyle por RPE global 1–10. Los acumulados incluyen la fecha seleccionada. No se calcula riesgo mediante ratios de carga.
- Las valoraciones conservan la cola por usuario y transacción por fecha de usuarios_v2. La última marca de tiempo prevalece. No cambiar las reglas desde esta beta. El objetivo local de sueño y la elección de descanso por pestaña no se sincronizan. Body Composition recibe nivel y lumbar por la interfaz existente, sin cambio automático de calorías.

## Fórmula experimental propia

La referencia de cada variable excluye el día evaluado. Se calcula media, mediana y desviación poblacional. Para VFC se usa logaritmo natural antes de la mediana y la desviación absoluta mediana (MAD). Z robusta = (valor − mediana) / máximo(1,4826 × MAD, suelo), limitada a ±3. Suelo de 0,05 en logaritmo de VFC y 1 lpm para pulso. Mínimo 14 observaciones de cada una en los 28 días anteriores. Tendencia semanal = media de siete días menos la de los siete precedentes con cuatro lecturas por bloque.

- Componentes acotados de 0 a 100. VFC = 75 + 18 Z. Pulso = 75 − 15 Z.
- T es el objetivo de sueño, inicialmente 450 minutos. D es la suma de máximos entre cero y T menos el sueño de cada fecha. Sueño = 100 × (1 − 0,35 D1/T − 0,65 D3/(3T)). Se requieren las tres fechas. D7 observado es un mínimo si faltan fechas.
- Fisiología = redondeo de 40 % VFC + 20 % pulso + 40 % sueño. Sin valoración se calcula únicamente fisiología.
- Sensaciones = 100 × (1 − (fatiga + estrés + 5 − energía)/14). Disponibilidad = redondeo de 75 % fisiología + 25 % sensaciones menos ajustes. Restar 3 tras noche o 6 tras noches consecutivas solo si D3 es cero. El indicador heredado compara RPE medio de las dos últimas sesiones con al menos tres anteriores en seis semanas. Restar 4 al aumentar al menos 0,7 o 8 al aumentar 1,2. Los registros de series pueden contener valores preseleccionados.
- Techo 74 si D3 alcanza medio objetivo, D7 alcanza un objetivo, tras noche, señal RPE, energía ≤2, estrés o fatiga ≥3. Techo 49 si se duerme menos del 60 % del objetivo, D3 alcanza un objetivo, fatiga ≥4 o estrés 5. Niveles bajo <50, moderado 50–74 y habitual ≥75. Dolor 1–2 limita a moderado y 3–5 aplaza fuerza. Sin valoración no se pauta fuerza. Siempre se aplazan saltos en la beta. Los ajustes se muestran como indicaciones y no reescriben series ni historial.
- Confianza insuficiente sin fisiología. Baja sin valoración, menos de seis fechas de sueño, turno desconocido, Garmin ausente o desactualizado o actividad incierta del día. Alta solo para hoy con las tres métricas válidas con sello y 24 o más lecturas previas de cada una. Media en el resto. La confianza baja impide recomendar sesión habitual.

## Comprobación reproducible

Desde la raíz, con Node, Python, requests, Playwright y Chromium.

```sh
node tests/recovery.cjs
node tests/recovery.cjs --history
python -m unittest discover tests
python tests/browser.py
python tests/demo.py
```

La prueba retrospectiva se refiere a los JSON del commit base. Ejecutar localmente y no publicar salidas personales. La prueba de navegador bloquea red externa y simula Firestore. CHROME admite una ruta alternativa. La demo es autónoma y solo contiene casos inventados.

En Android o Windows abrir Recovery-demo.html en Chrome. Comparar descanso habitual, sueño acumulado, dolor lumbar y datos ausentes. Abrir Evolución, elegir 28 días, retroceder y regresar a Hoy. En la app integrada comprobar después el guardado con dos sesiones Google del titular, sin usar datos de prueba en producción. Verificar el RPE tras una sesión real y contrastar el día siguiente. Los cambios de cuenta, sin conexión, dos ediciones simultáneas y retorno de red necesitan validación en dispositivos reales.
