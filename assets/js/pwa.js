"use strict";

(() => {
  const installButton = document.getElementById("pwa-install");
  const isWebOrigin = location.protocol === "http:" || location.protocol === "https:";
  const userAgent = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let deferredInstallPrompt = null;

  const isStandalone = () =>
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  const hideInstallButton = () => {
    if (installButton) installButton.hidden = true;
  };

  const showInstallButton = () => {
    if (!installButton || !isWebOrigin || isStandalone()) return;
    installButton.hidden = false;
    Object.assign(installButton.style, {
      position: "fixed",
      right: "max(14px, env(safe-area-inset-right))",
      bottom: "max(14px, env(safe-area-inset-bottom))",
      zIndex: "99999",
      border: "2px solid #e8b95f",
      borderRadius: "14px",
      padding: "10px 14px",
      background: "#082f3a",
      color: "#fff3c4",
      font: "800 14px system-ui, sans-serif",
      boxShadow: "0 5px 18px rgba(0,0,0,.3)",
      cursor: "pointer"
    });
  };

  if (!isWebOrigin) {
    hideInstallButton();
    return;
  }

  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = "./manifest.webmanifest";
  document.head.appendChild(manifest);

  // iOS não dispara beforeinstallprompt: oferece instruções próprias.
  if (isIOS && !isStandalone()) showInstallButton();

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallButton();
  });

  installButton?.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch (error) {
        console.warn("Tiki Trail: instalação não concluída.", error);
      } finally {
        hideInstallButton();
      }
      return;
    }

    if (isIOS) {
      window.alert(
        "Para instalar o Tiki Trail no iPhone ou iPad:\n\n" +
        "1. Abra esta página no Safari.\n" +
        "2. Toque no botão Compartilhar.\n" +
        "3. Escolha “Adicionar à Tela de Início”.\n" +
        "4. Confirme em “Adicionar”."
      );
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    hideInstallButton();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
        registration.update().catch(() => {});
      } catch (error) {
        console.warn("Tiki Trail: service worker não pôde ser registrado.", error);
      }
    });
  }
})();
