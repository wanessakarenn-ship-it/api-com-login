// /frontend/script.js

const API_BASE_URL = 'http://localhost:3000/api';
const TOKEN_KEY = 'authToken';
const USER_ID_KEY = 'userId';

// --- Funções de Estado (Onde o Token é Armazenado) ---

function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function setAuthToken(token, userId) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_ID_KEY, userId);
    updateUI();
}

function clearAuthToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_ID_KEY);
    updateUI();
}

// --- Funções de UI (Interface) ---

function updateUI() {
    const token = getAuthToken();
    const userId = localStorage.getItem(USER_ID_KEY);
    const loginArea = document.getElementById('login-area');
    const protectedArea = document.getElementById('protected-area');
    const loggedUserId = document.getElementById('logged-user-id');

    if (token) {
        loginArea.style.display = 'none';
        protectedArea.style.display = 'block';
        loggedUserId.textContent = userId;
    } else {
        loginArea.style.display = 'block';
        protectedArea.style.display = 'none';
        loggedUserId.textContent = '';
    }
    document.getElementById('login-status').textContent = '';
    document.getElementById('results-output').textContent = 'Aguardando ação...';
}

function displayResult(data) {
    document.getElementById('results-output').textContent = JSON.stringify(data, null, 2);
}

// Função para formatar o JSON do Relatório A em HTML amigável
function formatReportA(reportData) {
    if (!reportData || reportData.status !== 'Sucesso') {
        // Lógica de erro ou formato inesperado
        return `
            <p style="color: red;">Erro ao processar Relatório A ou formato inesperado.</p>
            <pre>${JSON.stringify(reportData, null, 2)}</pre>
        `;
    }
    
    const summary = reportData.data;

    // Função auxiliar para formatar o valor monetário (se for uma string no JSON)
    const formatCurrency = (valueString) => {
        const value = parseFloat(valueString);
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };
    
    return `
        <div class="report-box">
            <h3>📊 ${reportData.title}</h3>
            <p><strong>Status da Geração:</strong> <span style="color: green;">${reportData.status}</span></p>
            <p><strong>Solicitado por User ID:</strong> ${reportData.user}</p>
            
            <hr>

            <h4>Resumo Executivo do Inventário:</h4>
            
            <div class="metrics-grid">
                <div class="metric-card">
                    <span class="metric-value" style="color: #007bff;">${summary.total_produto}</span>
                    <span class="metric-label">Total de Produtos Cadastrados</span>
                    <p class="metric-desc">Itens únicos catalogados no sistema.</p>
                </div>
                
                <div class="metric-card">
                    <span class="metric-value" style="color: #28a745;">${summary.total_categoria}</span>
                    <span class="metric-label">Categorias Ativas</span>
                    <p class="metric-desc">Total de agrupamentos distintos de produtos.</p>
                </div>
                
                <div class="metric-card">
                    <span class="metric-value" style="color: #dc3545;">${formatCurrency(summary.valor_estoque_total)}</span>
                    <span class="metric-label">Valor Total do Estoque</span>
                    <p class="metric-desc">Valor monetário total (Preço x Estoque de todos os itens).</p>
                </div>
            </div>
        </div>
    `;
}

// Função para formatar o JSON de logs em HTML amigável
function formatLogsToHtml(logData) {
    if (!logData || logData.totalActions === 0) {
        return '<p>Nenhuma ação rastreada para este usuário.</p>';
    }

    let html = `
        <h3>Total de Ações Rastreáveis: ${logData.totalActions}</h3>
        <table>
            <thead>
                <tr>
                    <th>Data/Hora</th>
                    <th>Ação</th>
                    <th>Detalhes</th>
                </tr>
            </thead>
            <tbody>
    `;

    logData.actions.forEach(log => {
        const date = new Date(log.criado_em).toLocaleString('pt-BR');
        
        html += `
            <tr>
                <td>${date}</td>
                <td><strong>${log.tipo_acao}</strong></td>
                <td>${log.detalhes || 'Nenhum detalhe adicional.'}</td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    return html;
}

// --- Funções da API ---

// Função auxiliar para chamar endpoints protegidos
async function fetchProtected(endpoint, method = 'GET', body = null) {
    const token = getAuthToken();
    if (!token) {
        displayResult({ error: "Token não encontrado. Faça login." });
        return null;
    }

    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
    };

    const config = {
        method: method,
        headers: headers,
        body: body ? JSON.stringify(body) : null
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (response.status === 401) {
        clearAuthToken(); // Token inválido ou expirado
        document.getElementById('login-status').textContent = 'Sessão expirada. Faça login novamente.';
        return null;
    }

    return data;
}


// Ação 1: Login
async function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const statusEl = document.getElementById('login-status');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.token) {
            setAuthToken(data.token, data.userId);
            statusEl.textContent = 'Login Bem-Sucedido!';
        } else {
            statusEl.textContent = `Erro no Login: ${data.error || 'Erro desconhecido'}`;
        }
    } catch (error) {
        statusEl.textContent = `Erro de Conexão: ${error.message}`;
    }
}

// Ação 2: Gerar Relatório A
async function generateReportA() {
    document.getElementById('results-output').textContent = "Gerando Relatório A...";
    const data = await fetchProtected('/reports/generateA', 'POST');
    
    const outputEl = document.getElementById('results-output');

    if (data && data.data && data.title && data.title.includes("Inventário")) {
        outputEl.innerHTML = formatReportA(data);
    } else if (data) {
        outputEl.textContent = JSON.stringify(data, null, 2); 
    }
}

// Ação 3: Ver Logs
async function viewMyLogs() {
    document.getElementById('results-output').textContent = "Buscando histórico de logs...";
    const data = await fetchProtected('/reports/myLogs');
    
    const outputEl = document.getElementById('results-output');

    if (data && data.actions) {
        outputEl.innerHTML = formatLogsToHtml(data); 
    } else if (data) {
        outputEl.textContent = JSON.stringify(data, null, 2); 
    }
}

// Ação 4: Logout
async function handleLogout() {
    const statusEl = document.getElementById('login-status');
    const token = getAuthToken();

    if (token) {
        try {
            // 1. Chamar o novo endpoint protegido de Logout
            const data = await fetchProtected('/auth/logout', 'POST'); 
            
            if (data && data.message) {
                 statusEl.textContent = 'Logout rastreado. Sessão encerrada.';
            } else {
                 statusEl.textContent = 'Logout não rastreado, mas sessão será encerrada localmente.';
            }

        } catch (error) {
            statusEl.textContent = 'Erro de conexão ao rastrear logout, mas encerrando sessão...';
        }
    }
    
    // 2. LIMPAR O TOKEN LOCALMENTE SEMPRE, GARANTINDO QUE O USUÁRIO SAI
    clearAuthToken();
    displayResult({});
}

// Inicializa a UI ao carregar a página
document.addEventListener('DOMContentLoaded', updateUI);