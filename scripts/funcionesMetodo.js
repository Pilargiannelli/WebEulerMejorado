// ===============================
// REFERENCIAS DOM
// ===============================
const funcionInput = document.getElementById("funcion");
const x0Input = document.getElementById("x0");
const y0Input = document.getElementById("y0");
const hInput = document.getElementById("h");
const xfinalInput = document.getElementById("xfinal");
const btnCalcular = document.getElementById("btnCalcular");
const selectEjemplo = document.getElementById("selectEjemplo");
const chartDiv = document.getElementById("chart");
const chkEulerSimple = document.getElementById("chkEulerSimple");
const tablaResultados = document.getElementById("tablaResultados");
const tablaDatos = document.getElementById("tablaDatos").querySelector("tbody");

// ===============================
// FUNCIÓN DE EULER SIMPLE
// ===============================
function eulerSimple(fExpr, x0, y0, h, xFinal) {
  const f = math.parse(fExpr).compile();
  const n = Math.ceil((xFinal - x0) / h);
  const xs = [x0];
  const ys = [y0];

  for (let i = 0; i < n; i++) {
    const xi = xs[i];
    const yi = ys[i];
    const yNext = yi + h * f.evaluate({ x: xi, y: yi, t: xi });
    xs.push(xi + h);
    ys.push(yNext);
  }
  return { xs, ys };
}

// ===============================
// FUNCIÓN DE EULER MEJORADO (HEUN)
// ===============================
function eulerMejorado(fExpr, x0, y0, h, xFinal) {
  const f = math.parse(fExpr).compile();
  const n = Math.ceil((xFinal - x0) / h);
  const xs = [x0];
  const ys = [y0];

  for (let i = 0; i < n; i++) {
    const xi = xs[i];
    const yi = ys[i];
    const k1 = f.evaluate({ x: xi, y: yi, t: xi });
    const yPred = yi + h * k1;
    const k2 = f.evaluate({ x: xi + h, y: yPred, t: xi + h });
    const yNext = yi + (h / 2) * (k1 + k2);
    xs.push(xi + h);
    ys.push(yNext);
  }
  return { xs, ys };
}

// ===============================
// SOLUCIÓN EXACTA AUTOMÁTICA
// ===============================
function intentarSolucionExacta(fExpr, x0, y0, xs) {
  const key = (fExpr || "").replace(/\s+/g, "").toLowerCase();
  const ecuacionesExactas = {
    "2*x*y": (x) => Math.exp(x ** 2 - 1),
    "y-x^2+1": (x) => (x + 1) ** 2 - 0.5 * Math.exp(x),
    "y-x**2+1": (x) => (x + 1) ** 2 - 0.5 * Math.exp(x),
    "3*x^2": (x) => x ** 3 + 1,
    "y": (x) => Math.exp(x),
    "-t*y+4*t/y": (x) => Math.sqrt(4 - 3 * Math.exp(-x * x)),
    "-x*y+4*x/y": (x) => Math.sqrt(4 - 3 * Math.exp(-x * x)),
  };
  const solucion = ecuacionesExactas[key];
  if (!solucion) return null;
  return xs.map((x) => solucion(x));
}

// ===============================
// DIBUJAR GRÁFICO
// ===============================
function dibujarGrafico(xs, ysEuler, ysExacta, xsEulerSimple, ysEulerSimple) {
  const data = [];

  data.push({
    x: xs,
    y: ysEuler,
    mode: "lines+markers",
    name: "Euler mejorado",
    line: { color: "#007bff", width: 2 },
  });

  if (ysExacta && ysExacta.some((val) => !isNaN(val))) {
    data.push({
      x: xs,
      y: ysExacta,
      mode: "lines",
      name: "Solución exacta",
      line: { color: "#d9534f", width: 2, dash: "dot" },
    });
  }

  if (chkEulerSimple.checked && ysEulerSimple) {
    data.push({
      x: xsEulerSimple,
      y: ysEulerSimple,
      mode: "lines+markers",
      name: "Euler simple",
      line: { color: "#28a745", width: 2, dash: "dashdot" },
    });
  }

  const layout = {
    title: "Comparación de métodos",
    xaxis: { title: "x" },
    yaxis: { title: "y" },
    margin: { t: 50, l: 60, r: 20, b: 50 },
    plot_bgcolor: "white",
    paper_bgcolor: "white",
  };

  Plotly.newPlot(chartDiv, data, layout, {
    scrollZoom: true,
    responsive: true,
    displaylogo: false,
  });
}

// ===============================
// TABLA DE RESULTADOS
// ===============================
function mostrarTabla(xs, ysEuler, ysExacta, ysEulerSimple) {
  tablaDatos.innerHTML = "";

  const tieneExacta = ysExacta && ysExacta.some((val) => !isNaN(val));
  const mostrarExacta = tieneExacta && ysExacta.length === xs.length;

  for (let i = 0; i < xs.length; i++) {
    const fila = document.createElement("tr");
    const xi = xs[i].toFixed(3);
    const yEuler = ysEuler[i].toFixed(6);
    const ySimple = ysEulerSimple ? ysEulerSimple[i].toFixed(6) : "—";
    const yExacta = mostrarExacta ? ysExacta[i].toFixed(6) : "—";
    const error = mostrarExacta
      ? Math.abs(ysExacta[i] - ysEuler[i]).toExponential(2)
      : "—";

    fila.innerHTML = `
      <td>${i}</td>
      <td>${xi}</td>
      <td>${yEuler}</td>
      <td>${yExacta}</td>
      <td>${ySimple}</td>
      <td>${error}</td>
    `;
    tablaDatos.appendChild(fila);
  }

  tablaResultados.style.display = "block";
}

