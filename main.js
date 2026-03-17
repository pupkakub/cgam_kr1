window.onload = function() {
    const canvas = document.getElementById('glcanvas');
    const gl = canvas.getContext('webgl');

    if (!gl) {
        alert('Ваш браузер не підтримує WebGL');
        return;
    }

    gl.clearColor(0.96, 0.96, 0.98, 1.0); 
    gl.enable(gl.DEPTH_TEST); 

    const vsSource = `
        attribute vec4 aVertexPosition;
        attribute vec3 aVertexNormal;

        uniform mat4 uModelMatrix;
        uniform mat4 uViewMatrix;
        uniform mat4 uProjectionMatrix;
        uniform mat4 uNormalMatrix;

        varying vec3 vNormal;
        varying vec3 vPosition;

        void main(void) {
            vec4 worldPosition = uModelMatrix * aVertexPosition;
            gl_Position = uProjectionMatrix * uViewMatrix * worldPosition;
            vPosition = vec3(worldPosition);
            vNormal = vec3(uNormalMatrix * vec4(aVertexNormal, 0.0));
        }
    `;

    const fsSource = `
        precision mediump float;

        varying vec3 vNormal;
        varying vec3 vPosition;

        uniform vec3 uDiffuseColor;
        uniform vec3 uSpecularColor;
        uniform vec3 uAmbientColor;
        uniform vec3 uLightPosition;
        uniform vec3 uCameraPosition;
        uniform float uShininess;

        void main(void) {
            vec3 normal = normalize(vNormal);
            vec3 lightDir = normalize(uLightPosition - vPosition);
            vec3 cameraDir = normalize(uCameraPosition - vPosition);
            vec3 halfDir = normalize(lightDir + cameraDir);

            float diffuseFactor = max(dot(normal, lightDir), 0.0);
            vec3 diffuse = uDiffuseColor * diffuseFactor;

            float specularFactor = pow(max(dot(normal, halfDir), 0.0), uShininess);
            vec3 specular = uSpecularColor * specularFactor;

            vec3 ambient = uAmbientColor;

            vec3 finalColor = ambient + diffuse + specular;
            gl_FragColor = vec4(finalColor, 1.0);
        }
    `;

    const shaderProgram = initShaderProgram(gl, vsSource, fsSource);

    const programInfo = {
        program: shaderProgram,
        attribLocations: {
            vertexPosition: gl.getAttribLocation(shaderProgram, 'aVertexPosition'),
            vertexNormal: gl.getAttribLocation(shaderProgram, 'aVertexNormal'),
        },
        uniformLocations: {
            projectionMatrix: gl.getUniformLocation(shaderProgram, 'uProjectionMatrix'),
            viewMatrix: gl.getUniformLocation(shaderProgram, 'uViewMatrix'),
            modelMatrix: gl.getUniformLocation(shaderProgram, 'uModelMatrix'),
            normalMatrix: gl.getUniformLocation(shaderProgram, 'uNormalMatrix'),
            diffuseColor: gl.getUniformLocation(shaderProgram, 'uDiffuseColor'),
            specularColor: gl.getUniformLocation(shaderProgram, 'uSpecularColor'),
            ambientColor: gl.getUniformLocation(shaderProgram, 'uAmbientColor'),
            lightPosition: gl.getUniformLocation(shaderProgram, 'uLightPosition'),
            cameraPosition: gl.getUniformLocation(shaderProgram, 'uCameraPosition'),
            shininess: gl.getUniformLocation(shaderProgram, 'uShininess'),
        },
    };

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = [
        -1.0, -1.0,  1.0,   1.0, -1.0,  1.0,   1.0,  1.0,  1.0,
        -1.0, -1.0,  1.0,   1.0,  1.0,  1.0,  -1.0,  1.0,  1.0,
        -1.0, -1.0, -1.0,  -1.0,  1.0, -1.0,   1.0,  1.0, -1.0,
        -1.0, -1.0, -1.0,   1.0,  1.0, -1.0,   1.0, -1.0, -1.0,
        -1.0,  1.0, -1.0,  -1.0,  1.0,  1.0,   1.0,  1.0,  1.0,
        -1.0,  1.0, -1.0,   1.0,  1.0,  1.0,   1.0,  1.0, -1.0,
        -1.0, -1.0, -1.0,   1.0, -1.0, -1.0,   1.0, -1.0,  1.0,
        -1.0, -1.0, -1.0,   1.0, -1.0,  1.0,  -1.0, -1.0,  1.0,
         1.0, -1.0, -1.0,   1.0,  1.0, -1.0,   1.0,  1.0,  1.0,
         1.0, -1.0, -1.0,   1.0,  1.0,  1.0,   1.0, -1.0,  1.0,
        -1.0, -1.0, -1.0,  -1.0, -1.0,  1.0,  -1.0,  1.0,  1.0,
        -1.0, -1.0, -1.0,  -1.0,  1.0,  1.0,  -1.0,  1.0, -1.0,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    const normals = [
        0.0,  0.0,  1.0,   0.0,  0.0,  1.0,   0.0,  0.0,  1.0,
        0.0,  0.0,  1.0,   0.0,  0.0,  1.0,   0.0,  0.0,  1.0,
        0.0,  0.0, -1.0,   0.0,  0.0, -1.0,   0.0,  0.0, -1.0,
        0.0,  0.0, -1.0,   0.0,  0.0, -1.0,   0.0,  0.0, -1.0,
        0.0,  1.0,  0.0,   0.0,  1.0,  0.0,   0.0,  1.0,  0.0,
        0.0,  1.0,  0.0,   0.0,  1.0,  0.0,   0.0,  1.0,  0.0,
        0.0, -1.0,  0.0,   0.0, -1.0,  0.0,   0.0, -1.0,  0.0,
        0.0, -1.0,  0.0,   0.0, -1.0,  0.0,   0.0, -1.0,  0.0,
        1.0,  0.0,  0.0,   1.0,  0.0,  0.0,   1.0,  0.0,  0.0,
        1.0,  0.0,  0.0,   1.0,  0.0,  0.0,   1.0,  0.0,  0.0,
       -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,
       -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

    const pink = [1.0, 0.7, 0.8];
    const lightBlue = [0.6, 0.8, 1.0];
    const lightPurple = [0.8, 0.6, 1.0];
    const specularColor = [1.0, 1.0, 1.0]; 
    const ambientColor = [0.1, 0.1, 0.1]; 

    let then = 0;

    function render(now) {
        now *= 0.001;
        const deltaTime = now - then;
        then = now;

        drawScene(gl, programInfo, positionBuffer, normalBuffer, now, pink, lightBlue, lightPurple, specularColor, ambientColor);
        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
};

function drawScene(gl, programInfo, positionBuffer, normalBuffer, time, colorM, colorV1, colorV2, specularColor, ambientColor) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const fieldOfView = 45 * Math.PI / 180;
    const aspect = gl.canvas.clientWidth / gl.canvas.clientHeight;
    const zNear = 0.1;
    const zFar = 100.0;
    const projectionMatrix = mat4.create();
    mat4.perspective(projectionMatrix, fieldOfView, aspect, zNear, zFar);

    const viewMatrix = mat4.create();
    mat4.translate(viewMatrix, viewMatrix, [0.0, 0.0, -15.0]); 
    
    mat4.rotateY(viewMatrix, viewMatrix, Math.sin(time * 0.5) * 0.3); 
    mat4.rotateX(viewMatrix, viewMatrix, Math.cos(time * 0.5) * 0.1 + 0.1); 

    gl.useProgram(programInfo.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.vertexAttribPointer(programInfo.attribLocations.vertexPosition, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(programInfo.attribLocations.vertexPosition);

    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.vertexAttribPointer(programInfo.attribLocations.vertexNormal, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(programInfo.attribLocations.vertexNormal);

    const lightPosition = [5.0, 5.0, 5.0];
    const cameraPosition = [0.0, 0.0, 15.0];
    gl.uniformMatrix4fv(programInfo.uniformLocations.projectionMatrix, false, projectionMatrix);
    gl.uniformMatrix4fv(programInfo.uniformLocations.viewMatrix, false, viewMatrix);
    gl.uniform3fv(programInfo.uniformLocations.lightPosition, lightPosition);
    gl.uniform3fv(programInfo.uniformLocations.cameraPosition, cameraPosition);
    gl.uniform3fv(programInfo.uniformLocations.specularColor, specularColor);
    gl.uniform3fv(programInfo.uniformLocations.ambientColor, ambientColor);
    gl.uniform1f(programInfo.uniformLocations.shininess, 32.0); 

    function drawGlossyBlock(x, y, z, scaleX, scaleY, scaleZ, rotateZ, color) {
        const modelMatrix = mat4.create();
        mat4.translate(modelMatrix, modelMatrix, [x, y, z]);
        if (rotateZ) mat4.rotateZ(modelMatrix, modelMatrix, rotateZ);
        mat4.scale(modelMatrix, modelMatrix, [scaleX, scaleY, scaleZ]);

        const normalMatrix = mat4.create();
        mat4.invert(normalMatrix, modelMatrix);
        mat4.transpose(normalMatrix, normalMatrix);

        gl.uniformMatrix4fv(programInfo.uniformLocations.modelMatrix, false, modelMatrix);
        gl.uniformMatrix4fv(programInfo.uniformLocations.normalMatrix, false, normalMatrix);
        gl.uniform3fv(programInfo.uniformLocations.diffuseColor, color);
        gl.drawArrays(gl.TRIANGLES, 0, 36);
    }

    const mOffsetX = -3.5; 
    const mScale = 0.2; 

    for(let i=0; i<8; i++) {
        drawGlossyBlock(mOffsetX, -1.4 + i*0.4, 0, mScale, 0.2, mScale, 0, colorM);
    }
    for(let i=0; i<4; i++) {
        drawGlossyBlock(mOffsetX + i * 0.1875, 1.4 - i * 0.225, 0, mScale, 0.2, mScale, -0.6, colorM);
    }
    for(let i=0; i<4; i++) {
        drawGlossyBlock(mOffsetX + 1.5 - i * 0.1875, 1.4 - i * 0.225, 0, mScale, 0.2, mScale, 0.6, colorM);
    }
    for(let i=0; i<8; i++) {
        drawGlossyBlock(mOffsetX + 1.5, -1.4 + i*0.4, 0, mScale, 0.2, mScale, 0, colorM);
    }

    const v1OffsetX = -0.25; 
    const vScale = 0.2;

    for(let i=0; i<8; i++) {
        drawGlossyBlock(v1OffsetX, -1.4 + i*0.4, 0, vScale, 0.2, vScale, 0, colorV1);
    }
    for(let i=0; i<6; i++) {
        let angle = -Math.PI / 2 + i * (Math.PI / 5);
        let x = v1OffsetX + 0.5 + Math.cos(angle) * 0.7;
        let y = 0.8 + Math.sin(angle) * 0.7;
        drawGlossyBlock(x, y, 0, vScale, 0.2, vScale, 0, colorV1);
    }
    for(let i=0; i<6; i++) {
        let angle = -Math.PI / 2 + i * (Math.PI / 5);
        let x = v1OffsetX + 0.5 + Math.cos(angle) * 0.7;
        let y = -0.8 + Math.sin(angle) * 0.7;
        drawGlossyBlock(x, y, 0, vScale, 0.2, vScale, 0, colorV1);
    }
    drawGlossyBlock(v1OffsetX + 0.5, 0, 0, 0.4, vScale, vScale, 0, colorV1);

    const v2OffsetX = 2.75;
    for(let i=0; i<8; i++) {
        drawGlossyBlock(v2OffsetX, -1.4 + i*0.4, 0, vScale, 0.2, vScale, 0, colorV2);
    }
    for(let i=0; i<6; i++) {
        let angle = -Math.PI / 2 + i * (Math.PI / 5);
        let x = v2OffsetX + 0.5 + Math.cos(angle) * 0.7;
        let y = 0.8 + Math.sin(angle) * 0.7;
        drawGlossyBlock(x, y, 0, vScale, 0.2, vScale, 0, colorV2);
    }
    for(let i=0; i<6; i++) {
        let angle = -Math.PI / 2 + i * (Math.PI / 5);
        let x = v2OffsetX + 0.5 + Math.cos(angle) * 0.7;
        let y = -0.8 + Math.sin(angle) * 0.7;
        drawGlossyBlock(x, y, 0, vScale, 0.2, vScale, 0, colorV2);
    }
    drawGlossyBlock(v2OffsetX + 0.5, 0, 0, 0.4, vScale, vScale, 0, colorV2);
}

function initShaderProgram(gl, vsSource, fsSource) {
    const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
    const shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);
    if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
        alert('Неможливо ініціалізувати шейдери: ' + gl.getProgramInfoLog(shaderProgram));
        return null;
    }
    return shaderProgram;
}

function loadShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        alert('Помилка компіляції шейдера: ' + gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}