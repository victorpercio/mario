const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe'); 
const clouds = document.querySelector('.clouds'); 
const gameBoard = document.getElementById('gameBoard');
const restartButton = document.getElementById('restartButton');
const pontosDisplay = document.getElementById('pontos');
const faseDisplay = document.getElementById('fase');
const moeda = document.querySelector('.moeda');
const moedasDisplay = document.getElementById('moedas');

// Imagens novas
const IMG_PIPE = './img/pipe.png';
const IMG_BALA = './img/novas funcoes/bullet.png';
const IMG_AGACHADO = './img/novas funcoes/mario-agachado.png';

// Sons
const jumpSound = new Audio('./mp3/maro-jump-sound-effect_1.mp3');
jumpSound.volume = 0.1; 
const gameOverSound = new Audio('./mp3/super-mario-death-sound-sound-effect.mp3');

const backgroundMusic = new Audio('./mp3/mario_bros.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.5;

const faseSound = new Audio('./mp3/01-power-up-mario.mp3');

const yeahooSound = new Audio('./mp3/yeahoo.mp3');

const yoshiSound = new Audio('./mp3/flower-garden-alert.mp3');
yoshiSound.loop = true; 
yoshiSound.volume = 0.5;

let pontos = 0;
let fase = 1;
let pontosAtivos = true;
let hitboxWidth = 120; // Largura padrão de colisão para o Mario sozinho
let gamePaused = false;
let moedas = 0;
let agachado = false;

// Guarda a imagem "normal" do personagem para voltar depois de agachar
let imagemNormal = './img/mario.gif';
let larguraNormal = '150px';

const trocarPersonagem = (src, largura) => {
    imagemNormal = src;
    larguraNormal = largura;
    if (!agachado) {
        mario.src = src;
        mario.style.width = largura;
    }
};

// Inicia música clássica no começo
const iniciarMusica = () => {
    backgroundMusic.play().catch(() => {});
    document.removeEventListener('keydown', iniciarMusica);
    document.removeEventListener('click', iniciarMusica);
};
document.addEventListener('keydown', iniciarMusica);
document.addEventListener('click', iniciarMusica);

// Pulo (qualquer tecla, menos seta para baixo)
const jump = (e) => {
    if (!pontosAtivos) return;
    if (e.key === 'ArrowDown' || agachado) return;
    if (!mario.classList.contains('jump')) {
        mario.classList.add('jump');
        jumpSound.currentTime = 0;
        jumpSound.play();
        setTimeout(() => mario.classList.remove('jump'), 500);
    }
};
document.addEventListener('keydown', jump);

// Agachar (seta para baixo) - serve para desviar da bala
document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' || !pontosAtivos) return;
    if (agachado || mario.classList.contains('jump')) return;
    agachado = true;
    mario.src = IMG_AGACHADO;
    mario.style.width = '70px';
});

document.addEventListener('keyup', (e) => {
    if (e.key !== 'ArrowDown' || !agachado) return;
    agachado = false;
    if (!pontosAtivos) return; // não troca a imagem de game over
    mario.src = imagemNormal;
    mario.style.width = larguraNormal;
});

// A cada passagem o obstáculo sorteia: cano ou bala (desde a fase 1)
// Nunca vem o mesmo mais de 2 vezes seguidas, pra variar
let repeticoes = 0;
let ultimoFoiBala = false;
pipe.addEventListener('animationiteration', () => {
    let virarBala = Math.random() < 0.4;
    if (repeticoes >= 2) virarBala = !ultimoFoiBala;
    repeticoes = (virarBala === ultimoFoiBala) ? repeticoes + 1 : 1;
    ultimoFoiBala = virarBala;

    if (virarBala) {
        pipe.src = IMG_BALA;
        pipe.classList.add('bala');
    } else {
        pipe.src = IMG_PIPE;
        pipe.classList.remove('bala');
    }
});

// A moeda reaparece a cada passagem
moeda.addEventListener('animationiteration', () => {
    moeda.style.visibility = 'visible';
});

const atualizarClima = () => {
    gameBoard.classList.remove('day', 'night', 'rainy', 'cloudy');
    if (fase >= 4 && fase <= 6) {
        gameBoard.classList.add('rainy', 'cloudy');
    } else {
        const clima = fase % 3;
        if (clima === 1) gameBoard.classList.add('day');
        else if (clima === 2) gameBoard.classList.add('night');
        else gameBoard.classList.add('rainy');
    }
};

const ajustarVelocidadeDoCano = () => {
    const novaDuracao = Math.max(0.4, 1.8 - (fase - 1) * 0.15);
    pipe.style.animation = 'none';
    pipe.style.right = '-80px';
    moeda.style.animation = 'none';
    setTimeout(() => {
        pipe.style.animation = `pipe-animation ${novaDuracao}s infinite linear`;
        // Moeda anda junto, sempre meia tela atrás do obstáculo
        moeda.style.animation = `pipe-animation ${novaDuracao}s ${-novaDuracao / 2}s infinite linear`;
        moeda.style.visibility = 'visible';
    }, 10);
};

