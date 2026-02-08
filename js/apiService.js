
/**
 * Simula uma espera de rede
 * @param {number} ms - Tempo em milissegundos para a espera.
 */
const simulateNetworkDelay = (ms = 300) => new Promise(res => setTimeout(res, ms));


let _calendarEvents = JSON.parse(localStorage.getItem('calendarEvents')) || {};

let _mockStudentData = [
    { matricula: "2025001", nome: "Ana Silva", turma: "9º Ano A", status: "Ativo" },
    { matricula: "2025002", nome: "Carlos Santos", turma: "9º Ano A", status: "Ativo" },
    { matricula: "2025003", nome: "Beatriz Lima", turma: "8º Ano B", status: "Ativo" },
    { matricula: "2025004", nome: "Daniel Costa", turma: "9º Ano A", status: "Inativo" },
    { matricula: "2025005", nome: "Elena Rodrigues", turma: "8º Ano B", status: "Ativo" },
    { matricula: "2025006", nome: "Fernando Alves", turma: "7º Ano C", status: "Ativo" },
    { matricula: "2025007", nome: "Gabriela Dias", turma: "7º Ano C", status: "Ativo" },
];

let _mockTeacherData = [
    { matricula: "P1001", nome: "Marcos Andrade", disciplina: "Matemática", status: "Ativo" },
    { matricula: "P1002", nome: "Lúcia Pereira", disciplina: "Português", status: "Ativo" },
    { matricula: "P1003", nome: "Roberto Freitas", disciplina: "História", status: "Ativo" },
    { matricula: "P1004", nome: "Sandra Gomes", disciplina: "Ciências", status: "Licença" },
    { matricula: "P1005", nome: "Ricardo Oliveira", disciplina: "Educação Física", status: "Ativo" },
];

const _mockBoletimData = [
    { materia: 'Matemática', n1_n1: 8.0, n1_n2: 7.5, n1_ativ: 9.0, n2_n1: 8.5, n2_n2: 8.0, n2_ativ: 9.0 },
    { materia: 'Português', n1_n1: 9.5, n1_n2: 8.5, n1_ativ: 9.0, n2_n1: 9.0, n2_n2: 9.5, n2_ativ: 10.0 },
    { materia: 'História', n1_n1: 7.0, n1_n2: 7.0, n1_ativ: 8.0, n2_n1: 7.5, n2_n2: 7.0, n2_ativ: 7.5 },
    { materia: 'Geografia', n1_n1: 8.5, n1_n2: 8.0, n1_ativ: 8.0, n2_n1: 8.0, n2_n2: 8.0, n2_ativ: 8.5 },
    { materia: 'Ciências', n1_n1: 9.0, n1_n2: 9.5, n1_ativ: 9.0, n2_n1: 9.0, n2_n2: 9.0, n2_ativ: 9.5 },
    { materia: 'Inglês', n1_n1: 10.0, n1_n2: 10.0, n1_ativ: 10.0, n2_n1: 10.0, n2_n2: 10.0, n2_ativ: 10.0 },
    { materia: 'Educação Física', n1_n1: 10.0, n1_n2: 10.0, n1_ativ: 10.0, n2_n1: 10.0, n2_n2: 10.0, n2_ativ: 10.0 },
];

const _mockAbsenceData = [
    { materia: 'Matemática', frequencia: "95%", faltas: 6 },
    { materia: 'Português', frequencia: "98%", faltas: 3 },
    { materia: 'História', frequencia: "95%", faltas: 6 },
    { materia: 'Geografia', frequencia: "100%", faltas: 0 },
    { materia: 'Ciências', frequencia: "98%", faltas: 3 },
    { materia: 'Inglês', frequencia: "100%", faltas: 0 },
];

const _mockProfessorAtencao = [
    { nome: "Beatriz Lima", turma: "8º Ano B", media: 6.8, frequencia: "80%" },
    { nome: "Daniel Costa", turma: "9º Ano A", media: 5.5, frequencia: "85%" },
    { nome: "Fernando Alves", turma: "7º Ano C", media: 7.0, frequencia: "75%" },
];

