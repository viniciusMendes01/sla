// Inicializar data de hoje
document.getElementById('dataGasto').valueAsDate = new Date();

// Carrega gastos do localStorage ou sessionStorage
let gastos = [];
try {
    const dadosLocal = localStorage.getItem('gastos');
    const dadosSession = sessionStorage.getItem('gastos');
    gastos = JSON.parse(dadosLocal || dadosSession || '[]');
} catch (error) {
    console.log('localStorage não disponível, usando sessionStorage');
    gastos = JSON.parse(sessionStorage.getItem('gastos') || '[]');
}
let dataFiltro = null;

function adicionarGasto() {
    console.log('Função adicionarGasto chamada');

    const dataElement = document.getElementById('dataGasto');
    const categoriaElement = document.getElementById('categoria');
    const descricaoElement = document.getElementById('descricao');
    const valorElement = document.getElementById('valor');

    if (!dataElement || !categoriaElement || !descricaoElement || !valorElement) {
        alert('Erro: Elementos do formulário não encontrados!');
        return;
    }

    const data = dataElement.value;
    const categoria = categoriaElement.value;
    const descricao = descricaoElement.value;
    const valor = parseFloat(valorElement.value);

    console.log('Valores:', { data, categoria, descricao, valor });

    if (!data || !categoria || !descricao || !valor || isNaN(valor)) {
        alert('Por favor, preencha todos os campos corretamente!');
        return;
    }

    const gasto = {
        id: Date.now(),
        data,
        categoria,
        descricao,
        valor
    };

    gastos.push(gasto);

    // Tentar salvar nos storages
    try {
        localStorage.setItem('gastos', JSON.stringify(gastos));
        console.log('Salvo no localStorage');
    } catch (error) {
        try {
            sessionStorage.setItem('gastos', JSON.stringify(gastos));
            console.log('Salvo no sessionStorage');
        } catch (error2) {
            console.log('Storage não disponível, dados mantidos apenas na sessão atual');
        }
    }

    // Limpar formulário
    document.getElementById('descricao').value = '';
    document.getElementById('valor').value = '';
    document.getElementById('categoria').value = '';
    document.getElementById('dataGasto').valueAsDate = new Date();

    atualizarLista();
    alert('Despesa adicionada com sucesso!');
}

function removerGasto(id) {
    if (confirm('Tem certeza que deseja remover este gasto?')) {
        gastos = gastos.filter(g => g.id !== id);

        // Tentar salvar nos storages
        try {
            localStorage.setItem('gastos', JSON.stringify(gastos));
        } catch (error) {
            try {
                sessionStorage.setItem('gastos', JSON.stringify(gastos));
            } catch (error2) {
                console.log('Storage não disponível');
            }
        }

        atualizarLista();
    }
}

function atualizarLista() {
    const listaDiv = document.getElementById('listaGastos');
    
    let gastosExibicao = gastos;
    if (dataFiltro) {
        gastosExibicao = gastos.filter(g => g.data === dataFiltro);
    }

    // Ordenar por data (mais recentes primeiro)
    gastosExibicao.sort((a, b) => new Date(b.data) - new Date(a.data));

    if (gastosExibicao.length === 0) {
        listaDiv.innerHTML = '<div class="empty-message">Nenhuma despesa registrada</div>';
    } else {
        listaDiv.innerHTML = gastosExibicao.map(gasto => {
            const icons = {
                gasolina: '⛽',
                mercado: '🛒',
                rua: '🚶',
                contas: '🏠'
            };
            const data = new Date(gasto.data + 'T00:00:00');
            const dataFormatada = data.toLocaleDateString('pt-BR');

            return `
                <div class="expense-item ${gasto.categoria}-item">
                    <div class="expense-info">
                        <div class="expense-category">${icons[gasto.categoria]} ${gasto.categoria.charAt(0).toUpperCase() + gasto.categoria.slice(1)} • ${dataFormatada}</div>
                        <div class="expense-description">${gasto.descricao}</div>
                    </div>
                    <div class="expense-amount">R$ ${gasto.valor.toFixed(2).replace('.', ',')}</div>
                    <button class="btn-delete" onclick="removerGasto(${gasto.id})">Remover</button>
                </div>
            `;
        }).join('');
    }

    atualizarTotais();
}

function atualizarTotais() {
    let gastosCalculo = gastos;
    if (dataFiltro) {
        gastosCalculo = gastos.filter(g => g.data === dataFiltro);
    }

    const totalGeral = gastosCalculo.reduce((sum, g) => sum + g.valor, 0);
    const totalGasolina = gastosCalculo.filter(g => g.categoria === 'gasolina').reduce((sum, g) => sum + g.valor, 0);
    const totalMercado = gastosCalculo.filter(g => g.categoria === 'mercado').reduce((sum, g) => sum + g.valor, 0);
    const totalRua = gastosCalculo.filter(g => g.categoria === 'rua').reduce((sum, g) => sum + g.valor, 0);
    const totalContas = gastosCalculo.filter(g => g.categoria === 'contas').reduce((sum, g) => sum + g.valor, 0);

    document.getElementById('totalGeral').textContent = 'R$ ' + totalGeral.toFixed(2).replace('.', ',');
    document.getElementById('totalGasolina').textContent = 'R$ ' + totalGasolina.toFixed(2).replace('.', ',');
    document.getElementById('totalMercado').textContent = 'R$ ' + totalMercado.toFixed(2).replace('.', ',');
    document.getElementById('totalRua').textContent = 'R$ ' + totalRua.toFixed(2).replace('.', ',');
    document.getElementById('totalContas').textContent = 'R$ ' + totalContas.toFixed(2).replace('.', ',');
    
    // Calcular total do dia atual
    const hoje = new Date().toISOString().split('T')[0];
    const gastosHoje = gastos.filter(g => g.data === hoje);
    const totalDia = gastosHoje.reduce((sum, g) => sum + g.valor, 0);

    // Calcular total do mês atual
    const mesAtual = new Date().getMonth() + 1;
    const anoAtual = new Date().getFullYear();
    const gastosMes = gastos.filter(g => {
        const dataGasto = new Date(g.data + 'T00:00:00');
        return dataGasto.getMonth() + 1 === mesAtual && dataGasto.getFullYear() === anoAtual;
    });
    const totalMes = gastosMes.reduce((sum, g) => sum + g.valor, 0);

    document.getElementById('totalDia').textContent = 'R$ ' + totalDia.toFixed(2).replace('.', ',');
    document.getElementById('totalMes').textContent = 'R$ ' + totalMes.toFixed(2).replace('.', ',');

    // Mostrar alerta se passou de 100 reais
    const alertaElement = document.getElementById('alertaGasto');
    if (totalGeral > 100) {
        alertaElement.style.display = 'block';
    } else {
        alertaElement.style.display = 'none';
    }
}

function limparFiltro() {
    dataFiltro = null;
    document.getElementById('filtroData').value = '';
    atualizarLista();
}

function filtrarPorData() {
    dataFiltro = document.getElementById('filtroData').value;
    if (!dataFiltro) {
        alert('Por favor, selecione uma data!');
        return;
    }
    atualizarLista();
}

// Atualizar lista ao carregar
atualizarLista();
