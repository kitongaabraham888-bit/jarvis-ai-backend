JARVIS AI BACKEND

IMPORTANT: Keep your OpenAI API key private. Never upload it to GitHub or paste it into the frontend.

UPLOAD THE CONTENTS OF THIS FOLDER TO THE ROOT OF YOUR GITHUB REPOSITORY.
After uploading, package.json and server.js must be visible on the repository's main page. Do not upload only this ZIP file, and do not leave the files nested inside another folder.

RENDER SETTINGS
- Root Directory: leave blank
- Runtime: Node
- Build Command: npm install
- Start Command: npm start

ENVIRONMENT VARIABLES IN RENDER
- OPENAI_API_KEY = your secret API key (paste into Render only)
- OPENAI_MODEL = gpt-6.3-astra
- FRONTEND_ORIGIN = https://polite-pegasus-a40764.netlify.app

After deployment, open your Render service URL. It should return:
{"status":"online","assistant":"JARVIS"}

The backend is not yet connected to the Netlify interface. The frontend must be updated separately to send chat requests to:
https://YOUR-RENDER-SERVICE.onrender.com/api/chat

API usage may incur charges. Set a usage limit in your OpenAI platform billing settings.
