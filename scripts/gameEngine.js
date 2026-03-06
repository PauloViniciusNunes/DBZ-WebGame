export const globalAttacks = []

class GameEngine {
    update() {
        if (globalAttacks.length === 0) return;

        // Percorrer de trás para frente é sempre mais seguro ao usar splice
        for (let i = globalAttacks.length - 1; i >= 0; i--) {
            const attack = globalAttacks[i];

            if (!attack || !attack.box) continue;

            attack.moveAttackBox();

            if (attack.isOutOfBounds()) {
                attack.box.remove();
                globalAttacks.splice(i, 1);
            }
        }
    }
}

const game = new GameEngine();

setInterval(() => {
    game.update()
}, 10)
