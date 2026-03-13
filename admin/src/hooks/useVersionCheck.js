import { useEffect } from "react";

export default function useVersionCheck(interval = 30000) {
  useEffect(() => {
    async function check() {
      try {
        const res = await fetch(`/version.json?ts=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const { version } = await res.json();
        const old = localStorage.getItem("app_version");

        if (old && old !== version) {
          console.log("New version detected -> hard reload");
          window.location.reload(true);
        }

        localStorage.setItem("app_version", version);
      } catch (err) {
        console.error("Version check failed:", err);
      }
    }

    check(); // run once on load
    const id = setInterval(check, interval); // run every 30s
    return () => clearInterval(id);
  }, [interval]);
}
