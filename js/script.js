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
// VARIÁVEIS
// ==========================================

let vidas = carregarNumero(
    "qiquiz_vidas",
    VIDAS_INICIAIS
);

let moedas = carregarNumero(
    "qiquiz_moedas",
    MOEDAS_INICIAIS
);

let fase = carregarNumero(
    "qiquiz_fase",
    1
);


let perguntasEmbaralhadas = [];

let perguntasDaFase = [];

let perguntaAtual = 0;


// ==========================================
// CRONÔMETRO
// ==========================================

let tempoRestante = 0;

let tempoTotal = 0;

let intervaloTempo = null;

let tempoEsgotado = false;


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


// ==========================================
// CARREGAR NÚMERO
// ==========================================

function carregarNumero(
    chave,
    valorPadrao
) {

    const valorSalvo =
        localStorage.getItem(
            chave
        );


    // Usuário novo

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
// ÁUDIO
// ==========================================

let audioContext = null;


function obterAudio() {

    if (
        !audioContext
    ) {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;


        if (
            !AudioContext
        ) {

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
    volume = 0.06
) {

    const audio =
        obterAudio();


    if (
        !audio
    ) {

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
        audio.currentTime +
        duracao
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
        .045
    );

}


function somAcerto() {

    tocarSom(
        650,
        .08,
        "sine",
        .06
    );


    setTimeout(
        () => {

            tocarSom(
                850,
                .12,
                "sine",
                .06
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
        .045
    );

}


function somCompra() {

    tocarSom(
        500,
        .08,
        "sine",
        .05
    );


    setTimeout(
        () => {

            tocarSom(
                750,
                .12,
                "sine",
                .05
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
        .06
    );


    setTimeout(
        () => {

            tocarSom(
                180,
                .25,
                "sawtooth",
                .055
            );

        },
        120
    );

}


// ==========================================
// EMBARALHAR
// ==========================================

function embaralhar(
    array
) {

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
// PREPARAR PERGUNTAS
// ==========================================

function prepararPerguntas() {

    perguntasEmbaralhadas =
        embaralhar(
            perguntas
        );


    prepararFase();

}


// ==========================================
// PREPARAR FASE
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

}


// ==========================================
// SALVAR JOGO
// ==========================================

function salvarJogo() {

    localStorage.setItem(
        "qiquiz_vidas",
        String(vidas)
    );


    localStorage.setItem(
        "qiquiz_moedas",
        String(moedas)
    );


    localStorage.setItem(
        "qiquiz_fase",
        String(fase)
    );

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


    if (
        elementoVidas
    ) {

        elementoVidas.textContent =
            vidas;

    }


    if (
        elementoMoedas
    ) {

        elementoMoedas.textContent =
            moedas;

    }


    if (
        elementoFase
    ) {

        elementoFase.textContent =
            fase;

    }


    salvarJogo();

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


    if (
        tempo
    ) {

        tempo.textContent =
            tempoRestante;

    }


    if (
        barra
    ) {

        const porcentagem =
            (
                tempoRestante /
                tempoTotal
            ) *
            100;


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


    if (
        texto
    ) {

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
// POPUP DE VIDA
// ==========================================

function mostrarVidaPerdida() {

    const popup =
        document.getElementById(
            "vida-popup"
        );


    if (
        !popup
    ) {

        console.warn(
            "Elemento #vida-popup não encontrado."
        );

        return;

    }


    // Garante que o texto esteja correto

    popup.textContent =
        "-1 ❤️";


    // Remove a classe

    popup.classList.remove(
        "mostrar"
    );


    // Força o navegador a reiniciar
    // a animação CSS

    void popup.offsetWidth;


    // Adiciona novamente

    popup.classList.add(
        "mostrar"
    );


    popup.setAttribute(
        "aria-hidden",
        "false"
    );


    // Anima o contador do topo

    const contador =
        document.getElementById(
            "contador-vidas"
        );


    if (
        contador
    ) {

        contador.classList.remove(
            "vida-animada"
        );


        void contador.offsetWidth;


        contador.classList.add(
            "vida-animada"
        );

    }


    // Remove a classe depois da animação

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
// POPUP DE MOEDA
// ==========================================

function mostrarMoedaGanha() {

    const popup =
        document.getElementById(
            "moeda-popup"
        );


    if (
        !popup
    ) {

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


    if (
        contador
    ) {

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


    if (
        !notificacao
    ) {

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
// ESCONDER TODAS AS TELAS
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


            if (
                elemento
            ) {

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


    if (
        menu
    ) {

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


    if (
        perguntasEmbaralhadas.length === 0
    ) {

        prepararPerguntas();

    }


    if (
        perguntasDaFase.length === 0
    ) {

        prepararFase();

    }


    esconderTelas();


    const quiz =
        document.getElementById(
            "quiz"
        );


    if (
        quiz
    ) {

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
// RESPOSTA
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


    // ======================================
    // ACERTO
    // ======================================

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


                mostrarPergunta();

            },
            800
        );


        return;

    }


    // ======================================
    // ERRO
    // ======================================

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

                mostrarGameOver();

                return;

            }


            perguntaAtual++;


            mostrarPergunta();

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


    // MOSTRA A ANIMAÇÃO
    // ANTES DE ATUALIZAR O CONTADOR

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


    // Perde exatamente 1 vida

    perderVida();


    setTimeout(
        () => {

            if (
                vidas <= 0
            ) {

                mostrarGameOver();

                return;

            }


            perguntaAtual++;


            mostrarPergunta();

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


    if (
        tela
    ) {

        tela.classList.remove(
            "hidden"
        );

    }


    const numero =
        document.getElementById(
            "numero-fase-completa"
        );


    if (
        numero
    ) {

        numero.textContent =
            fase;

    }


    atualizarInterface();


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


    prepararFase();


    esconderTelas();


    const quiz =
        document.getElementById(
            "quiz"
        );


    if (
        quiz
    ) {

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


    if (
        tela
    ) {

        tela.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();

}


// ==========================================
// VOLTAR AO MENU APÓS GAME OVER
// ==========================================

function voltarMenu() {

    pararCronometro();


    // Só recupera vidas quando
    // realmente chegou a 0.

    if (
        vidas === 0
    ) {

        vidas =
            VIDAS_INICIAIS;


        fase = 1;


        prepararPerguntas();

    }


    salvarJogo();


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


    if (
        loja
    ) {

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


        tocarSom(
            180,
            .15,
            "sawtooth",
            .04
        );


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
// REINICIAR JOGO
// ==========================================

function reiniciarJogo() {

    pararCronometro();


    vidas =
        VIDAS_INICIAIS;


    moedas =
        MOEDAS_INICIAIS;


    fase =
        1;


    perguntaAtual =
        0;


    prepararPerguntas();


    salvarJogo();


    mostrarMenu();


    mostrarNotificacao(
        "🔄 Jogo reiniciado!"
    );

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


    if (
        tela
    ) {

        tela.classList.remove(
            "hidden"
        );

    }


    atualizarInterface();


    tocarSom(
        650,
        .12,
        "sine",
        .06
    );


    setTimeout(
        () => {

            tocarSom(
                850,
                .12,
                "sine",
                .06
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
                .06
            );

        },
        240
    );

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


        if (
            !botao
        ) {

            return;

        }


        const temSomProprio =

            botao.classList.contains(
                "answer-button"
            )

            ||

            botao.classList.contains(
                "buy-button"
            );


        if (
            !temSomProprio
        ) {

            somClique();

        }

    }
);


// ==========================================
// INICIALIZAÇÃO
// ==========================================

prepararPerguntas();

atualizarInterface();
