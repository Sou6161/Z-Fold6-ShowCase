import { useEffect, useRef, useState } from "react";

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// Folded cosine waves in the Galaxy AI colours. The pointer pushes the liquid aside.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;
uniform float t;
uniform vec3 pointer;

void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / min(size.x, size.y);
  vec2 away = p - pointer.xy;
  float near = exp(-dot(away, away) * 2.2) * pointer.z;
  vec2 q = p * .75 + away * near * 1.1;
  for (float i = 1.; i < 6.; i++) {
    q.x += .62 / i * cos(i * 2.1 * q.y + t * .5);
    q.y += .58 / i * cos(i * 1.6 * q.x + t * .38);
  }
  float a = .5 + .5 * sin(q.x * 1.4 + q.y);
  float b = .5 + .5 * sin(q.y * 1.8 - t * .25);
  float c = .5 + .5 * sin(q.x * 1.1 - q.y * 1.3 + t * .2);
  vec3 col = mix(vec3(.03, .05, .22), vec3(.09, .30, .98), a);
  col = mix(col, vec3(.40, .20, .92), b * .75);
  col = mix(col, vec3(.05, .68, .52), pow(c, 3.) * .8);
  col = mix(col, vec3(1., .42, .30), pow(a * b, 4.) * .75 + near * .35);
  float ridge = pow(1. - abs(sin(q.x * 1.6 + q.y * 1.2)), 9.);
  col += vec3(.55, .65, 1.) * ridge * .28;
  col *= .82 - .2 * dot(p, p) * .25;
  gl_FragColor = vec4(col, 1.);
}`;

function build(gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return (name) => gl.getUniformLocation(program, name);
}

/** Full-bleed liquid light. Falls back to the CSS aurora without WebGL or with reduced motion. */
const LiquidLight = () => {
  const ref = useRef(null);
  const [fallback, setFallback] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (fallback) return;
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    const uniform = gl && build(gl);
    if (!uniform) {
      setFallback(true);
      return;
    }
    const size = uniform("size");
    const time = uniform("t");
    const pointer = uniform("pointer");
    const target = { x: 0, y: 0, z: 0 };
    const now = { x: 0, y: 0, z: 0 };
    let raf = 0;

    // Soft shapes need few pixels: a small buffer scaled up keeps weak GPUs cool.
    const resize = () => {
      const scale = Math.min(0.5, 640 / Math.max(canvas.clientWidth, canvas.clientHeight));
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const move = (event) => {
      const box = canvas.getBoundingClientRect();
      const short = Math.min(box.width, box.height);
      target.x = ((event.clientX - box.left) * 2 - box.width) / short;
      target.y = -((event.clientY - box.top) * 2 - box.height) / short;
      target.z = 1;
    };
    const leave = () => {
      target.z = 0;
    };
    const frame = (ms) => {
      raf = requestAnimationFrame(frame);
      for (const key of ["x", "y", "z"]) now[key] += (target[key] - now[key]) * 0.07;
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, (ms / 1000) % 1000);
      gl.uniform3f(pointer, now.x, now.y, now.z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    const resizer = new ResizeObserver(resize);
    const lost = (event) => {
      event.preventDefault();
      setFallback(true);
    };

    resize();
    resizer.observe(canvas);
    visible.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", leave, { passive: true });
    window.addEventListener("pointercancel", leave, { passive: true });
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(raf);
      resizer.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      window.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [fallback]);

  return fallback ? (
    <div aria-hidden="true" className="aurora"><i /><i /><i /></div>
  ) : (
    <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />
  );
};

export default LiquidLight;
