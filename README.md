# MANUELLE MINI BOT — site de pairing (Render)
Build : `npm install && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -o yt-dlp && chmod +x yt-dlp`
Start : `npm start`
Disque persistant monté sur `/var/data` (détecté automatiquement). Aucune variable obligatoire.
Partage ensuite le lien du site.

Ton image de fond : ajoute `public/fond.jpg`. Image du menu : `menu.png`. Image « bot connecté » : `public/connecte.jpg`.
Chaque compte active le bot groupe par groupe avec `.bot on`.
