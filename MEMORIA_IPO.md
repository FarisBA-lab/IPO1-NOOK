# MEMORIA TÉCNICA Y DE DISEÑO UI/UX: APLICACIÓN "nook"
**Asignatura:** Interacción Persona-Ordenador I (IPO)  
**Institución:** Escuela Superior de Ingeniería Informática de Albacete (ESIIAB) - UCLM  
**Autores:** Alejandro Escribano Palomares, Faris Badr-Eddine Boughaze  
**Proyecto:** nook — Entornos físicos de concentración mediante Tecnología Calmada (*Calm Technology*)

---

## 1. INTRODUCCIÓN Y CONTEXTO DEL PROBLEMA

En el contexto académico universitario contemporáneo, el smartphone representa tanto la principal herramienta de consulta como el mayor vector de interrupción de la atención sostenida. Investigaciones en psicología cognitiva demuestran que la simple presencia visual de una pantalla encendida o la constante expectativa de notificaciones genera una sobrecarga en la memoria de trabajo (*working memory*), induciendo fatiga cognitiva y fragmentación de la atención.

La aplicación **nook** aborda este problema replanteando la interacción digital desde sus cimientos: **en lugar de obligar al usuario a interactuar con la pantalla, nook traslada la interacción hacia el entorno físico y periférico**.

---

## 2. FUNDAMENTOS TEÓRICOS DE INTERACCIÓN PERSONA-ORDENADOR (HCI)

### 2.1. El Paradigma de la Tecnología Calmada (*Calm Technology*)
Formulado originalmente por Mark Weiser y John Seely Brown en Xerox PARC, el principio central de la Tecnología Calmada establece que:
> *"La tecnología debe interactuar con la periferia de la atención humana, entrando al centro de atención solo cuando sea estrictamente necesario, y retirándose suavemente cuando ya no lo sea."*

**Aplicación en nook:**
1. **Atención periférica:** Mientras el estudiante estudia, la pantalla permanece apagada y el móvil descansa boca abajo en la mesa (**Flip-to-Focus**). La retroalimentación se produce por canales sutiles: paisajes sonoros en Audio 8D y pulsos hápticos imperceptibles a la vista de terceros.
2. **Entrada al centro de atención controlada:** Solo cuando ocurre una distracción involuntaria o una emergencia (levantar el teléfono sin previo aviso), el sistema emite una alerta amable con cuenta atrás de 5 segundos para que el usuario recupere el foco antes de reiniciar el bloque.

### 2.2. Leyes de la Psicología de la Gestalt Aplicadas al "Mosaico Mixto"
A diferencia de las interfaces móviles estándar de listas monótonas verticales, nook implementa una distribución en **Mosaico Mixto**:
- **Ley de Región Común y Proximidad:** Elementos funcionalmente complementarios (ej. *Flip-to-Focus* y *Modo Biblio*, o *Código QR* y *Etiqueta NFC*) se agrupan en pares de tarjetas cuadradas de `171 px` separadas por un canal de `12 px`. Su suma geométrica (`171 + 12 + 171 = 354 px`) coincide exactamente con el ancho de las tarjetas panorámicas superiores.
- **Ley de Simetría y Orden (Prägnanz):** Los usuarios perciben instantáneamente las áreas de mayor relevancia jerárquica (el entorno principal en tarjeta ancha de `354 px`) frente a las acciones secundarias o de configuración.
- **Ley de Continuidad y Memoria Muscular:** La geometría (`402 x 874 px`, márgenes de `24 px`, radios de `24 px`) es **absolutamente inmutable** entre temas (Claro y Oscuro). Solo mutan los tokens de color; los botones y controles nunca cambian de posición ni de tamaño.

### 2.3. Heurísticas de Usabilidad de Jakob Nielsen Implementadas
1. **Visibilidad del estado del sistema (H1):**
   - El anillo de progreso circular en la sesión activa muestra la posición temporal en tiempo real (`43:20`) y el hito háptico marcado al 50% de la sesión.
   - En la alerta del Estado C, el contador `04s` en ámbar indica claramente el tiempo restante antes de considerar rota la sesión.
2. **Coherencia y estándares (H4):**
   - El teclado virtual español QWERTY anclado en la base inferior mantiene la disposición universal para no forzar una nueva curva de aprendizaje motor.
3. **Prevención de Errores y Deslices (*Slips*) (H5):**
   - **Margen inicial de 5 minutos:** Se evita la frustración de disparar la alarma al inicio de la sesión mientras el usuario acomoda sus cosas o se pone los auriculares.
   - **Botón de finalización con retardo de 2 segundos:** Exige mantener pulsado deliberadamente con una barra de progreso para evitar salidas accidentales con un toque fortuito.
4. **Reconocimiento antes que recuerdo (H6):**
   - Bandeja de notas rápidas en la Home: descarga la mente del estudiante de ideas intrusivas o tareas pendientes para que pueda concentrarse en el tema actual.
5. **Control y libertad del usuario (H3):**
   - En la biblioteca, si el estudiante necesita apuntar algo en silencio, puede levantar el móvil y pulsar **"Escribir nota rápida"**, lo cual congela inmediatamente la penalización y activa una **Pausa Segura de cortesía (0:42 s)**.

---