// ===============================
// BOTÓN CALCULAR
// ===============================
btnCalcular.addEventListener("click", () => {
  const fExpr = funcionInput.value.trim();
  const x0 = parseFloat(x0Input.value);
  const y0 = parseFloat(y0Input.value);
  const h = parseFloat(hInput.value);
  const xFinal = parseFloat(xfinalInput.value);

  if (!fExpr || isNaN(x0) || isNaN(y0) || isNaN(h) || isNaN(xFinal)) {
    alert("Completá todos los campos numéricos.");
    return;
  }

  const { xs, ys } = eulerMejorado(fExpr, x0, y0, h, xFinal);
  const ysExacta = intentarSolucionExacta(fExpr, x0, y0, xs);
  let ysEulerSimple = null;
  if (chkEulerSimple.checked) {
    ysEulerSimple = eulerSimple(fExpr, x0, y0, h, xFinal).ys;
  }

  dibujarGrafico(xs, ys, ysExacta, xs, ysEulerSimple);
  mostrarTabla(xs, ys, ysExacta, ysEulerSimple);
});

// ===============================
// EJERCICIOS PRECARGADOS
// ===============================
selectEjemplo.addEventListener("change", () => {
  const ejemplos = {
    a: ["2*x*y", 1, 1, 0.1, 1.5],
    b: ["(x + y - 1)^2", 0, 2, 0.1, 0.5],
    c: ["x + y^2", 0, 0, 0.1, 0.5],
    e: ["-t*y + 4*t/y", 0, 1, 0.25, 1],
    f: ["y - x^2 + 1", 0, 0.5, 0.2, 1],
    g: ["3*x^2", 0, 1, 0.2, 1],
    h: ["y", 0, 1, 0.2, 1],
  };
  const v = selectEjemplo.value;
  if (ejemplos[v]) {
    [funcionInput.value, x0Input.value, y0Input.value, hInput.value, xfinalInput.value] = ejemplos[v];
  } else {
    funcionInput.value = x0Input.value = y0Input.value = hInput.value = xfinalInput.value = "";
  }
});

