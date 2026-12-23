#!/bin/bash
# bash setup.sh <pasta-do-projeto>
# Copia o kit para uma pasta de projeto nova e instala TUDO o que o vídeo precisa (pode rodar quantas vezes quiser).
# Mac: usa o Homebrew para instalar o que faltar. Windows (Git Bash) / Linux: mostra o comando exato.
export PIP_DISABLE_PIP_VERSION_CHECK=1
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="$1"
[ -z "$P" ] && { echo "uso: setup.sh <pasta-do-projeto>"; exit 1; }
ok(){ printf '  [ok] %s\n' "$1"; }
falta(){ printf '  [FALTA] %s\n' "$1"; FALTOU=1; }
FALTOU=0
SO="$(uname -s 2>/dev/null || echo desconhecido)"
# Homebrew fora do PATH (comum logo depois de instalar)
for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [ -x "$b" ] && eval "$("$b" shellenv)" && break; done
tem(){ command -v "$1" >/dev/null 2>&1; }
instalar(){ # instalar <comando> <pacote brew> <comando Windows/Linux>
  if tem "$1"; then ok "$1"; return 0; fi
  if tem brew; then echo "  instalando $2..."; brew install "$2" >/dev/null && ok "$1 (instalado)" && return 0; fi
  case "$SO" in
    Darwin) falta "$1 -> primeiro instale o Homebrew colando no Terminal (pede a senha do Mac): /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\"  e depois rode este setup de novo";;
    *) falta "$1 -> $3";;
  esac
}
echo "== Vídeo automático: preparando o computador"
instalar ffmpeg ffmpeg "Windows: winget install Gyan.FFmpeg | Linux: sudo apt install ffmpeg"
instalar node node "Windows: winget install OpenJS.NodeJS.LTS | Linux: sudo apt install nodejs npm"
if tem node; then NV=$(node -p 'process.versions.node.split(".")[0]'); if [ "$NV" -ge 18 ]; then ok "Node $NV"; else falta "Node 18 ou mais novo (você tem $NV): brew upgrade node | winget upgrade OpenJS.NodeJS.LTS"; fi; fi
PY=python3; tem python3 || PY=python
if ! tem $PY; then instalar python3 python "Windows: winget install Python.Python.3.12 | Linux: sudo apt install python3 python3-venv"; PY=python3; fi
if tem brew && ! tem whisper-cli; then echo "  instalando whisper-cpp (legenda sincronizada)..."; brew install whisper-cpp >/dev/null 2>&1 || true; fi
tem whisper-cli && ok "whisper-cli"
[ "$FALTOU" = 1 ] && { echo; echo "Instale o que está marcado como FALTA e rode de novo."; exit 1; }

mkdir -p "$P"/{web/vendor,work,stills,frames,frames_cap,out,audio,audio_partes,fonts}
cp -n "$KIT"/web/*.js "$KIT"/web/index.html "$P/web/" 2>/dev/null || true
cp -n "$KIT"/web/vendor/three.module.js "$P/web/vendor/" 2>/dev/null || true
cp -n "$KIT"/tools/{render.mjs,serve.mjs,sheet.py,mix.py,finish.sh,captions.py,timing.py,juntar_audio.py} "$P/" 2>/dev/null || true
cp -n "$KIT"/fonts/* "$P/fonts/" 2>/dev/null || true
cd "$P"
[ -d .venv ] || $PY -m venv .venv
VPY=.venv/bin/python; [ -x "$VPY" ] || VPY=.venv/Scripts/python.exe
"$VPY" -m pip -q install --upgrade numpy pillow >/dev/null && ok "Python do projeto (numpy, pillow)"
[ -f package.json ] || echo '{"name":"short","private":true,"type":"module"}' > package.json
[ -d node_modules/playwright ] || { echo "  instalando Playwright..."; npm i -s playwright >/dev/null; }
node -e "import('./serve.mjs').then(m => { if (!m.CHROME) process.exit(3) })" 2>/dev/null || { echo "  baixando o navegador do render (uma vez)..."; npx -y playwright install chromium >/dev/null; }
ok "Playwright + Chromium"

# ---- modelo de transcrição (legenda no tempo exato da voz) ----
ACHADO=""
for d in "$HOME/whisper-models" "$HOME/.timeline-narrada" "$HOME/.cache" "$HOME/code" "$HOME/models" "$HOME/Downloads" /opt/homebrew/share; do
  [ -d "$d" ] || continue
  ACHADO=$(find "$d" -name 'ggml-*.bin' -size +100M 2>/dev/null | grep -v '\.en\.bin' | head -1)
  [ -n "$ACHADO" ] && break
done
if tem whisper-cli; then
  if [ -n "$ACHADO" ]; then ok "modelo whisper ($ACHADO)"; else
    mkdir -p "$HOME/whisper-models"; M="$HOME/whisper-models/ggml-large-v3-turbo.bin"
    echo "  baixando o modelo de transcrição (~1,6 GB, só na primeira vez)..."
    if curl -L --fail -o "$M.part" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo.bin && mv "$M.part" "$M"; then ok "modelo whisper ($M)"; else falta "modelo whisper (sem internet? rode de novo)"; fi
  fi
else
  # Windows/Linux sem whisper-cli: faster-whisper funciona em qualquer sistema (baixa o modelo sozinho no 1º uso)
  if "$VPY" -m pip -q install faster-whisper >/dev/null 2>&1; then ok "faster-whisper (legenda sincronizada)"; else falta "transcrição: Mac: brew install whisper-cpp | outros: $VPY -m pip install faster-whisper"; fi
fi
[ "$FALTOU" = 1 ] && { echo; echo "Instale o que está marcado como FALTA e rode de novo."; exit 1; }
echo "PRONTO: $P"
