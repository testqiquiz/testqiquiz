// ==========================================
// QIQUIZ
// SISTEMA PRINCIPAL
// ==========================================


// ==========================================
// CONFIGURAÇÕES
// ==========================================

const VIDAS_INICIAIS = 3;

const MOEDAS_INICIAIS = 50;

const PRECO_VIDA = 25;

const MOEDA_POR_ACERTO = 1;

const PERGUNTAS_POR_FASE = 10;

const TOTAL_PERGUNTAS = 250;

const TOTAL_FASES = 25;


// ==========================================
// LOCAL STORAGE
// ==========================================

const CHAVE_VIDAS =
    "qiquiz_vidas";

const CHAVE_MOEDAS =
    "qiquiz_moedas";

const CHAVE_FASE =
    "qiquiz_fase";

const CHAVE_PERGUNTA =
    "qiquiz_pergunta";

const CHAVE_ORDEM_PERGUNTAS =
    "qiquiz_ordem_perguntas";


// ==========================================
// CARREGAR NÚMERO
// ==========================================

function carregarNumero(
    chave,
    valorPadrao
) {

    const valorSalvo =
        localStorage.getItem(chave);


    if (
        valorSalvo === null
    ) {

        return valorPadrao;

    }


    const numero =
        Number(valorSalvo);


    if (
        !Number.isFinite(numero)
    ) {

        return valorPadrao;

    }


    return numero;

}


// ==========================================
// VARIÁVEIS
// ==========================================

let vidas =
    carregarNumero(
        CHAVE_VIDAS,
        VIDAS_INICIAIS
    );


let moedas =
    carregarNumero(
        CHAVE_MOEDAS,
        MOEDAS_INICIAIS
    );


let fase =
    carregarNumero(
        CHAVE_FASE,
        1
    );


let perguntaAtual =
    carregarNumero(
        CHAVE_PERGUNTA,
        0
    );


let perguntasEmbaralhadas = [];

let perguntasDaFase = [];


// ==========================================
// CRONÔMETRO
// ==========================================

let tempoRestante = 0;

let tempoTotal = 0;

let intervaloTempo = null;

let tempoEsgotado = false;


// ==========================================
// ÁUDIO
// ==========================================

let audioContext = null;


function obterAudio() {

    if (!audioContext) {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;


        if (!AudioContext) {

            return null;

        }


        audioContext =
            new AudioContext();

    }


    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }


    return audioContext;

}


// ==========================================
// TOCAR SOM
// ==========================================

function tocarSom(
    frequencia,
    duracao = 0.08,
    tipo = "sine",
    volume = 0.08
) {

    const audio =
        obterAudio();


    if (!audio) {

        return;

    }


    const oscilador =
        audio.createOscillator();


    const ganho =
        audio.createGain();


    oscilador.type =
        tipo;


    oscilador.frequency.value =
        frequencia;


    ganho.gain.setValueAtTime(
        volume,
        audio.currentTime
    );


    ganho.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duracao
    );


    oscilador.connect(
        ganho
    );


    ganho.connect(
        audio.destination
    );


    oscilador.start();


    oscilador.stop(
        audio.currentTime +
        duracao
    );

}


// ==========================================
// SONS
// ==========================================

function somClique() {

    tocarSom(
        500,
        .07,
        "sine",
        .065
    );

}


function somAcerto() {

    tocarSom(
        650,
        .08,
        "sine",
        .085
    );


    setTimeout(
        () => {

            tocarSom(
                850,
                .12,
                "sine",
                .085
            );

        },
        70
    );

}


function somErro() {

    tocarSom(
        180,
        .18,
        "sawtooth",
        .07
    );

}


function somCompra() {

    tocarSom(
        500,
        .08,
        "sine",
        .075
    );


    setTimeout(
        () => {

            tocarSom(
                750,
                .12,
                "sine",
                .075
            );

        },
        80
    );

}


function somTempoEsgotado() {

    tocarSom(
        300,
        .12,
        "sawtooth",
        .085
    );


    setTimeout(
        () => {

            tocarSom(
                180,
                .25,
                "sawtooth",
                .075
            );

        },
        120
    );

}