let _mockNotifications = [
    {
        id: 1,
        type: 'success',
        title: 'Nota Lançada',
        message: 'Nova nota de Matemática (N2) disponível: 8.5',
        time: '5 min atrás',
        read: false,
        timestamp: Date.now() - 5 * 60 * 1000
    },
    {
        id: 2,
        type: 'warning',
        title: 'Prazo de Entrega',
        message: 'Trabalho de História vence em 2 dias',
        time: '1 hora atrás',
        read: false,
        timestamp: Date.now() - 60 * 60 * 1000
    },
    {
        id: 3,
        type: 'info',
        title: 'Evento Escolar',
        message: 'Feira de Ciências confirmada para 15/12',
        time: '3 horas atrás',
        read: false,
        timestamp: Date.now() - 3 * 60 * 60 * 1000
    },
    {
        id: 4,
        type: 'success',
        title: 'Material Disponível',
        message: 'Novo PDF adicionado em Álgebra Linear',
        time: 'Ontem',
        read: true,
        timestamp: Date.now() - 24 * 60 * 60 * 1000
    }
];


/**
 * Busca a lista de alunos, opcionalmente filtrada.
 * (No futuro, o filtro será enviado para a API C#)
 * @param {string} filter - Termo de busca
 * @returns {Promise<Array>} Lista de alunos filtrada
 */
export async function getStudents(filter = '') {
    await simulateNetworkDelay(250); // Simula busca
    
    const lowerCaseFilter = filter.toLowerCase();
    
    const filteredData = _mockStudentData.filter(student => {
        return (
            student.nome.toLowerCase().includes(lowerCaseFilter) ||
            student.turma.toLowerCase().includes(lowerCaseFilter) ||
            student.matricula.includes(lowerCaseFilter)
        );
    });
    
    return Promise.resolve(filteredData);
}

/**
 * Adiciona um novo aluno ao "banco de dados".
 * @param {object} studentData - Objeto com { matricula, nome, turma, status }
 * @returns {Promise<object>} O aluno que foi adicionado
 */
export async function addStudent(studentData) {
    await simulateNetworkDelay(500); // Simula POST
    
    // No futuro, a API C# geraria a matrícula
    _mockStudentData.push(studentData);
    
    return Promise.resolve(studentData);
}

/**
 * Deleta um aluno do "banco de dados"
 * @param {string} studentId - Matrícula do aluno
 * @returns {Promise<boolean>} Sucesso da operação
 */
export async function deleteStudent(studentId) {
    await simulateNetworkDelay(400); // Simula DELETE
    
    _mockStudentData = _mockStudentData.filter(student => student.matricula !== studentId);
    
    return Promise.resolve(true);
}


// --- PROFESSORES ---

/**
 * Busca a lista de professores, opcionalmente filtrada.
 * @param {string} filter - Termo de busca
 * @returns {Promise<Array>} Lista de professores filtrada
 */
export async function getTeachers(filter = '') {
    await simulateNetworkDelay(250);
    
    const lowerCaseFilter = filter.toLowerCase();
    
    const filteredData = _mockTeacherData.filter(teacher => {
        return (
            teacher.nome.toLowerCase().includes(lowerCaseFilter) ||
            teacher.disciplina.toLowerCase().includes(lowerCaseFilter) ||
            teacher.matricula.toLowerCase().includes(lowerCaseFilter)
        );
    });
    
    return Promise.resolve(filteredData);
}

/**
 * Adiciona um novo professor ao "banco de dados".
 * @param {object} teacherData - Objeto com { matricula, nome, disciplina, status }
 * @returns {Promise<object>} O professor que foi adicionado
 */
export async function addTeacher(teacherData) {
    await simulateNetworkDelay(500);
    
    _mockTeacherData.push(teacherData);
    
    return Promise.resolve(teacherData);
}

/**
 * Deleta um professor do "banco de dados"
 * @param {string} teacherId - Matrícula do professor
 * @returns {Promise<boolean>} Sucesso da operação
 */
export async function deleteTeacher(teacherId) {
    await simulateNetworkDelay(400);
    
    _mockTeacherData = _mockTeacherData.filter(teacher => teacher.matricula !== teacherId);
    
    return Promise.resolve(true);
}


