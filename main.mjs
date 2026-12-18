import { Roblox } from "./NanResearchModules/Roblox.mjs";

const canvas = document.getElementById("graph");
const ctx = canvas.getContext("2d");
canvas.width = 180;
canvas.height = 180;
const imageData = ctx.createImageData(canvas.width,canvas.height);
imageData.data.fill(255);

const DTR = Math.PI/180;
const RTD = 180/Math.PI;
const tau = 2*Math.PI;

const chain = new Roblox.CFrame();
const rootState = new Roblox.CFrame();
const matrix = new Roblox.CFrame();
const offset = new Roblox.CFrame(Roblox.max,Roblox.max,Roblox.max);
const result = new Roblox.CFrame();


const colorA = 50, colorB = (255-colorA)/4, allowedColors = new Map();
function colorNum(color) {
    return color[0]+color[1]*4+color[2]*16;
}
function resultCode(CFrame) {
    return CFrame instanceof Roblox.CFrame?
        [resultCode(CFrame.position[0]),resultCode(CFrame.position[1]),resultCode(CFrame.position[2])]:
        isFinite(CFrame)?0:CFrame<0?1:CFrame>0?2:3;
}
function colorCode(resultCode) {
    return [resultCode[0]*colorB+colorA, resultCode[1]*colorB+colorA, resultCode[2]*colorB+colorA]
}

let view = 0, viewMode = 0;
function getView(j,i,view) {
    return viewMode==0?[j,view,i]:viewMode==1?[view,j,i]:[j,i,view];
}
function inverseGetView(view) {
    return viewMode==0?[view[0],view[2],view[1]]:viewMode==1?[view[1],view[2],view[0]]:[...view];
}
function drawGraph() {
    for(let i = 0; i < canvas.height; i++) {
        for(let j = 0; j < canvas.width; j++) {
            rootState.assignYXZrotation(...getView(j*DTR*2,i*DTR*2,view));
            chain.multiplyRotation(rootState,matrix);
            matrix.multiplyPosition(offset,result);
            let index = (i*canvas.height+j)*4;
            let rgb = resultCode(result);
            if(!allowedColors.size||allowedColors.has(colorNum(rgb))) {
                rgb = colorCode(rgb);
                imageData.data[index] = rgb[0];
                imageData.data[index+1] = rgb[1];
                imageData.data[index+2] = rgb[2];
            } else {
                imageData.data[index] = 0;
                imageData.data[index+1] = 0;
                imageData.data[index+2] = 0;
            }
        }
    }
    ctx.putImageData(imageData,0,0);
    updateSelectedRotation();
}


