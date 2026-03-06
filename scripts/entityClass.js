import { Attack } from "./attackClass.js";
import { globalAttacks } from "./gameEngine.js";
import { gravity, collision, multiCollision, instanceAnBoxObject } from "./phisycs.js";

export class Character {
    constructor(name, id, imgId, lifeBarId, kiBarId, lifeText, kiText) {
        this.charName = name;
        this.auraKi = document.querySelector(`.${this.charName}-aura-ki`);
        this.char = document.querySelector(id);
        this.charImg = document.querySelector(imgId);

        this.lifeBar = document.querySelector(lifeBarId);
        this.kiBar = document.querySelector(kiBarId);

        this.textLife = document.querySelector(lifeText);
        this.textKi = document.querySelector(kiText)

        this.colDetections =
        {
            "ground-collision": false,
            "ceil-collision": false,
            "left-collision": false,
            "right-collision": false,
            "": false,
        };
        this.pos = { x: 0, y: 0, };
        this.wallTouch = false;

        this.charAttackSettings =
        {
            "quick-attack-press": false,
            "heavy-attack-press": false,
            "can-trigger-attack": true,
            "is-attacking": false,
            "attack-sequence": 0,
            "attack-seconds": 1,
        }

        this.charDamagingSettings =
        {
            "damaging-timeout": null,
            "is-damaging": false,
            "invencible": false,
            "received-hits": 0,
        }

        this.maxLife = 100
        this.maxKi = 80;
        this.currentLife = this.maxLife
        this.currentKi = this.maxKi;

        this.speed = 6;
        this.maxJumps = 2;
        this.remainingJumps = 1;
        this.isJumping = false;
        this.isFall = false;
        this.isRecharging = false;
        this.spacePressed = false;
        this.canMove = true;
        this.charMove = false;
        this.charMoveDirection = 0;
        this.charDirection = 1;

        /* Atuadores de Pulo e Queda*/
        this.currentGravityForce = 0;
        this.currentJumpForce = 0;
        this.limiarGravityForce = 8;
        this.maxJumpForce = 7;
        /* * */

    }

    set characterDirection(direction) {
        this.charMoveDirection = direction; // 1 ou -1
    }

    isNotTouchingWall() {
        this.wallTouch = false;
    }

    resizeBar(bar, percent, barText) {
        bar.style.width = `${percent}%`;
        barText.innerText = `${Math.ceil(percent)}%`;
    }

    /* MÉTODOS MODIFICADORES */
    modifyMaxLife(newMaxLife) {
        this.maxLife = newMaxLife;
        this.currentLife = this.maxLife;
    }

    modifySpeed(newSpeed) {
        this.speed = newSpeed;
    }

    modifyName(newName) {
        this.charName = newName;
    }
    /*  *  */

    get x() {
        const rect = this.char.getBoundingClientRect();
        return rect.left + (rect.width / 2);
    }

    get y() {
        const rect = this.char.getBoundingClientRect();
        return rect.top + rect.height;
    }

    get moveDirection() {
        return this.charMoveDirection;
    }

    get charRemainingJumps() {
        return this.remainingJumps;
    }

    get charSpacePressed() {
        return this.spacePressed;
    }

    get pressQuickAttack() {
        return this.charAttackSettings["quick-attack-press"];
    }

    get wallTouching () {
        return this.wallTouch;
    }

    setAttackPressFalse() {
        this.charAttackSettings["quick-attack-press"] = false;
    }

    balanceForces() {
        if (!this.isJumping && this.colDetections["ground-collision"]) {

            this.currentGravityForce = 0;
            this.currentJumpForce = 0;
            this.isFall = false;
            return;
        }

        if (!this.isJumping && !this.colDetections["ground-collision"]) {
            this.currentGravityForce = Math.min(this.limiarGravityForce, this.currentGravityForce + 0.1);
            this.isFall = true;
            return;
        }

        if (this.isJumping) {
            this.currentGravityForce = 0

            this.currentJumpForce = Math.max(0, this.currentJumpForce - 0.1);
            this.isJumping = this.currentJumpForce === 0 ? false : true;
            this.isFall = !this.isJumping;
        }
    }

    jump() {
        if (this.isJumping && !this.isRecharging) {
            this.pos.y = this.pos.y - 1 * this.currentJumpForce;
            this.char.style.transform = `translate(${this.pos.x}px,${this.pos.y}px)`;
        }
    }

    stopJump() {
        this.isJumping = false;
        this.currentJumpForce = 0;
        this.currentGravityForce = this.limiarGravityForce;
    }

    startJump() {
        this.remainingJumps -= 1;
        this.spacePressed = true;
        this.currentJumpForce = this.maxJumpForce
        this.isJumping = true;
    }

    restartSpace() {
        this.spacePressed = false;
    }

    triggerMove(init, direction) {
        if (init) {
            this.charMove = true;
            this.charMoveDirection = direction;
            this.charDirection = this.charMoveDirection;
        }
        else {
            this.charMove = false;
            this.charMoveDirection = 0;
        }
    }

