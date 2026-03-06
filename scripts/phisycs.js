export function groundAdjust(obj, ground) {
    const objRect = obj.getBoundingClientRect();
    const groundRect = ground.getBoundingClientRect();

    const objFloorY = objRect.bottom; // Mesma coisa que y + height
    const groundYVertex = groundRect.top;

    if (objFloorY > groundYVertex) {
        const deltaY = objFloorY - groundYVertex;

        // Em vez de usar objRect.y (que é absoluto na tela),
        // Pegamos o valor atual do transform para apenas subtrair a diferença
        const style = window.getComputedStyle(obj);
        const matrix = new WebKitCSSMatrix(style.transform);

        const currentTranslateY = matrix.m42; // Pega o Y atual do translate
        const currentTranslateX = matrix.m41; // Pega o X atual do translate

        const newPosY = currentTranslateY - deltaY;

        obj.style.transform = `translate(${currentTranslateX}px, ${newPosY}px)`;
        return newPosY;
    }
}

/**
 * @deprecated Esta função é uma versão antiga, usada unicamente para modelo
 * Use a função `multiCollision()` em seu lugar.
 */
export function collision(targetObj, floorObj) {

    let haveCollision = false;
    let collisionType = "";

    const objRect = targetObj.getBoundingClientRect();
    const rect = floorObj.getBoundingClientRect();

    const v1 = [rect.x, rect.y];
    const v2 = [rect.x + rect.width, rect.y + rect.height];

    const groundInitVertex = [objRect.x, objRect.y + objRect.height];
    const groundEndVertex = [objRect.x + objRect.width, objRect.y + objRect.height];

    const ceilInitVertex = [objRect.x, objRect.y];
    const ceilEndVertex = [objRect.x + objRect.width, objRect.y];

    const leftInitVertex = [objRect.x, objRect.y];
    const leftEndVertex = [objRect.x, objRect.y + objRect.height];

    const rightInitVertex = [objRect.x + objRect.width, objRect.y];
    const rightEndVertex = [objRect.x + objRect.width, objRect.y + objRect.height]

    const detectCollision = (v1, v2, u1, u2) => {
        const inRangeXInterval = (u1[0] <= v1[0] && v1[0] <= u2[0]) || (u1[0] <= v2[0] && v2[0] <= u2[0]);
        const inRangeYInterval = (u1[1] <= v1[1] && v1[1] <= u2[1]) || (u1[1] <= v2[1] && v2[1] <= u2[1]);

        return inRangeXInterval && inRangeYInterval;
    }

    const scoreCalculate = (axis, v1, v2, u1, u2) => {

        let s1 = 0;
        let e1 = 0;
        let s2 = 0;
        let e2 = 0;

        if (axis === "x") {
            s1 = v1[0];
            e1 = v2[0];
            s2 = u1[0];
            e2 = u2[0];
        }
        else if (axis === "y") {
            s1 = v1[1];
            e1 = v2[1];
            s2 = u1[1];
            e2 = u2[1];
        }
        else {
            console.error("Invalid Axis Request, X or Y only");
            return null;
        }

        const intersectionStart = Math.max(s1, s2);
        const intersectionEnd = Math.min(e1, e2);

        if (intersectionStart <= intersectionEnd) {
            return Math.abs(intersectionEnd - intersectionStart);
        }
        else {
            return null;
        }

    }


    const isGroundCollision = detectCollision(groundInitVertex, groundEndVertex, v1, v2);
    const isCeilCollision = detectCollision(ceilInitVertex, ceilEndVertex, v1, v2);
    const isLeftCollision = detectCollision(leftInitVertex, leftEndVertex, v1, v2);
    const isRightCollisiton = detectCollision(rightInitVertex, rightEndVertex, v1, v2);

    const groundScore = scoreCalculate("x", groundInitVertex, groundEndVertex, v1, v2);
    const ceilScore = scoreCalculate("x", ceilInitVertex, ceilEndVertex, v1, v2);
    const leftScore = scoreCalculate("y", leftInitVertex, leftEndVertex, v1, v2);
    const rightScore = scoreCalculate("y", rightInitVertex, rightEndVertex, v1, v2);
    const maxScore = Math.max(groundScore ?? 0, ceilScore ?? 0, leftScore ?? 0, rightScore ?? 0);

    let adjustGroundPosition = undefined;

    if (isGroundCollision && groundScore === maxScore) {
        adjustGroundPosition = groundAdjust(targetObj, floorObj)
        haveCollision = true;
        collisionType = "ground-collision";
    }
    else if (isLeftCollision && leftScore === maxScore) {
        haveCollision = true;
        collisionType = "left-collision";
    }
    else if (isRightCollisiton && rightScore === maxScore) {
        haveCollision = true;
        collisionType = "right-collision";
    }
    else if (isCeilCollision && ceilScore === maxScore) {
        haveCollision = true;
        collisionType = "ceil-collision";
    }

    const dict =
    {
        "haveCollision": haveCollision,
        "type": collisionType,
        "groundAjustY": adjustGroundPosition,
    }

    return dict;

}