// --- CALENDÁRIO ---

/**
 * Busca todos os eventos do calendário.
 * @returns {Promise<object>} Objeto de eventos
 */
export async function getCalendarEvents() {
    await simulateNetworkDelay(100);
    return Promise.resolve(_calendarEvents);
}

/**
 * Salva um novo evento no calendário e persiste no localStorage.
 * @param {string} date - Data (AAAA-MM-DD)
 * @param {string} title - Título do evento
 * @returns {Promise<boolean>} Sucesso da operação
 */
export async function saveCalendarEvent(date, title) {
    await simulateNetworkDelay(300);
    
    if (!_calendarEvents[date]) {
        _calendarEvents[date] = [];
    }
    _calendarEvents[date].push(title);
    
    // Persistência local (no futuro, será uma chamada POST para a API)
    localStorage.setItem('calendarEvents', JSON.stringify(_calendarEvents));
    
    return Promise.resolve(true);
}


// --- DESEMPENHO (BOLETIM) ---

/**
 * Busca os dados do boletim.
 * @returns {Promise<Array>}
 */
export async function getBoletimData() {
    await simulateNetworkDelay(400);
    return Promise.resolve(_mockBoletimData);
}

/**
 * Busca os dados de faltas.
 * @returns {Promise<Array>}
 */
export async function getAbsenceData() {
    await simulateNetworkDelay(300);
    return Promise.resolve(_mockAbsenceData);
}

/**
 * Busca dados de notas de uma matéria específica para o gráfico.
 * @param {string} selectedSubject - Nome da matéria
 * @returns {Promise<object>} Objeto com { labels, data }
 */
export async function getSubjectEvolutionData(selectedSubject) {
    await simulateNetworkDelay(150);
    
    const subjectData = _mockBoletimData.find(row => row.materia === selectedSubject);
    
    if (!subjectData) {
        return Promise.reject(new Error('Matéria não encontrada'));
    }

    const chartLabels = ['1ºBim (N1)', '1ºBim (N2)', '2ºBim (N1)', '2ºBim (N2)'];
    const chartData = [ 
        subjectData.n1_n1, 
        subjectData.n1_n2, 
        subjectData.n2_n1, 
        subjectData.n2_n2 
    ];
    
    return Promise.resolve({ labels: chartLabels, data: chartData });
}

/**
 * Busca todas as matérias disponíveis para o select.
 * @returns {Promise<Array>}
 */
export async function getAvailableSubjects() {
    await simulateNetworkDelay(100);
    const materias = _mockBoletimData.map(row => row.materia);
    const materiasUnicas = [...new Set(materias)]; 
    return Promise.resolve(materiasUnicas);
}


/**
 * Busca dados consolidados para o Dashboard do Professor.
 * @returns {Promise<object>}
 */
export async function getProfessorDashboardData() {
    await simulateNetworkDelay(500);
    
    // KPIs (hardcoded como no script original)
    const kpis = {
        mediaTurma: "7.8",
        frequenciaTurma: "92%",
        recuperacaoTurma: "5"
    };
    
    const alunosAtencao = _mockProfessorAtencao;
    
    return Promise.resolve({ kpis, alunosAtencao });
}

/**

 * @returns {Promise<object>}
 */
