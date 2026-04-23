/* ========================================
   FarmaControl - Lógica Principal
   ======================================== */

// ========================================
// DADOS INICIAIS (Mock)
// ========================================

const DADOS_INICIAIS = {
    receitas: [
        {
            id: 1,
            medico: "Dr. Carlos Silva",
            crm: "12345-SP",
            paciente: "João Santos",
            cpf: "123.456.789-00",
            medicamento: "Rivotril",
            dosagem: "2mg",
            quantidade: "30 comprimidos",
            instrucoes: "Tomar 1 comprimido à noite antes de dormir",
            validade: "2026-05-23",
            dataEmissao: "2026-04-23",
            status: "AGUARDANDO",
            entrega: null
        },
        {
            id: 2,
            medico: "Dr. Carlos Silva",
            crm: "12345-SP",
            paciente: "Maria Oliveira",
            cpf: "987.654.321-00",
            medicamento: "Ritalina",
            dosagem: "10mg",
            quantidade: "60 comprimidos",
            instrucoes: "Tomar 1 comprimido pela manhã e 1 à tarde",
            validade: "2026-05-23",
            dataEmissao: "2026-04-20",
            status: "ENTREGUE",
            entrega: {
                endereco: "Rua das Flores, 123 - Centro",
                cidade: "Fortaleza - CE",
                data: "2026-04-22",
                turno: "Manhã",
                observacoes: ""
            }
        },
        {
            id: 3,
            medico: "Dra. Ana Paula",
            crm: "54321-SP",
            paciente: "João Santos",
            cpf: "123.456.789-00",
            medicamento: "Venvanse",
            dosagem: "30mg",
            quantidade: "30 cápsulas",
            instrucoes: "Tomar 1 cápsula pela manhã em jejum",
            validade: "2026-05-15",
            dataEmissao: "2026-04-15",
            status: "TRANSPORTE",
            entrega: {
                endereco: "Av. Brasil, 456 - Aldeota",
                cidade: "Fortaleza - CE",
                data: "2026-04-23",
                turno: "Tarde",
                observacoes: "Entregar após as 14h"
            }
        }
    ],
    
    medicamentos: [
        "Rivotril",
        "Ritalina",
        "Venvanse",
        "Concerta",
        "Frontal",
        "Lexotan",
        "Lorax",
        "Fluoxetina",
        "Sertralina",
        "Clonazepam"
    ],
    
    medicos: [
        { nome: "Dr. Carlos Silva", crm: "12345-SP" },
        { nome: "Dra. Ana Paula", crm: "54321-SP" },
        { nome: "Dr. Roberto Costa", crm: "67890-SP" }
    ]
};

// ========================================
// GERENCIAMENTO DE DADOS (LocalStorage)
// ========================================

