# MuscleLab — Visión y estado del producto

Documento de producto (no técnico). Sirve para alinear objetivos, priorizar mejoras y recordar qué ya cumple la app.

**Idioma de la app:** español  
**Enfoque:** móvil primero, también usable en escritorio  
**Uso previsto:** tracker personal / grupo pequeño de prueba  

---

## Para qué existe

MuscleLab ayuda a alguien que entrena **calistenia, gym o ambos** a:

1. Registrar entrenamientos de forma rápida y clara  
2. Ver si hay **progreso real** (historial, rachas, volumen, marcas)  
3. Llevar un control ligero de **comida** (calorías y macros)  
4. Registrar **medidas corporales** básicas (peso, % grasa, perímetros)  
5. Tener un espacio futuro de **asistencia deportiva** (Coach), aún no activo  

No pretende sustituir consejo médico ni nutricional profesional.

---

## Quién lo usa

| Rol | Qué puede hacer |
|-----|-----------------|
| Atleta / usuario | Entrar, entrenar, ver progreso, comida, perfil |
| Administrador | Dar de alta y gestionar cuentas (no hay registro público) |

El acceso es solo con cuenta autorizada.

---

## Qué ya está listo

### Experiencia general
- App usable en el celular con menú inferior (Hoy, Entrenar, Progreso, Perfil)  
- En escritorio, menú lateral con más secciones  
- Tema oscuro propio de la marca  
- Login por usuario (sin alta libre)

### Hoy
- Resumen del día  
- Acceso rápido a empezar a entrenar  
- Indicadores básicos (sesiones de la semana, racha, grasa corporal, comida)

### Entrenar (núcleo del producto)
- Empezar sesión vacía o desde una rutina  
- Catálogo de ejercicios (calistenia, gym, core, cardio)  
- Favoritos de ejercicios  
- Series con repeticiones, peso, tiempo y RPE  
- Completar series y temporizador de descanso (con tiempos predefinidos)  
- Reloj de sesión (se puede ocultar)  
- Guardar / actualizar / eliminar rutinas  
- Calendario semanal: asignar una rutina a cada día  
- Oferta de “rutina del día” al abrir Entrenar  
- Al terminar, la sesión queda guardada y se puede ver el detalle  

### Progreso
- Historial de sesiones  
- Detalle de cada entrenamiento  
- Vista orientada a marcas, rachas y volumen (más detalle en escritorio)

### Comida
- Registro diario de comidas  
- Calorías y macros  
- Comparación con un objetivo diario (si está definido en el perfil)

### Perfil y cuerpo
- Objetivo, nivel y modalidad  
- Peso y % de grasa  
- Objetivo de calorías del día  
- Medidas corporales (peso, cintura, pecho, brazo, etc.)

### Administración
- Solo el administrador gestiona usuarios  
- Crear, editar y dar de baja cuentas  

### Calidad reciente
- El módulo Entrenar se reorganizó para ser más mantenible  
- Se validó el flujo principal con prueba de humo (entrenar → guardar → ver en Progreso)  

---

## Qué aún no está (o está a medias)

Usa esta lista para decidir el siguiente objetivo de producto.

### Prioridad sugerida (acordada en el trabajo reciente)

1. **Cumplir el plan semanal (adherencia)**  
   Que Progreso muestre claramente: días que tenía rutina asignada vs días en los que realmente entrenó.

2. **No perder el entreno si se recarga la página**  
   Si el usuario cierra o refresca a mitad de sesión, hoy se pierde lo que no haya guardado.

3. **Coach (asistencia deportiva)**  
   Hoy es solo una pantalla de presentación (“max ia steel”). Sin recomendaciones reales todavía.

### Otras mejoras posibles
- Pulido fino de diseño y textos  
- Mejor primera carga del catálogo de ejercicios en algunos casos  
- Experiencia offline / PWA avanzada  
- Más claridad en objetivos semanales y hábitos  

---

## Cómo se usa hoy (flujo feliz)

1. El usuario inicia sesión  
2. En **Hoy** ve el resumen y puede ir a entrenar  
3. En **Entrenar** empieza vacío o con la rutina del día  
4. Añade ejercicios, completa series, descansa entre series  
5. Termina la sesión → queda registrada  
6. En **Progreso** revisa historial y detalle  
7. En **Comida** y **Perfil** mantiene nutrición y medidas  

---

## Principios de producto (para no perder el foco)

- **Entrenar primero:** lo más importante es registrar el entreno sin fricción  
- **Móvil primero:** botones grandes, pocos pasos, barra inferior clara  
- **Progreso entendible:** no solo datos; sensación de “voy bien / me atrasé”  
- **Comida ligera:** útil, sin convertirse en una app de nutrición completa  
- **Coach después:** solo cuando el registro diario ya sea sólido  
- **Privacidad de acceso:** cuentas invitadas, no registro abierto  

---

## Estado actual en una frase

MuscleLab ya sirve para **registrar entrenos, rutinas semanales, progreso, comida y medidas** en un grupo controlado. El siguiente salto de valor de producto está en **medir si se cumple el plan de la semana** y en **no perder sesiones a medias**; el Coach queda para más adelante.

---

## Cómo usar este documento

- Para priorizar: mira la sección **Qué aún no está**  
- Para no abrir demasiados frentes: un objetivo a la vez  
- Para hablar con alguien no técnico: este archivo basta; el README técnico del repo es otro  

*Última actualización de contenido de producto: noviembre 2026*