const infNavView = document.getElementById("infNavView");
const animationSpeed = document.getElementById("animationSpeed");
let animationSpeedValue = 0.001;
const animationSlider = document.getElementById("animationSlider");
const animationToggle = document.getElementById("animationToggle");
animationSpeed.oninput = () => {
    animationSpeed.value=animationSpeed.value==0?(animationSpeed.value-animationSpeedValue>0?1:-1):animationSpeed.value;
    if(animationSpeed.value!=="") {
        animationSpeedValue = animationSpeed.value*0.001;
        then = performance.now()-DTR*animationSlider.value/animationSpeedValue;
    }
}
animationSlider.oninput = () => {
    view=(animationSlider.value=(animationSlider.value%360+360)%360)*DTR;
    drawGraph();
}
function selectionUpdate() {
    let iview = inverseGetView([(selectedRotation.X.value%360+360)%360,(selectedRotation.Y.value%360+360)%360,(selectedRotation.Z.value%360+360)%360]);
    mouse.X = iview[0]*0.5;
    mouse.Y = iview[1]*0.5;
    animationSlider.value=iview[2];
    view = iview[2]*DTR;
    then = performance.now()-DTR*iview[2]/animationSpeedValue;
    let rect = canvas.getBoundingClientRect();
    cursor.style.left = canvas.offsetLeft+rect.width*mouse.X/180-cursorRect.width/2+"px";
    cursor.style.top = canvas.offsetTop+rect.height*mouse.Y/180-cursorRect.height/2+"px";
    drawGraph();
}
infNavView.onchange = () => {
    viewMode = infNavView.value;
    selectionUpdate();
}
let animate = false, then = 0;
function animation() {
    if(animate) {
        animationSlider.value=(view=(((performance.now()-then)*animationSpeedValue)%tau+tau)%tau)*RTD;
        drawGraph();
        requestAnimationFrame(animation);
    }
}
animationToggle.onchange = () => {
    if(animate=animationToggle.checked) {
        then = performance.now()-DTR*animationSlider.value/animationSpeedValue;
        requestAnimationFrame(animation);
    }
}
const mouse = {X:0,Y:0};
const cursor = document.getElementById("cursor");
const cursorRect = cursor.getBoundingClientRect();
cursor.style.left = (canvas.offsetLeft-cursorRect.width/2)+"px";
cursor.style.top = (canvas.offsetTop-cursorRect.height/2)+"px";
const selectedRotation = {
    XYZ: document.getElementById("selectedRotation"),
    X: document.getElementById("selectedRotationX"),
    Y: document.getElementById("selectedRotationY"),
    Z: document.getElementById("selectedRotationZ")
}
const selectedResult = {
    XYZ: document.getElementById("selectedResult"),
    X: document.getElementById("selectedResultX"),
    Y: document.getElementById("selectedResultY"),
    Z: document.getElementById("selectedResultZ")
}
function updateSelectedRotation() {
    let gview = getView(mouse.X*2,mouse.Y*2,view*RTD);
    selectedRotation.X.value = gview[0];
    selectedRotation.Y.value = gview[1];
    selectedRotation.Z.value = gview[2];
    rootState.assignYXZrotation(gview[0]*DTR,gview[1]*DTR,gview[2]*DTR);
    chain.multiplyRotation(rootState,matrix);
    matrix.multiplyPosition(offset,result);
    selectedResult.X.innerHTML=result.position[0];
    selectedResult.Y.innerHTML=result.position[1];
    selectedResult.Z.innerHTML=result.position[2];
}
selectedRotation.XYZ.onchange = selectionUpdate;
canvas.addEventListener("click",(e)=>{
    let rect = canvas.getBoundingClientRect();
    cursor.style.left = (e.pageX-cursorRect.width/2)+"px";
    cursor.style.top = (e.pageY-cursorRect.height/2)+"px";
    mouse.X = 180*(e.clientX-canvas.offsetLeft)/rect.width;
    mouse.Y = 180*(e.clientY-canvas.offsetTop)/rect.height;
    updateSelectedRotation();
},false);
window.addEventListener("resize",()=>{
    let rect = canvas.getBoundingClientRect();
    cursor.style.left = (mouse.X*rect.width/180+canvas.offsetLeft-cursorRect.width/2)+"px";
    cursor.style.top = (mouse.Y*rect.height/180+canvas.offsetTop-cursorRect.height/2)+"px";
});
const colorIsolateButton = document.getElementById("colorIsolateButton");
const colorClearButton = document.getElementById("colorClearButton");
const selectedColor = {
    XYZ: document.getElementById("selectedColor"),
    X: document.getElementById("selectedColorX"),
    Y: document.getElementById("selectedColorY"),
    Z: document.getElementById("selectedColorZ")
}
const isolatedColors = document.getElementById("isolatedColors");
function strInverseResultCode(code) {
    return code instanceof Array?
        "<div>"+(strInverseResultCode(code[0])||"x")+","+(strInverseResultCode(code[1])||"y")+","+(strInverseResultCode(code[2])||"z")+"</div>":
        code==0?false:code==1?"-&infin;":code==2?"&infin;":"NaN";
}
colorIsolateButton.onclick = () => {
    let code = [Number(selectedColor.X.value),Number(selectedColor.Y.value),Number(selectedColor.Z.value)];
    let num = colorNum(code);
    if(!allowedColors.has(num)) {
        allowedColors.set(num,true);
        let isolatedColor = document.createElement("div");
        isolatedColor.className = "isolatedColor";
        let rgb = colorCode(code)
        isolatedColor.style.backgroundColor = "rgb("+rgb[0]+","+rgb[1]+","+rgb[2]+")";
        isolatedColor.innerHTML = strInverseResultCode(code);
        isolatedColor = isolatedColors.appendChild(isolatedColor);
        isolatedColor.onclick = () => {
            allowedColors.delete(num);
            isolatedColor.remove();
            drawGraph();
        };
        drawGraph();
    }
}
colorClearButton.onclick = () => {
    allowedColors.clear();
    while(isolatedColors.firstChild) 
        isolatedColors.removeChild(isolatedColors.firstChild);
    drawGraph();
}
const rootSelector = {
    XYZ: document.getElementById("rootSelector"),
    X: document.getElementById("rootSelectorX"),
    Y: document.getElementById("rootSelectorY"),
    Z: document.getElementById("rootSelectorZ")
}
const offsetSelector = {
    XYZ: document.getElementById("offsetSelector"),
    X: document.getElementById("offsetSelectorX"),
    Y: document.getElementById("offsetSelectorY"),
    Z: document.getElementById("offsetSelectorZ")
}
rootSelector.XYZ.onchange = () => {
    matrix.position[0] = Number(rootSelector.X.value);
    matrix.position[1] = Number(rootSelector.Y.value);
    matrix.position[2] = Number(rootSelector.Z.value);
    rootSelector.X.value = matrix.position[0]
    rootSelector.Y.value = matrix.position[1]
    rootSelector.Z.value = matrix.position[2]
    drawGraph();
}
offsetSelector.XYZ.onchange = () => {
    offset.position[0] = Number(offsetSelector.X.value);
    offset.position[1] = Number(offsetSelector.Y.value);
    offset.position[2] = Number(offsetSelector.Z.value);
    offsetSelector.X.value = offset.position[0]
    offsetSelector.Y.value = offset.position[1]
    offsetSelector.Z.value = offset.position[2]
    drawGraph();
}
const weldChainButton = document.getElementById("weldChainButton");
const weldChainClear = document.getElementById("weldChainClear");
const weldChain = document.getElementById("weldChain");
var state = {
    rotation: [0,0,0],
    offset: [0,0,0]
}
weldChainButton.onclick = () => {
    if(!rootSelector.XYZ.hidden) {
        let root = document.createElement("fieldset");
        root.innerHTML = '<legend>ROOT</legend><div class="R3"><div class="bigNumber">'+matrix.position[0]+'</div><div class="bigNumber">'+matrix.position[1]+'</div><div class="bigNumber">'+matrix.position[2]+'</div></div>';
        weldChain.appendChild(root);
        state.rotation = [selectedRotation.X.value,selectedRotation.Y.value,selectedRotation.Z.value];
        state.offset = [...offset.position];
    }
    let chainElement = document.createElement("fieldset");
    chainElement.innerHTML =
    '<legend>CHAIN</legend>OFFSET<div class="R3"><div class="bigNumber">'+offset.position[0]+'</div><div class="bigNumber">'+offset.position[1]+'</div><div class="bigNumber">'+offset.position[2]+'</div></div>'+
    'ROTATION<div class="R3"><div class="bigNumber">'+selectedRotation.X.value+'</div><div class="bigNumber">'+selectedRotation.Y.value+'</div><div class="bigNumber">'+selectedRotation.Z.value+'</div></div>'+
    'RESULT<div class="R3"><div class="bigNumber">'+result.position[0]+'</div><div class="bigNumber">'+result.position[1]+'</div><div class="bigNumber">'+result.position[2]+'</div></div>';
    weldChain.appendChild(chainElement);
    chain.assignRotation(matrix.rotation);
    matrix.assignPosition(result.position);
    rootState.assign();
    rootSelector.XYZ.hidden = true;
    drawGraph();
}
weldChainClear.onclick = () => {
    if(rootSelector.XYZ.hidden) {
        selectedRotation.X.value=state.rotation[0];
        selectedRotation.Y.value=state.rotation[1];
        selectedRotation.Z.value=state.rotation[2];
        offsetSelector.X.value=state.offset[0];
        offsetSelector.Y.value=state.offset[1];
        offsetSelector.Z.value=state.offset[2];
        offset.assignPosition(state.offset);
        chain.assign();
        matrix.assignPosition([rootSelector.X.value,rootSelector.Y.value,rootSelector.Z.value]);
        rootSelector.XYZ.hidden = false;
        while(weldChain.firstChild)
            weldChain.removeChild(weldChain.firstChild);
        selectionUpdate();
    }
}

drawGraph();
