# Memoria tecnica y justificacion de usabilidad: nook

* **Asignatura:** Interaccion Persona-Ordenador I (Codigo 42320)
* **Centro:** Escuela Superior de Ingenieria Informatica de Albacete (ESIIAB) - UCLM
* **Autores:** Alejandro Escribano Palomares y Faris Badr-Eddine Boughaze
* **Proyecto:** nook (temporizador de concentracion con tecnologia calmada)

---

## 1. Introduccion y planteamiento

El estudio continuado con dispositivos moviles sobre la mesa suele verse interrumpido por la iluminacion recurrente de la pantalla y la entrada de notificaciones. En lugar de requerir que el usuario interactue constantemente con la pantalla encendida, nook traslada el control al entorno fisico inmediato y mantiene la aplicacion en reposo periferico mientras dura la sesion.

La propuesta aborda tres requisitos clave de ergonomia cognitiva y diseno universal:
1. **Accesibilidad cromatica independiente del color:** Adaptacion para usuarios con daltonismo mediante etiquetas textuales en conmutadores y paletas de alto contraste.
2. **Mitigacion de errores y deslices:** Margen temporal al inicio de la sesion y retardo de confirmacion en acciones criticas de abandono.
3. **Control sin atencion visual:** Uso de gestos fisicos y paisajes sonoros en audio 8D para reducir la necesidad de mirar la pantalla en salas de estudio o bibliotecas.

---

## 2. Criterios de interaccion persona-ordenador (HCI)

### 2.1. Tecnologia calmada (Calm Technology)
El sistema se disena siguiendo las pautas de Weiser y Brown: la tecnologia debe actuar en la periferia de la atencion y entrar en el centro de atencion unicamente cuando el usuario lo demande o se produzca una desviacion importante.

* **Modo en reposo (Flip-to-Focus):** Al apoyar el movil boca abajo sobre la mesa, la pantalla se atenua y el temporizador avanza en segundo plano. La retroalimentacion se reduce al paisaje sonoro en auriculares y avisos hapticos puntuales al alcanzar hitos (por ejemplo, al 50% del bloque).
* **Entrada al foco de atencion:** Si el usuario levanta el movil sin previo aviso durante una sesion activa, el sistema muestra una cuenta atras de 5 segundos con aviso visual antes de considerar interrumpido el bloque de estudio.

### 2.2. Organizacion visual segun leyes de la Gestalt
La disposicion de las pantallas principales utiliza una cuadricula modular que responde a varios principios perceptivos:
* **Region comun y proximidad:** Las acciones emparejadas (como iniciar con QR o con etiqueta NFC) comparten dimensiones de 171 px y un espaciado uniforme de 12 px, agrupandose bajo un mismo bloque funcional.
* **Simetria y orden (Pragnanz):** El entorno principal de estudio ocupa la tarjeta superior ancha (354 px), destacando como elemento prioritario respecto a las acciones de apoyo o configuracion.
* **Continuidad entre temas:** Las dimensiones fisicas de los botones, tarjetas y margenes (lienzo de 402 x 874 px con margenes laterales de 24 px) se conservan exactamente iguales al alternar entre modos claro y oscuro, evitando desorientacion espacial o alteracion de la memoria motora.

### 2.3. Heuristicas de usabilidad de Nielsen aplicadas
* **Visibilidad del estado del sistema (H1):** El anillo de progreso temporal refleja de forma continua el tiempo transcurrido y restante, complementado por el contador digital central.
* **Prevencion de errores (H5):**
  * *Margen inicial de 5 minutos:* Al iniciar una sesion, el usuario dispone de 5 minutos de margen antes de que levantar el terminal active la alarma, facilitando colocar los apuntes o ponerse los auriculares sin falsas alarmas.
  * *Boton de salida con retardo de 2 segundos:* Para evitar salidas accidentales por un toque involuntario, el boton de abandono requiere una pulsacion sostenida con barra de carga visible.
* **Control y libertad del usuario (H3):** Si el usuario necesita anotar una idea urgente durante el estudio, puede activar la opcion "Nota rapida", que pausa temporalmente el temporizador sin penalizar la sesion.
* **Reconocimiento antes que recuerdo (H6):** La pantalla de inicio centraliza las notas de voz y de texto tomadas durante los descansos, permitiendo consultarlas sin necesidad de navegar por menus complejos.

---

## 3. Accesibilidad y adaptacion a la persona (WCAG 2.2)

### 3.1. Adaptacion para daltonismo
Para garantizar su uso por personas con deuteranopia, protanopia o acromatopsia:
* **Interruptores con indicador textual:** Los conmutadores no dependen unicamente del cambio verde/gris; incorporan las etiquetas explicitas `ON` y `OFF` y un desplazamiento marcado del mando circular.
* **Selectores de opcion unica:** Las opciones mutuamente excluyentes utilizan botones de radio convencionales junto con una pildora de estado ("Elegido"), eliminando la ambiguedad de usar interruptores para decisiones no binarias.

### 3.2. Contraste cromático y confort visual
* Para evitar fatiga visual y fenomenos de halo en personas con astigmatismo, se descartan los blancos puros (#FFFFFF) y negros puros (#000000).
* **Paleta claro:** Fondo en tono piedra suave (#EFECE6), tarjetas en marfil (#FAF9F5) y textos en gris grafito (#1E242B).
* **Paleta oscuro:** Fondo en pino oscuro (#121816), tarjetas en tono bosque (#1C2623) y textos en hueso suave (#E6E4DD).
* Todos los pares de texto principal y fondo superan el ratio 7:1 fijado por el criterio de exito AAA de WCAG 2.2.

---

## 4. Flujo de navegacion y pantallas

La aplicacion consta de 11 pantallas que cubren los flujos de autenticacion, configuracion, sesion y ajustes:

```
[Autenticacion]  ──>  Login (P1) <──> Registro (P2)
                           │
                           ▼
[Principal]      ──>   Inicio / Home (P3) <──> Ajustes generales (P11)
                       │         ▲
                       ▼         │ (Guardar entorno)
[Configuracion]  ──>  Nuevo entorno (P4)
                      ├──> Emparejar QR (P5)
                      └──> Grabar etiqueta NFC (P6)
                       │
                       ▼ (Iniciar sesion)
[Sesion activa]  ──>  Estado A: Vista previa del entorno (P7)
                       │
                       ▼
                      Estado B: Temporizador en curso (P8)
                       │ (Móvil levantado tras 5 min)
                       ▼
                      Estado C: Alerta de interrupcion de 5 s (P9)
                       │ (Boton nota rapida)
                       ▼
                      Estado D: Redaccion de nota con teclado (P10)
```

---

## 5. Simulacion de hardware para pruebas en escritorio

Dado que un navegador web en ordenador no dispone de botones fisicos de volumen ni lector NFC integrado, la aplicacion incorpora una barra lateral y un panel inferior para emular estos eventos:
* **Disparador NFC:** Simula el toque con una etiqueta fisica configurada en el escritorio.
* **Escaneo QR:** Simula la lectura optica de un codigo de entorno.
* **Sensor de apoyo:** Alterna entre movil en mano y movil boca abajo en la mesa.
* **Atajo 2x Volumen +:** Cambia la pista de audio 8D (lluvia, ruido blanco, bosque, cafeteria) usando la sintesis Web Audio API.
* **Atajo Mantener Volumen -:** Guarda una nota de voz simulada directamente en la pantalla de inicio.
* **Conmutador de marco:** Permite retirar el borde de smartphone para encajar el lienzo de 402 x 874 px en el emulador de dispositivos de las DevTools.