## 3. ACCESIBILIDAD Y DISEÑO INCLUSIVO (WCAG 2.2 AAA)

### 3.1. Daltonismo y Cero Dependencia del Color
Las personas con deuteranopia, protanopia o acromatopsia a menudo no pueden distinguir entre verde y rojo/gris en interruptores comunes:
- **Toggles con texto `ON` / `OFF` integrado:** Todos los interruptores miden `64 x 30 px` (`rx="15"`) y presentan el texto explícito legible:
  - Activo: Píldora verde pino/menta con texto **`ON`** y mando desplazado a la derecha.
  - Inactivo: Píldora neutra con mando a la izquierda y texto explícito **`OFF`**.
- **Opciones mutuamente excluyentes (Radio Buttons + Píldora `Elegido`):** En lugar de usar toggles para opciones binarias incompatibles, se emplean botones de radio acompañados de una píldora visual que indica el estado activo.

### 3.2. Contraste Cromático y Prevención de Fatiga Visual
- Prohibición de `#FFFFFF` y `#000000` puros para prevenir deslumbramiento (*halation*) en personas con astigmatismo.
- **Paleta Botánica Armónica:**
  - Modo Claro: Fondo `#EFECE6` (Piedra cálida) con tarjetas `#FAF9F5` (Blanco marfil) y texto `#1E242B` (Carbón).
  - Modo Oscuro: Fondo `#121816` (Pino abisal) con tarjetas `#1C2623` (Bosque nocturno) y texto `#E6E4DD` (Hueso cálido).
  - Ratios de contraste superiores a 7:1 (nivel AAA de WCAG para texto normal).

---

## 4. ARQUITECTURA DE PANTALLAS Y MÁQUINA DE ESTADOS

La aplicación se estructura en **11 pantallas completas** organizadas en 4 flujos principales:

```
[Flujo 1: Acceso]  ──>  Login (Pantalla 1) <──> Registro (Pantalla 2)
                               │
                               ▼
[Flujo 2: Centro]  ──>   Home (Pantalla 3) <──> Ajustes Generales (Pantalla 11)
                         │          ▲
                         │          │ (Guardar entorno)
                         ▼          │
[Flujo 3: Config]  ──>  Nuevo Entorno (Pantalla 4)
                        ├──> Código QR (Pantalla 5)
                        └──> Etiqueta NFC (Pantalla 6)
                         │
                         ▼ (Iniciar o Escanear NFC/QR)
[Flujo 4: Sesión]  ──>  Estado A: Previa del Entorno (Pantalla 7)
                         │  (Comenzar sesión)
                         ▼
                        Estado B: Sesión Activa 43:20 (Pantalla 8)
                         │  (Móvil levantado tras 5 min)
                         ▼
                        Estado C: Alerta de 5 Segundos (Pantalla 9)
                         │  (Escribir nota rápida)
                         ▼
                        Estado D: Nota Manual con Teclado (Pantalla 10)
                         │  (Guardar nota y girar el móvil)
                         └──> Regresa a Estado B + Inyecta nota en Home
```

---

## 5. SIMULADOR DE HARDWARE Y SENSORES INTEGRADO

Dado que el navegador web en ordenador no dispone de botones físicos de volumen ni de chips NFC reales, la aplicación incluye un **panel flotante inferior de simulación de hardware**:

1. **Simulador de Pegatina NFC:** Dispara el evento de detección de etiqueta y ejecuta la acción configurada (*Inicio directo* al Estado B o *Vista previa* en Estado A).
2. **Simulador de Código QR:** Emula el escaneo con cámara óptica.
3. **Interruptor de Acelerómetro:** Alterna entre *"Móvil en mano"* y *"Móvil boca abajo en mesa"*, simulando la atenuación total de pantalla para reposo.
4. **Botón Físico `[2× Vol +]`:** Cambia en tiempo real el paisaje sonoro 8D (*Lluvia suave* → *Ruido blanco* → *Bosque binaural* → *Cafetería*) con Web Audio API y paneo estéreo binaural.
5. **Botón Físico `[Mantener Vol −]`:** Simula el dictado por voz a ciegas y añade instantáneamente la nueva nota de voz a la bandeja de la Home.
6. **Alternador de Marco Móvil (DevTools):** Permite retirar el marco de smartphone para inspeccionar directamente el lienzo a `402 x 874 px` exactos con las herramientas de desarrollador de Chrome/Edge.

---

## 6. GUÍA DE EJECUCIÓN RÁPIDA

1. **Mediante el lanzador rápido (Windows):**
   Haz doble clic sobre el archivo `iniciar_nook.bat`. Se abrirá automáticamente en tu navegador predeterminado en `http://localhost:5173`.
2. **Mediante consola:**
   ```bash
   npm run dev
   ```
3. **Modo Inspección Móvil en Google Chrome / Microsoft Edge:**
   - Pulsa `F12` o `Ctrl + Shift + I` para abrir las DevTools.
   - Pulsa `Ctrl + Shift + M` para activar el modo de emulación de dispositivos móviles (*Toggle device toolbar*).
   - En el menú superior de dimensiones, selecciona o introduce: **`402 x 874 px`**.
   - En el simulador inferior, puedes hacer clic en **`Marco: OFF (DevTools)`** para que el contenido encaje de forma pixel-perfect en el viewport emulado.