const atualizarPontuacao = () => { 


    if (!gamePaused && pontosAtivos) {
        pontos++;
        if (pontosDisplay) pontosDisplay.textContent = String(pontos);

        if (pontos % 200 === 0 ) {
            fase++;
            if (faseDisplay) faseDisplay.textContent = String(fase);
        
            if (fase === 10) {
                // Fase final: cena com vídeo - PAUSE GERAL
                pontosAtivos = false;
                gamePaused = true;
                
                // Pausar tudo
                pipe.style.display = 'none';
                pipe.style.animationPlayState = 'paused';
                moeda.style.display = 'none';
                clouds.style.animationPlayState = 'paused';
                mario.style.animationPlayState = 'paused';
                
                // Pausar sons
                backgroundMusic.pause();
                yoshiSound.pause();
                
                // Limpar loop de colisão
                clearInterval(loop);
                
                const finalScene = document.getElementById('finalScene');
                const finalVideo = document.getElementById('finalVideo');
                
                finalScene.style.display = 'flex';
                finalVideo.play();
                
                // Ativar tela cheia
                if (finalVideo.requestFullscreen) {
                    finalVideo.requestFullscreen().catch(err => console.log('Fullscreen não disponível:', err));
                }
                
                // Quando o vídeo terminar, volta para start
                finalVideo.addEventListener('ended', () => {
                    window.location.href = 'start.html';
                });
                
                return; // Não continua para as outras lógicas
            }

            // --- LÓGICA DE TRANSIÇÃO DE FASES ---
            if (fase === 2) {
                // Entra Yoshi, troca música e aumenta hitbox
                trocarPersonagem('./img/super-mario-world-yoshi.gif', '120px');
                hitboxWidth = 150; // Ajuste para o Yoshi
                
                // Não pausa backgroundMusic, abaixa volume e toca yoshiSound
                backgroundMusic.volume = 0.1; 
                yoshiSound.currentTime = 0;
                yoshiSound.play().catch(() => {});
            } 
            else if (fase >= 3 && fase < 7) {
                // Fase 3 a 6: Entram Mario e Luigi juntos e aumenta hitbox
                trocarPersonagem('./img/super-mario-world-yoshi.gif', '120px');
                hitboxWidth = 120; // Ajuste para a dupla (mais largo)
                
                // Volta volume normal do backgroundMusic e pausa yoshiSound
                backgroundMusic.volume = 0.5;
                yoshiSound.pause(); 
            }
            else if (fase === 7) {
                // Fase 7: Volta ao Mario normal
                trocarPersonagem('./img/mario.gif', '150px');
                hitboxWidth = 120; // Volta ao padrão
                
                // Volta volume normal e pausa yoshiSound
                backgroundMusic.volume = 0.5;
                yoshiSound.pause(); 
            }

            setTimeout(atualizarClima, 300);
            ajustarVelocidadeDoCano();
            
            if (faseSound) {
                faseSound.currentTime = 0;
                faseSound.play().catch(() => {});
            }
            if (yeahooSound) {
                yeahooSound.currentTime = 0;
                yeahooSound.play().catch(() => {});
            }
        }
    }
    const novaVelocidade = Math.max(2, 80 - (fase - 1) * 6);
    setTimeout(atualizarPontuacao, novaVelocidade);
};

atualizarPontuacao();

// Loop de Colisão
const loop = setInterval(() => {
    const pipePosition = pipe.offsetLeft;
    const marioPosition = +window.getComputedStyle(mario).bottom.replace('px', '');

    // Pegar moeda: se o Mario encostar na moeda
    if (moeda.style.visibility !== 'hidden') {
        const m = mario.getBoundingClientRect();
        const c = moeda.getBoundingClientRect();
        const encostou = m.left < c.right && m.right > c.left && m.top < c.bottom && m.bottom > c.top;
        if (encostou) {
            moeda.style.visibility = 'hidden';
            moedas++;
            if (moedasDisplay) moedasDisplay.textContent = String(moedas);
        }
    }

    // Verifica colisão usando o hitboxWidth dinâmico
    const ehBala = pipe.classList.contains('bala');
    const passando = pipePosition <= hitboxWidth && pipePosition > 0;
    const bateuNoCano = !ehBala && passando && marioPosition < 80;
    const bateuNaBala = ehBala && passando && !agachado;

    if (bateuNoCano || bateuNaBala) {
        pontosAtivos = false;
        
        pipe.style.animation = 'none';
        pipe.style.left = `${pipePosition}px`;
        moeda.style.animation = 'none';

        mario.style.animation = 'none';
        mario.style.bottom = `${marioPosition}px`;
        mario.src = './img/game-over.png';
        mario.style.width = '75px';
        mario.style.marginLeft = '50px';

        clearInterval(loop);
        
        backgroundMusic.pause();
        yoshiSound.pause();
        gameOverSound.play();

        if (restartButton) restartButton.style.display = 'block';
    }
}, 10);

if (restartButton) {
    restartButton.addEventListener('click', () => window.location.href = 'start.html');
}