export async function getCoordenadorDashboardData() {
    await simulateNetworkDelay(600);

    // --- KPIs ---
    const totalAlunos = _mockStudentData.length;
    const totalProf = _mockTeacherData.length;
    
    let somaMedias = 0;
    _mockBoletimData.forEach(row => {
        const mediaBim1 = (row.n1_n1 + row.n1_n2 + row.n1_ativ) / 3;
        const mediaBim2 = (row.n2_n1 + row.n2_n2 + row.n2_ativ) / 3;
        somaMedias += (mediaBim1 + mediaBim2) / 2;
    });
    const mediaEscola = (somaMedias / _mockBoletimData.length).toFixed(1);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const proxSemana = new Date();
    proxSemana.setDate(hoje.getDate() + 7);
    proxSemana.setHours(23, 59, 59, 999);

    let contagemEventos = 0;
    let eventosFuturos = [];

    for (const dateKey in _calendarEvents) {
        const dataEvento = new Date(dateKey + "T00:00:00"); 
        if (dataEvento >= hoje && dataEvento <= proxSemana) {
            const numEventos = _calendarEvents[dateKey].length;
            contagemEventos += numEventos;
            
            _calendarEvents[dateKey].forEach(titulo => {
                 eventosFuturos.push({ 
                    dataISO: dataEvento.toISOString(), 
                    dia: String(dataEvento.getDate()).padStart(2, '0'),
                    mes: String(dataEvento.getMonth() + 1).padStart(2, '0'),
                    titulo: titulo 
                });
            });
        }
    }
    
    eventosFuturos.sort((a, b) => a.dataISO.localeCompare(b.dataISO));

    const kpis = { totalAlunos, totalProf, mediaEscola, contagemEventos };

    const materiasLabels = _mockBoletimData.map(row => row.materia);
    const materiasMedias = _mockBoletimData.map(row => {
        const mediaBim1 = (row.n1_n1 + row.n1_n2 + row.n1_ativ) / 3;
        const mediaBim2 = (row.n2_n1 + row.n2_n2 + row.n2_ativ) / 3;
        return ((mediaBim1 + mediaBim2) / 2).toFixed(1);
    });
    const barChartData = { labels: materiasLabels, data: materiasMedias };

    const contagemTurmas = {};
    _mockStudentData.forEach(aluno => {
        contagemTurmas[aluno.turma] = (contagemTurmas[aluno.turma] || 0) + 1;
    });
    const pieChartData = {
        labels: Object.keys(contagemTurmas),
        data: Object.values(contagemTurmas)
    };

    return Promise.resolve({ kpis, barChartData, pieChartData, proximosEventos: eventosFuturos });
}

const _mockMateriasContent = {
    "Matemática": [
        {
            id: 1,
            titulo: "Álgebra Linear",
            itens: [
                { 
                    type: "file", 
                    id: 101, 
                    nome: "Lista de Exercícios 01.pdf", 
                    desc: "Exercícios de revisão", 
                    data: "20/10",
                    url: "https://exemplo.com/arquivos/lista-exercicios-01.pdf"
                },
                { 
                    type: "link", 
                    id: 102, 
                    nome: "Vídeo Aula: Matrizes", 
                    desc: "YouTube", 
                    data: "21/10",
                    url: "https://www.youtube.com/watch?v=exemplo123"
                }
            ]
        },
        {
            id: 2,
            titulo: "Geometria Analítica",
            itens: [
                { 
                    type: "assignment", 
                    id: 201, 
                    nome: "Trabalho em Grupo", 
                    desc: "Entrega até 30/10", 
                    status: "Pendente",
                    url: "https://exemplo.com/trabalhos/trabalho-grupo.pdf"
                }
            ]
        }
    ],
    "História": [
        {
            id: 3,
            titulo: "Segunda Guerra Mundial",
            itens: [
                { 
                    type: "file", 
                    id: 301, 
                    nome: "Resumo do Capítulo 4.pdf", 
                    desc: "Leitura obrigatória", 
                    data: "15/10",
                    url: "https://exemplo.com/resumos/capitulo-4.pdf"
                },
                { 
                    type: "assignment", 
                    id: 302, 
                    nome: "Redação sobre o Dia D", 
                    desc: "Mínimo 30 linhas", 
                    status: "Entregue",
                    url: "https://exemplo.com/redacoes/dia-d.pdf"
                }
            ]
        }
    ]
};

