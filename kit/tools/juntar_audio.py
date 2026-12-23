# python3 juntar_audio.py parte1.wav parte2.wav ... [-o voice.mp3]
# Junta as partes da locução (do TTS que você usar) na ordem dada, com 0,35 s de respiro entre elas, num único voice.mp3.
# Sem arquivos: usa audio_partes/* em ordem alfabética.
import sys, os, glob, subprocess
args = sys.argv[1:]; out = 'voice.mp3'
if '-o' in args: i = args.index('-o'); out = args[i + 1]; del args[i:i + 2]
files = args or sorted(f for f in glob.glob('audio_partes/*') if f.lower().endswith(('.wav', '.mp3', '.m4a', '.flac', '.ogg')))
if not files: sys.exit('nenhum áudio encontrado (passe os arquivos ou coloque em audio_partes/)')
if len(files) == 1:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', files[0], '-ar', '44100', '-ac', '1', '-b:a', '192k', out], check=True)
else:
    inp, flt = [], ''
    for k, f in enumerate(files):
        inp += ['-i', f]
        flt += f'[{k}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur={0.35 if k < len(files) - 1 else 0}[a{k}];'
    flt += ''.join(f'[a{k}]' for k in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[o]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', flt, '-map', '[o]', '-b:a', '192k', out], check=True)
d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip()
print(f'{len(files)} parte(s) -> {out} ({float(d):.1f} s)')
