
(async function () {

    const script = document.currentScript;

    const chatbotId = script.dataset.chatbotId;

    const baseUrl = new URL(script.src).origin;

    if (!chatbotId) return;

    try {

        const response = await fetch(
            `${baseUrl}/api/widgets/${chatbotId}/public-config`
        );

        if (!response.ok) return;

        const config = await response.json();

        const settings = config.widgetConfig || {};

        const side = settings.position === "bottom-left"
            ? "left"
            : "right";

        const button = document.createElement("button");

        button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/><path d="M8 9h8M8 13h5"/></svg>';

        button.setAttribute("aria-label", "Open customer support");

        Object.assign(button.style, {
            position: "fixed",
            bottom: "20px",
            [side]: "20px",
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            border: "none",
            background: settings.primaryColor || "#2563eb",
            color: "white",
            cursor: "pointer",
            zIndex: "2147483647",
            boxShadow: "0 10px 30px rgba(15,23,42,0.18)",
            display: "grid",
            placeItems: "center",
            transition: "transform 180ms ease, opacity 180ms ease"
        });

        const iframe = document.createElement("iframe");

        iframe.title = "Customer support chat";

        iframe.src =
            `${baseUrl}/chat.html?chatbotId=` +
            encodeURIComponent(chatbotId);

        Object.assign(iframe.style, {
            position: "fixed",
            bottom: "86px",
            [side]: "20px",
            width: "min(370px, calc(100vw - 24px))",
            height: "min(560px, calc(100dvh - 100px))",
            border: "none",
            borderRadius: "18px",
            boxShadow: "0 18px 50px rgba(15,23,42,0.18)",
            display: "none",
            zIndex: "2147483646",
            background: "white"
        });

        button.addEventListener("click", () => {

            const isOpen = iframe.style.display === "block";

            iframe.style.display = isOpen ? "none" : "block";

            button.innerHTML = isOpen
                ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/><path d="M8 9h8M8 13h5"/></svg>'
                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="22" height="22"><path d="M18 6 6 18M6 6l12 12"/></svg>';

            button.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );

        });

        document.body.appendChild(iframe);

        document.body.appendChild(button);

    } catch (error) {

        console.error("Widget initialization failed", error);

    }

})();
