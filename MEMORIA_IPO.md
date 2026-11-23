# Memoria técnica y justificación de usabilidad: nook

* **Asignatura:** Interacción Persona-Ordenador I (Código 42320)
* **Centro:** Escuela Superior de Ingeniería Informática de Albacete (ESIIAB) - Universidad de Castilla-La Mancha (UCLM)
* **Autores:** Alejandro Escribano Palomares y Faris Badr-Eddine Boughaze
* **Grupo:** GTM-5
* **Proyecto:** nook (temporizador de estudio sereno y control ambiental periférico)

---

## 1. Introducción y contexto del proyecto

El estudio continuado con dispositivos móviles en bibliotecas y salas de lectura universitarias sufre constantes interrupciones provocadas por notificaciones luminosas, tentaciones de navegación y el ruido ambiental. Frente a las aplicaciones comerciales convencionales que emplean castigos visuales (como la pérdida de árboles virtuales) o bloqueos coercitivos, **nook** implementa el paradigma de **Tecnología Calmada** (*Calm Technology*, Mark Weiser): la tecnología se retira a la periferia perceptual y cede el protagonismo al libro y los apuntes.

Para esta entrega sobre **La Persona (Tema 2)**, en lugar de formular retos genéricos compuestos, se han seleccionado y desarrollado **al 100 % tres retos oficiales del catálogo de la asignatura** (`Retos_Challenges.pdf`):
1. **Reto 1: Daltonismo – Diseñando para Todos** (Dificultad 3-6)
2. **Reto 4: Multitarea y Distracción – Diseñando para la Concentración** (Dificultad 5-7)
3. **Reto 3: Carga Cognitiva – Diseñando con la Memoria en Mente** (Dificultad 5-7)

Cada reto se ha resuelto siguiendo sistemáticamente los cinco pasos metodológicos: **Identificar**, **Describir**, **Proponer**, **Diseñar** e **Implementar**.

---

## 2. Desarrollo de los tres retos oficiales relativos a La Persona

### 2.1. Reto 1: Daltonismo – Diseñando para Todos

* **Paso 1: Identificar el problema:** La codificación exclusiva de estados mediante color (indicadores circulares verde/rojo de vinculación NFC o sesiones activas) invisibiliza la información para estudiantes con discromatopsias. Asimismo, los perfiles de daltonismo difieren sustancialmente: una paleta ajustada para deuteranopía resulta ineficaz en tritanopía, y forzar al usuario a configurar parámetros técnicos sin guía previa genera frustración y abandono.
* **Paso 2: Describir el problema con base en el Tema 2:** La visión fotópica humana depende de tres tipos de conos retinianos: conos L (rojo, ~560 nm), conos M (verde, ~530 nm) y conos S (azul, ~420 nm). Las alteraciones cromáticas originan cuatro cuadros clínicos principales: deuteranopía (ausencia de conos M, ~6 % en hombres), protanopía (ausencia de conos L, ~2 % en hombres), tritanopía (ausencia de conos S, ~0.01 % global) y acromatopsia (ausencia total de conos, visión mediada exclusivamente por bastones periféricos). El criterio 1.4.1 de WCAG 2.2 prohíbe el color como único canal transmisor, y los criterios 1.4.3 y 1.4.6 exigen contrastes mínimos de 4.5:1 (AA) y 7:1 (AAA).
* **Paso 3: Proponer y comparar soluciones:**
  * *Alternativa A (Descartada):* Modo monocromático universal en escala de grises. Elimina la diferenciación jerárquica y abruma al usuario en lecturas prolongadas.
  * *Alternativa B (Descartada):* Filtros globales CSS de inversión matricial. Provocan artefactos y deformaciones imprevisibles en iconos y gráficos.
  * *Alternativa C (Elegida e implementada):* Sistema de tokens cromáticos especializados para los cuatro perfiles clínicos, redundancia formal absoluta (iconos + etiquetas `ON` / `OFF` explícitas) y un **Test interactivo de Ishihara** integrado en Ajustes para diagnóstico y autoaplicación en un solo clic.
