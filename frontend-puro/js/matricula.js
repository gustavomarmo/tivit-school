const API_URL = "http://localhost:5051/api/matricula"; 
let solicitacaoId = null;
let dadosVagasAPI = []; 
let selecaoVaga = { serie: null, turno: null, valor: 0 };

/* --- GERENCIAMENTO DE TEMA --- */
document.addEventListener('DOMContentLoaded', () => {
    const sunBtn = document.getElementById('theme-sun');
    const moonBtn = document.getElementById('theme-moon');
    const body = document.body;

    const savedTheme = localStorage.getItem('theme') || 'light';
    aplicarTema(savedTheme);

    sunBtn.addEventListener('click', () => {
        aplicarTema('light');
    });

    moonBtn.addEventListener('click', () => {
        aplicarTema('dark');
    });

    function aplicarTema(tema) {
        if (tema === 'dark') {
            body.classList.add('dark-mode');
            moonBtn.classList.add('active');
            sunBtn.classList.remove('active');
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark-mode');
            sunBtn.classList.add('active');
            moonBtn.classList.remove('active');
            localStorage.setItem('theme', 'light');
        }
    }
});

function exibirModal(mensagem, tipo = 'info') {
    const modal = document.getElementById('custom-modal');
    const title = document.getElementById('modal-title');
    const msg = document.getElementById('modal-message');
    const icon = document.getElementById('modal-icon');

    msg.innerText = mensagem;
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);

    icon.className = 'modal-icon';
    if (tipo === 'erro') {
        icon.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
        icon.classList.add('error');
        title.innerText = "Ops! Algo deu errado";
    } else if (tipo === 'sucesso') {
        icon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        icon.classList.add('success');
        title.innerText = "Tudo certo!";
    } else {
        icon.innerHTML = '<i class="fa-solid fa-circle-info"></i>';
        icon.classList.add('info');
        title.innerText = "Atenção";
    }
}

function fecharModal() {
    const modal = document.getElementById('custom-modal');
    modal.classList.remove('active');
    setTimeout(() => { modal.style.display = 'none'; }, 300);
}

document.getElementById('form-step-1').addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';
    btn.disabled = true;

    const dados = {
        nomeCompleto: document.getElementById('nome').value,
        cpf: document.getElementById('cpf').value,
        email: document.getElementById('email').value,
        telefone: document.getElementById('telefone').value,
        dataNascimento: document.getElementById('dataNascimento').value
    };

    try {
        const response = await fetch(`${API_URL}/iniciar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        let result;
        const textResponse = await response.text(); 
        try { result = JSON.parse(textResponse); } catch(err) { throw new Error("Erro no servidor: " + textResponse.substring(0, 50)); }

        if (response.ok) {
            exibirModal(result.mensagem, 'sucesso');
            document.getElementById('email-display').innerText = dados.email;
            trocarPasso('step-1', 'step-otp');
        } else {
            exibirModal(result.mensagem || "Erro desconhecido", 'erro');
        }
    } catch (error) {
        exibirModal("Erro de conexão: " + error.message, 'erro');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
});

document.getElementById('form-otp').addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true;

    const codigo = document.getElementById('otp-code').value;
    const email = document.getElementById('email').value;

    try {
        const response = await fetch(`${API_URL}/validar-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, codigo: codigo })
        });

        const result = await response.json();

        if (response.ok) {
            solicitacaoId = result.idSolicitacao; 
            exibirModal(`Bem-vindo de volta, ${result.nome}!`, 'sucesso');
            trocarPasso('step-otp', 'step-2');
            atualizarProgresso(2);
        } else {
            exibirModal(result.mensagem || "Código inválido.", 'erro');
        }
    } catch (error) {
        exibirModal("Erro ao validar código.", 'erro');
    } finally {
        btn.disabled = false;
    }
});

document.getElementById('form-step-2').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!solicitacaoId) {
        exibirModal("Sessão perdida. Por favor, reinicie.", 'erro');
        return;
    }

    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';
    btn.disabled = true;

    const dadosComplementares = {
        solicitacaoId: solicitacaoId,
        enderecoCompleto: document.getElementById('endereco').value,
        rg: document.getElementById('rg').value,
        nomeResponsavel: document.getElementById('responsavel').value,
        contatoResponsavel: document.getElementById('contato-responsavel').value,
        escolaridadeAnterior: document.getElementById('escolaridade').value
    };

    try {
        const resDados = await fetch(`${API_URL}/dados-complementares`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosComplementares)
        });

        if (!resDados.ok) throw new Error("Erro ao salvar dados pessoais.");

        // 2. Uploads
        const arquivos = [
            { id: 'file-identidade', tipo: 0 },
            { id: 'file-historico', tipo: 1 },
            { id: 'file-residencia', tipo: 2 },
            { id: 'file-foto', tipo: 3 }
        ];

        for (const arq of arquivos) {
            const input = document.getElementById(arq.id);
            if (input && input.files.length > 0) {
                const formData = new FormData();
                formData.append('solicitacaoId', solicitacaoId);
                formData.append('tipo', arq.tipo);
                formData.append('arquivo', input.files[0]);

                await fetch(`${API_URL}/upload`, { method: 'POST', body: formData });
            }
        }

        exibirModal("Dados e documentos salvos com sucesso!", 'sucesso');
        trocarPasso('step-2', 'step-3');
        atualizarProgresso(3);
        carregarVagas(); 

    } catch (error) {
        exibirModal(error.message, 'erro');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
});

