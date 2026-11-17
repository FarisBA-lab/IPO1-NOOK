# nook — Tecnología Calmada & Concentración (IPO)

Aplicación web interactiva desarrollada para la asignatura de **Interacción Persona-Ordenador I (IPO)** en la Escuela Superior de Ingeniería Informática de Albacete (ESIIAB) - UCLM (Curso 2026-2027).

**Autores:** Alejandro Escribano Palomares y Faris Badr-Eddine Boughaze  
**Repositorio Oficial:** [https://github.com/FarisBA-lab/IPO1-NOOK](https://github.com/FarisBA-lab/IPO1-NOOK)

Basada en el paradigma de **Tecnología Calmada (*Calm Technology*)**, diseño en **Mosaico Mixto (Leyes de la Gestalt)**, **Elevación Pura sin Bordes** y accesibilidad universal para daltonismo (WCAG 2.2 AAA).

---

## 🚀 Cómo Ejecutar la Aplicación

### Opción 1: Lanzador Directo en Windows (Recomendado)
Haz doble clic sobre el archivo **`iniciar_nook.bat`**. Abrirá automáticamente la aplicación en tu navegador en:
```
http://localhost:5173
```

### Opción 2: Desde la Terminal
```bash
# 1. Entrar en la carpeta
cd "C:\Users\faris\Desktop\26-27-UCLM\IPO\Practicas\IPO-NOOK"

# 2. Iniciar el servidor de desarrollo
npm run dev
```

---

## 📱 Modo Inspeccionar Elemento en Móvil (`402 x 874 px`)

Para probar la aplicación en sus dimensiones móviles reales de diseño:
1. Abre la aplicación en Google Chrome, Microsoft Edge o Brave.
2. Pulsa **`F12`** o haz clic derecho -> **Inspeccionar**.
3. Activa la barra de dispositivos móviles con el icono de smartphone o pulsando **`Ctrl + Shift + M`**.
4. En el selector superior de resolución, introduce:
   * **Ancho:** `402`
   * **Alto:** `874`
5. En la barra flotante inferior de la aplicación, pulsa **`Marco: OFF (DevTools)`** para que el marco exterior se oculte y el lienzo de `402 x 874 px` ocupe limpiamente toda la ventana emulada.

---

## 🕹️ Simulador de Hardware & Sensores Integrado

En la parte izquierda de la pantalla dispones de una **barra lateral plegable** que permite simular todas las interacciones físicas sin tapar el lienzo del móvil:
* **`Acercar NFC`**: Simula el toque de la etiqueta NFC física de tu escritorio.
* **`Escanear QR`**: Simula el escaneo con la cámara óptica.
* **`Móvil boca abajo en mesa`**: Simula el sensor de orientación / acelerómetro para apagar la pantalla y entrar en reposo profundo.
* **`[2× Vol +]`**: Cambia la pista de audio 8D (*Lluvia suave*, *Ruido blanco*, *Bosque binaural*, *Cafetería*) con audio binaural real Web Audio API.
* **`[Mantener Vol −]`**: Graba una nota rápida por voz sin mirar y la añade a la bandeja de notas de la Home.
* **`Selector de Tema`**: Alterna instantáneamente entre los temas **Claro** (`#EFECE6`) y **Oscuro** (`#121816`) manteniendo la geometría fija.

---

## 📚 Documentación para la Asignatura
Consulta el archivo **`MEMORIA_IPO.md`** para la memoria académica completa con justificación de HCI, leyes de la Gestalt, heurísticas de Nielsen y diseño inclusivo.
