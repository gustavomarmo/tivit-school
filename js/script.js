 

/**
 * ----------------------------------------------------------------
 * script.js - A CAMADA DE APLICAÇÃO (O "GERENTE" / "MAESTRO")
 * ----------------------------------------------------------------
 * * Responsabilidade: Orquestrar o fluxo da aplicação.
 * - Importa 'apiService' e 'uiManager'.
 * - Ouve os eventos do usuário (cliques, submits).
 * - Chama o 'apiService' para buscar dados.
 * - Passa os dados para o 'uiManager' renderizar.
 * - Mantém o estado mínimo da aplicação (ex: 'currentUserRole', 'currentViewDate').
 */

// Importações
import * as api from './apiService.js';
import * as ui from './uiManager.js';

const currentUserRole = localStorage.getItem('userRole');
if (!currentUserRole) {
    window.location.href = 'login.html';
}

const toggleButton = document.getElementById('toggle-btn');
const sidebar = document.querySelector('.sidebar');
const sunBtn = document.getElementById('theme-sun');
const moonBtn = document.getElementById('theme-moon');
const body = document.body;

let currentViewDate = new Date();
let currentSubject = '';

document.addEventListener('DOMContentLoaded', () => {
     
    ui.applySavedTheme();
    ui.setupSidebar(currentUserRole);

    /* Checar se a largura é menor, para inicializar o site já sem a sibebar */
    if (window.innerWidth <= 768) {
        sidebar.classList.add('collapsed');
    } 

    setupGlobalEventListeners();
    initializeNotifications();
    
     
    const initialPageUrl = document.querySelector('#nav-dashboard a').getAttribute('href');
    loadPage(initialPageUrl);
});


 

/**
 * Carrega o HTML de uma sub-página, injeta no #page-content
 * e chama a função "controladora" correta para popular os dados.
 * @param {string} url - A URL da página (ex: "pages/alunos.html")
 */
async function loadPage(url) {
    try {
        const response = await fetch(url);
        
        if (!response.ok && url.includes('dashboard-')) {
            throw new Error(`Página não encontrada: ${response.status}`);
        }
        
        const content = await response.text();
        document.getElementById('page-content').innerHTML = content;

        ui.applyPagePermissions(currentUserRole, url);

        if (url.includes('calendario.html')) {
            await initializeCalendarPage();
        } else if (url.includes('alunos.html')) {
            await initializeAlunosPage();
        } else if (url.includes('professores.html')) {
            await initializeProfessoresPage();
        } else if (url.includes('desempenho.html')) {
            await initializeDesempenhoPage();
        } else if (url.includes('dashboard-professor.html')) {
            await initializeProfessorDashboard();
        } else if (url.includes('dashboard-coordenador.html')) {
            await initializeCoordenadorDashboard();
        } else if (url.includes('materias.html')) {
            await initializeMateriasPage();
        } else if (url.includes('extracurricular.html')) {
            await initializeExtraPage();
        } else if (url.includes('registrar-notas.html')) {
            await initializeLancarNotasPage();
        }

    } catch (error) {
        console.error("Erro ao carregar a página:", error);
        document.getElementById('page-content').innerHTML = `<h1>Erro 404</h1><p>A página <code>${url}</code> não foi encontrada.</p>`;
    }
}

async function initializeCalendarPage() {
    try {
        const events = await api.getCalendarEvents();
        ui.renderCalendar(currentViewDate, events);
    } catch (e) { 
        console.error("Erro ao inicializar calendário:", e); 
    }
}

async function initializeAlunosPage(filter = '') {
    try {
         
        const students = await api.getStudents(filter);
         
        ui.renderStudentTable(students);
    } catch (e) { 
        console.error("Erro ao inicializar alunos:", e); 
    }
}

async function initializeProfessoresPage(filter = '') {
    try {
         
        const teachers = await api.getTeachers(filter);
         
        ui.renderTeacherTable(teachers);
    } catch (e) { 
        console.error("Erro ao inicializar professores:", e); 
    }
}

