# Entreno V106 beta.1 — Trail visual (29/12/2026)

Base: Entreno V105 (19d6b0364a1e42f7d9859f8498b4fe07c75ceb2a). No publicada. El flujo de vinculación Garmin, calendario, recuperación y almacenamiento privado de V105 se conserva.

## Pantalla
- **A · Trabajo completo:** distancia, tiempo real de cada vuelta activa registrada, ascenso, FC media/máxima, potencia estimada, cadencia de carrera (pasos/min, a partir de strides/min), y tiempo de la recuperación contigua. Si hay 60 s de recuperación continua, muestra FC al final y a los 60 s, sin inventar el valor faltante. Barras seleccionables y detalle por serie.
- **B · Tramo fijo:** tiempo, FC y potencia exclusivamente sobre las puertas comparables, no sobre todo el intervalo.
- **C · Evolución:** gráfico por fecha para tiempo, FC y potencia; diferencia frente a referencia y mensaje razonado, no una nota clínica ni un permiso para progresar.
- Datos privados de hoy y ejemplo de cinco fechas ficticias se muestran por separado en una entrega local; el archivo privado no se incluye en el repositorio. La web real solo leerá los informes de Firebase.

## Criterios orientativos de evolución
1. Misma referencia geográfica y longitud de tramo, mismo tipo de actividad y número de pasadas, duración de trabajo registrada y uniforme con tolerancia provisional de ±2 s. Dos actividades el mismo día se omiten del veredicto; no se elige la mejor. Se exige al menos 80% de muestras para cada métrica usada.
2. Mediana por sesión; tres a cinco fechas comparables anteriores definen la referencia. Se necesitan dos fechas nuevas coherentes antes de etiquetar un cambio. Menos de cinco fechas: referencia en construcción. Las métricas sin detalles se muestran aparte como descriptivas.
3. Márgenes: máximo entre 1.4826×MAD de la referencia y un mínimo técnico provisional (1 s de tiempo, 3 lpm y 10 W estimados). No son puntos de corte validados; deben calibrarse con datos propios. La FC en intervalos cortos puede retrasarse; la potencia del reloj es estimada. Terreno, temperatura, sensaciones y modo de caminar/correr deben ser parecidos en las comparaciones.
4. Dos sesiones más rápidas sin mayor esfuerzo claro: posible mejora. Mismo tiempo con menor FC y sin más potencia: posible eficiencia. Más rápido con mayor esfuerzo: no inferimos mejora. Dos sesiones más lentas sin menor esfuerzo: revisar contexto. Si los resultados discrepan, sin conclusión. No se modifica la recomendación de Recovery ni microciclos.

## Compatibilidad y privacidad
El informe mantiene esquema 1 y añade details_version=2 y full_laps por actividad. Al sincronizar la ventana reciente (cuatro días), una actividad existente sin detalle se enriquece sin cambiar sus tiempos de tramo ni referenciar de nuevo el GPS. Si falla la descarga no se sobrescribe. No se guarda FIT, ruta completa, ni muestras de FC originales. Los cambios solo se aplicarán tras autorización de producción. Las dos rutas de Firestore e IAM quedan intactas.

## Validación
Pruebas sintéticas de compatibilidad, enriquecimiento idempotente, recuperación/ausencias, tendencia y manejo de fechas/duplicados. El FIT proporcionado se procesa localmente; el historial y la referencia real de V105 no se tocan. Los márgenes deben reevaluarse al disponer de varios entrenamientos reales.
