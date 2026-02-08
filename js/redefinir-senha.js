const body = document.body;
const sunBtn = document.getElementById('theme-sun');
const moonBtn = document.getElementById('theme-moon');

function applySavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
        moonBtn.classList.add('active');
        sunBtn.classList.remove('active');
    } else {
        body.classList.remove('dark-mode');
        sunBtn.classList.add('active');
        moonBtn.classList.remove('active');
    }
}

sunBtn.addEventListener('click', function() {
    body.classList.remove('dark-mode');
    sunBtn.classList.add('active');
    moonBtn.classList.remove('active');
    localStorage.setItem('theme', 'light');
});

moonBtn.addEventListener('click', function() {
    body.classList.add('dark-mode');
    moonBtn.classList.add('active');
    sunBtn.classList.remove('active');
    localStorage.setItem('theme', 'dark');
});

applySavedTheme();

const forgotForm = document.getElementById('forgot-form');
const emailInput = document.getElementById('recovery-email');

forgotForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = emailInput.value;

    if (!email) {
        alert("Por favor, digite um e-mail válido.");
        return;
    }
    
    const btn = forgotForm.querySelector('.submit-btn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';
    btn.disabled = true;

    setTimeout(() => {
        alert(`Um código de redefinição foi enviado para: ${email}\n\n(Como não temos backend, verifique seu console ou considere o código '1234')`);
        
        console.log(`[SIMULAÇÃO] Email de recuperação enviado para ${email}. Código: 1234`);
        
        window.location.href = 'login.html';
        
        btn.innerHTML = originalText;
        btn.disabled = false;
        
    }, 2000);
});