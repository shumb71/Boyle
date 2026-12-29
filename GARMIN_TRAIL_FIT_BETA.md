# Entreno PRO · Garmin Trail FIT beta.1 (29/12/2026)

Rama de desarrollo, no desplegar en producción sin autorización y revisión de reglas.
Base: 545626869cb6ede5615c5131a1eb12cccae75874.

## Alcance
- La prueba previa de descarga original confirmó el acceso con la conexión existente.
- Decodificación mediante Garmin FIT SDK 21.223.0, verificación CRC, datos en memoria.
- Detecta repeticiones ascendentes dentro de vueltas activas registradas, 10–180 s, al menos 3 m de ascenso. No inventa vueltas ni divide automáticamente una actividad sin marcadores.
- Repite la medición entre dos puertas fijas (60 m si la geometría lo permite); exige dirección, continuidad, al menos cinco muestras interiores y tolerancia provisional de 12 m. Una referencia nueva exige dos coincidencias. Una coincidencia ambigua no se asigna.
- El informe compara tiempo, FC y potencia en el tramo común y conserva el historial por actividad. Los tiempos se interpolan entre muestras; el GPS y la altitud no son medidas topográficas ni cronometraje certificado.
- La vista de Programa → Trail tiene una consulta privada y un ejemplo ficticio. No modifica sesiones completadas, microciclos ni recuperación. La vinculación con la sesión planificada/exclusiones queda pendiente (debe requerir consentimiento explícito, evitar duplicados Garmin/Fitbit y permitir deshacer).
- No conserva FIT ni recorridos completos. Guarda una referencia geográfica compacta de la cuesta en un documento separado y los informes sin coordenadas.

## Puerta de seguridad (pendiente antes de habilitar)
El sincronizador actual conserva sus pasos. El paso nuevo es opcional, con dos variables explícitas de repositorio desactivadas por defecto: BOYLE_TRAIL_FIT_ENABLED y BOYLE_TRAIL_FIT_RULES_VERIFIED. No activar todavía. No se toca la regla ni el estado de Firebase real desde esta rama.

Validar las reglas de Firestore **realmente desplegadas** antes de publicar:
- usuarios_v2/{uid}/sensores/garmin_fit_ref: el cliente no debe poder leer ni escribir (solo servicio servidor autorizado).
- usuarios_v2/{uid}/sensores/garmin_fit_report: lectura solo por el uid autenticado que corresponde; cliente no escribe.
- Comprobar peticiones sin sesión, otro uid y uid propio; las reglas coincidentes se combinan con OR, por lo que un deny puntual NO anula una regla comodín permisiva existente.
- Reutilizar la identidad del sincronizador de Garmin solo tras confirmar permisos en las nuevas rutas. No introducir credenciales en archivos.
- Probar desde emulador/cuenta ficticia que la actualización de los dos documentos es atómica, no sobreescribe informes existentes, y mantiene el histórico y sincronizaciones normales. Validar que la copia de seguridad no incluye accidentalmente los nodos de referencia.

La versión beta crea/actualiza ambos documentos de forma atómica con precondiciones y limita tamaño; no borra el historial ni sube nada a GitHub.
Reintenta descargas fallidas durante la ventana reciente de cuatro días; no hace una importación masiva del histórico. Límite ocho actividades por ejecución y 40 referencias; si se alcanza capacidad, se debe revisar migración a documentos por actividad. Las preferencias de exclusión y la asignación al entrenamiento aún no están integradas.
La comparación no sustituye evaluación de esfuerzo ni autoriza entrenar.

## Pruebas
- python -m unittest discover -s tests -p garmin_trail_fit_test.py
- workflow de rama: prueba sintética + una actividad de carrera descargada y procesada en memoria; los logs solo indican estado, no identificación ni datos.
- La validez entre fechas reales queda pendiente de una segunda salida comparable.
- El visor ficticio no conecta a Firebase. No ejecutar el index de la rama con historial real sin la revisión de permisos y guardado.
