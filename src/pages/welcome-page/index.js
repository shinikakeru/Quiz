import { getCurrentUser, clearCurrentUser } from '../../data/auth.js';

const authContainer = document.querySelector('[data-auth-actions]');
const guestLinks = authContainer
  ? [...authContainer.querySelectorAll('a[href*="register-page"], a[href*="login-page"]')]
  : [];

const renderHeaderAuth = () => {
  if (!authContainer) return;

  const user = getCurrentUser();
  const existingPanel = authContainer.querySelector('[data-auth-user]');

  if (!user) {
    guestLinks.forEach((link) => {
      link.hidden = false;
    });
    existingPanel?.remove();
    return;
  }

  guestLinks.forEach((link) => {
    link.hidden = true;
  });

  if (!existingPanel) {
    const panel = document.createElement('div');
    panel.dataset.authUser = 'true';
    panel.style.display = 'flex';
    panel.style.alignItems = 'center';
    panel.style.gap = '10px';

    const usernameSpan = document.createElement('span');
    usernameSpan.textContent = user.username;

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.textContent = 'Выйти';
    logoutBtn.addEventListener('click', () => {
      clearCurrentUser();
      renderHeaderAuth();
    });

    panel.append(usernameSpan, logoutBtn);
    authContainer.append(panel);
  }
}

renderHeaderAuth();