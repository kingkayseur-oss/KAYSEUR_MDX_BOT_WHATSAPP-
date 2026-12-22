# MANUELLE MINI BOT — site de pairing (Render)
Build : `npm install && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -o yt-dlp && chmod +x yt-dlp`
Start : `npm start`
Disque persistant monté sur `/var/data` (détecté automatiquement). Aucune variable obligatoire.
Partage ensuite le lien du site.

Ton image de fond : ajoute `public/fond.jpg`. Image du menu : `menu.png`. Image « bot connecté » : `public/connecte.jpg`.
## Clé IA (questions infinies, mots des jeux, narration)
Render › ton service › **Environment** › **Add Environment Variable**, puis **Save, rebuild and deploy** :
- Anthropic (Claude) : `ANTHROPIC_API_KEY` = ta clé.
- Autre IA compatible OpenAI (OpenAI, Groq, Gemini en mode compatible…) : `AI_API_KEY` = ta clé, `AI_API_URL` = l'adresse « chat/completions » du fournisseur, `AI_MODEL` = le nom du modèle.
- `IA_MAX_DAY` (facultatif, 500 par défaut) : limite d'appels IA par jour pour tous les comptes connectés, donc de dépenses.
Les questions déjà posées sont mémorisées 14 jours (aucune répétition) et gardées en réserve (jusqu'à 300 par thème).

Chaque compte active le bot groupe par groupe avec `.bot on`.
