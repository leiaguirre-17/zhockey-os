# Privacidad de Z-Hockey OS y Leila OS

- Los dos sitios publican código. No agregar pedidos, nombres, teléfonos, datos de pago, respaldos personales ni datos operativos, ni siquiera como ejemplos, migraciones o datos de prueba.
- Los registros se guardan en el navegador. No cambiar los dominios ni las claves de almacenamiento; exportar copias solamente a un destino privado.
- `node tools/check-public.mjs --build` revisa los archivos rastreados y sus hashes. Si se cambia un archivo público, revisar el diff completo para verificar que no incluya datos reales antes de actualizar su hash. No regenerar hashes automáticamente al publicar.
- En Render, configurar ese mismo comando en ambos servicios. Z-Hockey OS publica únicamente `dist/zhockey`; Leila OS publica únicamente `dist/leila`. Ambos ejecutan el comando desde la raíz del repositorio.
- Exigir el control de privacidad antes de integrar cambios donde lo permita el plan. Si se detecta otra exposición, corregir la versión en vivo y restringir las copias históricas por separado.