async function carregarVagas() {
    const loading = document.getElementById('loading-vagas');
    const container = document.getElementById('container-vagas');
    
    loading.style.display = 'block';
    container.style.display = 'none';

    try {
        const response = await fetch(`${API_URL}/vagas-disponiveis`);
        if (!response.ok) throw new Error("Falha ao buscar vagas");
        
        dadosVagasAPI = await response.json();
        
        // Popula Select
        const seriesUnicas = [...new Set(dadosVagasAPI.map(item => item.opt.serie))];
        const selectSerie = document.getElementById('select-serie');
        
        selectSerie.innerHTML = '<option value="">Selecione uma opção...</option>';
        seriesUnicas.forEach(serie => {
            const opt = document.createElement('option');
            opt.value = serie;
            opt.innerText = serie;
            selectSerie.appendChild(opt);
        });

        loading.style.display = 'none';
        container.style.display = 'block';

    } catch (error) {
        exibirModal("Erro ao carregar opções de matrícula.", 'erro');
        console.error(error);
    }
}

document.getElementById('select-serie').addEventListener('change', function(e) {
    const serieEscolhida = e.target.value;
    const divTurnos = document.getElementById('lista-turnos');
    const groupTurno = document.getElementById('group-turno');
    const msgSemVaga = document.getElementById('msg-sem-vaga');
    
    divTurnos.innerHTML = '';
    selecaoVaga = { serie: serieEscolhida, turno: null, valor: 0 };
    document.getElementById('resumo-financeiro').style.display = 'none';
    document.getElementById('btn-finalizar-vaga').disabled = true;

    if (!serieEscolhida) {
        groupTurno.style.opacity = '0.5';
        groupTurno.style.pointerEvents = 'none';
        return;
    }

    const opcoes = dadosVagasAPI.filter(item => item.opt.serie === serieEscolhida);
    
    if (opcoes.length === 0) {
        msgSemVaga.style.display = 'block';
        return;
    }

    groupTurno.style.opacity = '1';
    groupTurno.style.pointerEvents = 'auto';
    msgSemVaga.style.display = 'none';

    opcoes.forEach(item => {
        const btn = document.createElement('div');
        const disponivel = item.disponivel;
        
        btn.className = 'btn-opcao-turno';
        btn.style.cssText = `border: 1px solid #ccc; padding: 10px 20px; border-radius: 6px; cursor: pointer; background: #fff; transition: all 0.2s; flex: 1; text-align: center; min-width: 80px;`;
        
        if (!disponivel) {
            btn.style.opacity = '0.6';
            btn.style.cursor = 'not-allowed';
            btn.style.background = '#f5f5f5';
            btn.innerHTML = `<strong>${item.opt.turno}</strong><br><small style="color:red">Lotado</small>`;
        } else {
            btn.innerHTML = `<strong>${item.opt.turno}</strong><br><small style="color:green">${item.vagasRestantes} vagas</small>`;
            btn.onclick = () => selecionarTurno(btn, item);
        }
        divTurnos.appendChild(btn);
    });
});

function selecionarTurno(elementoBtn, dadosItem) {
    document.querySelectorAll('.btn-opcao-turno').forEach(b => {
        b.style.borderColor = '#ccc';
        b.style.backgroundColor = '#fff';
        b.style.color = '#000';
    });

    elementoBtn.style.borderColor = 'var(--brand-primary)';
    elementoBtn.style.backgroundColor = 'var(--brand-primary)';
    elementoBtn.style.color = '#fff';

    selecaoVaga.turno = dadosItem.opt.turno;
    selecaoVaga.valor = dadosItem.opt.valor;

    document.getElementById('valor-display').innerText = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selecaoVaga.valor);
    document.getElementById('resumo-financeiro').style.display = 'block';
    document.getElementById('btn-finalizar-vaga').disabled = false;
}

document.getElementById('form-step-3').addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-finalizar-vaga');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processando...';
    btn.disabled = true;

    try {
        const payload = {
            solicitacaoId: solicitacaoId,
            serie: selecaoVaga.serie,
            turno: selecaoVaga.turno
        };

        const response = await fetch(`${API_URL}/selecionar-vaga`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            trocarPasso('step-3', 'step-4');
            atualizarProgresso(4);
        } else {
            const err = await response.json();
            exibirModal(err.mensagem || "Erro ao selecionar vaga.", 'erro');
        }

    } catch (error) {
        exibirModal("Erro de conexão.", 'erro');
    } finally {
        btn.innerHTML = 'Confirmar e Ver Contrato';
        btn.disabled = false;
    }
});

function trocarPasso(atual, proximo) {
    document.getElementById(atual).classList.remove('active');
    document.getElementById(proximo).classList.add('active');
}

function atualizarProgresso(stepNum) {
    document.querySelectorAll('.progress-step').forEach((el, index) => {
        if (index + 1 <= stepNum) el.classList.add('active');
        else el.classList.remove('active');
    });
}

function voltarPasso1() { trocarPasso('step-otp', 'step-1'); }
function voltarParaPasso2() { trocarPasso('step-3', 'step-2'); atualizarProgresso(2); }