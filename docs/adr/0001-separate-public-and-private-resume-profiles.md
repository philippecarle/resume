# Separate public and private résumé profiles

The website, public PDF and application PDF share one résumé source that excludes private contact details. We select each profile’s content before rendering and add the optional phone number only to the application PDF. The two PDFs can look identical when the phone number is absent, so we keep the application PDF private in `artifacts/` and publish only the website and public PDF from `build/`.