    dontMove() {
        this.canMove = false;
    }

    mustMove() {
        this.canMove = true;
    }

    stopAndRest(duration) {
        if (!this.canMove) return; // Evita disparar múltiplos timers se já estiver parado

        this.dontMove();
        setTimeout(() => this.mustMove(), duration);
    }

    move() {
        // 1. Gravidade
        if (!this.colDetections["ground-collision"] && !this.isJumping) {
            this.pos.y = gravity(this.char, this.pos.x, this.pos.y, this.currentGravityForce);
        }

        const r = this.char.getBoundingClientRect();
        this.frontPivot = [this.pos.x + (this.charDirection === 1 ? r.width : 0), this.pos.y];

        if (!this.canMove || this.isRecharging) return;

        if (this.charMove) {
            // Bloqueio por colisões de cenário (objetos)
            if (this.charMoveDirection === 1 && this.colDetections["right-collision"]) return;
            if (this.charMoveDirection === -1 && this.colDetections["left-collision"]) return;

            // 2. Cálculo da nova posição pretendida
            let nextX = this.pos.x + (this.charMoveDirection * this.speed);

            // 3. LIMITAÇÃO DA TELA (WINDOW BOUNDARIES)
            const screenWidth = window.innerWidth;
            const charWidth = r.width;

            // Limite Esquerdo: não pode ser menor que 0
            if (nextX < 0) {
                nextX = 0;
                this.wallTouch = true;
            }
            else if (nextX + charWidth > screenWidth) {
                nextX = screenWidth - charWidth;
                this.wallTouch = true;
            }

            // 4. Aplicação da posição final validada
            this.pos.x = nextX;
            this.char.style.transform = `translate(${this.pos.x}px, ${this.pos.y}px)`;
        }
    }

    detectCollision() {
        const main = this.char;
        const objs = document.getElementsByClassName("collisive");

        let dicts = multiCollision(main, objs);
        let replaceDetections =
        {
            "ground-collision": false,
            "ceil-collision": false,
            "left-collision": false,
            "right-collision": false,
            "": false,
        }

        for (const dict of dicts) {
            replaceDetections[dict["type"]] = replaceDetections[dict["type"]] ? true : dict["haveCollision"];

            if (this.colDetections["ground-collision"] && !this.isJumping) {
                this.remainingJumps = this.maxJumps;
                this.pos.y = dict["groundAjustY"] === undefined ? this.pos.y : dict["groundAjustY"];
            }

            if (this.colDetections["ceil-collision"]) {
                this.currentJumpForce = 0;
            }
        }

        this.colDetections = replaceDetections;
    }

    fixAttacksInPivot() {
        const direction = this.charDirection
        const currentAttacks = document.getElementsByClassName(`${this.charName}-attack-physical`);
        const attacksObjs = [...currentAttacks];

        for (const attack of attacksObjs) {
            const boxVertex = attack.getBoundingClientRect();

            let attackPosX = boxVertex.x;
            let attackPosY = boxVertex.y;

            attackPosX = this.frontPivot[0];
            attackPosY = this.frontPivot[1];

            attack.style.transform = `translate(${attackPosX - ((boxVertex.width / 2))}px,${attackPosY - (boxVertex.height / 4)}px)`
        }
    }

    spawnKiBlast(kiUsage, kiDamage) {

        if (this.currentKi === 0) return;
        if (this.currentKi - kiUsage < 0) return;

        this.currentKi = Math.max(0, this.currentKi - kiUsage);
        const percent = (this.currentKi / this.maxKi) * 100;
        this.resizeBar(this.kiBar, percent, this.textKi)

        return new Attack("ki-blaster", this.charDirection, 0, [6, 5], kiDamage, 5, false, 10, this.frontPivot, ["blast", `${this.charName}-attack`])
    }

    enableRechargeKi() {
        this.isRecharging = true;
        this.enableAuraKi();
    }

    rechargeKi() {
        if (this.currentKi === this.maxKi || !this.isRecharging) return;
        this.currentKi = Math.min(this.maxKi, this.currentKi + 0.1);
        const percent = (this.currentKi / this.maxKi) * 100;
        this.resizeBar(this.kiBar, percent, this.textKi)
    }

    disableRechargeKi() {
        this.isRecharging = false;
        this.disableAuraKi();
    }

    enableAuraKi() {
        this.auraKi.style.opacity = "1";
    }

    disableAuraKi() {
        this.auraKi.style.opacity = "0";
    }

    fixAuraKi() {

        const r = this.auraKi.getBoundingClientRect()

        const width = r.width;
        const height = r.height;
        this.auraKi.style.transform = `translate(${this.x - r.width / 2}px, ${this.y - r.height}px)`;
    }

