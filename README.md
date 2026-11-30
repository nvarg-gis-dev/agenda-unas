# Agenda Uñas · demo

Prototipo **PWA** de agenda y gestión para manicuristas en Panamá: independientes y salones.
Sirve para enseñarles algo que funciona antes de construir el producto real y validar la idea.

> Es un demo: no tiene servidor, los datos son de ejemplo y se guardan solo en el navegador (localStorage).

## Qué hace

**Para la manicurista** (`/#/app/...`)
- **Agenda**: vista de día y semana. Cada servicio bloquea su duración y muestra los huecos libres para agendar.
- **Modo independiente / salón**: en modo salón la agenda va por manicurista y hay comisiones en Finanzas.
- **Nueva cita**: solo sugiere horarios donde alcanza el tiempo del servicio y avisa si hay choques.
- **Clientas**: ficha con alergias, forma, largo, notas, diseños y fotos, historial, gasto y la fecha sugerida para el relleno.
- **Avisos**: mensajes de WhatsApp ya armados para pedir abono, confirmar las citas de mañana, recordar rellenos y escribir a clientas inactivas. También lista los comprobantes de Yappy por verificar.
- **Finanzas**: neto, ingresos por semana, servicios que dejan más, gastos de material, dinero perdido por no-shows vs. abonos cobrados.
- **Ajustes**: horario, Yappy, plantillas de mensajes, link de reservas, equipo y comisiones.

**Para la clienta** (`/#/r/coral-nails`)
- Página de reservas para la bio de Instagram: trabajos, servicios y precios, horarios libres reales, abono por Yappy con comprobante y aviso por WhatsApp.

La reserva de la clienta aparece al instante en el panel de la manicurista, porque ambos lados comparten el mismo navegador. Así se puede mostrar el flujo completo en un solo celular.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173/agenda-unas/
npm run build      # genera dist/
npm run preview
npm run typecheck
node scripts/icons.mjs   # regenera los íconos PNG desde public/icon.svg
```

Stack: Vite + React + TypeScript + Tailwind CSS v4 + Zustand (persist) + date-fns + vite-plugin-pwa.

- El nombre de la marca está en `src/config.ts`.
- Los datos de ejemplo están en `src/data/seed.ts`. Si el demo se abre otro día, las fechas se recorren para que "hoy" siempre tenga citas.
- Los WhatsApp de las clientas de ejemplo **no** van a su número, porque podría ser de alguien real: WhatsApp se abre para escoger el contacto. Las clientas que crees con un número real sí reciben el mensaje directo.

## Publicar en GitHub Pages

1. Crea un repo llamado `agenda-unas`. Si usas otro nombre, cambia `BASE` en `vite.config.ts`.
2. `git remote add origin https://github.com/<usuario>/agenda-unas.git && git push -u origin main`
3. En GitHub, ve a **Settings → Pages → Source: GitHub Actions**.
4. Cada push a `main` publica en `https://<usuario>.github.io/agenda-unas/`.

En el celular: abre el link → menú del navegador → **"Agregar a pantalla de inicio"**.

## Siguiente fase (si se valida)

- Backend y cuentas reales, por ejemplo Supabase o Firebase, con datos en varios dispositivos.
- Integración formal con Yappy (botón de pago) y con la API de WhatsApp Business para recordatorios automáticos.
- Recordatorios automáticos 24 h antes, lista de espera, política de cancelación configurable.
- Suscripción mensual (precio objetivo a validar: $10–15).

Guion para las entrevistas: [`docs/guion-entrevista.md`](docs/guion-entrevista.md)
