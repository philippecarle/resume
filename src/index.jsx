import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/barlow/200.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/800.css";
import "./index.scss";
import "bootstrap";
import Resume from "./Resume";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Resume />
  </React.StrictMode>,
);