// ==========================================
// SOM DA VITÓRIA
// ==========================================

function somVitoria() {

    tocarSom(
        650,
        .12,
        "sine",
        .085
    );


    setTimeout(
        () => {

            tocarSom(
                850,
                .12,
                "sine",
                .085
            );

        },
        120
    );


    setTimeout(
        () => {

            tocarSom(
                1050,
                .2,
                "sine",
                .085
            );

        },
        240
    );

}


// ==========================================
// EMBARALHAR
// ==========================================

function embaralhar(array) {

    const resultado =
        [...array];


    for (
        let i =
            resultado.length - 1;

        i > 0;

        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            resultado[i],
            resultado[j]
        ] =
        [
            resultado[j],
            resultado[i]
        ];

    }


    return resultado;

}


// ==========================================
// SALVAR ORDEM DAS PERGUNTAS
// ==========================================

function salvarOrdemPerguntas() {

    const indices =
        perguntasEmbaralhadas.map(
            pergunta => {

                return perguntas.indexOf(
                    pergunta
                );

            }
        );


    localStorage.setItem(
        CHAVE_ORDEM_PERGUNTAS,
        JSON.stringify(indices)
    );

}


// ==========================================
// CARREGAR ORDEM DAS PERGUNTAS
// ==========================================

function carregarOrdemPerguntas() {

    const salvo =
        localStorage.getItem(
            CHAVE_ORDEM_PERGUNTAS
        );


    if (!salvo) {

        return false;

    }


    try {

        const indices =
            JSON.parse(salvo);


        if (
            !Array.isArray(indices)
        ) {

            return false;

        }


        if (
            indices.length !==
            TOTAL_PERGUNTAS
        ) {

            return false;

        }


        const reconstruidas =
            indices.map(
                indice =>
                    perguntas[indice]
            );


        if (
            reconstruidas.some(
                pergunta =>
                    !pergunta
            )
        ) {

            return false;

        }


        perguntasEmbaralhadas =
            reconstruidas;


        return true;

    } catch (erro) {

        console.warn(
            "Não foi possível carregar a ordem das perguntas.",
            erro
        );


        return false;

    }

}


// ==========================================
// TEMPO DA FASE
// ==========================================

function obterTempoDaFase() {

    if (
        fase <= 5
    ) {

        return 25;

    }


    if (
        fase <= 10
    ) {

        return 15;

    }


    return 10;

}


// ==========================================
// PREPARAR TODAS AS PERGUNTAS
// ==========================================

function prepararPerguntas() {

    perguntasEmbaralhadas =
        embaralhar(
            perguntas
        );


    salvarOrdemPerguntas();


    prepararFase();

}


// ==========================================
// PREPARAR FASE
//
// COMEÇA NA PERGUNTA 1
// ==========================================

function prepararFase() {

    const inicio =
        (fase - 1) *
        PERGUNTAS_POR_FASE;


    const fim =
        inicio +
        PERGUNTAS_POR_FASE;


    perguntasDaFase =
        perguntasEmbaralhadas.slice(
            inicio,
            fim
        );


    perguntaAtual = 0;


    salvarProgresso();

}


// ==========================================
// PREPARAR FASE
//
// MANTÉM A PERGUNTA ATUAL
// ==========================================

function prepararFaseMantendoPergunta() {

    const inicio =
        (fase - 1) *
        PERGUNTAS_POR_FASE;


    const fim =
        inicio +
        PERGUNTAS_POR_FASE;


    perguntasDaFase =
        perguntasEmbaralhadas.slice(
            inicio,
            fim
        );

}


// ==========================================
// SALVAR JOGO
// ==========================================

function salvarProgresso() {

    localStorage.setItem(
        CHAVE_VIDAS,
        String(vidas)
    );


    localStorage.setItem(
        CHAVE_MOEDAS,
        String(moedas)
    );


    localStorage.setItem(
        CHAVE_FASE,
        String(fase)
    );


    localStorage.setItem(
        CHAVE_PERGUNTA,
        String(perguntaAtual)
    );


    if (
        perguntasEmbaralhadas.length ===
        TOTAL_PERGUNTAS
    ) {

        salvarOrdemPerguntas();

    }

}