async function initializeDesempenhoPage() {
    try {
         
        const [boletimData, absenceData, subjects] = await Promise.all([
            api.getBoletimData(),
            api.getAbsenceData(),
            api.getAvailableSubjects()
        ]);
        
         
        ui.renderBoletimTable(boletimData);
        ui.renderAbsenceTable(absenceData);
        ui.populateSubjectSelect(subjects);
        
         
        if (subjects.length > 0) {
            await updateEvolutionChart(subjects[0]);
        }
    } catch (e) { 
        console.error("Erro ao inicializar desempenho:", e); 
    }
}

/** Função separada para o gráfico, pois ele muda com 'input' */
async function updateEvolutionChart(subject) {
     try {
         
        const chartData = await api.getSubjectEvolutionData(subject);
         
        ui.renderEvolutionChart(chartData.labels, chartData.data);
     } catch (e) { 
         console.error("Erro ao atualizar gráfico:", e); 
     }
}

async function initializeProfessorDashboard() {
    try {
         
        const data = await api.getProfessorDashboardData();
         
        ui.renderProfessorDashboard(data.kpis, data.alunosAtencao);
    } catch (e) { 
        console.error("Erro ao inicializar dashboard do professor:", e); 
    }
}

async function initializeCoordenadorDashboard() {
    try {
         
        const data = await api.getCoordenadorDashboardData();
         
        ui.renderCoordenadorKPIs(data.kpis);
        ui.renderCoordenadorBarChart(data.barChartData);
        ui.renderCoordenadorPieChart(data.pieChartData);
        ui.renderProximosEventosCoord(data.proximosEventos);
    } catch (e) { 
        console.error("Erro ao inicializar dashboard do coordenador:", e); 
    }
}

async function initializeMateriasPage() {
    try {
        const subjects = await api.getSubjectsList();
        
         
        const onSubjectSelect = async (subjectName) => {
            currentSubject = subjectName;
            const content = await api.getSubjectContent(subjectName);
            ui.renderSubjectContent(subjectName, content, currentUserRole);
        };

         
        ui.renderMateriasSidebar(subjects, onSubjectSelect);
        
         
        if (subjects.length > 0) {
            onSubjectSelect(subjects[0]);
        }

    } catch (e) {
        console.error("Erro ao carregar matérias:", e);
    }
}

async function initializeExtraPage() {
    try {
        const activities = await api.getExtraList();
        
        const onActivitySelect = async (activityName) => {
            const content = await api.getExtraContent(activityName);
            ui.renderSubjectContent(activityName, content, currentUserRole);
        };

        ui.renderMateriasSidebar(activities, onActivitySelect);
        
        if (activities.length > 0) {
            onActivitySelect(activities[0]);
        }

    } catch (e) {
        console.error("Erro ao carregar extracurricular:", e);
    }
}

async function initializeNotifications() {
    try {
        const notifications = await api.getNotifications();
        ui.renderNotifications(notifications);
        
        const unreadCount = await api.getUnreadCount();
        ui.updateNotificationBadge(unreadCount);
    } catch (e) {
        console.error("Erro ao carregar notificações:", e);
    }
}

async function initializeLancarNotasPage() {
    try {
        const [turmas, materias] = await Promise.all([
            api.getTurmasList(),
            api.getSubjectsList()
        ]);
        
        ui.populateGradeFilters(turmas, materias);

        document.getElementById('btn-buscar-notas').addEventListener('click', async () => {
            const turma = document.getElementById('select-turma').value;
            const materia = document.getElementById('select-materia').value;
            const bimestre = document.getElementById('select-bimestre').value;

            if (!turma || !materia) {
                alert("Por favor, selecione a Turma e a Matéria.");
                return;
            }

            try {
                const dadosAlunos = await api.getStudentsGrades(turma, materia, bimestre);
                ui.renderGradeEntryTable(dadosAlunos);
                document.getElementById('titulo-tabela-notas').innerText = 
                    `Lançamento: ${materia} - ${turma} (${bimestre}º Bimestre)`;
            } catch (err) {
                console.error(err);
                alert("Erro ao buscar alunos.");
            }
        });

        document.getElementById('form-lancar-notas').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const notas = ui.getGradesTableData();
            const payload = {
                turma: document.getElementById('select-turma').value,
                materia: document.getElementById('select-materia').value,
                bimestre: document.getElementById('select-bimestre').value,
                notas: notas
            };

            try {
                await api.saveGrades(payload);
                alert("Notas salvas com sucesso!");
            } catch (err) {
                alert("Erro ao salvar notas.");
            }
        });

    } catch (e) {
        console.error("Erro ao inicializar página de notas:", e);
    }
}

