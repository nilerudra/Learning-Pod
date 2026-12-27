import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
export { APP_ROUTES } from "./routes";
export { FAQ } from "./components/landing/faq";

// Used only by the build. The tree must match main.jsx.
export const renderHome = () =>
  renderToString(
    <StrictMode>
      <StaticRouter location="/">
        <App />
      </StaticRouter>
    </StrictMode>
  );
