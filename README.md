# Palak Dwivedi — portfolio

A responsive static portfolio with a racing-red visual identity, a continuous project exhibition, professional timelines and a closed-by-default credential folder.

## Run locally

From the repository root

```powershell
python -m http.server 8000
```

Open `http://localhost:8000/`. The site also supports GitHub Pages from the repository root. All local media and résumé links are relative to the page.

## Files

- `index.html` contains the page sections and navigation.
- `portfolio.css` contains the responsive design and reduced-motion styles.
- `portfolio.js` handles the exhibition, dialogs, archive and credentials.
- `portfolio-data.js` contains project descriptions and credential metadata.
- `assets/showcase/` contains the supplied project recordings, screenshots and avatar.
- `assets/certificates/` contains the original credential files.
- `assets/certificate-previews/` contains PDF first-page previews.
- `CONTENT-AUDIT.md` and `REPOSITORY-AUDIT.md` document restoration and review scope.
- `verification/` contains browser captures and an interaction recording.

The exhibition pauses on hover, keyboard focus and open dialogs. The motion control and the system reduced-motion preference provide a stationary alternative. Project videos play muted while visible. The archive offers direct access to every included project.

The earlier site and source materials are retained in the local `.portfolio-backup/` folder, which is excluded from Git.