const _mockExtraContent = {
    "Robótica": [
        {
            id: 1,
            titulo: "Introdução ao Arduino",
            itens: [
                { 
                    type: "link", 
                    id: 501, 
                    nome: "O que é Arduino?", 
                    desc: "Vídeo introdutório", 
                    url: "https://www.youtube.com/watch?v=exemploRobo"
                },
                { 
                    type: "file", 
                    id: 502, 
                    nome: "Esquema Elétrico Básico.pdf", 
                    desc: "PDF para montagem", 
                    url: "#"
                }
            ]
        }
    ],
    "Xadrez": [
        {
            id: 1,
            titulo: "Aberturas",
            itens: [
                { 
                    type: "file", 
                    id: 601, 
                    nome: "Guia de Aberturas.pdf", 
                    desc: "Material de estudo", 
                    url: "#"
                }
            ]
        },
        {
            id: 2,
            titulo: "Torneio Interno",
            itens: [
                { 
                    type: "assignment", 
                    id: 602, 
                    nome: "Inscrição no Torneio", 
                    desc: "Envie o formulário preenchido", 
                    status: "Pendente",
                    url: "#"
                }
            ]
        }
    ],
    "Futsal": [
        {
            id: 1,
            titulo: "Táticas",
            itens: [
                { 
                    type: "link", 
                    id: 701, 
                    nome: "Jogadas Ensaiadas", 
                    desc: "Vídeo tático", 
                    url: "#"
                }
            ]
        }
    ]
};

export async function getSubjectsList() {
    await simulateNetworkDelay(200);
    return Promise.resolve(Object.keys(_mockMateriasContent));
}

export async function getSubjectContent(subjectName) {
    await simulateNetworkDelay(300);
    return Promise.resolve(_mockMateriasContent[subjectName] || []);
}

export async function uploadStudentAssignment(assignmentId, file) {
    await simulateNetworkDelay(1000);
    console.log(`Arquivo ${file.name} enviado para a atividade ${assignmentId}`);
    return Promise.resolve(true);
}

export async function addTopicToSubject(subjectName, topicTitle) {
    await simulateNetworkDelay(400);

    if (!_mockMateriasContent[subjectName]) {
        _mockMateriasContent[subjectName] = [];
    }

    const newTopic = {
        id: Date.now(),
        titulo: topicTitle,
        itens: []
    };

    _mockMateriasContent[subjectName].push(newTopic);
    return Promise.resolve(newTopic);
}

export async function addMaterialToSubject(subjectName, topicId, materialData) {
    await simulateNetworkDelay(500);
    
    const subjectModules = _mockMateriasContent[subjectName];
    if (!subjectModules) return Promise.reject("Matéria não encontrada");

    const topic = subjectModules.find(m => m.id === Number(topicId));
    
    if (topic) {
        topic.itens.push({
            id: Date.now(),
            type: materialData.type,
            nome: materialData.nome,
            desc: materialData.desc,
            url: materialData.url,
            status: materialData.type === 'assignment' ? 'Pendente' : undefined
        });
        return Promise.resolve(true);
    }
    
    return Promise.reject("Tópico não encontrado");
}

export async function getExtraList() {
    await simulateNetworkDelay(200);
    return Promise.resolve(Object.keys(_mockExtraContent));
}

export async function getExtraContent(activityName) {
    await simulateNetworkDelay(300);
    return Promise.resolve(_mockExtraContent[activityName] || []);
}

/**
 * Deleta um material/item de um tópico
 * @param {string} subjectName - Nome da matéria
 * @param {number} topicId - ID do tópico
 * @param {number} itemId - ID do item a deletar
 * @returns {Promise<boolean>}
 */
export async function deleteMaterialFromSubject(subjectName, topicId, itemId) {
    await simulateNetworkDelay(400);
    
    const subjectModules = _mockMateriasContent[subjectName];
    if (!subjectModules) return Promise.reject("Matéria não encontrada");

    const topic = subjectModules.find(m => m.id === Number(topicId));
    
    if (topic) {
        const itemIndex = topic.itens.findIndex(item => item.id === Number(itemId));
        if (itemIndex > -1) {
            topic.itens.splice(itemIndex, 1);
            return Promise.resolve(true);
        }
    }
    
    return Promise.reject("Item não encontrado");
}

/**
 * Edita um material/item existente
 * @param {string} subjectName - Nome da matéria
 * @param {number} topicId - ID do tópico
 * @param {number} itemId - ID do item a editar
 * @param {object} newData - Novos dados do material
 * @returns {Promise<boolean>}
 */
