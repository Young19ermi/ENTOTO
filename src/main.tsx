
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.error("Service workers are not supported.");
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });

    console.log("ENTOTO service worker registered:", registration.scope);
  } catch (error) {
    console.error("ENTOTO service worker registration failed:", error);
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

void registerServiceWorker();
