document.addEventListener('DOMContentLoaded', function() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100
        });
    }
    
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
    
    loadUserData();
    
    if (document.getElementById('transactionsList')) {
        loadTransactions();
        initializeCharts();
    }
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

function showRegisterForm(event) {
    event.preventDefault();
    document.getElementById('login-form').classList.add('d-none');
    document.getElementById('register-form').classList.remove('d-none');
}

function showLoginForm(event) {
    event.preventDefault();
    document.getElementById('register-form').classList.add('d-none');
    document.getElementById('login-form').classList.remove('d-none');
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(inputId + 'Icon');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    }
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    const user = {
        email: email,
        name: email.split('@')[0],
        loginDate: new Date().toISOString()
    };
    
    if (rememberMe) {
        localStorage.setItem('nikelUser', JSON.stringify(user));
    } else {
        sessionStorage.setItem('nikelUser', JSON.stringify(user));
    }
    
    window.location.href = 'dashboard.html';
}

function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    if (password !== confirmPassword) {
        alert('As senhas não coincidem!');
        return;
    }
    
    document.getElementById('register-form').classList.add('d-none');
    document.getElementById('success-message').classList.remove('d-none');
    
    const user = {
        name: name,
        email: email,
        registerDate: new Date().toISOString()
    };
    
    localStorage.setItem('nikelUser', JSON.stringify(user));
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 2000);
}

function loadUserData() {
    const user = JSON.parse(localStorage.getItem('nikelUser') || sessionStorage.getItem('nikelUser') || '{}');
    
    if (user.name) {
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = user.name;
        }
    }
}

let transactions = [];

function loadTransactions() {
    const savedTransactions = localStorage.getItem('nikelTransactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    } else {
        transactions = [
            {
                id: 1,
                date: '2025-11-10',
                description: 'Salário',
                category: 'Salário',
                type: 'income',
                amount: 5000.00
            },
            {
                id: 2,
                date: '2025-11-09',
                description: 'Supermercado',
                category: 'Alimentação',
                type: 'expense',
                amount: 350.00
            },
            {
                id: 3,
                date: '2025-11-08',
                description: 'Combustível',
                category: 'Transporte',
                type: 'expense',
                amount: 200.00
            },
            {
                id: 4,
                date: '2025-11-07',
                description: 'Netflix',
                category: 'Lazer',
                type: 'expense',
                amount: 39.90
            },
            {
                id: 5,
                date: '2025-11-06',
                description: 'Freelance',
                category: 'Investimentos',
                type: 'income',
                amount: 1500.00
            }
        ];
        saveTransactions();
    }
    
    renderTransactions();
    updateSummary();
}

function saveTransactions() {
    localStorage.setItem('nikelTransactions', JSON.stringify(transactions));
}

function addTransaction(event) {
    event.preventDefault();
    
    const type = document.querySelector('input[name="type"]:checked').value;
    const description = document.getElementById('description').value;
    const category = document.getElementById('category').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const date = document.getElementById('date').value;
    
    const transaction = {
        id: Date.now(),
        date: date,
        description: description,
        category: category,
        type: type,
        amount: amount
    };
    
    transactions.unshift(transaction);
    saveTransactions();
    renderTransactions();
    updateSummary();
    updateCharts();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('addTransactionModal'));
    modal.hide();
    
    document.getElementById('transactionForm').reset();
    document.getElementById('typeIncome').checked = true;
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

