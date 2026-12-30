document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // PÁGINA DE RELATÓRIO DO DIA
    // ==========================================
    const form = document.querySelector("#form-relatorio");

    // Só roda este bloco se o formulário de relatório existir na página atual
    if (form) {
        const registrosContainer = document.querySelector("#registros-container");
        const totalDiaSpan = document.querySelector("#total-dia");
        const campoData = document.querySelector("#data-estudo");

        // Define a data de hoje como padrão no input de data ao carregar a página
        const hoje = new Date().toISOString().split("T")[0];
        campoData.value = hoje;

        function carregarRelatorios() {
            const dadosSalvos = localStorage.getItem("relatorios");
            return dadosSalvos ? JSON.parse(dadosSalvos) : [];
        }

        function salvarRelatorios(lista) {
            localStorage.setItem("relatorios", JSON.stringify(lista));
        }

        function atualizarTotalTempo(listaRelatorios) {
            const relatoriosDoDia = listaRelatorios.filter(r => r.data === campoData.value);
            const totalMinutos = relatoriosDoDia.reduce((soma, item) => soma + Number(item.tempo), 0);

            const horas = Math.floor(totalMinutos / 60);
            const minutosRestantes = totalMinutos % 60;

            if (horas > 0) {
                totalDiaSpan.textContent = `Total: ${horas}h ${minutosRestantes}min`;
            } else {
                totalDiaSpan.textContent = `Total: ${totalMinutos} min`;
            }
        }

        function renderizarRegistros() {
            const relatorios = carregarRelatorios();
            const relatoriosDoDia = relatorios.filter(r => r.data === campoData.value);

            registrosContainer.innerHTML = "";

            if (relatoriosDoDia.length === 0) {
                registrosContainer.innerHTML = `<p style="color: #a0aec0; text-align: center; margin-top: 20px;">Nenhum registro para esta data.</p>`;
                atualizarTotalTempo(relatorios);
                return;
            }

            relatoriosDoDia.slice().reverse().forEach((item) => {
                const card = document.createElement("div");
                card.classList.add("registro-card");

                if (item.urgencia === "alta") {
                    card.style.borderLeftColor = "#f56565";
                } else if (item.urgencia === "media") {
                    card.style.borderLeftColor = "#ed8936";
                } else {
                    card.style.borderLeftColor = "#48bb78";
                }

                card.innerHTML = `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong style="font-size: 1.1rem; color: #fff;">${item.materia}</strong>
                        <span style="background: #2a3447; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; color: #63b3ed;">${item.tempo} min</span>
                    </div>
                    <p style="font-size: 0.9rem; color: #e2e8f0; margin-bottom: 8px;"><strong>Tópico:</strong> ${item.topico}</p>
                    ${item.anotacoes ? `<p style="font-size: 0.85rem; color: #a0aec0; background: #12161f; padding: 8px; border-radius: 4px; margin-bottom: 8px;"><strong>Nota:</strong> ${item.anotacoes}</p>` : ""}
                    <span style="font-size: 0.75rem; color: #718096; text-transform: uppercase;">Urgência: ${item.urgencia}</span>
                `;

                registrosContainer.appendChild(card);
            });

            atualizarTotalTempo(relatorios);
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const novaData = campoData.value;
            const materia = document.querySelector("#materia").value;
            const tempo = document.querySelector("#tempo").value;
            const topico = document.querySelector("#topico").value;
            const urgencia = document.querySelector("#urgencia").value;
            const anotacoes = document.querySelector("#anotacoes").value;

            const novoRelatorio = {
                id: Date.now(),
                data: novaData,
                materia: materia,
                tempo: tempo,
                topico: topico,
                urgencia: urgencia,
                anotacoes: anotacoes
            };

            const listaAtual = carregarRelatorios();
            listaAtual.push(novoRelatorio);
            salvarRelatorios(listaAtual);

            document.querySelector("#materia").value = "";
            document.querySelector("#tempo").value = "";
            document.querySelector("#topico").value = "";
            document.querySelector("#urgencia").value = "media";
            document.querySelector("#anotacoes").value = "";

            renderizarRegistros();
        });

        campoData.addEventListener("change", () => {
            renderizarRegistros();
        });

        renderizarRegistros();
    }

    // ==========================================
    // PÁGINA DE ANOTAÇÕES
    // ==========================================
    const formAnotacao = document.querySelector("#form-anotacao");

    // Só roda este bloco se o formulário de anotações existir na página atual
    if (formAnotacao) {
        const tipoAnotacao = document.querySelector("#tipo-anotacao");
        const campoMateriaContainer = document.querySelector("#campo-materia-container");
        const inputMateria = document.querySelector("#anotacao-materia");
        const inputTitulo = document.querySelector("#titulo-anotacao");
        const inputConteudo = document.querySelector("#conteudo-anotacao");

        // Cria a mensagem flutuante (agora com a classe escrita certa!)
        const mensagemSucesso = document.createElement("div");
        mensagemSucesso.className = "mensagem-sucesso";
        mensagemSucesso.innerText = "Anotação salva com sucesso!";
        document.body.appendChild(mensagemSucesso);

        function carregarAnotacoes() {
            const dadosSalvos = localStorage.getItem("anotacoes");
            return dadosSalvos ? JSON.parse(dadosSalvos) : [];
        }

        function salvarAnotacoes(lista) {
            localStorage.setItem("anotacoes", JSON.stringify(lista));
        }

        // Mostra ou esconde o campo de Matéria
        tipoAnotacao.addEventListener("change", () => {
            if (tipoAnotacao.value === "especifica") {
                campoMateriaContainer.style.display = "block";
                inputMateria.required = true;
            } else {
                campoMateriaContainer.style.display = "none";
                inputMateria.required = false;
                inputMateria.value = "";
            }
        });

        // Salva a anotação e exibe a mensagem flutuante
        formAnotacao.addEventListener("submit", (e) => {
            e.preventDefault();

            const dataHoje = new Date().toISOString().split("T")[0];

            const novaAnotacao = {
                id: Date.now(),
                data: dataHoje,
                tipo: tipoAnotacao.value,
                materia: tipoAnotacao.value === "especifica" ? inputMateria.value : null,
                titulo: inputTitulo.value,
                conteudo: inputConteudo.value
            };

            const listaAtual = carregarAnotacoes();
            listaAtual.push(novaAnotacao);
            salvarAnotacoes(listaAtual);

            formAnotacao.reset();
            campoMateriaContainer.style.display = "none";
            inputMateria.required = false;

            // Agora sim: dentro do submit!
            mensagemSucesso.style.display = "block";
            setTimeout(() => {
                mensagemSucesso.style.display = "none";
            }, 3000);
        });
    }
    // ==========================================
    // PÁGINA DE PLANEJAMENTO (MÚLTIPLAS MATÉRIAS POR DIA)
    // ==========================================
    const formPlanejamento = document.querySelector("#form-planejamento");

    if (formPlanejamento) {
        const inputQtdDias = document.querySelector("#qtd-dias");
        const diasInputsContainer = document.querySelector("#dias-inputs-container");
        const diasCardsContainer = document.querySelector("#dias-cards-container");
        const secaoEdicao = document.querySelector("#planejamento-edicao");
        const secaoVisualizacao = document.querySelector("#planejamento-visualizacao");
        const btnEditar = document.querySelector("#btn-editar-planejamento");

        const toastPlanejamento = document.createElement("div");
        toastPlanejamento.className = "mensagem-sucesso";
        toastPlanejamento.innerText = "Planejamento salvo com sucesso!";
        document.body.appendChild(toastPlanejamento);

        function mostrarToast(texto) {
            toastPlanejamento.innerText = texto;
            toastPlanejamento.style.display = "block";
            setTimeout(() => {
                toastPlanejamento.style.display = "none";
            }, 3000);
        }

        function carregarPlanejamento() {
            const dadosSalvos = localStorage.getItem("planejamentoCiclo");
            return dadosSalvos ? JSON.parse(dadosSalvos) : null;
        }

        function salvarPlanejamento(dias) {
            localStorage.setItem("planejamentoCiclo", JSON.stringify(dias));
        }

        // Cria um sub-bloco de matéria + meta dentro de um dia
        function criarItemMateria(diaIndex, dados = { materia: "", meta: "" }, podeRemover = true) {
            const item = document.createElement("div");
            item.className = "materia-item";
            item.innerHTML = `
                <div class="materia-item-topo">
                    <span>Matéria</span>
                    ${podeRemover ? `<button type="button" class="btn-remover-materia" title="Remover matéria">Remover</button>` : ""}
                </div>
                <div class="campo-grupo">
                    <input type="text" class="input-dia-materia" placeholder="Ex: Física - Cinemática ou Inglês" value="${dados.materia}" required>
                </div>
                <div class="campo-grupo" style="margin-bottom: 0;">
                    <textarea class="input-dia-meta" rows="2" placeholder="Ex: Assistir aula 1 + 5 exercícios / 1h de shadowing" required>${dados.meta}</textarea>
                </div>
            `;

            const btnRemover = item.querySelector(".btn-remover-materia");
            if (btnRemover) {
                btnRemover.addEventListener("click", () => {
                    item.remove();
                });
            }

            return item;
        }

        // Lê tudo que está digitado nos dias e suas matérias
        function lerInputsAtuais() {
            const blocos = diasInputsContainer.querySelectorAll(".dia-bloco");
            const lista = [];

            blocos.forEach((bloco, index) => {
                const itensMateria = bloco.querySelectorAll(".materia-item");
                const materias = [];

                itensMateria.forEach((subBloco) => {
                    materias.push({
                        materia: subBloco.querySelector(".input-dia-materia").value,
                        meta: subBloco.querySelector(".input-dia-meta").value
                    });
                });

                lista.push({
                    dia: index + 1,
                    materias: materias
                });
            });

            return lista;
        }

        // Gera os blocos de cada dia (compatível com o formato antigo, se houver)
        function gerarInputsDias(quantidade, dadosExistentes = []) {
            diasInputsContainer.innerHTML = "";

            for (let i = 1; i <= quantidade; i++) {
                const dadoDia = dadosExistentes.find(d => d.dia === i);
                let listaMaterias = [{ materia: "", meta: "" }];

                if (dadoDia) {
                    if (Array.isArray(dadoDia.materias) && dadoDia.materias.length > 0) {
                        listaMaterias = dadoDia.materias;
                    } else if (dadoDia.materia || dadoDia.meta) {
                        listaMaterias = [{ materia: dadoDia.materia || "", meta: dadoDia.meta || "" }];
                    }
                }

                const bloco = document.createElement("div");
                bloco.className = "dia-bloco";

                const titulo = document.createElement("h3");
                titulo.innerText = `Dia ${i}`;
                bloco.appendChild(titulo);

                const containerMaterias = document.createElement("div");
                containerMaterias.className = "materias-lista";

                listaMaterias.forEach((mat, idx) => {
                    containerMaterias.appendChild(criarItemMateria(i, mat, idx > 0));
                });

                bloco.appendChild(containerMaterias);

                const btnAdd = document.createElement("button");
                btnAdd.type = "button";
                btnAdd.className = "btn-add-materia";
                btnAdd.innerText = "+ Adicionar matéria";
                btnAdd.addEventListener("click", () => {
                    containerMaterias.appendChild(criarItemMateria(i, { materia: "", meta: "" }, true));
                });

                bloco.appendChild(btnAdd);
                diasInputsContainer.appendChild(bloco);
            }
        }

        // Exibe os cards salvos em modo visualização
        function mostrarModoVisualizacao(dias) {
            diasCardsContainer.innerHTML = "";

            dias.forEach((item) => {
                const card = document.createElement("div");
                card.className = "dia-card-view";

                const materias = Array.isArray(item.materias)
                    ? item.materias
                    : [{ materia: item.materia || "", meta: item.meta || "" }];

                const materiasHTML = materias.map((m) => `
                    <div class="materia-view-item">
                        <p><strong>${m.materia}</strong></p>
                        <p>${m.meta}</p>
                    </div>
                `).join("");

                card.innerHTML = `
                    <h3>Dia ${item.dia}</h3>
                    ${materiasHTML}
                `;
                diasCardsContainer.appendChild(card);
            });

            secaoEdicao.style.display = "none";
            secaoVisualizacao.style.display = "block";
            btnEditar.style.display = "inline-block";
        }

        function mostrarModoEdicao(dias) {
            const qtd = dias && dias.length > 0 ? dias.length : Number(inputQtdDias.value);
            inputQtdDias.value = qtd;
            gerarInputsDias(qtd, dias || []);

            secaoVisualizacao.style.display = "none";
            btnEditar.style.display = "none";
            secaoEdicao.style.display = "block";
        }

        inputQtdDias.addEventListener("change", () => {
            let qtd = Number(inputQtdDias.value);
            if (qtd < 1) qtd = 1;
            if (qtd > 30) qtd = 30;
            inputQtdDias.value = qtd;

            const rascunho = lerInputsAtuais();
            gerarInputsDias(qtd, rascunho);
        });

        formPlanejamento.addEventListener("submit", (e) => {
            e.preventDefault();

            const dadosCiclo = lerInputsAtuais();
            salvarPlanejamento(dadosCiclo);
            mostrarModoVisualizacao(dadosCiclo);
            mostrarToast("Planejamento salvo com sucesso!");
        });

        btnEditar.addEventListener("click", () => {
            const dadosSalvos = carregarPlanejamento();
            mostrarModoEdicao(dadosSalvos);
        });

        const planejamentoSalvo = carregarPlanejamento();
        if (planejamentoSalvo && planejamentoSalvo.length > 0) {
            mostrarModoVisualizacao(planejamentoSalvo);
        } else {
            mostrarModoEdicao([]);
        }
    }
    // ==========================================
    // PÁGINA HOME
    // ==========================================
    const calendarioGrid = document.querySelector("#calendario-grid");

    if (calendarioGrid) {
        const streakImg = document.querySelector("#streak-img");
        const streakCount = document.querySelector("#streak-count");
        const streakStatus = document.querySelector("#streak-status");
        const tempoHojeEl = document.querySelector("#tempo-hoje");
        const dataHojeLabel = document.querySelector("#data-hoje-label");
        const selectDiaCiclo = document.querySelector("#select-dia-ciclo");
        const focoListaContainer = document.querySelector("#foco-lista-container");

        const mesAnoEl = document.querySelector("#calendario-mes-ano");
        const btnMesAnterior = document.querySelector("#btn-mes-anterior");
        const btnMesProximo = document.querySelector("#btn-mes-proximo");
        const detalheTitulo = document.querySelector("#detalhe-dia-titulo");
        const detalheConteudo = document.querySelector("#detalhe-dia-conteudo");

        const hoje = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const formatarDataISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        const hojeISO = formatarDataISO(hoje);

        let mesAtual = hoje.getMonth();
        let anoAtual = hoje.getFullYear();
        let dataSelecionada = hojeISO;

        dataHojeLabel.innerText = hoje.toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long"
        });

        // Funções utilitárias para ler o localStorage de forma segura
        function lerArrayStorage(chaves) {
            for (const chave of chaves) {
                const raw = localStorage.getItem(chave);
                if (raw) {
                    try {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) return parsed;
                    } catch (e) {}
                }
            }
            return [];
        }

        const relatorios = lerArrayStorage(["relatorios", "relatoriosEstudo", "estudos"]);
        const anotacoes = lerArrayStorage(["anotacoes", "minhasAnotacoes"]);
        const planejamento = lerArrayStorage(["planejamentoCiclo"]);

        // Checklist salvo por data: { "2026-12-29": { diaCiclo: 1, checks: { "0": true } } }
        function carregarChecklist() {
            const raw = localStorage.getItem("checklistDiario");
            return raw ? JSON.parse(raw) : {};
        }

        function salvarChecklist(dados) {
            localStorage.setItem("checklistDiario", JSON.stringify(dados));
        }

        // Converte tempo de um relatório para minutos
        function extrairMinutos(item) {
            if (!item) return 0;
            if (typeof item.tempo === "number") return item.tempo;
            if (typeof item.minutos === "number") return item.minutos;
            if (typeof item.tempo === "string" && item.tempo.includes(":")) {
                const [h, m] = item.tempo.split(":").map(Number);
                return (h || 0) * 60 + (m || 0);
            }
            const num = parseInt(item.tempo || item.duracao || 0, 10);
            return isNaN(num) ? 0 : num;
        }

        function formatarMinutos(total) {
            const h = Math.floor(total / 60);
            const m = total % 60;
            return `${h}h ${pad(m)}min`;
        }

        function pegarDataItem(item) {
            return item.data || item.date || "";
        }

        // 1. TEMPO ESTUDADO HOJE
        const minutosHoje = relatorios
            .filter(r => pegarDataItem(r).startsWith(hojeISO))
            .reduce((acc, r) => acc + extrairMinutos(r), 0);
        tempoHojeEl.innerText = formatarMinutos(minutosHoje);

        // 2. STREAK (Perde se ficar 2 dias seguidos sem relatório)
        function calcularStreak() {
            const datasComEstudo = new Set(
                relatorios
                    .map(r => pegarDataItem(r).slice(0, 10))
                    .filter(Boolean)
            );

            if (datasComEstudo.size === 0) return { dias: 0, ativa: false };

            const checar = (offsetDias) => {
                const d = new Date(hoje);
                d.setDate(d.getDate() - offsetDias);
                return datasComEstudo.has(formatarDataISO(d));
            };

            // Se não estudou hoje NEM ontem, são 2 dias sem estudo -> perde a streak
            if (!checar(0) && !checar(1)) {
                return { dias: 0, ativa: false };
            }

            let count = 0;
            let offset = checar(0) ? 0 : 1;
            while (checar(offset)) {
                count++;
                offset++;
            }

            return { dias: count, ativa: count > 0 };
        }

        const infoStreak = calcularStreak();
        streakCount.innerText = infoStreak.dias;
        if (infoStreak.ativa) {
            streakImg.src = "assets/fogo-ativo.png";
            streakStatus.innerText = "Ofensiva acesa! Continue firme.";
        } else {
            streakImg.src = "assets/fogo-apagado.png";
            streakStatus.innerText = "Registre um estudo para acender";
        }

        // 3. FOCO DO DIA (CHECKBOXES DO PLANEJAMENTO)
        function renderizarFocoDoDia() {
            if (planejamento.length === 0) {
                selectDiaCiclo.style.display = "none";
                focoListaContainer.innerHTML = `
                    <p class="texto-vazio">Nenhum ciclo salvo ainda. Vá em <strong>Planejamento</strong> para cadastrar seus dias.</p>
                `;
                return;
            }

            const checklist = carregarChecklist();
            if (!checklist[hojeISO]) {
                checklist[hojeISO] = { diaCiclo: planejamento[0].dia, checks: {} };
                salvarChecklist(checklist);
            }

            // Preenche o seletor de dia do ciclo
            selectDiaCiclo.innerHTML = planejamento.map(d =>
                `<option value="${d.dia}" ${d.dia == checklist[hojeISO].diaCiclo ? "selected" : ""}>Dia ${d.dia}</option>`
            ).join("");

            const diaAtualObj = planejamento.find(d => d.dia == checklist[hojeISO].diaCiclo) || planejamento[0];
            const materias = Array.isArray(diaAtualObj.materias)
                ? diaAtualObj.materias
                : [{ materia: diaAtualObj.materia || "", meta: diaAtualObj.meta || "" }];

            focoListaContainer.innerHTML = "";
            materias.forEach((m, idx) => {
                const marcado = !!checklist[hojeISO].checks[idx];
                const label = document.createElement("label");
                label.className = `foco-item ${marcado ? "concluido" : ""}`;
                label.innerHTML = `
                    <input type="checkbox" ${marcado ? "checked" : ""}>
                    <div class="foco-item-texto">
                        <strong>${m.materia}</strong>
                        <span>${m.meta}</span>
                    </div>
                `;

                const checkbox = label.querySelector("input");
                checkbox.addEventListener("change", () => {
                    const atual = carregarChecklist();
                    if (!atual[hojeISO]) atual[hojeISO] = { diaCiclo: diaAtualObj.dia, checks: {} };
                    atual[hojeISO].checks[idx] = checkbox.checked;
                    salvarChecklist(atual);
                    label.classList.toggle("concluido", checkbox.checked);
                    if (dataSelecionada === hojeISO) mostrarDetalhesDia(hojeISO);
                });

                focoListaContainer.appendChild(label);
            });
        }

        selectDiaCiclo.addEventListener("change", () => {
            const checklist = carregarChecklist();
            checklist[hojeISO] = { diaCiclo: Number(selectDiaCiclo.value), checks: {} };
            salvarChecklist(checklist);
            renderizarFocoDoDia();
            if (dataSelecionada === hojeISO) mostrarDetalhesDia(hojeISO);
        });

        // 4. CALENDÁRIO MENSAL INTERATIVO
        function mostrarDetalhesDia(iso) {
            dataSelecionada = iso;
            const [a, m, d] = iso.split("-");
            detalheTitulo.innerText = `${d}/${m}/${a}`;

            const relsDia = relatorios.filter(r => pegarDataItem(r).startsWith(iso));
            const anotsDia = anotacoes.filter(n => pegarDataItem(n).startsWith(iso));
            const checklist = carregarChecklist()[iso];
            const minDia = relsDia.reduce((acc, r) => acc + extrairMinutos(r), 0);

            let html = "";

            // Tempo e relatórios
            html += `<div class="detalhe-bloco"><h4>Relatório (${formatarMinutos(minDia)})</h4>`;
            if (relsDia.length > 0) {
                relsDia.forEach(r => {
                    html += `<div class="detalhe-item"><strong>${r.materia || "Estudo"}</strong>${r.assunto ? ` — ${r.assunto}` : ""}</div>`;
                });
            } else {
                html += `<p class="texto-vazio">Nenhum relatório neste dia.</p>`;
            }
            html += `</div>`;

            // Planejamento (concluído ou não)
            if (checklist && planejamento.length > 0) {
                const diaObj = planejamento.find(p => p.dia == checklist.diaCiclo);
                if (diaObj) {
                    const mats = Array.isArray(diaObj.materias) ? diaObj.materias : [];
                    html += `<div class="detalhe-bloco"><h4>Planejamento (Dia ${diaObj.dia})</h4>`;
                    mats.forEach((mat, idx) => {
                        const ok = !!checklist.checks[idx];
                        html += `<div class="detalhe-item">${ok ? "✅" : "⬜"} <strong>${mat.materia}</strong></div>`;
                    });
                    html += `</div>`;
                }
            }

            // Anotações
            html += `<div class="detalhe-bloco"><h4>Anotações</h4>`;
            if (anotsDia.length > 0) {
                anotsDia.forEach(n => {
                    html += `<div class="detalhe-item">${n.titulo ? `<strong>${n.titulo}:</strong> ` : ""}${n.texto || n.conteudo || ""}</div>`;
                });
            } else {
                html += `<p class="texto-vazio">Nenhuma anotação neste dia.</p>`;
            }
            html += `</div>`;

            detalheConteudo.innerHTML = html;
        }

        function renderizarCalendario() {
            const primeiroDia = new Date(anoAtual, mesAtual, 1);
            const ultimoDia = new Date(anoAtual, mesAtual + 1, 0);
            const diaSemanaInicio = primeiroDia.getDay();
            const totalDias = ultimoDia.getDate();

            mesAnoEl.innerText = primeiroDia.toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric"
            });

            const datasComEstudo = new Set(
                relatorios.map(r => pegarDataItem(r).slice(0, 10)).filter(Boolean)
            );

            calendarioGrid.innerHTML = "";

            for (let i = 0; i < diaSemanaInicio; i++) {
                const vazio = document.createElement("div");
                vazio.className = "cal-dia vazio";
                calendarioGrid.appendChild(vazio);
            }

            for (let dia = 1; dia <= totalDias; dia++) {
                const iso = `${anoAtual}-${pad(mesAtual + 1)}-${pad(dia)}`;
                const celula = document.createElement("button");
                celula.type = "button";
                celula.className = "cal-dia";
                if (iso === hojeISO) celula.classList.add("hoje");
                if (iso === dataSelecionada) celula.classList.add("selecionado");

                celula.innerText = dia;

                if (datasComEstudo.has(iso)) {
                    const ponto = document.createElement("span");
                    ponto.className = "cal-ponto";
                    celula.appendChild(ponto);
                }

                celula.addEventListener("click", () => {
                    document.querySelectorAll(".cal-dia").forEach(el => el.classList.remove("selecionado"));
                    celula.classList.add("selecionado");
                    mostrarDetalhesDia(iso);
                });

                calendarioGrid.appendChild(celula);
            }
        }

        btnMesAnterior.addEventListener("click", () => {
            mesAtual--;
            if (mesAtual < 0) {
                mesAtual = 11;
                anoAtual--;
            }
            renderizarCalendario();
        });

        btnMesProximo.addEventListener("click", () => {
            mesAtual++;
            if (mesAtual > 11) {
                mesAtual = 0;
                anoAtual++;
            }
            renderizarCalendario();
        });

        renderizarFocoDoDia();
        renderizarCalendario();
        mostrarDetalhesDia(hojeISO);
    }
    // ==========================================
    // PÁGINA DE DESEMPENHO
    // ==========================================
    const graficoSemanasEl = document.querySelector("#grafico-semanas");

    if (graficoSemanasEl) {
        const statDiasMes = document.querySelector("#stat-dias-mes");
        const statAssiduidadePct = document.querySelector("#stat-assiduidade-pct");
        const statMetasPct = document.querySelector("#stat-metas-pct");
        const statMetasDetalhe = document.querySelector("#stat-metas-detalhe");
        const statHorasTotal = document.querySelector("#stat-horas-total");
        const graficoMateriasEl = document.querySelector("#grafico-materias");

        const pad = (n) => String(n).padStart(2, "0");
        const formatarDataISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

        function lerArrayStorage(chaves) {
            for (const chave of chaves) {
                const raw = localStorage.getItem(chave);
                if (raw) {
                    try {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) return parsed;
                    } catch (e) {}
                }
            }
            return [];
        }

        function extrairMinutos(item) {
            if (!item) return 0;
            if (typeof item.tempo === "number") return item.tempo;
            if (typeof item.minutos === "number") return item.minutos;
            if (typeof item.tempo === "string" && item.tempo.includes(":")) {
                const [h, m] = item.tempo.split(":").map(Number);
                return (h || 0) * 60 + (m || 0);
            }
            const num = parseInt(item.tempo || item.duracao || 0, 10);
            return isNaN(num) ? 0 : num;
        }

        function formatarMinutos(total) {
            const h = Math.floor(total / 60);
            const m = total % 60;
            return `${h}h ${pad(m)}min`;
        }

        function pegarDataItem(item) {
            return (item.data || item.date || "").slice(0, 10);
        }

        const relatorios = lerArrayStorage(["relatorios", "relatoriosEstudo", "estudos"]);
        const planejamento = lerArrayStorage(["planejamentoCiclo"]);
        const checklistRaw = localStorage.getItem("checklistDiario");
        const checklist = checklistRaw ? JSON.parse(checklistRaw) : {};

        // ------------------------------------------
        // 1. CARDS DE ASSIDUIDADE, METAS E TOTAL
        // ------------------------------------------
        const hoje = new Date();
        const mesAtualPrefixo = `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}`;
        const diaDoMesHoje = hoje.getDate();

        const diasEstudadosMes = new Set(
            relatorios
                .map(r => pegarDataItem(r))
                .filter(d => d.startsWith(mesAtualPrefixo))
        ).size;

        const pctAssiduidade = diaDoMesHoje > 0 ? Math.round((diasEstudadosMes / diaDoMesHoje) * 100) : 0;
        statDiasMes.innerText = `${diasEstudadosMes} ${diasEstudadosMes === 1 ? "dia" : "dias"}`;
        statAssiduidadePct.innerText = `${pctAssiduidade}% dos dias deste mês`;

        // Taxa de metas concluídas (lendo os checkboxes da Home)
        let totalMetas = 0;
        let metasConcluidas = 0;

        Object.values(checklist).forEach((registroDia) => {
            const diaObj = planejamento.find(p => p.dia == registroDia.diaCiclo);
            if (!diaObj) return;
            const mats = Array.isArray(diaObj.materias) ? diaObj.materias : [];
            totalMetas += mats.length;
            mats.forEach((_, idx) => {
                if (registroDia.checks && registroDia.checks[idx]) {
                    metasConcluidas++;
                }
            });
        });

        const pctMetas = totalMetas > 0 ? Math.round((metasConcluidas / totalMetas) * 100) : 0;
        statMetasPct.innerText = `${pctMetas}%`;
        statMetasDetalhe.innerText = `${metasConcluidas} de ${totalMetas} tarefas marcadas`;

        // Total acumulado
        const minutosTotais = relatorios.reduce((acc, r) => acc + extrairMinutos(r), 0);
        statHorasTotal.innerText = formatarMinutos(minutosTotais);

        // ------------------------------------------
        // 2. GRÁFICO DE HORAS POR SEMANA (6 SEMANAS)
        // ------------------------------------------
        function pegarSegundaDaSemana(data) {
            const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
            const diaSemana = d.getDay(); // 0 = Dom, 1 = Seg
            const diff = d.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1);
            d.setDate(diff);
            return d;
        }

        const segundaAtual = pegarSegundaDaSemana(hoje);
        const semanas = [];

        for (let i = 5; i >= 0; i--) {
            const inicio = new Date(segundaAtual);
            inicio.setDate(segundaAtual.getDate() - i * 7);
            const fim = new Date(inicio);
            fim.setDate(inicio.getDate() + 6);

            const inicioISO = formatarDataISO(inicio);
            const fimISO = formatarDataISO(fim);

            const minSemana = relatorios
                .filter(r => {
                    const dataStr = pegarDataItem(r);
                    return dataStr >= inicioISO && dataStr <= fimISO;
                })
                .reduce((acc, r) => acc + extrairMinutos(r), 0);

            semanas.push({
                label: `${pad(inicio.getDate())}/${pad(inicio.getMonth() + 1)}`,
                minutos: minSemana,
                horas: (minSemana / 60).toFixed(1)
            });
        }

        const maxMinSemana = Math.max(...semanas.map(s => s.minutos), 60); // mínimo 1h para não dividir por zero

        graficoSemanasEl.innerHTML = semanas.map(s => {
            const alturaPct = Math.round((s.minutos / maxMinSemana) * 100);
            return `
                <div class="barra-coluna">
                    <span class="barra-valor">${s.horas}h</span>
                    <div class="barra-trilho">
                        <div class="barra-preenchimento" style="height: ${alturaPct}%;"></div>
                    </div>
                    <span class="barra-label">${s.label}</span>
                </div>
            `;
        }).join("");

        // ------------------------------------------
        // 3. DISTRIBUIÇÃO DE TEMPO POR MATÉRIA
        // ------------------------------------------
        const mapaMaterias = {};
        relatorios.forEach(r => {
            const nome = (r.materia || "Sem matéria").trim();
            mapaMaterias[nome] = (mapaMaterias[nome] || 0) + extrairMinutos(r);
        });

        const listaMaterias = Object.entries(mapaMaterias)
            .map(([materia, minutos]) => ({ materia, minutos }))
            .sort((a, b) => b.minutos - a.minutos);

        if (listaMaterias.length === 0) {
            graficoMateriasEl.innerHTML = `<p class="texto-vazio">Nenhum relatório registrado ainda. Registre seus estudos para ver o gráfico por matéria.</p>`;
        } else {
            graficoMateriasEl.innerHTML = listaMaterias.map(item => {
                const pct = minutosTotais > 0 ? Math.round((item.minutos / minutosTotais) * 100) : 0;
                return `
                    <div class="materia-barra-item">
                        <div class="materia-barra-topo">
                            <strong>${item.materia}</strong>
                            <span>${formatarMinutos(item.minutos)} (${pct}%)</span>
                        </div>
                        <div class="materia-trilho">
                            <div class="materia-preenchimento" style="width: ${pct}%;"></div>
                        </div>
                    </div>
                `;
            }).join("");
        }
    }
});