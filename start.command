#!/bin/bash
# English Daily — doble clic para abrir la app en Google Chrome.
cd "$(dirname "$0")" || exit 1

APP="English Daily.html"

open_app() {
  if open -a "Google Chrome" "$APP" 2>/dev/null; then
    exit 0
  fi
  echo "No encontré Google Chrome; abriendo con el navegador predeterminado."
  open "$APP"
  exit 0
}

if [ -f "$APP" ]; then
  open_app
fi

if command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1; then
  echo "No existe \"$APP\". Construyendo la app…"
  if [ ! -d node_modules ]; then
    npm install || { echo "Falló npm install. Revisa tu conexión a internet."; read -r -p "Presiona Enter para cerrar…"; exit 1; }
  fi
  npm run build || { echo "Falló el build. Ejecuta 'npm run build' en la terminal para ver el error."; read -r -p "Presiona Enter para cerrar…"; exit 1; }
  open_app
fi

echo "No encontré \"$APP\" ni Node.js."
echo "Instala Node.js 18 o superior (https://nodejs.org) y vuelve a hacer doble clic en start.command,"
echo "o abre directamente el archivo \"$APP\" si lo tienes en otra carpeta."
read -r -p "Presiona Enter para cerrar…"
exit 1