function setupGlobalEventListeners() {


    toggleButton.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });

    sunBtn.addEventListener('click', () => {
        body.classList.remove('dark-mode');
        sunBtn.classList.add('active');
        moonBtn.classList.remove('active');
        localStorage.setItem('theme', 'light');
    });

    moonBtn.addEventListener('click', () => {
        body.classList.add('dark-mode');
        moonBtn.classList.add('active');
        sunBtn.classList.remove('active');
        localStorage.setItem('theme', 'dark');
    });
    
    document.getElementById('logout-btn').addEventListener('click', (event) => {
        event.preventDefault();
         
        localStorage.removeItem('userRole');
        localStorage.removeItem('theme');
        localStorage.removeItem('calendarEvents'); 
        window.location.href = 'login.html';
    });
     
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault(); 
            const href = link.getAttribute('href');
            if (href && href !== '#') {
                loadPage(href);
            }
        });
    });

    const mainContent = document.getElementById('main-content');

    mainContent.addEventListener('click', async (event) => {
        const target = event.target;  

         
        const navLink = target.closest('.nav-link');
        if (navLink) {
            event.preventDefault();
            const href = navLink.getAttribute('href');
            if (href && href !== '#') {
                loadPage(href);
            }
            return; 
        }
        if (target.closest('#next-month')) {
            currentViewDate.setMonth(currentViewDate.getMonth() + 1);
            await initializeCalendarPage();  
            return; 
        }
        if (target.closest('#prev-month')) {
            currentViewDate.setMonth(currentViewDate.getMonth() - 1);
            await initializeCalendarPage();
            return; 
        }
        const dayCell = target.closest('.calendar-day[data-date]');
        if (dayCell) {
             
            if (document.getElementById('page-content').classList.contains('read-only')) return;
            
            ui.openEventModal(dayCell.dataset.date);
            return; 
        }
        if (target.id === 'close-modal' || target.id === 'event-modal-overlay') {
            ui.closeEventModal();
            return; 
        }

        const editLink = target.closest('.action-edit[data-id]');
        if (editLink) {
            event.preventDefault(); 
            alert(`Função "Editar" (ID: ${editLink.dataset.id}) não implementada.`);
            return;
        }
        
        const deleteBtn = target.closest('.action-delete i[data-id]');
        if (deleteBtn) {
            const id = deleteBtn.dataset.id;
            if (!confirm("Tem certeza que deseja remover este registro?")) return;

            try {
                if (deleteBtn.closest('#student-table')) {
                    await api.deleteStudent(id);       
                    await initializeAlunosPage();    
                } else if (deleteBtn.closest('#teacher-table')) {
                    await api.deleteTeacher(id);       
                    await initializeProfessoresPage();  
                }
            } catch (err) {
                console.error("Erro ao deletar:", err);
                alert("Falha ao remover o registro.");
            }
            return;
        }

        if (target.closest('#btn-add-student')) {
            event.preventDefault(); 
            ui.showForm('form-novo-aluno');
            return; 
        }
        if (target.closest('#btn-add-teacher')) {
            event.preventDefault(); 
            ui.showForm('form-novo-professor');
            return; 
        }

        const uploadBtn = target.closest('.btn-upload-trigger');
        if (uploadBtn) {
            const taskName = uploadBtn.dataset.name;
            const taskId = uploadBtn.dataset.id;  
            
            document.getElementById('upload-task-name').innerText = taskName;
            document.getElementById('upload-modal').style.display = 'flex';
            return;
        }

        const viewResourceBtn = target.closest('.btn-view-resource');
        if (viewResourceBtn) {
            const resourceData = {
                id: viewResourceBtn.dataset.id,
                name: viewResourceBtn.dataset.name,
                desc: viewResourceBtn.dataset.desc,
                url: viewResourceBtn.dataset.url,
                type: viewResourceBtn.dataset.type
            };
            ui.openResourceModal(resourceData);
            return;
        }

        if (target.id === 'close-resource-modal' || target.closest('#close-resource-modal')) {
            ui.closeResourceModal();
            return;
        }

        if (target.id === 'view-resource-modal') {
        ui.closeResourceModal();
        return;
        }

        if (target.id === 'submit-upload-modal' || target.closest('#submit-upload-modal')) {
            event.preventDefault();
            const fileInput = document.getElementById('file-upload-modal');
            const assignmentId = document.getElementById('assignment-id-modal').value;
            
            if (fileInput.files.length > 0) {
                alert(`Arquivo "${fileInput.files[0].name}" enviado para a atividade #${assignmentId}!`);
                ui.closeResourceModal();
                await initializeMateriasPage();
            } else {
                alert('Por favor, selecione um arquivo antes de enviar.');
            }
            return;
        }

        if (target.closest('#btn-novo-topico')) {
            event.preventDefault();
            event.stopPropagation();
            ui.openNewTopicModal();
            return;
        }

        if (target.id === 'close-topic-modal') {
            event.preventDefault();
            ui.closeNewTopicModal();
            return;
        }

        if (target.closest('#btn-novo-material')) {
            event.preventDefault();
            event.stopPropagation();
            
            // Busca o conteúdo atual ANTES de abrir o modal
            try {
                const content = await api.getSubjectContent(currentSubject);
                ui.openNewMaterialModal(content);
            } catch (e) {
                console.error("Erro ao carregar tópicos:", e);
                alert("Erro ao carregar os tópicos disponíveis.");
            }
            return;
        }
        if (target.id === 'close-material-modal') {
            event.preventDefault();
            ui.closeNewMaterialModal();
            return;
        }

        const editMaterialBtn = target.closest('.btn-edit-material');
        if (editMaterialBtn) {
            event.preventDefault();
            const itemData = {
                itemId: editMaterialBtn.dataset.itemId,
                topicId: editMaterialBtn.dataset.topicId,
                name: editMaterialBtn.dataset.name,
                desc: editMaterialBtn.dataset.desc,
                url: editMaterialBtn.dataset.url,
                type: editMaterialBtn.dataset.type
            };
            ui.openEditMaterialModal(itemData);
            return;
        }

        if (target.id === 'close-edit-material-modal') {
            event.preventDefault();
            ui.closeEditMaterialModal();
            return;
        }

        const deleteMaterialBtn = target.closest('.btn-delete-material');
        if (deleteMaterialBtn) {
            event.preventDefault();
            const itemId = deleteMaterialBtn.dataset.itemId;
            const topicId = deleteMaterialBtn.dataset.topicId;
            
            if (!confirm("Tem certeza que deseja remover este material?")) return;
            
            try {
                await api.deleteMaterialFromSubject(currentSubject, topicId, itemId);
                const content = await api.getSubjectContent(currentSubject);
                ui.renderSubjectContent(currentSubject, content, currentUserRole);
                alert("Material removido com sucesso!");
            } catch (err) {
                console.error("Erro ao deletar material:", err);
                alert("Falha ao remover o material.");
            }
            return;
        }

        const btnBoletim = target.closest('#btn-imprimir-boletim');
        if (btnBoletim) {
            event.preventDefault();
            
            const originalText = btnBoletim.innerHTML;
            btnBoletim.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gerando PDF...';
            btnBoletim.disabled = true;

            try {
                const token = localStorage.getItem('token');
                
                const response = await fetch('http://localhost:5051/api/notas/boletim/download', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error("Erro ao baixar o boletim");

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Boletim_Escolar_${new Date().getFullYear()}.pdf`;
                document.body.appendChild(a);
                a.click();
                
                a.remove();
                window.URL.revokeObjectURL(url);

            } catch (error) {
                console.error(error);
                alert('Não foi possível gerar o boletim. Verifique se há notas lançadas.');
            } finally {
                // Restaura o botão
                btnBoletim.innerHTML = originalText;
                btnBoletim.disabled = false;
            }
            return;
        }
    });

     
    mainContent.addEventListener('submit', async (event) => {
        event.preventDefault();  
         
        if (event.target.id === 'event-form') {
            const { date, title } = ui.getEventModalData();
            if (!title) {
                alert("Por favor, insira um título para o evento.");
                return;
            }
            try {
                await api.saveCalendarEvent(date, title);
                ui.closeEventModal();
                await initializeCalendarPage();  
            } catch(e) {
                alert("Falha ao salvar evento.");
            }
            return; 
        }

        if (event.target.id === 'aluno-form') {
            const studentData = ui.getStudentFormData();
            if (!studentData) {
                alert("Por favor, preencha todos os campos obrigatórios.");
                return;
            }
            try {
                await api.addStudent(studentData);
                await initializeAlunosPage();  
                ui.clearAndFocusForm('aluno-form', 'aluno-matricula');
            } catch (e) {
                alert("Falha ao salvar aluno.");
            }
            return; 
        }

        if (event.target.id === 'professor-form') {
            const teacherData = ui.getTeacherFormData();
             if (!teacherData) {
                alert("Por favor, preencha todos os campos obrigatórios.");
                return;
            }
            try {
                await api.addTeacher(teacherData);
                await initializeProfessoresPage();  
                ui.clearAndFocusForm('professor-form', 'prof-matricula');
            } catch (e) {
                alert("Falha ao salvar professor.");
            }
            return; 
        }

        if (event.target.id === 'form-upload-atividade') {
            const fileInput = document.getElementById('file-upload');
            if (fileInput.files.length > 0) {
                 
                alert(`Arquivo "${fileInput.files[0].name}" enviado com sucesso!`);
                document.getElementById('upload-modal').style.display = 'none';
                 
            }
            return;
        }

        if (event.target.id === 'form-new-topic') {
            const title = ui.getNewTopicData();
            if (title) {
                await api.addTopicToSubject(currentSubject, title);
                ui.closeNewTopicModal();
                const content = await api.getSubjectContent(currentSubject);
                ui.renderSubjectContent(currentSubject, content, currentUserRole);
            }
            return;
        }

        if (event.target.id === 'form-new-material') {
            const data = ui.getNewMaterialData();
            if (data.nome && data.topicId) {
                await api.addMaterialToSubject(currentSubject, data.topicId, data);
                ui.closeNewMaterialModal();
                const content = await api.getSubjectContent(currentSubject);
                ui.renderSubjectContent(currentSubject, content, currentUserRole);
            }
            return;
        }

        if (event.target.id === 'form-edit-material') {
            const data = ui.getEditMaterialData();
            if (data.nome && data.topicId && data.itemId) {
                try {
                    await api.editMaterialFromSubject(currentSubject, data.topicId, data.itemId, data);
                    ui.closeEditMaterialModal();
                    const content = await api.getSubjectContent(currentSubject);
                    ui.renderSubjectContent(currentSubject, content, currentUserRole);
                    alert("Material atualizado com sucesso!");
                } catch (err) {
                    console.error("Erro ao editar material:", err);
                    alert("Falha ao atualizar o material.");
                }
            }
            return;
        }
    });
    
    mainContent.addEventListener('input', (event) => {
        const target = event.target;
         
        if (target.id === 'student-search-input') {
             
            initializeAlunosPage(target.value);
        }
        
         
        else if (target.id === 'teacher-search-input') {
            initializeProfessoresPage(target.value);
        }
        
         
        else if (target.id === 'subject-select') {
            updateEvolutionChart(target.value);
        }
    });

    const notificationBtn = document.getElementById('notification-btn');
    const notificationDropdown = document.getElementById('notifications-dropdown');

    notificationBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ui.toggleNotificationsDropdown();
    });

    document.addEventListener('click', (e) => {
        if (!notificationDropdown.contains(e.target) && !notificationBtn.contains(e.target)) {
            ui.closeNotificationsDropdown();
        }
    });

    document.getElementById('mark-all-read').addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            await api.markAllNotificationsAsRead();
            await initializeNotifications();
        } catch (err) {
            console.error("Erro ao marcar como lidas:", err);
        }
    });

    notificationDropdown.addEventListener('click', async (e) => {
        const notifItem = e.target.closest('.notification-item');
        if (notifItem && notifItem.classList.contains('unread')) {
            const notifId = parseInt(notifItem.dataset.id);
            try {
                await api.markNotificationAsRead(notifId);
                await initializeNotifications();
            } catch (err) {
                console.error("Erro ao marcar notificação:", err);
            }
        }
    });
}