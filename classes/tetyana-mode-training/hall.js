// Static geometry in metres. Draw only on input or resize.
function createHall(canvas, fallback) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
  if (!gl) return null;
  canvas.addEventListener("webglcontextlost", fallback);
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `
 attribute vec3 point, tint;
 uniform vec3 eye;
 uniform vec4 rotation;
 uniform vec2 scale;
 varying vec3 color;
 void main(){
 vec3 p=point-eye;
 float x=p.x*rotation.x+p.z*rotation.y;
 float d=p.x*rotation.y-p.z*rotation.x;
 float y=p.y*rotation.z-d*rotation.w;
 float z=p.y*rotation.w+d*rotation.z;
 gl_Position=vec4(vec2(x,y)*scale,z*1.002-0.08,z);
 color=tint;
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    "precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}",
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.81, 0.86, 0.89, 1);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  ["point", "tint"].forEach((name, i) => {
    const a = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, i * 12);
  });
  const uniform = (name) => gl.getUniformLocation(program, name);
  const eye = uniform("eye"),
    rotation = uniform("rotation"),
    scale = uniform("scale");
  const data = [];
  function box(x, y, z, w, h, l, color) {
    const rgb = [16, 8, 0].map((n) => ((color >> n) & 255) / 255);
    const faces = [
      [0, 1, 3, 2],
      [4, 5, 7, 6],
      [0, 2, 6, 4],
      [1, 3, 7, 5],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
    ];
    faces.forEach((face, f) => {
      const light = [0.79, 0.93, 0.74, 0.85, 0.65, 1][f];
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const i = face[k];
        data.push(
          x + (i & 1 ? w : -w) / 2,
          y + (i & 2 ? h : -h) / 2,
          z + (i & 4 ? l : -l) / 2,
          ...rgb.map((c) => c * light),
        );
      }
    });
  }
  const wood = 0xc78f61,
    navy = 0x203952,
    metal = 0x435461;
  box(0, -0.1, 1, 14, 0.2, 18, 0xb6bfc2);
  box(0, 6.1, 1, 14, 0.2, 18, 0xf9f6ed);
  for (let i = -7; i < 10; i++) {
    box(0, 0.002, i, 14, 0.004, 0.016, 0x9daaae);
    box(0, 0.01, i, 1.25, 0.01, 0.999, 0x566c80);
  }
  for (const sign of [-1, 1]) {
    box(0, 3, sign * 8.9 + 1, 14, 6, 0.16, 0xede8df);
    box(sign * 7, 3, 1, 0.18, 6, 18, 0xe3e7eb);
    for (let i = -6; i <= 8; i += 2) {
      box(sign * 6.86, 2.8, i, 0.12, 3.9, 1.75, wood);
      box(sign * 6.77, 2.8, i, 0.1, 3.66, 1.54, 0xb1c9d6);
      box(sign * 6.7, 2.8, i, 0.04, 0.06, 1.55, 0xffffff);
      box(sign * 3, 5.95, i, 3, 0.08, 0.53, 0xfff9dc);
    }
    for (let i = 0; i < 14; i++)
      box(sign * (3.46 + i * 0.23), 2.97, -7.65, 0.14, 5.94, 0.23, wood);
    box(sign * 4, 1.36, 9.7, 1.7, 2.72, 0.15, wood);
    box(sign * 4, 1.75, 9.59, 1.25, 1.32, 0.05, navy);
  }
  // Dais, projection screen, lectern and step lights.
  box(0, 0.28, -6, 12, 0.56, 3.8, wood);
  box(0, 0.15, -3.91, 4, 0.3, 0.4, wood);
  box(0, 0.48, -4.08, 12, 0.045, 0.04, 0xffedbb);
  box(0, 3.2, -7.59, 6.7, 3.78, 0.19, navy);
  box(0, 1.39, -7.46, 6.65, 0.06, 0.03, 0xffc589);
  box(-2.35, 1.18, -5, 0.94, 1.25, 0.64, navy);
  box(-2.35, 1.85, -5, 1.16, 0.1, 0.81, wood);
  box(-2.35, 1.16, -4.66, 0.61, 1.08, 0.04, wood);
  const roomSize = data.length;
  let seats = [],
    x,
    y,
    z,
    yaw,
    pitch;
  function setSeats(labels) {
    data.length = roomSize;
    seats = labels.map((el, i) => {
      const row = Math.floor(i / 5),
        n = Math.min(5, labels.length - row * 5);
      const col = (i % 5) - (n - 1) / 2;
      const x =
          col * 1.75 +
          (n > 1 ? (col >= 0 ? 1 : -1) * (n % 2 ? 0.96 : 0.35) : 0),
        z = -2 + row * 1.52;
      box(x, 0.024, z, 1.19, 0.02, 0.99, 0x89989f);
      for (const side of [-1, 1]) {
        box(x + side * 0.46, 0.31, z, 0.07, 0.6, 0.68, metal);
        box(x + side * 0.48, 0.69, z, 0.1, 0.09, 0.7, wood);
      }
      box(x, 0.48, z, 0.94, 0.16, 0.76, navy);
      box(x, 0.94, z + 0.36, 0.96, 0.84, 0.14, 0x41647b);
      box(x, 0.97, z + 0.45, 0.82, 0.64, 0.045, wood);
      return { x, z, el };
    });
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    home();
  }
  function home() {
    x = 0;
    y = seats.length <= 5 ? 4.7 : 5.83;
    z = seats.length <= 5 ? 5 : 8.9;
    yaw = 0;
    pitch = seats.length <= 5 ? -0.29 : -0.48;
    draw();
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(1.6, devicePixelRatio);
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const focal = Math.min(w * 0.54, h * 0.99),
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      a = Math.cos(pitch),
      b = Math.sin(pitch);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(eye, x, y, z);
    gl.uniform4f(rotation, c, s, a, b);
    gl.uniform2f(scale, (2 * focal) / w, (2 * focal) / h);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    function project(el, X, Y, Z, size) {
      const d = (X - x) * s - (Z - z) * c,
        depth = (Y - y) * b + d * a;
      const left = w / 2 + (focal * ((X - x) * c + (Z - z) * s)) / depth,
        top = h / 2 - (focal * ((Y - y) * a - d * b)) / depth;
      let k = Math.min(1.25, (focal * size) / depth);
      if (el.dataset.id) {
        const compact = seats.length > 5 && k < 1.02;
        el.classList.toggle("compact", compact);
        if (compact)
          k = Math.min(
            1,
            (focal * 0.021 * Math.max(0.37, Math.abs(b))) / depth,
          );
      }
      el.hidden = depth < 0.45 || left < 0 || left > w || top < 0 || top > h;
      if (el.hidden) return;
      el.style.cssText =
        "left:" +
        left +
        "px;top:" +
        top +
        "px;transform:translate(-50%,-50%) scale(" +
        k +
        ");z-index:" +
        Math.round(1000 - depth * 10);
    }
    project(document.getElementById("screenTitle"), 0, 3.36, -7.44, 0.022);
    seats.forEach((p) =>
      project(p.el, p.x, 1.57, p.z, seats.length <= 5 ? 0.025 : 0.013),
    );
  }
  function move(key) {
    if (key === "home") return home();
    if (key === "stage") {
      x = 0;
      y = 1.95;
      z = -3.59;
      yaw = Math.PI;
      pitch = -0.09;
      return draw();
    }
    const forward = key === "w" ? 1 : key === "s" ? -1 : 0,
      side = key === "d" ? 1 : key === "a" ? -1 : 0;
    if (forward || side) {
      const X = x + 0.44 * (forward * Math.sin(yaw) + side * Math.cos(yaw)),
        Z = z + 0.44 * (-forward * Math.cos(yaw) + side * Math.sin(yaw));
      const clear = (u, v) =>
        Math.abs(u) < 6.3 &&
        v < 9.2 &&
        v > -3.7 &&
        !seats.some((p) => Math.abs(u - p.x) < 0.7 && Math.abs(v - p.z) < 0.61);
      if (clear(X, z)) x = X;
      if (clear(x, Z)) z = Z;
      y = 1.73;
      pitch = -0.1;
    }
    look(
      key === "arrowleft" ? -0.2 : key === "arrowright" ? 0.2 : 0,
      key === "arrowup" ? 0.1 : key === "arrowdown" ? -0.1 : 0,
    );
  }
  function look(dx, dy) {
    yaw += dx;
    pitch = Math.max(-1.1, Math.min(0.65, pitch + dy));
    draw();
  }
  new ResizeObserver(draw).observe(canvas);
  return { setSeats, move, look };
}
