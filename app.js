/* ===============================
   Initial Setup
=============================== */

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

let allowScroll = true;
let introPlayed = false;
let currentStep = -1;
let activeCard = null;

document.addEventListener("DOMContentLoaded", () => {

  const body = document.body;
  const hero = document.querySelector(".hero");
  const reveal = document.querySelector(".reveal");
  const cardFan = document.querySelector(".card-fan");
  const floatingNav = document.querySelector(".floating-nav");

  const workflow = document.querySelector(".workflow");
  const heading = document.querySelector(".workflow-heading");
  const steps = [...document.querySelectorAll(".workflow-step")];
  const svg = document.querySelector(".workflow-arrows");

  const cards = document.querySelectorAll(".info-card");

  body.classList.add("scroll-locked");

  /* ===============================
     Hero Load Animation
  =============================== */

  setTimeout(() => {
    hero.classList.add("loaded");
  }, 200);

  /* ===============================
     SVG Arrow Helpers
  =============================== */

  function updateSVGSize() {
    const rect = workflow.getBoundingClientRect();
    svg.setAttribute("width", rect.width);
    svg.setAttribute("height", rect.height);
    svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
  }

  updateSVGSize();
  window.addEventListener("resize", updateSVGSize);
  window.addEventListener("scroll", updateSVGSize);

  function drawArrowTrail(fromEl, toEl) {
    const svgRect = svg.getBoundingClientRect();
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    const x1 = fromRect.left + fromRect.width / 2 - svgRect.left;
    const y1 = fromRect.top + fromRect.height - svgRect.top;
    const x2 = toRect.left + toRect.width / 2 - svgRect.left;
    const y2 = toRect.top - svgRect.top;

    const midX = (x1 + x2) / 2;
    const curveY = y1 + 80;

    const pathId = `path-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("id", pathId);
    path.setAttribute("d", `M ${x1} ${y1} Q ${midX} ${curveY} ${x2} ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "transparent");

    svg.appendChild(path);

    const textPath = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
    textPath.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", `#${pathId}`);
    textPath.setAttribute("startOffset", "5%");
    textPath.textContent = "- - - - - - - - - - - - - - - - - - - - - - - - - - - >";

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("fill", "#5C0537");
    text.setAttribute("font-size", "1.2rem");
    text.setAttribute("font-weight", "bold");

    text.appendChild(textPath);
    svg.appendChild(text);
  }

  function activateHero() {
  if (introPlayed) return;

  hero.classList.add("activated", "absolute");
  reveal.classList.add("activated");
  cardFan.classList.add("reveal-active");

  introPlayed = true;
  allowScroll = false;

  // Show navbar
  setTimeout(() => {
    floatingNav?.classList.add("show");
  }, 600);

  // Release scroll lock & remove hijack
  setTimeout(() => {
    document.body.classList.remove("scroll-locked");
    removeScrollHijack();
  }, 1200);
}

window.addEventListener("keydown", (e) => {
  if (introPlayed) return;

  const triggerKeys = ["ArrowDown", "PageDown", "Enter", " "];

  if (triggerKeys.includes(e.key)) {
    e.preventDefault();
    activateHero();
  }
});



  /* ===============================
     Workflow Reveal
  =============================== */

  function revealNext() {
    currentStep++;

    if (currentStep === 0) {
      heading.classList.add("visible");
    } else if (currentStep <= steps.length) {
      const step = steps[currentStep - 1];
      step.classList.add("visible");

      if (currentStep > 1) {
        const prev = steps[currentStep - 2];
        requestAnimationFrame(() => drawArrowTrail(prev, step));
      }
    }
  }

  /* ===============================
     ONE-TIME Scroll Intro
  =============================== */

  function handleIntroScroll(e) {
    if (!allowScroll || introPlayed) return;

    e.preventDefault();

    hero.classList.add("activated", "absolute");
    reveal.classList.add("activated");
    cardFan.classList.add("reveal-active");

    introPlayed = true;
    allowScroll = false;

    // Show navbar after reveal starts
    setTimeout(() => {
      floatingNav?.classList.add("show");
    }, 600);

    // Release scrolling & remove hijack forever
    setTimeout(() => {
      body.classList.remove("scroll-locked");
      removeScrollHijack();
    }, 1200);
  }

  function removeScrollHijack() {
    window.removeEventListener("wheel", handleIntroScroll);
    window.removeEventListener("touchmove", handleIntroScroll);
  }

  window.addEventListener("wheel", handleIntroScroll, { passive: false });
  window.addEventListener("touchmove", handleIntroScroll, { passive: false });

  /* ===============================
     Workflow Scroll (Normal Scroll)
  =============================== */

  window.addEventListener("scroll", () => {
    if (!introPlayed) return;

    const triggerPoint = window.innerHeight * 0.7;

    steps.forEach((step, index) => {
      if (
        step.getBoundingClientRect().top < triggerPoint &&
        !step.classList.contains("visible")
      ) {
        revealNext();
      }
    });
  });

  /* ===============================
     Card Interaction
  =============================== */

  cards.forEach(card => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      cards.forEach(c => c.classList.remove("active"));

      if (activeCard === card) {
        activeCard = null;
      } else {
        card.classList.add("active");
        activeCard = card;
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (activeCard && !activeCard.contains(e.target)) {
      activeCard.classList.remove("active");
      activeCard = null;
    }
  });

});

/* ===============================
   Modal Logic
=============================== */

document.querySelectorAll(".open-modal").forEach(button => {
  button.addEventListener("click", () => {
    const modalId = button.getAttribute("data-target");
    document.getElementById(modalId)?.classList.add("show");
  });
});

document.querySelectorAll(".modal .close").forEach(closeBtn => {
  closeBtn.addEventListener("click", () => {
    closeBtn.closest(".modal")?.classList.remove("show");
  });
});

window.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.classList.remove("show");
  }
});