function renderTransactions(filter = 'all') {
    const tbody = document.getElementById('transactionsList');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const filteredTransactions = filter === 'all' 
        ? transactions 
        : transactions.filter(t => t.type === filter);
    
    if (filteredTransactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4 text-muted">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    Nenhuma transação encontrada
                </td>
            </tr>
        `;
        return;
    }
    
    filteredTransactions.forEach(transaction => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDate(transaction.date)}</td>
            <td>${transaction.description}</td>
            <td><span class="badge bg-secondary">${transaction.category}</span></td>
            <td>
                ${transaction.type === 'income' 
                    ? '<span class="badge bg-success"><i class="bi bi-arrow-down-circle me-1"></i>Receita</span>'
                    : '<span class="badge bg-danger"><i class="bi bi-arrow-up-circle me-1"></i>Despesa</span>'
                }
            </td>
            <td class="text-end ${transaction.type === 'income' ? 'transaction-income' : 'transaction-expense'}">
                ${transaction.type === 'income' ? '+' : '-'} R$ ${transaction.amount.toFixed(2)}
            </td>
            <td class="text-center">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTransaction(${transaction.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterTransactions(filter) {
    const buttons = document.querySelectorAll('.btn-group .btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    renderTransactions(filter);
}

function deleteTransaction(id) {
    if (confirm('Deseja realmente excluir esta transação?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        renderTransactions();
        updateSummary();
        updateCharts();
    }
}

function updateSummary() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    const totalBalanceEl = document.getElementById('totalBalance');
    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpensesEl = document.getElementById('totalExpenses');
    
    if (totalBalanceEl) totalBalanceEl.textContent = `R$ ${balance.toFixed(2)}`;
    if (totalIncomeEl) totalIncomeEl.textContent = `R$ ${totalIncome.toFixed(2)}`;
    if (totalExpensesEl) totalExpensesEl.textContent = `R$ ${totalExpenses.toFixed(2)}`;
}

let financeChart, categoryChart;

function initializeCharts() {
    const ctxFinance = document.getElementById('financeChart');
    if (ctxFinance && typeof Chart !== 'undefined') {
        financeChart = new Chart(ctxFinance, {
            type: 'line',
            data: {
                labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
                datasets: [{
                    label: 'Receitas',
                    data: [5000, 5200, 5100, 5300, 5500, 5400, 5600, 5800, 5700, 5900, 6000, 6500],
                    borderColor: 'rgb(25, 135, 84)',
                    backgroundColor: 'rgba(25, 135, 84, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Despesas',
                    data: [3000, 3200, 2900, 3100, 3300, 3200, 3400, 3300, 3500, 3400, 3600, 3800],
                    borderColor: 'rgb(220, 53, 69)',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'R$ ' + value;
                            }
                        }
                    }
                }
            }
        });
    }
    
    const ctxCategory = document.getElementById('categoryChart');
    if (ctxCategory && typeof Chart !== 'undefined') {
        const categoryData = getCategoryData();
        
        categoryChart = new Chart(ctxCategory, {
            type: 'doughnut',
            data: {
                labels: categoryData.labels,
                datasets: [{
                    data: categoryData.values,
                    backgroundColor: [
                        '#667eea',
                        '#764ba2',
                        '#f093fb',
                        '#4facfe',
                        '#43e97b',
                        '#fa709a',
                        '#fee140',
                        '#30cfd0'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

function getCategoryData() {
    const categories = {};
    
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            if (!categories[t.category]) {
                categories[t.category] = 0;
            }
            categories[t.category] += t.amount;
        });
    
    return {
        labels: Object.keys(categories),
        values: Object.values(categories)
    };
}

function updateCharts() {
    if (categoryChart) {
        const categoryData = getCategoryData();
        categoryChart.data.labels = categoryData.labels;
        categoryChart.data.datasets[0].data = categoryData.values;
        categoryChart.update();
    }
}

function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const currentScroll = window.pageYOffset;
    
    if (navbar && !navbar.classList.contains('navbar-expand-lg')) {
        if (currentScroll > lastScroll && currentScroll > 100) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
    }
    
    lastScroll = currentScroll;
});

(function() {
    'use strict';
    const forms = document.querySelectorAll('.needs-validation');
    
    Array.from(forms).forEach(function(form) {
        form.addEventListener('submit', function(event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        }, false);
    });
})();

const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        alert('Mensagem enviada com sucesso! Entraremos em contato em breve.');
        
        this.reset();
    });
}

console.log('%cNikel - Sua Carteira Digital', 'color: #667eea; font-size: 24px; font-weight: bold;');
console.log('%cDesenvolvido com ❤️', 'color: #764ba2; font-size: 14px;');
