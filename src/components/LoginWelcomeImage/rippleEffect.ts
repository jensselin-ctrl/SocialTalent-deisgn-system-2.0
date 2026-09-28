/**
 * WebGL port of the Figma "Water ripple" custom effect on node 905:226
 * (LoginWelcomeImage, Property 1=animated). The Figma original is WGSL run by
 * Figma's shader runtime, which needs WebGPU *and* the experimental
 * HTML-in-Canvas API — neither is available in a stock browser, so the
 * fragment shader is translated line-for-line to GLSL ES 3.0 here and samples
 * the photo directly as a texture.
 *
 * Two phases, both displacement-only (colour is never altered):
 *  1. a one-shot diagonal sweep from top-left to bottom-right over
 *     `sweepDuration` seconds after mount;
 *  2. continuous radial ripples centred on the pointer while it is over the
 *     card.
 *
 * The Figma effect node is the full 1566×876 photo (wider than the 795px card,
 * cropped by the card's overflow), so the shader runs in *photo* UV space: the
 * canvas covers the card, each canvas pixel is mapped into the photo with the
 * same `object-fit: cover; object-position: center` crop the static <img>
 * uses, and the pointer is mapped the same way.
 */

/** Parameters authored on Figma 905:226. */
export interface RippleParams {
  sweepStrength: number;
  sweepDuration: number;
  hoverStrength: number;
  hoverFrequency: number;
  hoverSpeed: number;
  hoverFalloff: number;
}

export const FIGMA_RIPPLE_PARAMS: RippleParams = {
  sweepStrength: 0.01,
  sweepDuration: 1.9,
  hoverStrength: 0.011,
  hoverFrequency: 35,
  hoverSpeed: 4,
  hoverFalloff: 3,
};

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  // uv origin top-left, matching the WGSL quad.
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform float uTime;        // ms since mount
uniform vec2 uImageDims;    // photo box in CSS px (cover-scaled)
uniform vec2 uCropOffset;   // card origin inside the photo box, in photo uv
uniform vec2 uCropScale;    // card size / photo box size
uniform vec2 uMousePx;      // pointer in photo-box px, (-1,-1) when outside
uniform float uSweepStrength;
uniform float uSweepDuration;
uniform float uHoverStrength;
uniform float uHoverFrequency;
uniform float uHoverSpeed;
uniform float uHoverFalloff;

vec4 sampleInput(vec2 p) {
  return texture(uTex, clamp(p, vec2(0.0), vec2(1.0)));
}

