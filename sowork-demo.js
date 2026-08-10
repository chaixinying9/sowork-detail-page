"use strict";

window.requestAnimationFrame(() => document.body.classList.add("is-ready"));

const restoreDemoAfterHistoryNavigation = () => {
  document.body.classList.add("is-ready");
  document.querySelectorAll(".reveal").forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) item.classList.add("is-visible");
  });
  document.querySelectorAll("video[autoplay]").forEach((video) => {
    video.muted = true;
    video.play().catch(() => {});
  });
};

window.addEventListener("pageshow", restoreDemoAfterHistoryNavigation);

document.querySelectorAll(".speech-grid, .rewrite-grid").forEach((grid) => {
  grid.querySelectorAll(".reveal").forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${index * 90}ms`);
  });
});

const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8%", threshold: 0.08 },
  );

  reveals.forEach((item) => observer.observe(item));
} else {
  reveals.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".download-button").forEach((button) => {
  button.addEventListener("click", () => {
    button.animate(
      [
        { transform: "translateY(-4px) scale(1)" },
        { transform: "translateY(-4px) scale(0.98)" },
        { transform: "translateY(-4px) scale(1)" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  });
});

const interactiveDemo = document.querySelector("#sowork-interactive-demo");
const demoForm = document.querySelector("#hero-demo-form");
const demoChatForm = document.querySelector("#demo-chat-form");

if (interactiveDemo && demoForm && demoChatForm) {
  const demoInput = demoForm.querySelector("input");
  const demoChatInput = demoChatForm.querySelector("input");
  const demoChatButton = demoChatForm.querySelector("button");
  const demoChat = interactiveDemo.querySelector(".demo-chat");
  const demoQuestion = interactiveDemo.querySelector("[data-demo-question]");
  const demoTaskLabel = interactiveDemo.querySelector("[data-demo-task-label]");
  const demoTime = interactiveDemo.querySelector("[data-demo-time]");
  const demoStatus = interactiveDemo.querySelector("[data-demo-status]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let demoReplyTimer;

  const updateFormState = (form) => {
    const input = form.querySelector("input");
    form.classList.toggle("has-value", Boolean(input.value.trim()));
  };

  const showEmptyHint = (form, input) => {
    input.focus();
    form.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-5px)" },
        { transform: "translateX(5px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 220, easing: "ease-out" },
    );
  };

  const formatTime = () =>
    new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());

  const startConversation = (question) => {
    window.clearTimeout(demoReplyTimer);
    demoQuestion.textContent = question;
    demoTaskLabel.textContent = question;
    demoTaskLabel.parentElement.title = question;
    demoTime.textContent = formatTime();
    demoStatus.textContent = "思考中...";
    interactiveDemo.classList.remove("is-replied");
    interactiveDemo.classList.add("is-chat");
    demoChat.setAttribute("aria-hidden", "false");
    demoChatInput.value = "";
    demoChatInput.disabled = true;
    demoChatInput.placeholder = "Agent 思考中...";
    demoChatButton.disabled = true;
    updateFormState(demoChatForm);

    if (!reducedMotion.matches) {
      demoQuestion.parentElement.animate(
        [
          { opacity: 0, transform: "translateY(-8px) scale(0.98)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      demoTaskLabel.parentElement.animate(
        [
          { opacity: 0, transform: "translateX(-10px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      demoStatus.parentElement.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 420, delay: 100, fill: "backwards", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }

    demoReplyTimer = window.setTimeout(
      () => {
        interactiveDemo.classList.add("is-replied");
        demoStatus.textContent = "已思考完成";
        demoChatInput.disabled = false;
        demoChatInput.placeholder = "快告诉我您的问题或需求吧～";
        demoChatButton.disabled = false;
      },
      reducedMotion.matches ? 120 : 1100,
    );
  };

  demoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = demoInput.value.trim();

    if (!question) {
      showEmptyHint(demoForm, demoInput);
      return;
    }

    demoInput.blur();
    startConversation(question);
  });

  demoChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = demoChatInput.value.trim();

    if (!question) {
      showEmptyHint(demoChatForm, demoChatInput);
      return;
    }

    startConversation(question);
  });

  [demoForm, demoChatForm].forEach((form) => {
    form.querySelector("input").addEventListener("input", () => updateFormState(form));
  });
}