export async function editMaterialFromSubject(subjectName, topicId, itemId, newData) {
    await simulateNetworkDelay(500);
    
    const subjectModules = _mockMateriasContent[subjectName];
    if (!subjectModules) return Promise.reject("Matéria não encontrada");

    const topic = subjectModules.find(m => m.id === Number(topicId));
    
    if (topic) {
        const item = topic.itens.find(item => item.id === Number(itemId));
        if (item) {
            // Atualiza os dados do item
            item.nome = newData.nome || item.nome;
            item.desc = newData.desc || item.desc;
            item.url = newData.url || item.url;
            item.type = newData.type || item.type;
            return Promise.resolve(true);
        }
    }
    
    return Promise.reject("Item não encontrado");
}

/**
 * Busca todas as notificações do usuário
 * @returns {Promise<Array>}
 */
export async function getNotifications() {
    await simulateNetworkDelay(200);
    return Promise.resolve([..._mockNotifications].sort((a, b) => b.timestamp - a.timestamp));
}

/**
 * Marca uma notificação como lida
 * @param {number} notificationId - ID da notificação
 * @returns {Promise<boolean>}
 */
export async function markNotificationAsRead(notificationId) {
    await simulateNetworkDelay(150);
    
    const notification = _mockNotifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        return Promise.resolve(true);
    }
    
    return Promise.reject("Notificação não encontrada");
}

/**
 * Marca todas as notificações como lidas
 * @returns {Promise<boolean>}
 */
export async function markAllNotificationsAsRead() {
    await simulateNetworkDelay(200);
    
    _mockNotifications.forEach(notification => {
        notification.read = true;
    });
    
    return Promise.resolve(true);
}

/**
 * Retorna o número de notificações não lidas
 * @returns {Promise<number>}
 */
export async function getUnreadCount() {
    await simulateNetworkDelay(100);
    const count = _mockNotifications.filter(n => !n.read).length;
    return Promise.resolve(count);
}

/**
 * Retorna lista de turmas únicas baseadas nos alunos cadastrados
 * @returns {Promise<Array>}
 */
export async function getTurmasList() {
    await simulateNetworkDelay(200);
    const turmas = [...new Set(_mockStudentData.map(s => s.turma))].sort();
    return Promise.resolve(turmas);
}

/**
 * Busca os alunos de uma turma e suas respectivas notas para a matéria/bimestre
 */
export async function getStudentsGrades(turma, materia, bimestre) {
    await simulateNetworkDelay(400);

    const alunosDaTurma = _mockStudentData.filter(s => s.turma === turma && s.status === 'Ativo');

    const dados = alunosDaTurma.map(aluno => {
        // No Backend real, isso seria um JOIN entre tabelas Alunos e Notas
        return {
            matricula: aluno.matricula,
            nome: aluno.nome,
            n1: (Math.random() * 10).toFixed(1),
            n2: (Math.random() * 10).toFixed(1),
            ativ: (Math.random() * 10).toFixed(1)
        };
    });

    return Promise.resolve(dados);
}

/**
 * Salva as notas enviadas
 * @param {object} payload
 */
export async function saveGrades(payload) {
    await simulateNetworkDelay(800);
    console.log("Payload recebido no Backend:", payload);
    
    return Promise.resolve(true);
}

async function baixarBoletim() {
    const btn = document.getElementById('btn-imprimir-boletim');
    const textoOriginal = btn.innerText;
    
    try {
        btn.innerText = "Gerando PDF...";
        btn.disabled = true;

        const token = localStorage.getItem('token'); 
        
        if (!token) {
            alert("Você precisa estar logado para imprimir o boletim.");
            return;
        }

        const response = await fetch('https://localhost:5051/api/notas/boletim/download', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erro ao gerar o boletim. Verifique se há notas lançadas.');
        }

        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Boletim_${new Date().getFullYear()}.pdf`;
        document.body.appendChild(a);
        a.click();
        
        // Limpeza
        a.remove();
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error(error);
        alert("Não foi possível baixar o boletim. Tente novamente mais tarde.");
    } finally {
        btn.innerText = textoOriginal;
        btn.disabled = false;
    }
}