* **Paso 4: Diseñar la solución:**
  * Paleta Deuteranopía: azul cobalto (`#1D4ED8`) y ámbar cálido (`#D97706`).
  * Paleta Protanopía: azul zafiro (`#2563EB`) y oro viejo (`#CA8A04`).
  * Paleta Tritanopía: cian/verde azulado (`#0D9488`) y carmesí frambuesa (`#E11D48`).
  * Paleta Acromatopsia: blanco puro (`#FFFFFF`) y negro azabache (`#000000`) con bordes dobles reforzados de 2 px para discriminación por luminancia pura.
  * Modal `IshiharaTestModal`: 4 láminas pseudoisocromáticas SVG matemáticas (Lámina 12 de control, Lámina 74 de transformación rojo-verde, Lámina 6 de desaparición y Lámina 29 de tritanopía).
* **Paso 5: Implementar y verificar:** Tokens en `src/index.css` bajo `[data-daltonism="..."]`, estado en `src/App.tsx`, modal `src/components/IshiharaTestModal.tsx`, selector de 5 perfiles con swatch dinámico en `src/screens/SettingsScreen.tsx` y conmutador rápido en `src/components/HardwareSimulator.tsx`. Contraste verificado superior a 7.5:1 (WCAG 2.2 AAA).

---

### 2.2. Reto 4: Multitarea y Distracción – Diseñando para la Concentración

* **Paso 1: Identificar el problema:** La presencia de la pantalla encendida sobre la mesa de estudio emite estímulos visuales continuos que distraen la mirada. Asimismo, rozar involuntariamente el teléfono al coger unos apuntes provocaba la cancelación inmediata de la sesión, destruyendo la concentración del alumno.
* **Paso 2: Describir el problema con base en el Tema 2:**
  * *Coste del cambio de atención (Gloria Mark):* Tras una interrupción digital, la mente humana requiere entre 15 y 23 minutos para recuperar el nivel previo de concentración profunda (*flow state*).
  * *Percepción periférica retiniana:* Los bastones retinianos detectan variaciones mínimas de luminancia y movimiento en la visión periférica, disparando reflejos sacádicos involuntarios que apartan la fóvea del material de estudio.
  * *Calm Technology (Weiser & Brown):* La interfaz debe habitar en la periferia perceptual y demandar atención activa únicamente ante desviaciones intencionales.
  * *Modelos de error humano (Norman & Reason):* En situaciones de tensión y fatiga, los usuarios cometen deslices motores (*slips*). El sistema debe ser tolerante al fallo y prevenir la pérdida irreversible del progreso.
* **Paso 3: Proponer y comparar soluciones:**
  * *Alternativa A (Descartada):* Bloqueo punitivo estricto de pantalla con penalizaciones. Genera ansiedad, rechazo y vulnera la libertad y control del usuario (ISO 25010).
  * *Alternativa B (Descartada):* Temporizador animado permanentemente activo. Estimula la visión periférica y tienta al uso compulsivo del terminal.
  * *Alternativa C (Elegida e implementada):* Modo **Flip-to-Focus** con apagado perceptual completo de pantalla (*blackout* a negro puro `#000000`) mientras el terminal permanece boca abajo, paisaje sonoro ambiental en audio 8D sintetizado en tiempo real, ventana de cortesía de 5 segundos ante levantamientos accidentales y diálogo modal reflexivo (`ExitSessionModal`) con desenfoque de 16 px y botones asimétricos.