const FarmaControl = {
    // Inicializar dados
    init() {
        if (!localStorage.getItem('farmacontrol_receitas')) {
            localStorage.setItem('farmacontrol_receitas', JSON.stringify(DADOS_INICIAIS.receitas));
        }
        if (!localStorage.getItem('farmacontrol_medicamentos')) {
            localStorage.setItem('farmacontrol_medicamentos', JSON.stringify(DADOS_INICIAIS.medicamentos));
        }
        if (!localStorage.getItem('farmacontrol_medicos')) {
            localStorage.setItem('farmacontrol_medicos', JSON.stringify(DADOS_INICIAIS.medicos));
        }
    },

    // Resetar dados para o estado inicial
    resetarDados() {
        localStorage.setItem('farmacontrol_receitas', JSON.stringify(DADOS_INICIAIS.receitas));
        localStorage.setItem('farmacontrol_medicamentos', JSON.stringify(DADOS_INICIAIS.medicamentos));
        localStorage.setItem('farmacontrol_medicos', JSON.stringify(DADOS_INICIAIS.medicos));
        location.reload();
    },

    // ========================================
    // RECEITAS
    // ========================================
    
    getReceitas() {
        const dados = localStorage.getItem('farmacontrol_receitas');
        return dados ? JSON.parse(dados) : [];
    },

    getReceitaPorId(id) {
        const receitas = this.getReceitas();
        return receitas.find(r => r.id === parseInt(id));
    },

    getReceitasPorPaciente(cpf) {
        const receitas = this.getReceitas();
        return receitas.filter(r => r.cpf === cpf);
    },

    getReceitasPorStatus(status) {
        const receitas = this.getReceitas();
        if (Array.isArray(status)) {
            return receitas.filter(r => status.includes(r.status));
        }
        return receitas.filter(r => r.status === status);
    },

    adicionarReceita(receita) {
        const receitas = this.getReceitas();
        const novoId = receitas.length > 0 ? Math.max(...receitas.map(r => r.id)) + 1 : 1;
        
        const novaReceita = {
            id: novoId,
            ...receita,
            dataEmissao: new Date().toISOString().split('T')[0],
            status: "AGUARDANDO",
            entrega: null
        };
        
        receitas.push(novaReceita);
        localStorage.setItem('farmacontrol_receitas', JSON.stringify(receitas));
        return novaReceita;
    },

    atualizarReceita(id, dados) {
        const receitas = this.getReceitas();
        const index = receitas.findIndex(r => r.id === parseInt(id));
        
        if (index !== -1) {
            receitas[index] = { ...receitas[index], ...dados };
            localStorage.setItem('farmacontrol_receitas', JSON.stringify(receitas));
            return receitas[index];
        }
        return null;
    },

    solicitarEntrega(id, dadosEntrega) {
        return this.atualizarReceita(id, {
            status: "SOLICITADA",
            entrega: dadosEntrega
        });
    },

    atualizarStatus(id, novoStatus) {
        return this.atualizarReceita(id, { status: novoStatus });
    },

    // ========================================
    // MEDICAMENTOS
    // ========================================
    
    getMedicamentos() {
        const dados = localStorage.getItem('farmacontrol_medicamentos');
        return dados ? JSON.parse(dados) : [];
    },

    // ========================================
    // MÉDICOS
    // ========================================
    
    getMedicos() {
        const dados = localStorage.getItem('farmacontrol_medicos');
        return dados ? JSON.parse(dados) : [];
    },

    // ========================================
    // ESTATÍSTICAS
    // ========================================
    
    getEstatisticas() {
        const receitas = this.getReceitas();
        return {
            total: receitas.length,
            aguardando: receitas.filter(r => r.status === "AGUARDANDO").length,
            solicitadas: receitas.filter(r => r.status === "SOLICITADA").length,
            aprovadas: receitas.filter(r => r.status === "APROVADA").length,
            transporte: receitas.filter(r => r.status === "TRANSPORTE").length,
            entregues: receitas.filter(r => r.status === "ENTREGUE").length
        };
    },

    // ========================================
    // UTILITÁRIOS
    // ========================================
    
    formatarData(dataString) {
        if (!dataString) return "-";
        const data = new Date(dataString + 'T00:00:00');
        return data.toLocaleDateString('pt-BR');
    },

    formatarCPF(cpf) {
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    },

    getStatusLabel(status) {
        const labels = {
            "EMITIDA": "Receita Emitida",
            "AGUARDANDO": "Aguardando Solicitação",
            "SOLICITADA": "Entrega Solicitada",
            "APROVADA": "Aprovada",
            "TRANSPORTE": "Em Transporte",
            "ENTREGUE": "Entregue"
        };
        return labels[status] || status;
    },

    getStatusBadgeClass(status) {
        const classes = {
            "EMITIDA": "badge-emitida",
            "AGUARDANDO": "badge-aguardando",
            "SOLICITADA": "badge-solicitada",
            "APROVADA": "badge-aprovada",
            "TRANSPORTE": "badge-transporte",
            "ENTREGUE": "badge-entregue"
        };
        return classes[status] || "";
    }
};

// Inicializar ao carregar
document.addEventListener('DOMContentLoaded', () => {
    FarmaControl.init();
});

// ========================================
// FUNÇÕES DE UI
// ========================================

function mostrarAlerta(mensagem, tipo = 'success') {
    const alertaHtml = `
        <div class="alert alert-${tipo} alert-dismissible fade show alert-custom" role="alert">
            <i class="bi bi-${tipo === 'success' ? 'check-circle' : tipo === 'danger' ? 'x-circle' : 'info-circle'} me-2"></i>
            ${mensagem}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    const container = document.getElementById('alertContainer');
    if (container) {
        container.innerHTML = alertaHtml;
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }
}

function confirmarAcao(mensagem) {
    return confirm(mensagem);
}
