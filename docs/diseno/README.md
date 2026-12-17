# Propuestas de rediseño de MuscleLab

Lienzo con las 49 maquetas (privado): https://claude.ai/artifact/X6i4TH2W4oErPAWLMqqy5R

| | A · Tiza | B · Pista | C · Calibre |
|---|---|---|---|
| Idea | Diario de entreno: contar a palitos | Pista de atletismo: bloques y barras | Instrumento de medición |
| Fuentes (Fontshare) | Clash Grotesk + General Sans | Cabinet Grotesk + Satoshi | Switzer |
| Color | Tinta, papel, amarillo | Azul, naranja actual, gris | Grafito, mineral, naranja señal |
| Fuerte en | Calma y personalidad | Uso con una mano entre series | Datos y análisis |
| Coste de implementación estimado | Medio | Medio | Alto (mapa muscular) |

Cada dirección incluye identidad, Hoy, Sesión activa, Progreso y Hoy en escritorio.

## Mezclas de A y C

| | D · Pulso | E · Magnesio |
|---|---|---|
| Idea | Tiza con la medición de Calibre | Cuaderno de laboratorio nocturno |
| Tema | Claro | Oscuro |
| Fuentes | Clash Grotesk + General Sans | Switzer |
| Rasgo propio | Mapa del cuerpo en Hoy y series en palitos | Palitos como dato, reglas y semana en filas |

## Con concepto propio

| | F · Recibo | G · Cartel |
|---|---|---|
| Idea | Cada entreno es un ticket térmico | Tú contra tu marca anterior |
| Fuentes | Array + General Sans | Tanker + Switzer |
| Rasgo propio | Tickets, sellos de récord y código de barras semanal | Marcador "vs", asaltos, campana y tabla de marcas |
| Riesgo | El código de barras se lee peor que una gráfica | Muy intenso para pantallas con muchos datos |

## H · Balance (propuesta de producto)

Cabinet Grotesk + General Sans. Verde pino, lima y un color fijo por macro. Parte de problemas concretos:

- En móvil, Comida está dentro de Perfil: pasa a la barra inferior.
- Hoy junta rutina y calorías.
- Registro de comida con recientes y favoritas antes que campos a mano.
- El RPE se pregunta en palabras.
- El primer día guía en vez de mostrar ceros.

Pantallas: identidad, criterios UX, Hoy, Sesión, Comida, Registrar comida, Progreso, Primer día y escritorio.

H necesita además: objetivos por macro, comidas por momento del día, recientes y favoritas, sugerencias (revisadas por un profesional de nutrición) y guardado local de la sesión.

## I · Estación (D + E, con los colores de D)

Clash Grotesk + General Sans. De D: color, formas redondas, dial y plan en puntos. De E: semana en filas, palitos y gráfica de líneas.
La ilustración (`grafica-estacion.svg`) sustituye al muñeco: barra de dominadas, anillas, barra con discos, mancuerna y pesa rusa, con las series separadas en calistenia y gym.

## En las maquetas y aún no en la app
- Plan contra hecho (adherencia)
- Mejor racha, marcas de la vez anterior y duración estimada de rutina
- Comparación en vivo con la sesión anterior y sellos o cinturones de récord (F y G)
- Mapa de carga por grupo muscular (C y D)

Los datos mostrados son de ejemplo. Falta diseñar Login, Comida, Perfil, Coach, Usuarios y la variante oscura o clara de cada dirección (E ya es oscura).

## Carpetas
- `logos/` SVG de cada propuesta
- `iconos/` 8 iconos base en SVG (cada propuesta ajusta grosor y remate)
- `maquetas/` capturas PNG
- `lamina-identidad.png` y `filosofia-visual.md`

**Para implementar I:** ver [traspaso/README.md](traspaso/README.md).