* **Paso 4: Diseñar la solución:**
  * Máquina de estados: Estado A (preparación y cuenta atrás de 5 s) $\rightarrow$ Estado B (foco activo boca abajo con pantalla en `#000000` y audio 8D) $\rightarrow$ Estado C (alerta de cortesía con cuenta atrás de 5 s y vibración suave al levantar el teléfono) $\rightarrow$ Estado D / Modal reflexivo.
  * `ExitSessionModal`: fondo desenfocado a 16 px, botón primario prominente «Seguir estudiando» y botón secundario que consolida el tiempo estudiado en el historial sin sanciones.
* **Paso 5: Implementar y verificar:** Pantallas `StateBActiveScreen.tsx`, `StateCAlertScreen.tsx` y modal `ExitSessionModal.tsx`. Motor de síntesis de audio 8D binaural (`audio8d.ts`) mediante Web Audio API. Verificación en escritorio mediante el botón de volteo a 180° en `HardwareSimulator.tsx`.

---

### 2.3. Reto 3: Carga Cognitiva – Diseñando con la Memoria en Mente

* **Paso 1: Identificar el problema:** Durante el estudio surgen pensamientos intrusivos o tareas pendientes ajenas a la materia («llamar al tutor», «comprar folios»). Si la aplicación no ofrece un canal inmediato para descargarlas, el alumno debe retenerlas mentalmente mientras lee, o salir a una app externa de notas, sufriendo una fractura cognitiva severa.
* **Paso 2: Describir el problema con base en el Tema 2:**
  * *Límites de la memoria de trabajo (George Miller):* Capacidad acotada a $7 \pm 2$ unidades (*chunks*), reducida a 3-4 bajo estrés o cansancio.
  * *Modelo multicomponente (Alan Baddeley):* La memoria de trabajo divide sus recursos entre el bucle fonológico (verbal) y la agenda visoespacial. Mantener un recordatorio activo satura el bucle fonológico y colapsa la comprensión del texto de estudio.
  * *Teoría de la Carga Cognitiva (John Sweller):* La interfaz debe erradicar la carga extraña (*extraneous load*) para que toda la energía mental se dedique a la carga intrínseca del aprendizaje mediante la **descarga cognitiva** (*cognitive offloading*).
  * *Leyes de la Gestalt:* Región común y proximidad para estructurar la pantalla sin exigir búsquedas visuales agotadoras.
* **Paso 3: Proponer y comparar soluciones:**
  * *Alternativa A (Descartada):* Obligar al usuario a salir a la aplicación nativa de notas del smartphone. Destruye el hilo de estudio y triplica la carga extraña al cambiar de entorno.
  * *Alternativa B (Descartada):* Editor de notas flotante complejo con múltiples herramientas en pantalla. Satura la agenda visoespacial y viola la ley de Miller al superponer decenas de botones.
  * *Alternativa C (Elegida e implementada):* Sistema de **Descarga Cognitiva Inmediata** (*Quick Notes*) accionable a ciegas mediante pulsación larga de hardware (botón Vol −) o pulsación de la tecla `N`, complementado con una disposición en **Mosaico Gestalt** en `HomeScreen` con 1 tarjeta dominante y máximo 3 contextuales (cero menús multinivel anidados).
* **Paso 4: Diseñar la solución:**
  * `StateDQuickNoteScreen`: captura instantánea en un único campo de texto o susurro de voz. Al pulsar Intro o soltar el botón, la nota se almacena en el estado de la sesión y el temporizador continúa en curso sin penalizaciones.
  * Bandeja de notas en `HomeScreen`: recopilación centralizada de notas para consulta pausada al finalizar el bloque de estudio.
  * Dimensionado ergonómico según la Ley de Fitts: dianas táctiles con un tamaño mínimo de 48 dp y diseño de elevación lisa (*Pure Elevation*) sin líneas duras divisorias en `SettingsScreen`.
* **Paso 5: Implementar y verificar:** Componente `StateDQuickNoteScreen.tsx`, escuchadores de eventos en `App.tsx`, almacenamiento en el estado global, sincronización en `HomeScreen.tsx` y botón de activación directa `Quick Note (N)` en `HardwareSimulator.tsx`.