// ==========================================
// ATUALIZAR INTERFACE
// ==========================================

function atualizarInterface() {

    const elementoVidas =
        document.getElementById(
            "vidas"
        );


    const elementoMoedas =
        document.getElementById(
            "moedas"
        );


    const elementoFase =
        document.getElementById(
            "fase"
        );


    if (elementoVidas) {

        elementoVidas.textContent =
            vidas;

    }


    if (elementoMoedas) {

        elementoMoedas.textContent =
            moedas;

    }


    if (elementoFase) {

        elementoFase.textContent =
            fase;

    }


    atualizarBotaoTentarNovamente();


    salvarProgresso();

}


// ==========================================
// GARANTIR VALORES VÁLIDOS
// ==========================================

if (
    !Number.isFinite(vidas) ||
    vidas < 0
) {

    vidas =
        VIDAS_INICIAIS;

}


if (
    !Number.isFinite(moedas) ||
    moedas < 0
) {

    moedas =
        MOEDAS_INICIAIS;

}


if (
    !Number.isFinite(fase) ||
    fase < 1
) {

    fase = 1;

}


if (
    fase > TOTAL_FASES
) {

    fase =
        TOTAL_FASES;

}


if (
    !Number.isFinite(perguntaAtual) ||
    perguntaAtual < 0
) {

    perguntaAtual = 0;

}


if (
    perguntaAtual >=
    PERGUNTAS_POR_FASE
) {

    perguntaAtual =
        PERGUNTAS_POR_FASE - 1;

}


// ==========================================
// CRONÔMETRO
// ==========================================

function iniciarCronometro() {

    pararCronometro();


    tempoTotal =
        obterTempoDaFase();


    tempoRestante =
        tempoTotal;


    tempoEsgotado =
        false;


    atualizarCronometroVisual();


    intervaloTempo =
        setInterval(
            () => {

                tempoRestante--;


                if (
                    tempoRestante < 0
                ) {

                    tempoRestante = 0;

                }


                atualizarCronometroVisual();


                if (
                    tempoRestante === 0
                ) {

                    tempoAcabou();

                }

            },
            1000
        );

}


// ==========================================
// PARAR CRONÔMETRO
// ==========================================

function pararCronometro() {

    if (
        intervaloTempo !== null
    ) {

        clearInterval(
            intervaloTempo
        );


        intervaloTempo = null;

    }

}


// ==========================================
// VISUAL DO CRONÔMETRO
// ==========================================

function atualizarCronometroVisual() {

    const tempo =
        document.getElementById(
            "tempo"
        );


    const barra =
        document.getElementById(
            "timer-bar"
        );


    const texto =
        document.querySelector(
            ".timer-text"
        );


    if (tempo) {

        tempo.textContent =
            tempoRestante;

    }


    if (barra) {

        const porcentagem =
            (
                tempoRestante /
                tempoTotal
            ) * 100;


        barra.style.width =
            `${Math.max(0, porcentagem)}%`;


        barra.classList.remove(
            "tempo-medio",
            "tempo-perigo"
        );


        if (
            porcentagem <= 30
        ) {

            barra.classList.add(
                "tempo-perigo"
            );

        }

        else if (
            porcentagem <= 60
        ) {

            barra.classList.add(
                "tempo-medio"
            );

        }

    }


    if (texto) {

        texto.classList.remove(
            "tempo-perigo"
        );


        if (
            tempoRestante <= 3
        ) {

            texto.classList.add(
                "tempo-perigo"
            );

        }

    }

}


// ==========================================
// POPUP VIDA
// ==========================================

function mostrarVidaPerdida() {

    const popup =
        document.getElementById(
            "vida-popup"
        );


    if (!popup) {

        return;

    }


    popup.textContent =
        "-1 ❤️";


    popup.classList.remove(
        "mostrar"
    );


    void popup.offsetWidth;


    popup.classList.add(
        "mostrar"
    );


    popup.setAttribute(
        "aria-hidden",
        "false"
    );


    const contador =
        document.getElementById(
            "contador-vidas"
        );


    if (contador) {

        contador.classList.remove(
            "vida-animada"
        );


        void contador.offsetWidth;


        contador.classList.add(
            "vida-animada"
        );

    }


    setTimeout(
        () => {

            popup.classList.remove(
                "mostrar"
            );


            popup.setAttribute(
                "aria-hidden",
                "true"
            );

        },
        1200
    );

}