// ===============================
// MODAL "PASO A PASO"
// ===============================
(() => {
  const btnPaso = document.getElementById("btnPasoAPaso");
  const modal = document.getElementById("modalPaso");
  const cerrar = document.getElementById("modalPasoClose");
  const cont = document.getElementById("pasoContenido");
  if (!btnPaso || !modal || !cerrar || !cont) return;

  const fmt = (v) => (!isFinite(v) ? "—" : parseFloat(Number(v).toFixed(6)).toString());
  const open = () => modal.setAttribute("aria-hidden", "false");
  const close = () => modal.setAttribute("aria-hidden", "true");
  cerrar.addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  // Teoría general
  function teoriaGeneral() {
    return `
      <div class="bloque-teoria">
        <h4>Introducción teórica</h4>
        <p>El método de <strong>Euler Simple</strong> aproxima soluciones de ecuaciones diferenciales usando una única pendiente:</p>
        <p style="text-align:center;">$y_{i+1} = y_i + h f(x_i, y_i)$</p>
        <p>El método de <strong>Euler Mejorado</strong> o de <strong>Heun</strong> mejora esta aproximación promediando la pendiente inicial y final:</p>
        <p style="text-align:center;">$y_{i+1} = y_i + \\frac{h}{2}[f(x_i, y_i) + f(x_{i+1}, y_{pred})]$</p>

      </div>
    `;
  }

  // Teoría según ejercicio
  function teoriaEjercicio(ejemplo) {
    const textos = {
      a: "En este ejercicio se estudia una ecuación diferencial separable: $y' = 2xy$, con solución exacta $y = e^{x^2 - 1}$. Describe un crecimiento exponencial acelerado.",
      b: "Aquí analizamos $y' = (x + y - 1)^2$, una ecuación no lineal sin solución cerrada, donde la pendiente siempre es positiva, reflejando crecimiento continuo.",
      c: "$y' = x + y^2$ es un caso de ecuación tipo Riccati. Su crecimiento depende tanto de x como de y, aumentando rápidamente conforme y crece.",
      e: "$y' = -t y + \\frac{4t}{y}$ combina términos de decrecimiento y compensación. La solución exacta es $y(t) = \\sqrt{4 - 3e^{-t^2}}$.",
      f: "$y' = y - x^2 + 1$ mezcla un término exponencial con otro parabólico. Su solución exacta es $(x+1)^2 - 0.5 e^x$.",
      g: "$y' = 3x^2$ es un ejemplo simple de crecimiento polinómico con solución $y = x^3 + 1$.",
      h: "Finalmente, $y' = y$ representa un crecimiento exponencial puro con solución $y = e^x$.",
    };
    return `<p>${textos[ejemplo] || ""}</p>`;
  }

  // Explicación paso a paso
  // Explicación paso a paso — versión ordenada y fluida
function explicarPaso(k1, k2, ypred, yN) {
  let html = `
  <div class="teoria-paso">
    <p>En este paso calculamos la pendiente inicial:</p>
    <p style="text-align:center;">$k_1 = ${fmt(k1)}$</p>
    <p>Esta pendiente indica la dirección de cambio de la función en el punto actual. 
    ${k1 > 0 ? "Como es positiva, la función crece." : "Al ser negativa, la función decrece."}</p>

    <p>A continuación, usamos el método de Euler simple para predecir el siguiente valor:</p>
    <p style="text-align:center;">$y_{pred} = ${fmt(ypred)}$</p>

    <p>Luego calculamos la pendiente final del intervalo:</p>
    <p style="text-align:center;">$k_2 = ${fmt(k2)}$</p>
    <p>${k2 > k1 ? "Como $k_2 > k_1$, la pendiente aumenta y el crecimiento se acelera." 
      : k2 < k1 ? "Como $k_2 < k_1$, el crecimiento se modera o tiende a estabilizarse."
      : "Las pendientes son similares, lo que indica un comportamiento casi lineal."}</p>

    <p>Finalmente, promediamos ambas pendientes para obtener un valor corregido y más realista:</p>
    <p style="text-align:center;">$y = ${fmt(yN)}$</p>
  </div>
  `;
  return html;
}

  // Conclusión final adaptada
  function conclusionGeneral(ejemplo) {
    const c = {
      a: "La función crece de forma exponencial. El método de Heun aproxima muy bien la solución exacta.",
      b: "La solución crece continuamente; Heun logra una buena estabilidad frente al error de Euler.",
      c: "La función presenta un crecimiento no lineal; Heun reduce el error acumulado por la curvatura.",
      e: "La ecuación combina crecimiento y amortiguamiento. Heun logra una excelente aproximación en todo el intervalo.",
      f: "La solución muestra una combinación de curvatura y crecimiento. Heun mantiene la precisión frente a Euler.",
      g: "El caso polinómico muestra error casi nulo; ambos métodos funcionan muy bien.",
      h: "En crecimiento exponencial, Heun capta mejor la pendiente creciente de la función.",
    };
    return `<div class="conclusion"><h4>📘 Conclusión general</h4><p>${c[ejemplo] || "El método de Heun mostró una buena estabilidad numérica y precisión general en la aproximación."}</p></div>`;
  }

  // Renderizar modal
  function renderPasoAPaso() {
    const fxStr = funcionInput.value.trim();
    const x0 = parseFloat(x0Input.value);
    const y0 = parseFloat(y0Input.value);
    const h = parseFloat(hInput.value);
    const xf = parseFloat(xfinalInput.value);
    const ejemplo = selectEjemplo.value || "";
    if (!fxStr || [x0, y0, h, xf].some((v) => !isFinite(v))) {
      cont.innerHTML = "<p>⚠️ Completá todos los campos antes de continuar.</p>";
      return;
    }

    const f = math.parse(fxStr).compile();
    const n = Math.max(1, Math.round((xf - x0) / h));
    const xs = Array.from({ length: n + 1 }, (_, i) => x0 + i * h);
    const yHeun = Array(n + 1).fill(0);
    yHeun[0] = y0;

    let html = teoriaGeneral() + teoriaEjercicio(ejemplo);
    html += `<h4>📈 Cálculo paso a paso</h4>`;

    for (let i = 0; i < n; i++) {
      const xi = xs[i];
      const yi = yHeun[i];
      const k1 = f.evaluate({ x: xi, y: yi });
      const ypred = yi + h * k1;
      const k2 = f.evaluate({ x: xi + h, y: ypred });
      const yN = yi + (h / 2) * (k1 + k2);
      yHeun[i + 1] = yN;

      html += `
      <details>
        <summary>Paso ${i} → ${i + 1} (x: ${fmt(xi)} → ${fmt(xi + h)})</summary>
        <p>$k_1 = f(${fmt(xi)}, ${fmt(yi)}) = ${fmt(k1)}$</p>
        <p>$y_{pred} = ${fmt(yi)} + ${fmt(h)}·${fmt(k1)} = ${fmt(ypred)}$</p>
        <p>$k_2 = f(${fmt(xi + h)}, ${fmt(ypred)}) = ${fmt(k2)}$</p>
        <p>$y = ${fmt(yi)} + \\frac{${fmt(h)}}{2}(${fmt(k1)} + ${fmt(k2)}) = ${fmt(yN)}$</p>
        ${explicarPaso(k1, k2, ypred, yN)}
      </details>`;
    }

    html += conclusionGeneral(ejemplo);
    cont.innerHTML = html;
    MathJax.typeset(); // Renderiza fórmulas al cargar
  }

  btnPaso.addEventListener("click", () => {
    renderPasoAPaso();
    open();
  });
})();
