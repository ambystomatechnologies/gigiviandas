@echo off
chcp 65001 >nul
title Gigi Viandas - Servidor Local (Sin Cache)
cd /d "%~dp0"

where python >nul 2>&1
if %errorlevel%==0 (
    python "%~dp0dev-server.py" %*
    goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
    py "%~dp0dev-server.py" %*
    goto :end
)

echo.
echo [ERROR] No se encontro Python instalado en el sistema.
echo Instala Python 3 desde https://www.python.org/downloads/
echo.
pause
exit /b 1

:end
if %errorlevel% neq 0 pause