// ==========================================
// POPUP MOEDA
// ==========================================

function mostrarMoedaGanha() {

    const popup =
        document.getElementById(
            "moeda-popup"
        );


    if (!popup) {

        return;

    }


    popup.textContent =
        "+1 💸";


    popup.classList.remove(
        "mostrar"
    );


    void popup.offsetWidth;


    popup.classList.add(
        "mostrar"
    );


    const contador =
        document.getElementById(
            "contador-moedas"
        );


    if (contador) {

        contador.classList.remove(
            "moeda-animada"
        );


        void contador.offsetWidth;


        contador.classList.add(
            "moeda-animada"
        );

    }

}


// ==========================================
// NOTIFICAÇÃO
// ==========================================

function mostrarNotificacao(
    mensagem
) {

    const notificacao =
        document.getElementById(
            "notificacao"
        );


    if (!notificacao) {

        return;

    }


    notificacao.textContent =
        mensagem;


    notificacao.classList.remove(
        "mostrar"
    );


    void notificacao.offsetWidth;


    notificacao.classList.add(
        "mostrar"
    );


    setTimeout(
        () => {

            notificacao.classList.remove(
                "mostrar"
            );

        },
        2600
    );

}


// ==========================================
// ESCONDER TELAS
// ==========================================

function esconderTelas() {

    const ids = [

        "menu",

        "quiz",

        "loja",

        "fase-completa",

        "game-over",

        "vitoria"

    ];


    ids.forEach(
        id => {

            const elemento =
                document.getElementById(
                    id
                );


            if (elemento) {

                elemento.classList.add(
                    "hidden"
                );

            }

        }
    );

}


// ==========================================
// MENU
// ==========================================

