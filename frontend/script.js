document.addEventListener('DOMContentLoaded', function () {
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const rememberMeCheckbox = document.getElementById('rememberMe');
  const loginBtn = document.getElementById('loginBtn');
  const resultDiv = document.getElementById('result');
  const form = document.getElementById('loginForm');
  const darkModeToggle = document.getElementById('darkModeToggle');

  // Dark mode gestion
  function setDarkMode(on) {
    if (on) {
      document.body.classList.add('dark');
      localStorage.setItem('darkMode', '1');
      darkModeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      darkModeToggle.title = 'Désactiver le mode sombre';
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('darkMode', '0');
      darkModeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      darkModeToggle.title = 'Activer le mode sombre';
    }
  }
  // Initialisation dark mode
  setDarkMode(localStorage.getItem('darkMode') === '1');
  darkModeToggle.addEventListener('click', () => {
    setDarkMode(!document.body.classList.contains('dark'));
  });

  // Gère la connexion
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const rememberMe = rememberMeCheckbox.checked;
    
    resultDiv.className = 'result-badge';
    resultDiv.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connexion en cours...';
    
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, rememberMe })
      });
      const data = await response.json();
      if (data.success) {
        resultDiv.className = 'result-badge valid';
        resultDiv.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + data.message;
        // Redirection vers le tableau de bord après connexion réussie
        setTimeout(() => {
          window.location.href = '/dashboard.html';
        }, 1500);
      } else {
        resultDiv.className = 'result-badge invalid';
        resultDiv.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + data.message;
      }
    } catch (err) {
      resultDiv.className = 'result-badge invalid';
      resultDiv.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Erreur de connexion au serveur.';
    }
  });
});
