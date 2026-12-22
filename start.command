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

if command -v node >/dev/null 2>&1; then
  # El proyecto usa pnpm (pnpm-lock.yaml). Si no está instalado, Corepack lo puede ejecutar.
  if command -v pnpm >/dev/null 2>&1; then
    PNPM=(pnpm)
  elif command -v corepack >/dev/null 2>&1; then
    PNPM=(corepack pnpm)
  else
    echo "No existe \"$APP\" y no encontré pnpm para construir la app."
    echo "Instala pnpm con 'npm install -g pnpm' (más opciones en https://pnpm.io/installation)"
    echo "y vuelve a hacer doble clic en start.command."
    read -r -p "Presiona Enter para cerrar…"
    exit 1
  fi
  # Sin esto, algunas versiones de Corepack agregan "packageManager" a package.json.
  export COREPACK_ENABLE_AUTO_PIN=0
  echo "No existe \"$APP\". Construyendo la app…"
  if [ ! -d node_modules ]; then
    "${PNPM[@]}" install --frozen-lockfile || { echo "Falló '${PNPM[*]} install'. Revisa tu conexión a internet."; read -r -p "Presiona Enter para cerrar…"; exit 1; }
  fi
  "${PNPM[@]}" run build || { echo "Falló el build. Ejecuta '${PNPM[*]} run build' en la terminal para ver el error."; read -r -p "Presiona Enter para cerrar…"; exit 1; }
  open_app
fi

echo "No encontré \"$APP\" ni Node.js."
echo "Instala Node.js 18 o superior (https://nodejs.org) y vuelve a hacer doble clic en start.command,"
echo "o abre directamente el archivo \"$APP\" si lo tienes en otra carpeta."
read -r -p "Presiona Enter para cerrar…"
exit 1
