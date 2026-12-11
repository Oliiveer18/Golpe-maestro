# Golpe Maestro

Atracos cooperativos (1 o 2 jugadores) en 3D, pensado para móvil. Motor visual y soldado con huesos tomados de Costa Muerta (three 0.160).

## Compilar

```bash
npm ci
npm run build   # genera index.html (autocontenido)
```

`index.html` es la versión jugable. Para jugar online con un amigo súbelo a GitHub Pages (Settings > Pages > rama main, carpeta raíz).

## Estructura

| Ruta | Contenido |
|---|---|
| `src/` | Soldado con esqueleto y utilidades de Costa Muerta |
| `game/b_core.js`, `c_sim.js` | Datos del mapa y simulación (sin dibujo) |
| `game/d_render.js` | Dibujo 3D: tienda, calle, personajes, luces |
| `game/e_main.js`, `a_head.html` | Controles, red PeerJS, interfaz |
| `test/` | Pruebas con Playwright |

## Estado

Fase 1: tienda con soldados de Costa Muerta. Joyería y banco, pendientes.

## Controles (como KK)

| | Táctil | Mando PS5 | PC |
|---|---|---|---|
| Mover | Stick izquierdo (inclinación suave = sigilo) | Stick izquierdo | WASD (Shift = sigilo) |
| Apuntar | Stick derecho flotante | Stick derecho | Ratón |
| Disparar | Empujar el stick derecho al borde, o botón 🔫 | R2 / R1 | Clic / Espacio |
| Al suelo | Botón 📢 | ○ / □ | Q |
| Acciones (botín, taladro, puertas) | Automáticas al acercarte | ✕ | E |
