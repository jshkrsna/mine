// @ts-nocheck

// Property metadata is only used in Figma Design, so this is a no-op.
function defineProperties(
  _component: unknown,
  _properties: unknown,
): void {}

export default function Effect() { }
export function setup(device, frame) {
    var WGSL = `
diagnostic(off,derivative_uniformity);

struct U {
  v0: vec4f,
  v1: vec4f,
  v2: vec4f,
  v3: vec4f,
  colorA: vec4f,
  colorB: vec4f,
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var input: texture_2d<f32>;

struct VsIn {
  @location(0) pos: vec2f,
  @location(1) uv: vec2f,
};
struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex fn vs_main(in: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(in.pos, 0.0, 1.0);
  out.uv = in.uv;
  return out;
}

const TAU: f32 = 6.28318530718;

fn rot(t: f32) -> mat2x2f {
  let c = cos(t);
  let s = sin(t);
  return mat2x2f(c, -s, s, c);
}

fn waveFromCycles(cycles: f32, amp: f32) -> f32 {
  return sin(cycles * TAU) * amp;
}

fn zigzagFromCycles(cycles: f32, amp: f32) -> f32 {
  return (abs(fract(cycles - 0.25) * 2.0 - 1.0) - 0.5) * 2.0 * amp;
}

fn seamlessCircleCycles(t: f32, freq: f32) -> f32 {
  let whole = floor(freq);
  let fracPart = fract(freq);
  if (fracPart < 0.0001) {
    return t * whole;
  }
  let cutoff = whole / freq;
  if (t < cutoff) {
    return t * freq;
  }
  return whole + (t - cutoff) / max(1.0 - cutoff, 0.0001);
}

fn smoothstepDown(edge0: f32, edge1: f32, x: f32) -> f32 {
  let t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

fn patternHeight(pPx: vec2f, centerPx: vec2f, dims: vec2f) -> f32 {
  let mode = i32(round(u.v0.x));
  let lineWidth = max(u.v0.y, 1.0);
  let rotation = u.v1.x;
  let waveFreq = u.v1.w;
  let waveAmp = u.v2.x;
  let corner = select(0.0, 1.0, mode == 2);
  let stripeOffset = u.v2.w * lineWidth;
  let phaseCycles = u.v3.x;

  var pos = rot(rotation) * (pPx - centerPx);
  var cycles = pos.y / max(max(dims.x, dims.y), 1.0) * waveFreq;
  if (mode == 0) {
    let angleT = fract(atan2(pos.y, pos.x) / TAU + 1.0);
    cycles = seamlessCircleCycles(angleT, waveFreq);
  }
  let offset = mix(waveFromCycles(cycles + phaseCycles, waveAmp), zigzagFromCycles(cycles + phaseCycles, waveAmp), corner);
  if (mode == 0) {
    pos = vec2f(length(pos) + offset + stripeOffset, pos.y);
  } else {
    pos = vec2f(pos.x + offset + stripeOffset, pos.y);
  }
  return abs(fract(pos.x / lineWidth) - 0.5) * 2.0;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let src = textureSample(input, samp, uv);
  let dims = vec2f(textureDimensions(input, 0));
  let fragPx = uv * dims;
  let centerPx = u.v1.yz * dims;

  let density = u.v0.z;
  let softness = u.v0.w;
  let clipToAlpha = u.v2.y;

  let alphaIn = src.a;
  let straight = src.rgb / max(alphaIn, 0.0001);
  let lum = clamp(dot(straight, vec3f(0.2126, 0.7152, 0.0722)), 0.0, 1.0);
  let thickness = lum * density;
  let eps = 0.001;

  var coverage = 0.0;
  let n = 4;
  let inv = 1.0 / f32(n);
  for (var i = 0; i < n; i = i + 1) {
    for (var j = 0; j < n; j = j + 1) {
      let off = (vec2f(f32(i), f32(j)) + 0.5) * inv - 0.5;
      let h = patternHeight(fragPx + off, centerPx, dims);
      coverage = coverage + smoothstepDown(thickness, thickness - softness - eps, h);
    }
  }
  coverage = coverage / f32(n * n);

  let a = vec4f(u.colorA.rgb * u.colorA.a, u.colorA.a);
  let b = vec4f(u.colorB.rgb * u.colorB.a, u.colorB.a);
  var result = mix(a, b, coverage);

  result = result * max(1.0 - clipToAlpha, alphaIn);
  return result;
}
`;
    frame.state.module = device.createShaderModule({ code: WGSL });
    frame.state.pipeline = null;
    frame.state.pipelineFormat = null;
    frame.state.quad = device.createBuffer({
        size: 6 * 4 * 4,
        usage: GPUBufferUsage.VERTEX,
        mappedAtCreation: true,
    });
    new Float32Array(frame.state.quad.getMappedRange()).set([
        -1, -1, 0, 1,
        1, -1, 1, 1,
        -1, 1, 0, 0,
        -1, 1, 0, 0,
        1, -1, 1, 1,
        1, 1, 1, 0,
    ]);
    frame.state.quad.unmap();
    frame.state.uniformBuf = device.createBuffer({
        size: 96,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    frame.state.sampler = device.createSampler({
        magFilter: 'linear',
        minFilter: 'linear',
        addressModeU: 'clamp-to-edge',
        addressModeV: 'clamp-to-edge',
    });
    frame.state.placeholder = device.createTexture({
        size: [1, 1, 1],
        format: 'rgba8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
    device.queue.writeTexture({ texture: frame.state.placeholder }, new Uint8Array([0, 0, 0, 0]), { bytesPerRow: 4 }, { width: 1, height: 1, depthOrArrayLayers: 1 });
}
export function render(device, frame) {
    if (frame.state.pipeline == null || frame.state.pipelineFormat !== frame.output.format) {
        frame.state.pipeline = device.createRenderPipeline({
            layout: 'auto',
            vertex: {
                module: frame.state.module,
                entryPoint: 'vs_main',
                buffers: [{
                        arrayStride: 16,
                        attributes: [
                            { shaderLocation: 0, format: 'float32x2', offset: 0 },
                            { shaderLocation: 1, format: 'float32x2', offset: 8 },
                        ],
                    }],
            },
            fragment: {
                module: frame.state.module,
                entryPoint: 'fs_main',
                targets: [{ format: frame.output.format }],
            },
            primitive: { topology: 'triangle-list' },
        });
        frame.state.pipelineFormat = frame.output.format;
    }
    var params = frame.params || {};
    function finiteNumber(value, fallback) {
        var num = Number(value);
        return Number.isFinite(num) ? num : fallback;
    }
    function numberParam(name, fallback) {
        return finiteNumber(params[name], fallback);
    }
    function colorParam(name, fallback) {
        var v = params[name] || {};
        return [
            finiteNumber(v.r, fallback[0]),
            finiteNumber(v.g, fallback[1]),
            finiteNumber(v.b, fallback[2]),
            finiteNumber(v.a, fallback[3]),
        ];
    }
    function percentPointValue(value, fallback) {
        var num = finiteNumber(value, fallback);
        if (num >= 0 && num <= 1)
            return num;
        return num / 100;
    }
    function transformParam(name, fallback) {
        var v = params[name] || {};
        return {
            x: percentPointValue(v.x, fallback.x),
            y: percentPointValue(v.y, fallback.y),
            radius: finiteNumber(v.radius, fallback.radius),
            angle: finiteNumber(v.angle, fallback.angle),
        };
    }
    var hatchTransform = transformParam('hatchTransform', { x: 50, y: 50, radius: 10, angle: 45 });
    var lineWidthPx = Math.max(frame.output.width, 1) * hatchTransform.radius / 100;
    var colorA = colorParam('colorA', [0, 0, 0, 1]);
    var colorB = colorParam('colorB', [1, 1, 1, 1]);
    var offsetParam = params.offset || {};
    var waveAmplitudePx = numberParam('waveAmplitude', 3) / 100 * Math.max(frame.output.width, frame.output.height, 1);
    device.queue.writeBuffer(frame.state.uniformBuf, 0, new Float32Array([
        // v0
        numberParam('mode', 0), lineWidthPx, numberParam('density', 1), numberParam('softness', 0) / 100,
        // v1
        hatchTransform.angle * Math.PI / 180, hatchTransform.x, hatchTransform.y, numberParam('waveFrequency', 1),
        // v2
        waveAmplitudePx, 1, 0, finiteNumber(offsetParam.x, 0) / 100,
        // v3
        finiteNumber(offsetParam.y, 0) / 100, 0, 0, 0,
        // colorA
        colorA[0], colorA[1], colorA[2], colorA[3],
        // colorB
        colorB[0], colorB[1], colorB[2], colorB[3],
    ]));
    var inputView = frame.input != null
        ? frame.input.createView()
        : frame.state.placeholder.createView();
    var bindGroup = device.createBindGroup({
        layout: frame.state.pipeline.getBindGroupLayout(0),
        entries: [
            { binding: 0, resource: { buffer: frame.state.uniformBuf } },
            { binding: 1, resource: frame.state.sampler },
            { binding: 2, resource: inputView },
        ],
    });
    var encoder = device.createCommandEncoder();
    var pass = encoder.beginRenderPass({
        colorAttachments: [{
                view: frame.output.createView(),
                loadOp: 'clear',
                clearValue: { r: 0, g: 0, b: 0, a: 0 },
                storeOp: 'store',
            }],
    });
    pass.setPipeline(frame.state.pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.setVertexBuffer(0, frame.state.quad);
    pass.draw(6);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
defineProperties(Effect, {
    mode: {
        type: "number",
        label: "Pattern",
        defaultValue: 1,
        control: "select",
        options: [
            { value: 0, label: "Circles" },
            { value: 1, label: "Waves" },
            { value: 2, label: "Zigzag" },
        ],
    },
    density: {
        type: "number",
        label: "Density",
        defaultValue: 1,
        control: "slider",
        min: 0,
        max: 2,
        step: 0.01,
    },
    softness: {
        type: "number",
        label: "Softness",
        defaultValue: 0,
        control: "slider",
        min: 0,
        max: 100,
        step: 1,
        unit: "%",
    },
    waveFrequency: {
        type: "number",
        label: "Frequency",
        defaultValue: 2.8,
        control: "slider",
        min: 0,
        max: 20,
        step: 0.1,
    },
    waveAmplitude: {
        type: "number",
        label: "Amplitude",
        defaultValue: 2.3,
        control: "slider",
        min: 0,
        max: 100,
        step: 0.1,
        unit: "%",
    },
    offset: {
        type: "point",
        label: "Offset",
        defaultValue: { x: 0, y: 0 },
        control: "point",
        mode: "ui",
        unit: "%",
        minX: 0,
        maxX: 100,
        minY: 0,
        maxY: 100,
    },
    colorA: {
        type: "color",
        label: "Background",
        defaultValue: { r: 0.0392, g: 0.3647, b: 0.2157, a: 1 },
    },
    colorB: {
        type: "color",
        label: "Foreground",
        defaultValue: { r: 0.7804, g: 0.9725, b: 0.9725, a: 1 },
    },
    hatchTransform: {
        type: "point-angle-radius",
        label: "Transform",
        defaultValue: { x: 50, y: 50, radius: 8, angle: 90 },
        mode: "canvas_and_ui",
        positionUnit: "%",
        radiusUnit: "%",
        minRadius: 1,
        maxRadius: 100,
    },
});

export const manifest = {
  "name": "Hatching",
  "version": 2,
  "isAnimated": false,
  "usesMouse": false
}