    // Modificado pelo Gemini
    attackMount() {

        if (this.isRecharging) return;

        const settings = this.charAttackSettings;

        // 1. Verificação de trava (Early Return)
        if (!settings["can-trigger-attack"]) return;

        // 2. Configura os estados
        settings["is-attacking"] = true;
        settings["can-trigger-attack"] = false;
        settings["attack-sequence"] = (settings["attack-sequence"] % 3) + 1;
        settings["quick-attack-press"] = true; // Ativa o estado de pressão

        // 3. Cria a Hitbox do Ataque (o Objeto Box)
        // Usamos as variáveis da classe (this.frontPivot, etc)
        const box = new Attack("none", this.charDirection, 0, [3, 3], 20, 0, true, 0, this.frontPivot, [`${this.charName}-attack-physical`])
        globalAttacks.push(box);

        // 4. Limpa a Hitbox após o tempo do golpe (ex: 500ms)
        setTimeout(() => {
            box.removeBox();
            // Se for o último golpe do combo, ou após cada golpe, resetar o press
            settings["quick-attack-press"] = false;
        }, 500);

        // 5. Gerenciamento do Combo (Lógica que discutimos antes)
        clearTimeout(this.comboResetTimer);

        // Libera o próximo golpe um pouco antes do atual sumir (janela de input)
        setTimeout(() => {
            settings["can-trigger-attack"] = true;
        }, 400);

        this.comboResetTimer = setTimeout(() => {
            settings["is-attacking"] = false;
            settings["attack-sequence"] = 0;
        }, 800);
    }

    checkAttackCollisions(enemyList) {
        const myAttacks = document.querySelectorAll(`.${this.charName}-attack, .${this.charName}-attack-physical`);
        if (myAttacks.length === 0) return;



        myAttacks.forEach(box => {
            if(!box) return;
            enemyList.forEach(enemy => {
                if (!enemy || !enemy.char || enemy === this) return;

                const a = box.getBoundingClientRect();
                const b = enemy.char.getBoundingClientRect(); // Agora é seguro chamar
                console.info("Chegou aqui")

                const attackObj = globalAttacks.find(a => a && a.id === box.id);
                const damageValue = attackObj ? attackObj.damage : 0;

                const isHitting = !(
                    a.top > b.bottom ||
                    a.right < b.left ||
                    a.bottom < b.top ||
                    a.left > b.right
                );

                if (isHitting && damageValue > 0) {
                    this.applyHitLogic(box, enemy, damageValue);
                }
            });
        });
    }

    applyHitLogic(box, enemy, damage) {
        const attackId = box.id;
        const index = globalAttacks.findIndex(atk => atk && atk.id === attackId);

        box.remove()

        if (index !== -1) {
            globalAttacks.splice(index, 1);
        }


        enemy.takeDamage(damage);
        const percent = (enemy.currentLife / enemy.maxLife) * 100;
        this.resizeBar(enemy.lifeBar, percent, enemy.textLife);
    }

    takeDamage(damage) {

        if(!this.charDamagingSettings["invencible"]) {
            this.currentLife = Math.max(0, this.currentLife - damage);
            this.charDamagingSettings["received-hits"] = Math.min(this.charDamagingSettings["received-hits"] + 1, 3);
            
            clearTimeout(this.charDamagingSettings["damaging-timeout"]);
            this.charDamagingSettings["is-damaging"] = true;
            this.charDamagingSettings["damaging-timeout"] = setTimeout(() => {
                this.charDamagingSettings["is-damaging"] = false;
            },500)
        }
        
        if(this.charDamagingSettings["received-hits"] === 3 && !this.charDamagingSettings["invencible"]) {
            this.charDamagingSettings["invencible"] = true;
            setTimeout(() =>
            {
                this.charDamagingSettings["invencible"] = false;
                this.charDamagingSettings["received-hits"] = 0;
            },2000)
        }
    }

    animation() {

 
        if(this.charDamagingSettings["invencible"]) {
            this.charImg.style.opacity = "0.5";
        }
        else {
            this.charImg.style.opacity = "1.0";
        }


        if(this.charDamagingSettings["is-damaging"]) {
            this.charImg.style.animation = `${this.charName}-damage 0.2s linear infinite`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else if (this.isRecharging) {
            this.charImg.style.animation = `${this.charName}-recharging 0.2s linear infinite`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else if (this.charAttackSettings["is-attacking"]) {
            this.charImg.style.animation = `${this.charName}-attack-${this.charAttackSettings["attack-sequence"]} 0.5s linear forwards`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else if (this.isFall) {
            this.charImg.style.animation = `${this.charName}-fall 1s linear infinite`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else if (this.isJumping) {
            this.charImg.style.animation = `${this.charName}-jump 0.4s 1 forwards`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else if (this.charMove) {
            this.charImg.style.animation = `${this.charName}-walk 1s linear infinite`;
            this.charImg.style.transform = `scaleX(${this.charDirection})`;
        }
        else {
            this.charImg.style.animation = `${this.charName}-idle 1s linear infinite`;
        }
    }

    charGameLoop(enemyList) {
        this.detectCollision();
        this.rechargeKi();
        this.move();
        this.fixAuraKi();
        this.fixAttacksInPivot();
        this.checkAttackCollisions(enemyList)
        this.animation();
        this.jump();
        this.balanceForces();
    }
} 