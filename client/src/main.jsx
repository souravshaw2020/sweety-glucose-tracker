import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import AuthProvider from "./context/AuthProvider";

import App from "./App";

import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,

            style: {
              background: "#ffffff",
              color: "#0f172a",
              borderRadius: "12px",
              padding: "14px 18px",
              fontSize: "14px",
              border: "1px solid #e2e8f0",
            },

            success: {
              iconTheme: {
                primary: "#0f766e",
                secondary: "#ffffff",
              },
            },

            error: {
              iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
              },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
