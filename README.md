<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/FarisBA-lab/IPO1-NOOK/main/public/nook-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/FarisBA-lab/IPO1-NOOK/main/public/nook-logo-light.svg">
    <img alt="nook logo" src="https://raw.githubusercontent.com/FarisBA-lab/IPO1-NOOK/main/public/nook-logo-light.svg" width="230" />
  </picture>
</p>

<p align="center">
  Prototipo móvil de temporizador de estudio y control ambiental periférico desarrollado para la asignatura de <strong>Interacción Persona-Ordenador I</strong> en la Escuela Superior de Ingeniería Informática de Albacete (ESIIAB) - Universidad de Castilla-La Mancha (Curso 2026-2027).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/WCAG_2.2-AAA_Contrast-2E6B5E" alt="WCAG 2.2 AAA" />
  <img src="https://img.shields.io/badge/License-MIT-lightgrey" alt="Licencia MIT" />
</p>

---

## Tabla de contenidos

1. [Descripción general](#descripción-general)
2. [Los tres retos oficiales de La Persona](#los-tres-retos-oficiales-de-la-persona)
3. [Características principales](#características-principales)
4. [Requisitos previos](#requisitos-previos)
5. [Instalación y ejecución](#instalación-y-ejecución)
6. [Pruebas en navegador y dimensiones de diseño](#pruebas-en-navegador-y-dimensiones-de-diseño)
7. [Simulador de hardware y periféricos](#simulador-de-hardware-y-periféricos)
8. [Estructura del proyecto](#estructura-del-proyecto)
9. [Autores y contexto académico](#autores-y-contexto-académico)

---

## Descripción general

**nook** es una aplicación web orientada a la concentración profunda durante el estudio. Su diseño sigue rigurosamente los principios de la *Calm Technology* (Tecnología Calmada, Mark Weiser): la interfaz permanece en la periferia perceptual del usuario mientras estudia y solo solicita atención visual directa cuando es necesario o si se detecta una interrupción involuntaria.

En lugar de formular propuestas compuestas o genéricas, el proyecto selecciona y desarrolla **al 100 % tres retos oficiales del catálogo docente** (`Retos_Challenges.pdf`) correspondientes al Tema 2 («La Persona»).

---

## Los tres retos oficiales de La Persona

### 1. Reto 1: Daltonismo – Diseñando para Todos
* **Diagnóstico guiado:** Test interactivo de Ishihara (`IshiharaTestModal`) integrado en Ajustes, compuesto por 4 láminas pseudoisocromáticas SVG calibradas clínicamente para detectar deficiencias y aplicar la paleta idónea en 1 clic.
* **Cuatro perfiles sensoriales:** Paletas especializadas para **Deuteranopía** (azul cobalto `#1D4ED8` y ámbar `#D97706`), **Protanopía** (azul zafiro `#2563EB` y oro `#CA8A04`), **Tritanopía** (cian `#0D9488` y carmesí `#E11D48`) y **Acromatopsia** (monocromo puro `#FFFFFF`/`#000000` con bordes reforzados de 2 px).
* **Cumplimiento WCAG 2.2 AAA:** Ratios de contraste superiores a 7.5:1 y redundancia visual absoluta (iconos vectoriales y etiquetas textuales explícitas `ON` / `OFF` en conmutadores).

### 2. Reto 4: Multitarea y Distracción – Diseñando para la Concentración
* **Flip-to-Focus con apagado perceptual:** Al apoyar el terminal boca abajo, la pantalla entra en negro puro (`#000000`) para no estimular los bastones de la visión periférica, con temporizador activo en segundo plano.
* **Aislamiento sonoro ambiental:** Síntesis en tiempo real de paisajes sonoros binaurales en audio 8D (Web Audio API) que enmascaran el murmullo de bibliotecas.
* **Prevención de deslices motores (*slips*):** Ventana de gracia de 5 segundos con aviso visual y háptico si el terminal se levanta por descuido, y modal reflexivo (`ExitSessionModal`) con desenfoque óptico de 16 px y botones asimétricos para impedir cancelaciones accidentales.

### 3. Reto 3: Carga Cognitiva – Diseñando con la Memoria en Mente
* **Descarga cognitiva inmediata (*cognitive offloading*):** Registro instantáneo de ideas y tareas intrusivas mediante pulsación larga de hardware (botón Vol −) o tecla rápida `N` sin necesidad de pausar la sesión ni saturar el bucle fonológico de la memoria de trabajo (ley de Miller: $7 \pm 2$ *chunks*).
* **Mosaico Gestalt:** Pantalla de inicio estructurada por proximidad y región común, con una única tarjeta dominante de inicio y máximo tres tarjetas contextuales de apoyo (cero menús multinivel anidados).
* **Ergonomía de Fitts y Pure Elevation:** Dianas táctiles de al menos 48 dp y sustitución de marcos divisorios duros por elevación suave para evitar sobrecarga visoespacial.

---

## Características principales

* **Temporizador sereno:** Anillo de progreso temporal con hitos hápticos y generador de audio 8D sintetizado mediante Web Audio API (lluvia suave, ruido marrón, bosque y cafetería).
* **Test de Ishihara interactivo:** Herramienta clínica en Ajustes para evaluación inmediata de deuteranopía, protanopía, tritanopía y visión normal.
* **Selector dinámico de daltonismo:** 5 chips con previsualización en vivo de swatches cromáticos y etiquetas visibles `ON`/`OFF`.
* **Modo Flip-to-Focus:** Detección de orientación física (reposo boca abajo frente a terminal en mano).
* **Sistema de 10 temas:** Modos claro y oscuro disponibles para las familias Botánica (Nook), Cristal, Roble, Niebla y Sepia.
* **Bandeja de notas rápidas:** Almacenamiento centralizado en la pantalla de inicio para vaciar la mente durante el estudio.

---

## Requisitos previos

* **Node.js:** versión 18.0.0 o superior ([nodejs.org](https://nodejs.org/)).
* **npm:** versión 9.0.0 o superior (incluido habitualmente con Node.js).
* Navegador moderno compatible con Web Audio API (Google Chrome, Microsoft Edge, Brave o Firefox).

---

## Instalación y ejecución

### 1. Clonar el repositorio
```bash
git clone https://github.com/FarisBA-lab/IPO1-NOOK.git
cd IPO1-NOOK
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Iniciar el servidor de desarrollo
```bash
npm run dev
```
La aplicación estará disponible en:
```
http://localhost:5173
```

### 4. Lanzador rápido en Windows
Si trabajas en Windows, puedes hacer doble clic en el archivo `iniciar_nook.bat` ubicado en la raíz del proyecto para abrir el navegador e iniciar Vite automáticamente.

---

## Pruebas en navegador y dimensiones de diseño

La interfaz está diseñada para una resolución móvil de referencia de **`402 x 874 px`**.

Para evaluar la aplicación en su formato nativo:
1. Abre `http://localhost:5173` en Google Chrome o Microsoft Edge.
2. Abre las herramientas de desarrollo con `F12` o `Ctrl + Shift + I`.
3. Activa la emulación de dispositivos móviles con `Ctrl + Shift + M`.
4. Define el tamaño del viewport en **`402`** de ancho por **`874`** de alto.
5. En la barra inferior del simulador, pulsa **`Marco: OFF (DevTools)`** para ocultar el marco decorativo y ajustar el lienzo de forma exacta a la pantalla emulada.

---

## Simulador de hardware y periféricos

Dado que los navegadores web de escritorio no cuentan con acceso directo a sensores de volteo, chips NFC ni botones de volumen de hardware, la aplicación incorpora una consola flotante (`HardwareSimulator`) para emular estas señales durante la evaluación docente:

| Control simulado | Acción que reproduce |
| :--- | :--- |
| **Chips de Daltonismo** | Conmuta en tiempo real entre `Default`, `Deuteranopía`, `Protanopía`, `Tritanopía` y `Acromatopsia`. |
| **Pegatina NFC** | Simula el contacto con una etiqueta NFC física de escritorio (acceso directo a sesión o vista previa). |
| **Código QR** | Emula el escaneo con cámara de un punto de estudio físico. |
| **Voltear 180°** | Alterna entre "móvil en mano" y "móvil apoyado boca abajo en la mesa" para activar la pantalla negra de foco. |
| **Botón 2x Vol +** | Cambia en tiempo real la pista de audio 8D con paneo estéreo sintetizado. |
| **Botón Quick Note (N)** | Simula la pulsación larga de Vol − y abre la lámina de descarga cognitiva inmediata. |
| **Marco Móvil ON/OFF** | Alterna entre vista de marco de smartphone y lienzo limpio para DevTools. |

---

## Estructura del proyecto

```
IPO-NOOK/
├── public/                 # Recursos vectoriales y logos optimizados claro/oscuro
├── src/
│   ├── assets/             # Vectores de interfaz e iconografía
│   ├── components/         # HardwareSimulator, IshiharaTestModal, PhoneContainer, Modales, Toggle
│   ├── screens/            # Pantallas (HomeScreen, SettingsScreen, StateA/B/C/D, etc.)
│   ├── utils/              # audio8d.ts (síntesis binaural Web Audio API) y haptics.ts
│   ├── App.tsx             # Enrutador de estados, tokens data-daltonism y persistencia
│   ├── index.css           # Tokens de diseño, elevación lisa y paletas de daltonismo
│   ├── main.tsx            # Punto de entrada de React
│   └── types.ts            # Tipos TypeScript (DaltonismType, Screen, etc.)
├── MEMORIA_IPO.md          # Memoria técnica exhaustiva de los tres retos oficiales
├── iniciar_nook.bat        # Script de arranque rápido para Windows
├── package.json            # Dependencias y scripts
└── vite.config.ts          # Configuración de Vite
```

---

## Autores y contexto académico

* **Autores:** Alejandro Escribano Palomares y Faris Badr-Eddine Boughaze
* **Grupo:** GTM-5
* **Asignatura:** Interacción Persona-Ordenador I (Código 42320)
* **Titulación:** Grado en Ingeniería Informática
* **Centro:** Escuela Superior de Ingeniería Informática de Albacete (ESIIAB)
* **Universidad:** Universidad de Castilla-La Mancha (UCLM)
* **Licencia:** MIT