export function multiCollision(targetObj, collisibleObjects) {

    const objs = [...collisibleObjects]

    let haveCollision = false;
    let collisionType = "";

    const dict = [];

    for (const obj of objs) {
        const objRect = targetObj.getBoundingClientRect();
        const rect = obj.getBoundingClientRect();

        const v1 = [rect.x, rect.y];
        const v2 = [rect.x + rect.width, rect.y + rect.height];

        const groundInitVertex = [objRect.x, objRect.y + objRect.height];
        const groundEndVertex = [objRect.x + objRect.width, objRect.y + objRect.height];

        const ceilInitVertex = [objRect.x, objRect.y];
        const ceilEndVertex = [objRect.x + objRect.width, objRect.y];

        const leftInitVertex = [objRect.x, objRect.y];
        const leftEndVertex = [objRect.x, objRect.y + objRect.height];

        const rightInitVertex = [objRect.x + objRect.width, objRect.y];
        const rightEndVertex = [objRect.x + objRect.width, objRect.y + objRect.height]

        const detectCollision = (v1, v2, u1, u2) => {
            const inRangeXInterval = (u1[0] <= v1[0] && v1[0] <= u2[0]) || (u1[0] <= v2[0] && v2[0] <= u2[0]);
            const inRangeYInterval = (u1[1] <= v1[1] && v1[1] <= u2[1]) || (u1[1] <= v2[1] && v2[1] <= u2[1]);

            return inRangeXInterval && inRangeYInterval;
        }

        const scoreCalculate = (axis, v1, v2, u1, u2) => {

            let s1 = 0;
            let e1 = 0;
            let s2 = 0;
            let e2 = 0;

            if (axis === "x") {
                s1 = v1[0];
                e1 = v2[0];
                s2 = u1[0];
                e2 = u2[0];
            }
            else if (axis === "y") {
                s1 = v1[1];
                e1 = v2[1];
                s2 = u1[1];
                e2 = u2[1];
            }
            else {
                console.error("Invalid Axis Request, X or Y only");
                return null;
            }

            const intersectionStart = Math.max(s1, s2);
            const intersectionEnd = Math.min(e1, e2);

            if (intersectionStart <= intersectionEnd) {
                return Math.abs(intersectionEnd - intersectionStart);
            }
            else {
                return null;
            }

        }


        const isGroundCollision = detectCollision(groundInitVertex, groundEndVertex, v1, v2);
        const isCeilCollision = detectCollision(ceilInitVertex, ceilEndVertex, v1, v2);
        const isLeftCollision = detectCollision(leftInitVertex, leftEndVertex, v1, v2);
        const isRightCollisiton = detectCollision(rightInitVertex, rightEndVertex, v1, v2);

        const groundScore = scoreCalculate("x", groundInitVertex, groundEndVertex, v1, v2);
        const ceilScore = scoreCalculate("x", ceilInitVertex, ceilEndVertex, v1, v2);
        const leftScore = scoreCalculate("y", leftInitVertex, leftEndVertex, v1, v2);
        const rightScore = scoreCalculate("y", rightInitVertex, rightEndVertex, v1, v2);
        const maxScore = Math.max(groundScore ?? 0, ceilScore ?? 0, leftScore ?? 0, rightScore ?? 0);

        let adjustGroundPosition = undefined;

        if (isGroundCollision && groundScore === maxScore) {

            adjustGroundPosition = groundAdjust(targetObj, obj)
            haveCollision = true;
            collisionType = "ground-collision";
        }
        else if (isLeftCollision && leftScore === maxScore) {
            haveCollision = true;
            collisionType = "left-collision";
        }
        else if (isRightCollisiton && rightScore === maxScore) {
            console.log("Right Detect")
            haveCollision = true;
            collisionType = "right-collision";
        }
        else if (isCeilCollision && ceilScore === maxScore) {
            haveCollision = true;
            collisionType = "ceil-collision";
        }

        dict.push(
            {
                "haveCollision": haveCollision,
                "type": collisionType,
                "groundAjustY": adjustGroundPosition,
            })


    }

    return dict;

}

export function gravity(obj, posX, posY, force) {
    let nextPosY = posY + force;
    obj.style.transform = `translate(${posX}px,${nextPosY}px)`;
    return nextPosY;
}

/**
 * Instancia um objeto físico no DOM.
 * @param {Array} pivot - [x, y] posição inicial.
 * @param {Array} tags - Lista de classes CSS.
 * @param {string} width - Largura (ex: '5rem').
 * @param {string} height - Altura (ex: '5rem').
 * @param {number} direction - Direção (-1 ou 1).
 * @param {HTMLElement} container - Onde injetar (padrão document.body).
 */
export function instanceAnBoxObject(pivot, tags, width, height, direction, container = document.querySelector('main')) {
    const newElement = document.createElement('div');

    newElement.id = crypto.randomUUID();
    newElement.classList.add(...tags);

    const widthNumber = Number(width.replace("rem", ""));
    const heightNumber = Number(height.replace("rem", ""));
    const widthNumberPx = widthNumber * 16;
    const heightNumberPx = heightNumber * 16;

    Object.assign(newElement.style, {
        position: 'absolute',
        left: '0',
        top: '0',
        width: width,
        height: height,
        border: '2px solid green',
        zIndex: '10',
        transform: `translate(${pivot[0] - (direction * (widthNumberPx / 2))}px, ${pivot[1] - (heightNumberPx/2)}px)`
    });

    container.appendChild(newElement);

    return newElement;
}

export function distanceXBeetwen(x1, x2) {
    return Math.abs(x1 - x2);
}