// ---- Waky shared behaviour ----

// Replace with the real WhatsApp business number (country code + number, no + or spaces)
const WHATSAPP_NUMBER = "919105999888";

function waLink(message) {
  const text = encodeURIComponent(
    message || "Hi Waky, I'd like to book a free consultation."
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

document.querySelectorAll("[data-wa-button]").forEach(el => {
  el.setAttribute("href", waLink(el.getAttribute("data-wa-message")));
  el.setAttribute("target", "_blank");
  el.setAttribute("rel", "noopener");
});


// Mark current nav link active
const path = window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach(a => {
  if (a.getAttribute("href") === path) {
    a.classList.add("active");
  }
});




// ---- Contact Form ----

const form = document.getElementById("contact-form");

function showFormError(message) {
  const el = document.getElementById("form-error");
  if (!el) return;
  el.textContent = message || "Something went wrong. Please try again.";
  el.hidden = false;
}

if (form) {
  form.addEventListener("submit", async function (e) {

    e.preventDefault();

    const formError = document.getElementById("form-error");
    if (formError) formError.hidden = true;

    const data = new FormData(form);

    try {

      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json"
        },
        body: data
      });

      const result = await response.json();

      console.log("Contact Form Status:", response.status);
      console.log("Contact Form Result:", result);

      if (result.success) {

        document.querySelector(".contact-left").style.display = "none";

        document.querySelector(".contact-layout").style.gridTemplateColumns = "1fr";

        document.getElementById("contact-card").style.maxWidth = "650px";

        document.getElementById("contact-card").style.margin = "0 auto";

        document.querySelector("footer.site").style.display = "none";

        document.getElementById("contact-card").innerHTML = `
          <h2>✓ Request received!</h2>

          <p>Thanks for reaching out to Waky.</p>

          <p>We'll review your requirements and get back to you shortly.</p>

          <a href="index.html" class="btn btn-primary">
            Back to Home
          </a>
        `;

      } else {

        showFormError(result.message);

      }

    } catch (error) {

      console.error("Contact Form Error:", error);
      showFormError("Network error. Please try again.");

    }

  });
}
const otpBtn = document.getElementById("testOtpBtn");

if (otpBtn) otpBtn.addEventListener("click", async function () {

    console.log("🚀 BUTTON CLICKED");

    const phone = "+919753999888";

    try {
        console.log("📡 CALLING ZOHO API...");

        

        const response = await fetch(
            "https://www.zohoapis.in/creator/custom/mindlappvtltd/Send_OTP?publickey=xRTH2rD0N9uCxyZSeYp3Fe53p",
            {
                method: "POST",
                body: JSON.stringify({
                    Phone: "+919753999888"
                })
            }
        );

        console.log("📥 RESPONSE STATUS:", response.status);

        const result = await response.text();

        console.log("📦 ZOHO RESPONSE:", result);

        alert("SUCCESS! Response received. Check Console.");

    } catch (error) {

        console.error("❌ FETCH ERROR:", error);

        alert("API FAILED! Check Console.");
    }

});

const bookButton = document.getElementById("bookAppointmentBtn");

if (bookButton) {
  bookButton.addEventListener("click", async () => {

    try {
      const response = await fetch(
        "https://waky-api-proxy.info-dville.workers.dev",
        {
          method: "POST"
        }
      );

      const data = await response.json();

      alert(data.message);

    } catch (error) {
      console.error(error);
      alert("Worker connection failed.");
    }

  });
}



// ---- Design layer: mobile menu, header state, scroll reveal ----

document.documentElement.classList.add("js");

(function () {
  const header = document.querySelector("header.site");
  const nav = document.querySelector("header.site .nav");
  const links = document.querySelector(".nav-links");

  if (header && nav && links) {
    const toggle = document.createElement("button");
    toggle.className = "nav-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span></span>";
    nav.appendChild(toggle);

    const setOpen = open => {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.documentElement.style.setProperty("--hdr", header.offsetHeight + "px");
    };

    toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("nav-open")));
    links.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", () => { if (innerWidth > 860) setOpen(false); });

    const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const targets = document.querySelectorAll(
    ".hero-grid > *, .section-head, .card, .waky-service-card, .fw-step, .stack-card, .stack-heading, .trusted-title, .cta-card"
  );

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    targets.forEach(el => {
      el.style.setProperty("--d", Math.min([...el.parentElement.children].indexOf(el), 4) * 0.08 + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  } else {
    targets.forEach(el => el.classList.add("in"));
  }
})();


// ---- Stack cards: dots for the phone slider (hidden on wider screens by CSS) ----

(function () {
  const track = document.querySelector(".stack-grid");
  if (!track) return;

  const cards = [...track.querySelectorAll(".stack-card")];
  const dots = document.createElement("div");
  dots.className = "stack-dots";

  const buttons = cards.map((card, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show card ${i + 1} of ${cards.length}`);
    dot.addEventListener("click", () => {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: calm ? "auto" : "smooth" });
    });
    dots.appendChild(dot);
    return dot;
  });
  track.after(dots);

  const update = () => {
    // The last card can't reach the left edge, so measure progress over the whole track
    const max = track.scrollWidth - track.clientWidth;
    const current = max > 0 ? Math.round((track.scrollLeft / max) * (cards.length - 1)) : 0;
    buttons.forEach((b, i) => i === current ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  };
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