void main() {
  vec2 uv = uCropOffset + vUv * uCropScale;
  vec2 dims = max(uImageDims, vec2(1.0));
  float aspect = dims.x / max(dims.y, 1.0);
  float timeSec = uTime / 1000.0;

  // --- Phase 1: diagonal sweep ---
  float diag = (uv.x + uv.y) * 0.5;
  float frontPos = clamp(timeSec / uSweepDuration, 0.0, 1.5);
  float envelopeWidth = 0.12;
  float distFromFront = diag - frontPos;
  float envelope = exp(-distFromFront * distFromFront / (2.0 * envelopeWidth * envelopeWidth));
  float sweepRipple = envelope * sin(diag * 25.0 - frontPos * 20.0) * uSweepStrength;
  vec2 sweepOffset = normalize(vec2(1.0, 1.0)) * sweepRipple;

  // --- Phase 2: pointer radial ripples ---
  vec2 mouseUv = uMousePx / dims;
  vec2 diff = (uv - mouseUv) * vec2(aspect, 1.0);
  float dist = length(diff);
  float mouseInBounds = float(uMousePx.x > 0.0 || uMousePx.y > 0.0 || (uMousePx.x == 0.0 && uMousePx.y == 0.0));
  float rippleDecay = exp(-dist * uHoverFalloff);
  float hoverRipple = sin(dist * uHoverFrequency - timeSec * uHoverSpeed) * rippleDecay * uHoverStrength * mouseInBounds;
  vec2 hoverDir = dist > 0.001 ? normalize(diff) : vec2(0.0);
  vec2 hoverOffset = hoverDir * hoverRipple;

  vec2 sampleUv = clamp(uv + sweepOffset + hoverOffset, vec2(0.0), vec2(1.0));
  outColor = vec4(sampleInput(sampleUv).rgb, 1.0);
}`;

export interface RippleHandle {
  destroy(): void;
}

/**
 * Mounts the effect on `canvas`, sized to `container`, sampling `image`.
 * Returns null when WebGL2 is unavailable or the photo exceeds the GPU's
 * texture limit — callers keep the static <img> in that case.
 * `onReady` fires after the first frame is drawn, so the caller can reveal
 * the canvas without a blank flash.
 */
export function mountRipple(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  image: HTMLImageElement,
  params: RippleParams,
  onReady: () => void,
): RippleHandle | null {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  if (image.naturalWidth > maxTex || image.naturalHeight > maxTex) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("LoginWelcomeImage ripple:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  } catch {
    // Cross-origin `imageSrc` without CORS headers taints the upload.
    gl.deleteTexture(tex);
    return null;
  }
  // The 3701px photo is drawn at ~1566px — mipmaps keep the downscale clean.
  gl.generateMipmap(gl.TEXTURE_2D);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  const uTime = u("uTime");
  const uImageDims = u("uImageDims");
  const uCropOffset = u("uCropOffset");
  const uCropScale = u("uCropScale");
  const uMousePx = u("uMousePx");
  gl.uniform1i(u("uTex"), 0);
  gl.uniform1f(u("uSweepStrength"), params.sweepStrength);
  gl.uniform1f(u("uSweepDuration"), params.sweepDuration);
  gl.uniform1f(u("uHoverStrength"), params.hoverStrength);
  gl.uniform1f(u("uHoverFrequency"), params.hoverFrequency);
  gl.uniform1f(u("uHoverSpeed"), params.hoverSpeed);
  gl.uniform1f(u("uHoverFalloff"), params.hoverFalloff);

  // Cover-fit geometry, recomputed on resize.
  let boxW = 1;
  let boxH = 1;
  let offX = 0;
  let offY = 0;
  const layout = () => {
    const { width, height } = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    boxW = image.naturalWidth * scale;
    boxH = image.naturalHeight * scale;
    offX = (boxW - width) / 2;
    offY = (boxH - height) / 2;
    gl.uniform2f(uImageDims, boxW, boxH);
    gl.uniform2f(uCropOffset, offX / boxW, offY / boxH);
    gl.uniform2f(uCropScale, width / boxW, height / boxH);
  };
  layout();

  let mouseX = -1;
  let mouseY = -1;
  const start = performance.now();
  const sweepEndMs = params.sweepDuration * 1.5 * 1000;
  let raf = 0;
  let readyFired = false;
  let destroyed = false;

  const frame = (now: number) => {
    if (destroyed) return;
    const t = now - start;
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMousePx, mouseX, mouseY);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!readyFired) {
      readyFired = true;
      onReady();
    }
    // Idle once the sweep has run out and the pointer is away; the last
    // frame is the undistorted photo, so stopping is visually seamless.
    const hovering = mouseX >= 0 || mouseY >= 0;
    raf = hovering || t < sweepEndMs ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    mouseX = e.clientX - r.left + offX;
    mouseY = e.clientY - r.top + offY;
    kick();
  };
  const onLeave = () => {
    mouseX = -1;
    mouseY = -1;
    kick(); // one more frame to settle back to the clean photo
  };
  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerleave", onLeave);

  const ro = new ResizeObserver(() => {
    layout();
    kick();
  });
  ro.observe(container);
  // First frame synchronously, so the canvas is live without waiting on rAF.
  frame(performance.now());

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
