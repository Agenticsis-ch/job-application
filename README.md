# Job Application Generator

A browser tool that takes your CV and a job posting and drafts a tailored motivation letter and a CV adapted to that role.

**Live demo:** https://job-application-snowy.vercel.app

## What it does

- Reads your CV (PDF, DOCX, TXT or pasted text), an optional cover letter example, a LinkedIn URL and any additional notes.
- Takes the job posting as pasted text.
- Runs a five-stage pipeline: company and role analysis, candidate analysis, match analysis, motivation letter, CV optimisation. You can retry from a failed stage.
- Lets you choose the letter language (English, German, Spanish, French, Italian, Portuguese) and style (professional, creative, academic, executive).
- Exports each document as text, HTML or PDF. An optional photo is placed into the HTML and PDF exports only.

## How it works and where your data goes

The app is a static front end. There is no server of ours and no database.

- The text of your CV, cover letter example, notes and job posting is sent from your browser directly to the Anthropic API (`api.anthropic.com`) with your own API key. A CV contains personal data, so check that you are comfortable sending it to that provider. Anthropic processes the request under your account and its own terms.
- Your API key is stored in your browser's `localStorage` (key `agenticsis_job-application_api_key`) and is sent only to Anthropic. Anyone with access to your browser profile can read it, so use a key with a spend limit and remove it on shared computers.
- Files are read in your browser. The photo is never sent to Anthropic; it is only embedded in the HTML and PDF files you export.
- Your documents and results are held in memory in the open tab. They are not saved: refreshing or closing the tab erases them, so export what you want to keep.
- To read PDFs and to create PDF exports, the app loads two libraries (pdf.js and html2pdf.js) from cdnjs.cloudflare.com at the time you use them. The page also loads fonts from Google Fonts. Those requests do not contain your documents.
- The repository contains no analytics code.

## Run it locally

```bash
npm install
npm run dev      # development server
npm run build    # type-check and production build into dist/
npm run preview  # serve the production build
```

No environment variables are needed: the key is entered in the app. Node.js 18 or newer is recommended. PDF reading and PDF export need internet access because of the CDN libraries above.

## Stack

React 19, TypeScript, Vite, Tailwind CSS, mammoth (DOCX text extraction), lucide-react. pdf.js and html2pdf.js are loaded from a CDN at run time. Calls the Anthropic Messages API directly from the browser.

## Limitations

- Needs your own Anthropic API key; each run makes several model calls and costs tokens on your account. The model (`claude-sonnet-4-6`) is hard-coded.
- A job posting URL is not fetched. The app passes the URL text to the model, which cannot open it, so paste the full posting text.
- Scanned PDFs without a text layer cannot be read, and legacy `.doc` files are not supported.
- The output is a draft written by a language model. Check every claim against your real experience before you send anything to an employer.
- There are no automated tests.

## Status

Stable free tool. Issues are welcome; there is no feature roadmap.

## License

The code in this repository is licensed under [Apache-2.0](LICENSE). You may use, copy and change it.

Built by Sofía Salazar Mora with Claude Code as pair programmer. A free tool by [Agenticsis](https://agenticsis.ch).
