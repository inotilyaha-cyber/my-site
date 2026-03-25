const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

if (burger) {
  burger.addEventListener('click', () => {
    nav.classList.toggle('active');
  });
}

// function filterMenu(category) {
//   const items = document.querySelectorAll('.item');

//   items.forEach(item => {
//     if (category === 'all') {
//       item.style.display = 'block';
//     } else {
//       item.style.display = item.classList.contains(category)
//         ? 'block'
//         : 'none';
//     }
//   });
// }

function filterMenu(category) {
  const scrollY = window.scrollY;

  const coffee = document.querySelector('.coffee-section');
  const dessert = document.querySelector('.dessert-section');

  if (category === 'all') {
    coffee.style.display = 'block';
    dessert.style.display = 'block';
  }

  if (category === 'coffee') {
    coffee.style.display = 'block';
    dessert.style.display = 'none';
  }

  if (category === 'dessert') {
    coffee.style.display = 'none';
    dessert.style.display = 'block';
  }

  window.scrollTo(0, scrollY);
}



function changeCroissant(select) {
  const card = select.closest('.item');
  const price = card.querySelector('.price');

  let basePrice = 150;

  if (select.value !== 'без начинки') {
    price.textContent = (basePrice + 40) + ' ₽';
  } else {
    price.textContent = basePrice + ' ₽';
  }
}

function toggleChocolate(checkbox) {
  const card = checkbox.closest('.item');
  const price = card.querySelector('.price');

  let basePrice = 200;

  if (checkbox.checked) {
    price.textContent = (basePrice + 30) + ' ₽';
  } else {
    price.textContent = basePrice + ' ₽';
  }
}

const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl');

if (!gl) {
  console.error('WebGL not supported');
}

/* resize */
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
}
resize();
window.addEventListener('resize', resize);

/* shaders */
const vertex = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `
precision highp float;

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;

float wave(vec2 p) {
  float d = length(p - u_mouse);
  float ripple = sin(d * 8.0 - u_time * 3.0);
  float decay = exp(-d * 2.5);
  return ripple * decay;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = uv - 0.5;
  p.x *= u_resolution.x / u_resolution.y;

  float w =
    sin(p.x * 2.0 + u_time * 0.6) * 0.15 +
    sin(p.x * 4.0 - u_time * 0.8) * 0.08;

  w += wave(p);

  float mask = smoothstep(w, w + 0.015, p.y);

  vec3 color = vec3(0.82, 0.72, 0.63); // нежно-коричневый
  vec3 bg = vec3(0.93, 0.90, 0.86);

  vec3 finalColor = mix(color, bg, mask);
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

/* compile */
function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
  }
  return shader;
}

const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
gl.linkProgram(program);
gl.useProgram(program);

/* geometry */
const buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,
    -1,  1,
     1, -1,
     1,  1
  ]),
  gl.STATIC_DRAW
);

const position = gl.getAttribLocation(program, 'position');
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

/* uniforms */
const uResolution = gl.getUniformLocation(program, 'u_resolution');
const uMouse = gl.getUniformLocation(program, 'u_mouse');
const uTime = gl.getUniformLocation(program, 'u_time');

let mouse = { x: 0, y: 0 };
let target = { x: 0, y: 0 };

document.addEventListener('mousemove', e => {
  target.x = (e.clientX / canvas.width - 0.5) * 2.0;
  target.y = -(e.clientY / canvas.height - 0.5) * 2.0;
});

/* loop */
let t = 0;
function animate() {
  t += 0.016;

  mouse.x += (target.x - mouse.x) * 0.08;
  mouse.y += (target.y - mouse.y) * 0.08;

  gl.uniform2f(uResolution, canvas.width, canvas.height);
  gl.uniform2f(uMouse, mouse.x, mouse.y);
  gl.uniform1f(uTime, t);

  gl.drawArrays(gl.TRIANGLES, 0, 6);
  requestAnimationFrame(animate);
}

animate();
