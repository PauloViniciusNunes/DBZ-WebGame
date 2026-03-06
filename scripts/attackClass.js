import { instanceAnBoxObject } from "./phisycs.js";

export class Attack {
    /**
     * @param {string} animation Animação idle do ataque, caso tenha.
     * @param {number} direction Direção no qual o ataque deve seguir.
     * @param {number} degree  Rotação do ataque de acordo com seu vetor direcional. Esquerdo/Direito.
     * @param {number[]} dimensions Tamanho da HurtBox (x,y).
     * @param {number} damage Dano que a HurtBox causa.
     * @param {number} kiUsage Quantidade de ki que será usado.
     * @param {boolean} isStatic True = Não se desloca em relação ao seu ponto de origem, é fixo. False = Não é fixo no seu ponto de origem, se move.
     * @param {number} speed Velocidade que o ataque se desloca, caso seja dinâmico.
     * @param {number[]} originPoint Ponto de onde nasce o ataque.
     * @param {string[]} tagsHTML classes HTML
     */    
    constructor(animation, direction, degree, dimensions, damage, kiUsage, isStatic, speed, originPoint, tagsHTML) {
        this.animation = animation;
        this.direction = direction;
        this.degree = degree;
        this.dimensions = dimensions;
        this.damage = damage;
        this.kiUsage = Math.max(0, kiUsage);
        this.originPoint = originPoint;
        this.tagsHTML = tagsHTML;
        this.speed = speed || 0;
        this.isStatic = isStatic;

        this.posX = originPoint[0];
        this.posY = originPoint[1];
        
        const width = `${this.dimensions[0]}rem`;
        const height = `${this.dimensions[1]}rem`;

        this.box = instanceAnBoxObject(
            this.originPoint,
            this.tagsHTML,
            width,
            height,
            this.direction
        );

        this.id = this.box.id;
        
        // Ajuste inicial para centralizar a box no ponto de origem
        this.updateStyle();
    }

    // Método para mover o ataque no espaço
    moveAttackBox() {
        if (this.isStatic) return;

        // 1. Converter o ângulo (degree) para Radianos
        // A fórmula é: Graus * (PI / 180)
        const radians = this.degree * (Math.PI / 180);

        // 2. Calcular o deslocamento (Velocity)
        // Multiplicamos pela direção para que o ângulo inverta se o char virar
        const vx = Math.cos(radians) * this.speed * this.direction;
        const vy = Math.sin(radians) * this.speed;

        // 3. Atualizar as posições
        this.posX += vx;
        this.posY += vy; // Agora o Y também muda!

        this.updateStyle();
    }

    // Atualiza o CSS da box
    updateStyle() {
        // 1. Calcula o offset para centralizar a box
        const offset = (this.box.offsetWidth / 2) * this.direction;
        
        // 2. Ajusta a rotação
        // Se direction for -1 (esquerda), o ângulo precisa ser invertido 
        // para que o projétil aponte para "cima-esquerda" em vez de "cima-direita"
        const rotation = this.degree * this.direction;

        // 3. Aplica as transformações
        // IMPORTANTE: A ordem importa! Primeiro translate, depois rotate.
        this.box.style.transform = `
            translate(${this.posX - offset}px, ${this.posY}px) 
            rotate(${rotation}deg)
        `;

        // 4. Se o seu sprite precisar ser espelhado horizontalmente quando direction for -1
        if (this.direction === -1) {
            this.box.style.transform += ` scaleX(-1)`;
        }
    }
    
    // Método para verificar se saiu da tela (limpeza de memória)
    isOutOfBounds() {
        return this.posX < -100 || this.posX > window.innerWidth + 100;
    }

    removeBox() {
        this.box.remove();
    }

}