---

## 3. Matriz de validación empírica y normativa

| Criterio de calidad | Problema inicial detectado | Solución implementada en nook | Resultado obtenido |
| :--- | :--- | :--- | :--- |
| **Reto 1: Daltonismo** (WCAG 2.2 AAA) | Estados comunicados solo por color; paletas no adaptadas a conos L/M/S. | 4 perfiles específicos, Test Ishihara en Ajustes y etiquetas visibles `ON` / `OFF`. | Contraste superior a 7.5:1 (AAA); inclusión visual universal. |
| **Reto 4: Multitarea y distracción** (Norman / ISO 25010) | Pantalla encendida distrae; toques involuntarios cierran la sesión de golpe. | Flip-to-Focus (pantalla negra), audio 8D, cortesía de 5 s y modal reflexivo con blur. | Aislamiento perceptual de estímulos y prevención total de deslices. |
| **Reto 3: Carga cognitiva** (Miller / Sweller / Gestalt) | Sobrecarga de memoria de trabajo ante pensamientos o ideas pendientes. | Notas rápidas a ciegas (Vol − / tecla N) y organización en mosaico Gestalt. | Descarga mental en segundos sin perder el hilo de concentración. |

---

## 4. Estructura del proyecto y componentes clave

```
IPO-NOOK/
├── public/
│   ├── nook-logo-light.svg          # Logotipo optimizado modo claro (grafito #1E242B)
│   ├── nook-logo-dark.svg           # Logotipo optimizado modo oscuro (blanco #FFFFFF)
│   └── icons.svg                    # Sprite de iconografía vectorial accesible
├── src/
│   ├── components/
│   │   ├── HardwareSimulator.tsx    # Panel flotante de pruebas (sensores, daltonismo, atajos)
│   │   ├── IshiharaTestModal.tsx    # Modal interactivo con 4 láminas SVG y diagnóstico clínico
│   │   ├── PhoneContainer.tsx       # Marco de smartphone con atributo data-daltonism
│   │   ├── ThemeStoreModal.tsx      # Selector de temas (Botánica, Cristal, Roble, Niebla, Sepia)
│   │   └── Toggle.tsx               # Conmutador accesible con etiquetas ON/OFF visibles
│   ├── screens/
│   │   ├── HomeScreen.tsx           # Mosaico Gestalt, inicio de temporizador y bandeja de notas
│   │   ├── SettingsScreen.tsx       # Ajustes, selector de daltonismo con swatches y lanzador Ishihara
│   │   ├── StateAPreviewScreen.tsx  # Estado A: vista previa del entorno antes del apoyo
│   │   ├── StateBActiveScreen.tsx   # Estado B: pantalla negra Flip-to-Focus con audio 8D
│   │   ├── StateCAlertScreen.tsx    # Estado C: cuenta atrás de 5 s de cortesía al levantar
│   │   └── StateDQuickNoteScreen.tsx# Estado D: captura rápida para descarga cognitiva
│   ├── utils/
│   │   ├── audio8d.ts               # Motor de síntesis binaural Web Audio API (ruido marrón, lluvia, café)
│   │   └── haptics.ts               # Patrones de vibración háptica mediante Web Vibration API
│   ├── App.tsx                      # Orquestador de máquina de estados y persistencia global
│   ├── index.css                    # Tokens de diseño y overrides de daltonismo [data-daltonism]
│   └── types.ts                     # Definiciones TypeScript (DaltonismType, Screen, Environment)
├── README.md                        # Documentación para evaluación rápida y puesta en marcha
└── MEMORIA_IPO.md                   # Esta memoria técnica exhaustiva
```

---

## 5. Instrucciones de ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo local
npm run dev

# Acceder en el navegador:
# http://localhost:5173
```
*Lienzo de diseño calibrado a 402 × 874 px (dimensiones estándar de viewport móvil moderno).*
