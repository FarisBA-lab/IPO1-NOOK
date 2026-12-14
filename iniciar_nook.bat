@echo off
title nook - Lanzador de la Aplicacion (IPO)
color 0A
echo ========================================================
echo         nook - Tecnologia Calmada y Estudio
echo      Practica de Interaccion Persona-Ordenador (IPO)
echo               UCLM - ESIIAB Albacete
echo ========================================================
echo.
echo Iniciando servidor local en http://localhost:5173 ...
echo Presiona Ctrl+C para detener el servidor.
echo.

if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm.cmd install
)

start http://localhost:5173
call npm.cmd run dev -- --host

pause
