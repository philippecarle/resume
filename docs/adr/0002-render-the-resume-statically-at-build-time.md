# Render the résumé statically at build time

We render each résumé profile to static HTML at build time using the same React components so the website and both PDFs stay consistent. Browser JavaScript adds optional features such as theme switching and animation, so visitors can still read the résumé and download the public PDF without it. Chromium prints both PDFs with JavaScript disabled because each profile’s HTML already contains the complete document.
