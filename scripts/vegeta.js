import { goku } from "./goku.js";
import { distanceXBeetwen } from "./phisycs.js";
import { Character } from "./entityClass.js";

export const vegeta = new Character("vegeta", "#vegeta", "#vegeta-img", "#vegeta-life-bar", "#nonenone", "#vegeta-life-text")
let globalEnemyList = []

let intentions =
{
    "attack": false,
    "special-attack": false,
    "approach": false,
    "recoil": false,
    "recharge": false,
}

function defineIntention() {

    const keys = Object.keys(intentions);

    const hasActive = keys.some(key => intentions[key] === true);
    if (hasActive) return;

    const randomIndex = Math.floor(Math.random() * keys.length);
    const selectedKey = keys[randomIndex];

    intentions[selectedKey] = true;

}

function resetIntentions(verificators) {
    if(verificators["wall-touch"]) {
        intentions["recoil"] = false;
        vegeta.triggerMove(false, 0);
        vegeta.stopAndRest(1000);
        vegeta.isNotTouchingWall();
    }
    if(verificators["is-too-close"] && intentions["approach"]) {
        intentions["approach"] = false;
        vegeta.triggerMove(false, 0);
        vegeta.stopAndRest(1000);
    }
    if(verificators["full-recharge"] && intentions["recoil"]) {
        intentions["recoil"] = false;
    }
    if (intentions["recharge"] && verificators["full-recharge"]) {
        intentions["recharge"] = false;
    }
    if (intentions["attack"] && !verificators["is-too-close"]) {
        intentions["attack"] = false;
    }
}

function setExclusiveIntention(targetKey) {
    // 1. Percorre todas as chaves do objeto intentions
    Object.keys(intentions).forEach(key => {
        // 2. Se a chave for a que pedimos, fica true. Todas as outras false.
        intentions[key] = (key === targetKey);
    });
}

vegeta.modifyMaxLife(2000);
vegeta.modifySpeed(8);

/*new methods*/
vegeta.follow = (canMove) => {
    vegeta.modifySpeed(8);
    vegeta.characterDirection = goku.x > vegeta.x ? 1 : -1;
    /* PULO */
    if (goku.y + 10 < vegeta.y && vegeta.remainingJumps > 0) {
        vegeta.startJump();
    }
    else if (goku.y > vegeta.y && !vegeta.colDetections["ground-collision"]) {
        vegeta.stopJump();
    }
    /* * */

    /* MOVIMENTO HORIZONTAL */
    if (distanceXBeetwen(goku.x, vegeta.x) <= 80) {
        vegeta.triggerMove(false, 0);
        vegeta.stopAndRest(1000);
    }
    else {
        vegeta.triggerMove(vegeta.canMove, vegeta.moveDirection);
    }
    /* * */

};

vegeta.recoil = (canMove) =>
{
    vegeta.modifySpeed(16);
    vegeta.characterDirection = goku.x > vegeta.x ? -1 : 1;
    
    console.info("Entrando ca")

    if(!canMove) return;
    if(!intentions["recoil"]) return;

    if(vegeta.wallTouching) {
        vegeta.triggerMove(false, 0);
        vegeta.stopAndRest(1000);
        console.info("Entrou aqui alguma vez?");
        vegeta.isNotTouchingWall();
        intentions["recoil"] = false;
    }
    else {
        vegeta.triggerMove(vegeta.canMove, vegeta.moveDirection);
    }

}

vegeta.attack = () =>
{
    vegeta.attackMount();
}

vegeta.specialAtk = () =>
{
    intentions["special-attack"] = false;
}

vegeta.rech = () =>
{
    return;
}
/* * */

vegeta.brain = () => {


    if(globalEnemyList.length === 0) {
        globalEnemyList = [goku]
        return;
    }

    const verificators =
    {
        "is-alive": vegeta.currentLife > 0,
        "is-too-close": distanceXBeetwen(goku.x, vegeta.x) <= 80,
        "damaging": false,
        "low-ki": vegeta.currentKi <= vegeta.maxKi * 0.4,
        "full-recharge": vegeta.currentKi === vegeta.maxKi,
        "wall-touch": vegeta.wallTouching,
    }

    defineIntention();


    /* Itention Reset */
    resetIntentions(verificators)
    /* * */

    const approachConditions = verificators["is-alive"] && intentions["approach"] && !verificators["is-too-close"];
    const recoilConditions = verificators["is-alive"] && !verificators["wall-touch"] && verificators["low-ki"] && intentions["recoil"];
    const attackConditions = verificators["is-alive"] && verificators["is-too-close"] && intentions["attack"];
    const specialAtkConditions = verificators["is-alive"] && intentions["special-attack"];
    const rechargeConditions = verificators["is-alive"] && intentions["recharge"] && !verificators["full-recharge"];    

    console.log(intentions)
    console.log(verificators)

    if (approachConditions) {
        console.log("Aproximar")
        setExclusiveIntention("approach")
        vegeta.follow(vegeta.canMove);
    }
    else if (recoilConditions) {
        console.log("Recuar")
        setExclusiveIntention("recoil");
        vegeta.recoil(vegeta.canMove);
    }
    else if (attackConditions) {
        console.log("Atacar")
        setExclusiveIntention("attack")
        vegeta.attack();
    }
    else if (specialAtkConditions) {
        console.log("Ataque Especial")
        setExclusiveIntention("special-attack");
        vegeta.specialAtk();
    }
    else if (rechargeConditions) {
        console.log("Recarregar")
        setExclusiveIntention("recharge");
        vegeta.rech();
    }



}

setInterval(() => {
    vegeta.brain();
    vegeta.charGameLoop(globalEnemyList);
}, 10)
