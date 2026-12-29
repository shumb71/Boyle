# Entreno PRO · Garmin Trail FIT V105 (29/12/2026)

Publicación V105 autorizada por el propietario el 29/12/2026. V104 se reserva para la evaluación funcional que está en una rama independiente.
Base: 545626869cb6ede5615c5131a1eb12cccae75874.

## Alcance
- La prueba previa de descarga original confirmó el acceso con la conexión existente.
- Decodificación mediante Garmin FIT SDK 21.223.0, verificación CRC, datos en memoria.
- Detecta repeticiones ascendentes dentro de vueltas activas registradas, 10–180 s, al menos 3 m de ascenso. No inventa vueltas ni divide automáticamente una actividad sin marcadores.
- Repite la medición entre dos puertas fijas (60 m si la geometría lo permite); exige dirección, continuidad, al menos cinco muestras interiores y tolerancia provisional de 12 m. Una referencia nueva exige dos coincidencias. Una coincidencia ambigua no se asigna.
- El informe compara tiempo, FC y potencia en el tramo común y conserva el historial por actividad. Los tiempos se interpolan entre muestras; el GPS y la altitud no son medidas topográficas ni cronometraje certificado.
- La vista de Programa → Trail tiene consulta privada y planificación de fecha. El ejemplo ficticio queda en el fichero de demostración. Hoy/Calendario muestran candidatas Garmin confirmadas después de las dos sincronizaciones; respeta exclusiones y duplicados, permite elegir completa/parcial, rechazar y deshacer. El vínculo vive en trailGarminPlanV1 del documento privado del propietario; la transacción protege contra dobles asignaciones. No se toca el historial local existente ni se avanza automáticamente de microciclo. El completado confirmado aparece en Programa y Entreno principal; el visor Trail independiente todavía conserva su estado local anterior.
- No conserva FIT ni recorridos completos. Guarda una referencia geográfica compacta de la cuesta en un documento separado y los informes sin coordenadas.

## Puerta de seguridad (pendiente antes de habilitar)
El sincronizador actual conserva sus pasos. Tras la revisión de las reglas y la preparación de ambos documentos por el propietario, el paso FIT se habilita en main con BOYLE_TRAIL_FIT_ENABLED y BOYLE_TRAIL_FIT_RULES_VERIFIED verdaderos. Es opcional y no impide la sincronización normal si falla. Los documentos se verificaron contra lecturas anónimas (HTTP 403). La lectura del informe con su usuario real y la persistencia se deben comprobar durante la publicación; no se ampliaron permisos IAM.

Validar las reglas de Firestore **realmente desplegadas** antes de publicar:
- usuarios_v2/{uid}/sensores/garmin_fit_ref: el cliente no debe poder leer ni escribir (solo servicio servidor autorizado).
- usuarios_v2/{uid}/sensores/garmin_fit_report: lectura solo por el uid autenticado que corresponde; cliente no escribe.
- Comprobar peticiones sin sesión, otro uid y uid propio; las reglas coincidentes se combinan con OR, por lo que un deny puntual NO anula una regla comodín permisiva existente.
- Reutilizar la identidad del sincronizador de Garmin solo tras confirmar permisos en las nuevas rutas. No introducir credenciales en archivos.
- Probar desde emulador/cuenta ficticia que la actualización de los dos documentos es atómica, no sobreescribe informes existentes, y mantiene el histórico y sincronizaciones normales. Validar que la copia de seguridad no incluye accidentalmente los nodos de referencia.

El rol BoyleSensorSync anterior se limitó a leer y actualizar documentos existentes, no a crearlos. No ampliar permisos. El propietario debe crear una sola vez (tras verificar reglas) los documentos garmin_fit_ref y garmin_fit_report, campo string payload respectivamente con JSON {\"schema\":1,\"segments\":[]} y {\"schema\":1,\"activities\":{}}. Si falta uno, el importador se detiene antes de escribir. Actualiza ambos documentos de forma atómica con precondiciones y límite de tamaño; no borra historial ni sube datos a GitHub.
Reintenta descargas fallidas durante la ventana reciente de cuatro días; no hace una importación masiva del histórico. Límite ocho actividades por ejecución y 40 referencias; si se alcanza capacidad, se debe revisar migración a documentos por actividad. Las preferencias de exclusión se respetan en la vinculación al plan; la vista analítica de FIT no modifica el cómputo de calorías ni de carga.
La comparación no sustituye evaluación de esfuerzo ni autoriza entrenar.

## Pruebas
- python -m unittest discover -s tests -p garmin_trail_fit_test.py
- La prueba real anterior descargó y reconoció ocho pasadas (run 52535836270); las pruebas actuales son solo sintéticas para no repetir accesos personales. node tests/trail-garmin-link.cjs verifica fechas, parciales, deduplicación, deshacer y no avance.
- La validez entre fechas reales queda pendiente de una segunda salida comparable.
- El visor ficticio no conecta a Firebase. Al publicar, comprobar que el navegador muestra V105, que el usuario puede leer el informe y que no se ha modificado su historial.
