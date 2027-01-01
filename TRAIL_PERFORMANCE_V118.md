# Entreno PRO · V118 — pantalla de rendimiento
Base: V117 publicada, 973486b9964fe500fb85cab050f6d445e5b7aa56. Solicitado y aprobado para publicar el 01/01/2027; V117 respaldada.

- Programa → Trail: botón Perfil de rendimiento abre una pantalla propia dentro de la aplicación autenticada, sin desplegar las siete pestañas dentro de Programa ni abrir otro navegador.
- Botón Volver a Trail devuelve al lugar de origen, mantiene desplegado Trail y restaura foco y desplazamiento. Selector, pestaña y entradas del simulador se conservan en la sesión.
- Pantalla móvil completa; en escritorio hasta 980 px solo en Perfil. El resto de la app conserva su tamaño.
- Al salir se detiene el sondeo de Garmin y se invalidan respuestas pendientes; al volver, reutiliza la caché válida y reanuda el sondeo. Cambio de cuenta conserva la protección anterior.
- No se cambia el motor, cálculos, almacenamiento ni lógica del histórico Garmin. Ningún acceso real desde pruebas. Versiones coherentes en HTML, manifiesto y caché.
- Pruebas: navegación desde control real V118, retorno/foco, pestaña y formulario conservados, ausencia de lectura fuera de la vista, cancelación tardía, reentrada, móvil 320 y 390 y escritorio 1280. Regresiones completas y emulador de permisos se ejecutan en CI.
