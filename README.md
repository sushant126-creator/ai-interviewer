# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Running the interview AI

The server reads secrets from `.env.local` for local development; that file is ignored by Git. For deployment, configure the same variables in your hosting provider's secret/environment settings.

```dotenv
GROQ_API_KEY=your-groq-api-key
# Optional model override:
# GROQ_MODEL=openai/gpt-oss-20b
```

```powershell
npm run dev
```

Keep secrets on the server; do not put them in `VITE_` variables or browser code. For a single-server deployment, run `npm run build` and then `npm start`; the Node server serves the built frontend and API on the platform-provided port. `npm run preview` remains a local preview option.

## Contact message delivery

Contact submissions are stored in `data/contact-messages.sqlite` and emailed through SMTP. Add the destination address and SMTP settings to the ignored `.env.local` file:

```dotenv
CONTACT_TO_EMAIL=sushanthanwate126@gmail.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=sushanthanwate126@gmail.com
SMTP_PASS=your-google-app-password
SMTP_FROM=sushanthanwate126@gmail.com
```

For Gmail, enable 2-Step Verification and create an App Password in your Google Account. Put that App Password in `SMTP_PASS`; do not use your normal Google password or share the App Password. Restart `npm run dev` after updating `.env.local`. The message is saved even when SMTP is not configured or delivery fails; the contact page reports that status instead of claiming the email was sent. Configure `CONTACT_DB_PATH` to a persistent mounted volume in deployments, because the default local filesystem may be ephemeral.