function mostrarMenu() {

    pararCronometro();


    esconderTelas();


    const menu =
        document.getElementById(
            "menu"
        );


    if (menu) {

        menu.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();

}


// ==========================================
// INICIAR JOGO
// ==========================================

function iniciarJogo() {

    if (
        vidas <= 0
    ) {

        mostrarGameOver();

        return;

    }


    /*
        Se ainda não existe uma ordem
        de perguntas, cria uma nova.
    */

    if (
        perguntasEmbaralhadas.length === 0
    ) {

        const carregou =
            carregarOrdemPerguntas();


        if (!carregou) {

            prepararPerguntas();

        }

    }


    /*
        Monta novamente a fase atual,
        mas NÃO altera perguntaAtual.
    */

    prepararFaseMantendoPergunta();


    esconderTelas();


    /*
        Se a pergunta atual já chegou
        ao final das 10 perguntas,
        significa que a fase está completa.
    */

    if (
        perguntaAtual >=
        PERGUNTAS_POR_FASE
    ) {

        completarFase();

        return;

    }


    const quiz =
        document.getElementById(
            "quiz"
        );


    if (quiz) {

        quiz.classList.remove(
            "hidden"
        );

    }


    mostrarPergunta();

}


// ==========================================
// MOSTRAR PERGUNTA
// ==========================================

function mostrarPergunta() {

    pararCronometro();


    if (
        vidas <= 0
    ) {

        mostrarGameOver();

        return;

    }


    if (
        perguntaAtual >=
        perguntasDaFase.length
    ) {

        completarFase();

        return;

    }


    const pergunta =
        perguntasDaFase[
            perguntaAtual
        ];


    const elementoPergunta =
        document.getElementById(
            "pergunta"
        );


    const alternativas =
        document.getElementById(
            "alternativas"
        );


    const contador =
        document.getElementById(
            "contador-pergunta"
        );


    if (
        !elementoPergunta ||
        !alternativas ||
        !contador
    ) {

        return;

    }


    elementoPergunta.textContent =
        pergunta.pergunta;


    contador.textContent =
        `Pergunta ${perguntaAtual + 1}/${perguntasDaFase.length}`;


    alternativas.innerHTML =
        "";


    /*
        Embaralha somente as alternativas,
        sem alterar a resposta correta.
    */

    const opcoes =
        pergunta.alternativas.map(
            (
                texto,
                indice
            ) => {

                return {

                    texto:
                        texto,

                    indice:
                        indice

                };

            }
        );


    const opcoesEmbaralhadas =
        embaralhar(
            opcoes
        );


    opcoesEmbaralhadas.forEach(
        opcao => {

            const botao =
                document.createElement(
                    "button"
                );


            botao.type =
                "button";


            botao.className =
                "answer-button";


            botao.textContent =
                opcao.texto;


            botao.addEventListener(
                "click",
                () => {

                    responder(
                        opcao.indice,
                        botao
                    );

                }
            );


            alternativas.appendChild(
                botao
            );

        }
    );


    atualizarInterface();


    iniciarCronometro();

}


// ==========================================
// RESPONDER
// ==========================================

function responder(
    indiceEscolhido,
    botaoClicado
) {

    if (
        tempoEsgotado
    ) {

        return;

    }


    if (
        !intervaloTempo
    ) {

        return;

    }


    pararCronometro();


    tempoEsgotado =
        true;


    const botoes =
        document.querySelectorAll(
            ".answer-button"
        );


    botoes.forEach(
        botao => {

            botao.disabled =
                true;

        }
    );


    const pergunta =
        perguntasDaFase[
            perguntaAtual
        ];


    /*
        ==========================
        ACERTO
        ==========================
    */

    if (
        indiceEscolhido ===
        pergunta.correta
    ) {

        botaoClicado.classList.add(
            "correct"
        );


        somAcerto();


        moedas +=
            MOEDA_POR_ACERTO;


        mostrarMoedaGanha();


        atualizarInterface();


        setTimeout(
            () => {

                perguntaAtual++;


                salvarProgresso();


                if (
                    perguntaAtual >=
                    PERGUNTAS_POR_FASE
                ) {

                    completarFase();

                }

                else {

                    mostrarPergunta();

                }

            },
            800
        );


        return;

    }


    /*
        ==========================
        ERRO
        ==========================
    */

    botaoClicado.classList.add(
        "wrong"
    );


    somErro();


    perderVida();


    setTimeout(
        () => {

            if (
                vidas <= 0
            ) {

                /*
                    NÃO aumentamos perguntaAtual.

                    Assim o Game Over sabe
                    exatamente qual pergunta
                    causou a morte.
                */

                mostrarGameOver();

                return;

            }


            perguntaAtual++;


            salvarProgresso();


            if (
                perguntaAtual >=
                PERGUNTAS_POR_FASE
            ) {

                completarFase();

            }

            else {

                mostrarPergunta();

            }

        },
        1000
    );

}


// ==========================================
// PERDER VIDA
// ==========================================

function perderVida() {

    if (
        vidas <= 0
    ) {

        return;

    }


    vidas--;


    if (
        vidas < 0
    ) {

        vidas = 0;

    }


    mostrarVidaPerdida();


    atualizarInterface();

}


// ==========================================
// TEMPO ACABOU
// ==========================================

function tempoAcabou() {

    if (
        tempoEsgotado
    ) {

        return;

    }


    tempoEsgotado =
        true;


    pararCronometro();


    somTempoEsgotado();


    perderVida();


    setTimeout(
        () => {

            if (
                vidas <= 0
            ) {

                /*
                    Mantém a pergunta atual.

                    O jogador poderá pagar 25 💸
                    e voltar exatamente aqui.
                */

                mostrarGameOver();

                return;

            }


            perguntaAtual++;


            salvarProgresso();


            if (
                perguntaAtual >=
                PERGUNTAS_POR_FASE
            ) {

                completarFase();

            }

            else {

                mostrarPergunta();

            }

        },
        1150
    );

}


// ==========================================
// FASE COMPLETA
// ==========================================

function completarFase() {

    pararCronometro();


    esconderTelas();


    const tela =
        document.getElementById(
            "fase-completa"
        );


    const numero =
        document.getElementById(
            "numero-fase-completa"
        );


    if (numero) {

        numero.textContent =
            fase;

    }


    if (tela) {

        tela.classList.remove(
            "hidden"
        );

    }


    salvarProgresso();


    mostrarNotificacao(
        `🎉 Fase ${fase} completa!`
    );

}


// ==========================================
// PRÓXIMA FASE
// ==========================================

function proximaFase() {

    if (
        fase >= TOTAL_FASES
    ) {

        vitoria();

        return;

    }


    fase++;


    perguntaAtual =
        0;


    prepararFase();


    salvarProgresso();


    esconderTelas();


    const quiz =
        document.getElementById(
            "quiz"
        );


    if (quiz) {

        quiz.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();


    mostrarPergunta();

}


// ==========================================
// GAME OVER
// ==========================================

function mostrarGameOver() {

    pararCronometro();


    esconderTelas();


    const tela =
        document.getElementById(
            "game-over"
        );


    const faseGameOver =
        document.getElementById(
            "fase-game-over"
        );


    const perguntaGameOver =
        document.getElementById(
            "pergunta-game-over"
        );


    if (faseGameOver) {

        faseGameOver.textContent =
            fase;

    }


    if (perguntaGameOver) {

        perguntaGameOver.textContent =
            perguntaAtual + 1;

    }


    atualizarBotaoTentarNovamente();


    if (tela) {

        tela.classList.remove(
            "hidden"
        );

    }


    salvarProgresso();

}


// ==========================================
// ATUALIZAR BOTÃO DE RETRY
// ==========================================

function atualizarBotaoTentarNovamente() {

    const botao =
        document.getElementById(
            "botao-tentar-novamente"
        );


    const info =
        document.getElementById(
            "game-over-moedas"
        );


    if (!botao) {

        return;

    }


    botao.disabled =
        moedas < PRECO_VIDA;


    if (info) {

        if (
            moedas >= PRECO_VIDA
        ) {

            info.textContent =
                `Você tem ${moedas} 💸`;

        }

        else {

            info.textContent =
                `Você tem ${moedas} 💸 — faltam ${PRECO_VIDA - moedas} 💸`;

        }

    }

}


// ==========================================
// TENTAR NOVAMENTE
// ==========================================

function tentarNovamente() {

    /*
        Só pode usar o retry
        quando está sem vidas.
    */

    if (
        vidas > 0
    ) {

        mostrarNotificacao(
            "❤️ Você ainda tem uma vida!"
        );

        return;

    }


    /*
        Não possui 25 moedas.
    */

    if (
        moedas < PRECO_VIDA
    ) {

        mostrarNotificacao(
            "💸 Você precisa de 25 moedas!"
        );


        somErro();


        return;

    }


    /*
        Paga a tentativa.
    */

    moedas -=
        PRECO_VIDA;


    /*
        Recebe exatamente 1 vida.
    */

    vidas = 1;


    /*
        NÃO alteramos:

        fase
        perguntaAtual

        Portanto o jogador volta
        exatamente para onde morreu.
    */

    prepararFaseMantendoPergunta();


    salvarProgresso();


    somCompra();


    esconderTelas();


    const quiz =
        document.getElementById(
            "quiz"
        );


    if (quiz) {

        quiz.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();


    mostrarNotificacao(
        `❤️ Voltando para a Fase ${fase}, pergunta ${perguntaAtual + 1}!`
    );


    mostrarPergunta();

}


// ==========================================
// VOLTAR AO MENU DURANTE A PARTIDA
// ==========================================

function voltarMenuDuranteJogo() {

    pararCronometro();


    /*
        AQUI NÃO RESETAMOS NADA.

        Fase:
        permanece igual.

        Pergunta:
        permanece igual.

        Vidas:
        permanecem iguais.

        Moedas:
        permanecem iguais.

        Portanto:

        Fase 3 / Pergunta 5
        ↓
        MENU
        ↓
        JOGAR
        ↓
        Fase 3 / Pergunta 5
    */

    salvarProgresso();


    mostrarMenu();


    mostrarNotificacao(
        `💾 Progresso salvo — Fase ${fase}, pergunta ${perguntaAtual + 1}`
    );

}


// ==========================================
// VOLTAR AO MENU APÓS GAME OVER
// ==========================================

function voltarMenu() {

    pararCronometro();


    /*
        AQUI é diferente.

        Se o jogador morreu e escolheu
        VOLTAR AO MENU, a tentativa atual
        é abandonada.

        Portanto:

        Fase → 1
        Pergunta → 1
        Vidas → 3

        As moedas NÃO são resetadas.
    */

    if (
        vidas <= 0
    ) {

        vidas =
            VIDAS_INICIAIS;


        fase =
            1;


        perguntaAtual =
            0;


        prepararPerguntas();


        salvarProgresso();

    }


    mostrarMenu();

}


// ==========================================
// LOJA
// ==========================================

function abrirLoja() {

    pararCronometro();


    esconderTelas();


    const loja =
        document.getElementById(
            "loja"
        );


    if (loja) {

        loja.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();

}


// ==========================================
// COMPRAR VIDA
// ==========================================

function comprarVida() {

    if (
        moedas <
        PRECO_VIDA
    ) {

        mostrarNotificacao(
            "💸 Você precisa de 25 moedas!"
        );


        somErro();


        return;

    }


    moedas -=
        PRECO_VIDA;


    vidas++;


    somCompra();


    atualizarInterface();


    mostrarNotificacao(
        "❤️ Vida comprada!"
    );

}


// ==========================================
// CONFIRMAR REINÍCIO
// ==========================================

function confirmarReinicioProgresso() {

    const confirmar =
        window.confirm(
            "⚠️ Tem certeza que deseja reiniciar seu progresso?\n\n" +
            "Isso apagará sua fase e pergunta atuais.\n\n" +
            "Você voltará para:\n" +
            "3 ❤️\n" +
            "50 💸\n" +
            "Fase 1\n" +
            "Pergunta 1"
        );


    if (!confirmar) {

        return;

    }


    reiniciarProgresso();

}


// ==========================================
// REINICIAR TODO O PROGRESSO
// ==========================================

function reiniciarProgresso() {

    pararCronometro();


    vidas =
        VIDAS_INICIAIS;


    moedas =
        MOEDAS_INICIAIS;


    fase =
        1;


    perguntaAtual =
        0;


    /*
        Cria uma nova ordem
        das 250 perguntas.
    */

    prepararPerguntas();


    salvarProgresso();


    mostrarMenu();


    mostrarNotificacao(
        "🔄 Progresso reiniciado!"
    );

}


// ==========================================
// REINICIAR JOGO APÓS VITÓRIA
// ==========================================

function reiniciarJogo() {

    reiniciarProgresso();

}


// ==========================================
// VITÓRIA
// ==========================================

function vitoria() {

    pararCronometro();


    esconderTelas();


    const tela =
        document.getElementById(
            "vitoria"
        );


    if (tela) {

        tela.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();


    somVitoria();

}


// ==========================================
// SONS DOS BOTÕES
// ==========================================

document.addEventListener(
    "click",
    event => {

        const botao =
            event.target.closest(
                "button"
            );


        if (!botao) {

            return;

        }


        /*
            Esses botões possuem sons
            próprios.
        */

        const temSomProprio =

            botao.classList.contains(
                "answer-button"
            )

            ||

            botao.classList.contains(
                "buy-button"
            )

            ||

            botao.classList.contains(
                "retry-button"
            );


        if (!temSomProprio) {

            somClique();

        }

    }
);


// ==========================================
// INICIALIZAÇÃO
// ==========================================

(function inicializarJogo() {

    /*
        Primeiro tenta recuperar
        exatamente a mesma ordem das
        perguntas que estava salva.
    */

    const carregou =
        carregarOrdemPerguntas();


    /*
        Se não existir uma ordem salva,
        cria uma nova.
    */

    if (!carregou) {

        prepararPerguntas();

    }


    /*
        Monta a fase atual sem alterar
        a pergunta salva.
    */

    prepararFaseMantendoPergunta();


    atualizarInterface();

})();