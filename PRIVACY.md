# Privacidad de Z-Hockey OS

- Este código se publica en internet. No guardar pedidos, nombres, talles, precios acordados, teléfonos, datos de pago ni backups reales en el repositorio, ni siquiera en migraciones o pruebas.
- Los datos operativos quedan en el navegador de la usuaria. Mantener la misma URL y la clave de almacenamiento. Las copias se exportan y guardan en privado, no en Git.
- Probar con datos inventados. Antes de cambiar la huella de un archivo, revisar el diff completo para asegurar que contiene sólo código y ejemplos ficticios. No regenerar huellas automáticamente al publicar.
- El control falla si aparecen archivos no autorizados o cambia un archivo público sin que se actualice conscientemente su huella. Si el despliegue todavía publica desde la raíz, en Render configurar Build Command: `node tools/check-public.mjs --build`, y Publish Directory: `dist`. En GitHub, exigir el control de privacidad antes de integrar cambios cuando el plan lo permita.
- No restaurar una versión que contenga datos operativos. Si se detecta una exposición, corregir el sitio publicado y restringir también el historial del repositorio.
