export function bindChallengePanel(root, { loadChallenge, submitAnswer, onSolved, onFailed }) {
  const image = root.querySelector(".challenge-image");
  const status = root.querySelector(".challenge-status");
  const form = root.querySelector("form");
  const input = root.querySelector('input[name="answer"]');
  const loadButton = root.querySelector('[data-action="load"]');
  const submitButton = form.querySelector('button[type="submit"]');

  async function load() {
    status.dataset.state = "busy";
    status.textContent = "Requesting a new puzzle from the server...";
    image.hidden = true;
    image.removeAttribute("src");
    input.value = "";
    loadButton.disabled = true;
    submitButton.disabled = true;

    try {
      const challenge = await loadChallenge();
      image.src = challenge.imageUrl;
      image.hidden = false;
      status.dataset.state = "";
      status.textContent = challenge.prompt;
      input.focus();
      submitButton.disabled = false;
    } catch (error) {
      status.dataset.state = "bad";
      status.textContent = error.message;
    } finally {
      loadButton.disabled = false;
    }
  }

  loadButton.addEventListener("click", () => {
    load();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    status.dataset.state = "busy";
    status.textContent = "Checking your reading on the server...";

    try {
      const result = await submitAnswer(Number(input.value));
      status.dataset.state = result.correct ? "ok" : "bad";
      status.textContent = result.message;
      if (result.correct) {
        input.value = "";
        onSolved?.(result);
      } else {
        onFailed?.(result);
      }
    } catch (error) {
      status.dataset.state = "bad";
      status.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });

  return { load };
}
