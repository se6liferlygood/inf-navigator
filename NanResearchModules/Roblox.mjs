export {Roblox}

const max = 340282356779733642748073463979561713663;

let f32 = new Float32Array(1);
function p32(a,b) {
    f32[0]=a;
    f32[0]*=b;
    return f32[0];
}

let sum32 = new Float32Array(1);
const identity = {position:[0,0,0],rotation:[1,0,0,0,1,0,0,0,1]};
class CFrame {
    static fromYXZangles(x,y,z,rx,ry,rz) {
        let cx = Math.cos(rx),
            sx = Math.sin(rx),
            cy = Math.cos(ry),
            sy = Math.sin(ry),
            cz = Math.cos(rz),
            sz = Math.sin(rz);
        return new CFrame(x,y,z,
            cz*cy+sz*sx*sy, sz*cx, sz*sx*cy-cz*sy,
            cz*sx*sy-sz*cy, cz*cx, sz*sy+cz*sx*cy,
            cx*sy, -sx, cx*cy
        );
    }
    assignYXZrotation(rx,ry,rz) {
        let cx = Math.cos(rx),
            sx = Math.sin(rx),
            cy = Math.cos(ry),
            sy = Math.sin(ry),
            cz = Math.cos(rz),
            sz = Math.sin(rz);
        this.rotation[0]=cz*cy+sz*sx*sy;
        this.rotation[1]=sz*cx;
        this.rotation[2]=sz*sx*cy-cz*sy;
        this.rotation[3]=cz*sx*sy-sz*cy;
        this.rotation[4]=cz*cx;
        this.rotation[5]=sz*sy+cz*sx*cy;
        this.rotation[6]=cx*sy;
        this.rotation[7]=-sx;
        this.rotation[8]=cx*cy;
    }
    get YXZangles() {
        let rx = -Math.asin(this.rotation[7]);
        let crx = 1/Math.cos(rx);
        let ry = Math.acos(this.rotation[8]*crx);
        let rz = Math.asin(this.rotation[1]*crx);
        return {rx:rx,ry:ry,rz:rz};
    }
    multiplyRotation(CFrame,ouputCFrame=CFrame) {
        let cloneRotation = new Float32Array(CFrame.rotation);
        for(let c = 0; c < 3; c++) {
            for(let r = 0; r < 3; r++) {
                sum32[0]=0;
                for(let c2 = 0; c2 < 3; c2++) {
                    sum32[0]+=p32(this.rotation[c2*3+r],cloneRotation[c*3+c2]);
                }
                ouputCFrame.rotation[c*3+r]=sum32[0];
            }
        }
        return ouputCFrame;
    }
    multiplyPosition(CFrame,ouputCFrame=CFrame) {
        let clonePosition = new Float32Array(CFrame.position);
        for(let r = 0; r < 3; r++) {
            sum32[0]=0;
            for(let c = 0; c < 3; c++) {
                sum32[0]+=p32(this.rotation[c*3+r],clonePosition[c]);
            }
            sum32[0]+=this.position[r];
            ouputCFrame.position[r]=sum32[0];
        }
        return ouputCFrame;
    }
    inverseMultiplyRotation(CFrame,ouputCFrame=CFrame) {
        let cloneRotation = new Float32Array(CFrame.rotation);
        for(let c = 0; c < 3; c++) {
            for(let r = 0; r < 3; r++) {
                sum32[0]=0;
                for(let c2 = 0; c2 < 3; c2++) {
                    sum32[0]+=p32(this.rotation[c2+r*3],cloneRotation[c*3+c2]);
                }
                ouputCFrame.rotation[c*3+r]=sum32[0];
            }
        }
        return ouputCFrame;
    }
    inverseMultiplyPosition(CFrame,ouputCFrame=CFrame) {
        let clonePosition = new Float32Array(CFrame.position);
        clonePosition[0]-=this.position[0];
        clonePosition[1]-=this.position[1];
        clonePosition[2]-=this.position[2];
        for(let r = 0; r < 3; r++) {
            sum32[0]=0;
            for(let c = 0; c < 3; c++) {
                sum32[0]+=p32(this.rotation[c+r*3],clonePosition[c]);
            }
            ouputCFrame.position[r]=sum32[0];
        }
        return ouputCFrame;
    }
    multiply(CFrame,ouputCFrame=CFrame) {
        this.multiplyRotation(CFrame,ouputCFrame);
        this.multiplyPosition(CFrame,ouputCFrame);
        return ouputCFrame;
    }
    inverseMultiply(CFrame,ouputCFrame=CFrame) {
        this.inverseMultiplyRotation(CFrame,ouputCFrame);
        this.inverseMultiplyPosition(CFrame,ouputCFrame);
        return ouputCFrame;
    }
    assignPosition(position=identity.position) {
        for(let i = 0; i < 3; this.position[i]=position[i++]);
    }
    assignRotation(rotation=identity.rotation) {
        for(let i = 0; i < 9; this.rotation[i]=rotation[i++]);
    }
    assign(CFrame=identity) {
        for(let i = 0; i < 3; this.position[i]=CFrame.position[i++]);
        for(let i = 0; i < 9; this.rotation[i]=CFrame.rotation[i++]);
    }
    constructor(x=0,y=0,z=0,R00=1,R01=0,R02=0,R10=0,R11=1,R12=0,R20=0,R21=0,R22=1) {
        this.rotation = new Float32Array([R00,R01,R02,R10,R11,R12,R20,R21,R22]);
        this.position = new Float32Array([x,y,z]);
    }
}

const Roblox = Object.freeze({
    max:max,
    CFrame: CFrame
})
