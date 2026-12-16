$ff='./node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
node amapiano.cjs
& $ff -loglevel error -y -i ../PayKlaar-Launch.mp4 -i voice.mp3 -f f32le -ar 44100 -ac 2 -i amapiano.raw -filter_complex '[1:a]adelay=200,pan=stereo|c0=c0|c1=c0,volume=2.5dB,apad,asplit=2[v][key];[2:a][key]sidechaincompress=threshold=0.046:ratio=2.6:attack=12:release=240:makeup=1[bed];[v][bed]amix=inputs=2:duration=shortest,volume=1.95,alimiter=limit=0.89:level=false[a]' -map 0:v -map '[a]' -c:v copy -c:a aac -b:a 256k -movflags +faststart -t 33 ../PayKlaar-Amapiano.mp4
& $ff -hide_banner -i ../PayKlaar-Amapiano.mp4 -af ebur128=peak=true -f null - 2>&1 | Select-Object -Last 13
