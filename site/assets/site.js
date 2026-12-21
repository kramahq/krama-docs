// The one script on the site: a copy button beside the install command. Without it the command is still there to select.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  if (!navigator.clipboard) return;
  for (const box of document.querySelectorAll('[data-copy]')) {
    const code = box.querySelector('code');
    const button = box.querySelector('button');
    if (!code || !button) continue;
    button.hidden = false;
    button.setAttribute('aria-label', `Copy the command ${code.textContent}`);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select and copy';
      }
      setTimeout(() => {
        button.textContent = 'Copy';
      }, 2000);
    });
  }
});
