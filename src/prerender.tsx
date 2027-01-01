import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.tsx";
import portrait from "./assets/images/portrait.webp";

const url = "https://theresa-de-ocampo.github.io/portfolio/";

export const html = renderToString(
  <StrictMode>
    <App />
  </StrictMode>
);

// https://developers.google.com/search/docs/appearance/structured-data/profile-page
export const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url,
  mainEntity: {
    "@type": "Person",
    "@id": url + "#person",
    name: "Theresa De Ocampo",
    alternateName: ["Teriz De Ocampo", "Maria Theresa De Ocampo"],
    description:
      "Full-stack and AI engineer building web products, cloud systems, and AI applications.",
    url,
    image: new URL(portrait, url).href,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Polytechnic University of the Philippines"
    },
    sameAs: [
      "https://github.com/theresa-de-ocampo",
      "https://www.linkedin.com/in/ma-theresa7/"
    ]
  }
};
