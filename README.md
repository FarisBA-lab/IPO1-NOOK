<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/nook-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="public/nook-logo-light.svg">
    <img alt="nook logo" src="public/nook-logo-light.svg" width="230" />
  </picture>
</p>

<p align="center">
  Prototipo movil de temporizador de estudio y control ambiental periferico desarrollado para la asignatura de <strong>Interaccion Persona-Ordenador I</strong> en la Escuela Superior de Ingenieria Informatica de Albacete (ESIIAB) - Universidad de Castilla-La Mancha (Curso 2026-2027).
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

1. [Descripcion general](#descripcion-general)
2. [Caracteristicas](#caracteristicas)
3. [Requisitos previos](#requisitos-previos)
4. [Instalacion y ejecucion](#instalacion-y-ejecucion)
5. [Pruebas en navegador y dimensiones de diseno](#pruebas-en-navegador-y-dimensiones-de-diseno)
6. [Simulador de hardware y perifericos](#simulador-de-hardware-y-perifericos)
7. [Estructura del proyecto](#estructura-del-proyecto)
8. [Autores y contexto academico](#autores-y-contexto-academico)

---

## Descripcion general

**nook** es una aplicacion web orientada a la concentracion durante el estudio. Su diseno sigue los principios de la *Calm Technology* (tecnologia calmada): la interfaz permanece en la periferia de la atencion del usuario mientras estudia y solo solicita atencion visual directa cuando es necesario o si se detecta una interrupcion involuntaria.

El proyecto aborda tres retos especificos del factor humano evaluados en la asignatura:
* **Inclusion cromatica y percepcion visual:** Soporte para daltonismo (deuteranopia, protanopia y acromatopsia) mediante indicadores textuales explicitos (`ON` / `OFF`) y paletas con ratio de contraste superior a 7:1 (WCAG 2.2 AAA).
* **Mitigacion de carga cognitiva y deslices (*slips*):** Margen inicial de cortesia de 5 minutos al arrancar la sesion, retardo de confirmacion de 2 segundos para abandonar la sesion y bandeja de notas rapidas para registrar ideas intrusivas sin romper el ritmo de estudio.
* **Control periferico a ciegas en bibliotecas:** Manejo sin mirar a la pantalla mediante gestos fisicos simulados (poner el movil boca abajo en la mesa, atajos de volumen para cambiar de audio o grabar notas de voz).

---

## Caracteristicas

* **Temporizador de estudio:** Anillo de progreso temporal con hitos visuales y generacion de paisajes sonoros en audio 8D / binaural sintetizado mediante la Web Audio API (lluvia suave, ruido blanco, bosque y cafeteria).
* **Modo Flip-to-Focus:** Deteccion del estado del terminal (en reposo boca abajo en la mesa frente a levantado en mano).
* **Prevencion de errores:** Dialogos de salida protegidos con retardo de pulsacion continua y cuenta atras de 5 segundos antes de penalizar interrupciones.
* **Sistema de temas y accesibilidad:** Modos claro y oscuro disponibles para los temas Nook, Roble, Niebla y Oceano, con cambio rapido a nivel de sistema o manual desde ajustes.
* **Bandeja de notas rapidas:** Registro inmediato de apuntes mediante teclado virtual QWERTY o notas de voz simuladas.

---

## Requisitos previos

* **Node.js:** version 18.0.0 o superior ([nodejs.org](https://nodejs.org/)).
* **npm:** version 9.0.0 o superior (incluido habitualmente con Node.js).
* Navegador moderno compatible con Web Audio API (Google Chrome, Microsoft Edge, Brave o Firefox).

---

## Instalacion y ejecucion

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
La aplicacion estara disponible en:
```
http://localhost:5173
```

### 4. Lanzador rapido en Windows
Si trabajas en Windows, puedes hacer doble clic en el archivo `iniciar_nook.bat` ubicado en la raiz del proyecto para abrir el navegador e iniciar Vite automaticamente.

---

## Pruebas en navegador y dimensiones de diseno

La interfaz esta disenada para una resolucion movil de referencia de **`402 x 874 px`**.

Para evaluar la aplicacion en su formato nativo:
1. Abre `http://localhost:5173` en Google Chrome o Microsoft Edge.
2. Abre las herramientas de desarrollo con `F12` o `Ctrl + Shift + I`.
3. Activa la emulacion de dispositivos moviles con `Ctrl + Shift + M`.
4. Define el tamano del viewport en **`402`** de ancho por **`874`** de alto.
5. En la barra inferior del simulador, pulsa **`Marco: OFF (DevTools)`** para ocultar el marco decorativo y ajustar el lienzo de forma exacta a la pantalla emulada.

---

## Simulador de hardware y perifericos

Dado que los navegadores web de escritorio no cuentan con acceso directo a chips NFC fisicos ni a botones de volumen dedicados, la aplicacion incorpora una barra lateral y un panel inferior que permiten simular estas interacciones:

| Control simulado | Accion que reproduce |
| :--- | :--- |
| **Pegatina NFC** | Simula el contacto con una etiqueta NFC fisica de escritorio (acceso directo a sesion o vista previa). |
| **Codigo QR** | Emula el escaneo con camara de un punto de estudio fisico. |
| **Interruptor acelerometro** | Alterna entre "movil en mano" y "movil apoyado boca abajo en la mesa" para disparar el modo reposo. |
| **Boton 2x Vol +** | Cambia en tiempo real la pista de audio 8D con paneo estereo sintetizado. |
| **Boton Mantener Vol -** | Simula la grabacion de una nota de voz a ciegas y la guarda en la bandeja de la pantalla de inicio. |

---

## Estructura del proyecto

```
IPO-NOOK/
├── public/                 # Favicon y recursos vectoriales estaticos
├── src/
│   ├── assets/             # Graficos SVG, vectores de interfaz e imagenes
│   ├── components/         # Componentes reutilizables (HardwareSimulator, PhoneContainer, Modales, Toggle)
│   ├── screens/            # Pantallas de la aplicacion (Login, Home, Sesion, Alerta, Ajustes, etc.)
│   ├── utils/              # Utilidades de sonido Web Audio API (audio8d.ts) y vibracion (haptics.ts)
│   ├── App.tsx             # Enrutador principal y gestion de maquina de estados
│   ├── index.css           # Estilos base, sistema de capas de elevacion y tokens de color
│   ├── main.tsx            # Punto de entrada de React
│   └── types.ts            # Definiciones de tipos TypeScript
├── MEMORIA_IPO.md          # Memoria tecnica y justificacion de usabilidad para la entrega
├── iniciar_nook.bat        # Script de arranque rapido para Windows
├── package.json            # Dependencias y scripts del proyecto
├── tsconfig.json           # Configuracion del compilador TypeScript
└── vite.config.ts          # Configuracion de empaquetado con Vite
```

---

## Autores y contexto academico

* **Autores:** Alejandro Escribano Palomares y Faris Badr-Eddine Boughaze
* **Asignatura:** Interaccion Persona-Ordenador I (Codigo 42320)
* **Titulacion:** Grado en Ingenieria Informatica
* **Centro:** Escuela Superior de Ingenieria Informatica de Albacete (ESIIAB)
* **Universidad:** Universidad de Castilla-La Mancha (UCLM)
* **Licencia:** MIT (ver archivo `LICENSE` si procede)
