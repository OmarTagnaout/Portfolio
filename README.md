# Portfolio · Omar Tagnaout Serrano

Portfolio personal de desarrollador web. Hecho a mano con **HTML, CSS y JavaScript**, sin frameworks ni dependencias.

**Web:** [PENDIENTE] https://omartagnaout.github.io/

## Qué tiene
- Página única con presentación, proyectos, tecnologías, sobre mí y contacto.
- Diseño responsive y accesible: navegación con teclado, foco visible, contraste AA y textos alternativos.
- **Modo inspector:** pulsa `I` (o el botón `</>`) para ver la web por dentro, con la explicación de cómo está hecha cada parte.
- Sin peticiones a servidores externos: la fuente va alojada en el propio proyecto.

## Verlo en local
```bash
npm start
```

Abre http://localhost:3000. No hace falta `npm install`: el script usa `npx` para descargar
[serve](https://www.npmjs.com/package/serve) la primera vez. El `package.json` solo sirve para verla
en local; GitHub Pages no lo usa.

También vale abrir `index.html` con doble clic o con la extensión "Live Server" de VS Code.

## Estructura
```
index.html        Página principal
404.html          Página de error
css/styles.css    Estilos, organizados por bloques
js/main.js        Menú, enlace activo, copiar email
js/inspector.js   Modo inspector
assets/           Imágenes, fuente, favicon y CV
```
