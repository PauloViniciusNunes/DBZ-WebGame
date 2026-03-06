import { Character } from "./entityClass.js";
import { globalAttacks } from "./gameEngine.js";
import { vegeta } from "./vegeta.js";

export const goku = new Character("goku", "#main-char", "#char-img", "#life-bar", "#ki-bar","#life-text", "#ki-text");
const globalEnemyList = [vegeta]

/* Key Dettect */

document.addEventListener("keydown", (e) => {
    e.preventDefault();
    if (e.key === "a" || e.key === "A") {
        goku.triggerMove(true, -1);
    }
    else if (e.key === "d" || e.key === "D") {
        goku.triggerMove(true, 1);
    }


    // Jump Controll
    if (e.key === "s" || e.key === "S") {
        goku.stopJump();
    }


    if (e.key === " " && goku.charRemainingJumps > 0 && !goku.charSpacePressed) {
        goku.startJump();
    }

    //Atack Controll
    if ((e.key === "p" || e.key === "P") && !goku.pressQuickAttack) {
        goku.attackMount()
    }

    if (e.key === "o" || e.key === "O") {
        globalAttacks.push(goku.spawnKiBlast(10,25));
    }

    if (e.key === "l" || e.key === "L") {
        goku.enableRechargeKi();
    }
});

document.addEventListener("keyup", (e) => {
    e.preventDefault();
    if ((e.key === "d" || e.key === "D") && goku.moveDirection !== -1) {
        goku.triggerMove(false, 0);
    }
    else if ((e.key === "a" || e.key === "A") && goku.moveDirection !== 1) {
        goku.triggerMove(false, 0);
    }

    if (e.key === " ") {
        goku.restartSpace();
    }

    if (e.key === "p" || e.key === "P") {
        goku.setAttackPressFalse();
    }

    if(e.key === "l" || e.key === "L") {
        goku.disableRechargeKi();
    }
});

/* * */

setInterval(() => {

    goku.charGameLoop(globalEnemyList);
}, 10)