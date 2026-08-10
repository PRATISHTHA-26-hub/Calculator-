// Scientific Calculator script
(() => {
  const display = document.getElementById('display');
  const historyEl = document.getElementById('history');
  const degToggle = document.getElementById('degToggle');

  // degree mode flag
  let degMode = false;
  degToggle.addEventListener('change', () => degMode = degToggle.checked);

  // Buttons
  document.querySelectorAll('.buttons .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-value');
      const action = btn.getAttribute('data-action');
      if (action) handleAction(action);
      else if (v !== null) appendToExpression(v);
    });
  });

  // Append value to display expression
  function appendToExpression(text) {
    // insert without removing last if a parenthesis or digit
    // normalize special symbols for UI (we keep them here; evaluation will map them)
    display.value = (display.value || '') + text;
  }

  // Actions (clear, back, equals, factorial, percent)
  function handleAction(action) {
    switch (action) {
      case 'clear':
        display.value = '';
        historyEl.textContent = '';
        break;
      case 'back':
        display.value = (display.value || '').slice(0, -1);
        break;
      case 'equals':
        evaluateAndShow();
        break;
      case 'factorial':
        applyFactorial();
        break;
      case 'percent':
        applyPercent();
        break;
    }
  }

  // Compute factorial of the current evaluated value (rounded to integer if close)
  function applyFactorial(){
    if (!display.value) return;
    const val = safeEvaluate(display.value);
    if (val == null) return;
    if (val < 0 || !Number.isFinite(val)) { display.value = 'Error'; return; }
    const n = Math.round(val);
    if (Math.abs(val - n) > 1e-9) { display.value = 'Error'; return; }
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    display.value = formatResult(res);
    historyEl.textContent = `${n}! = ${display.value}`;
  }

  function applyPercent(){
    if (!display.value) return;
    const val = safeEvaluate(display.value);
    if (val == null) return;
    const res = val / 100;
    display.value = formatResult(res);
    historyEl.textContent = `${val}% = ${display.value}`;
  }

  // Evaluate button
  function evaluateAndShow(){
    if (!display.value) return;
    const input = display.value;
    const result = safeEvaluate(input);
    if (result == null) {
      display.value = 'Error';
      historyEl.textContent = input + ' = Error';
    } else {
      historyEl.textContent = input + ' =';
      display.value = formatResult(result);
    }
  }

  // Format result to avoid long floats
  function formatResult(x){
    if (!Number.isFinite(x)) return 'Infinity';
    // show up to 12 significant digits
    const s = Number.isInteger(x) ? x.toString() : parseFloat(x.toPrecision(12)).toString();
    return s;
  }

  // Provide safe evaluation environment
  // Define friendly functions available inside expression:
  // sin, cos, tan (respect degMode), ln (natural log), log (base 10), sqrt
  window.sin = function(x){ x = Number(x); return degMode ? Math.sin(x * Math.PI / 180) : Math.sin(x); };
  window.cos = function(x){ x = Number(x); return degMode ? Math.cos(x * Math.PI / 180) : Math.cos(x); };
  window.tan = function(x){ x = Number(x); return degMode ? Math.tan(x * Math.PI / 180) : Math.tan(x); };
  window.ln = function(x){ return Math.log(Number(x)); };
  window.log = function(x){ return Math.log10 ? Math.log10(Number(x)) : Math.log(Number(x)) / Math.LN10; };
  window.sqrt = function(x){ return Math.sqrt(Number(x)); };
  window.PI = Math.PI;
  window.E = Math.E;

  // Evaluate expression string safely by mapping UI tokens to JS expressions
  function safeEvaluate(raw) {
    try {
      // Clean common characters
      let expr = String(raw)
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'PI')
        // allow ^ as exponent operator - convert to **
        .replace(/\^/g, '**')
        // allow repeated operators cleanup
        .replace(/--/g, '+0+');

      // Disallow any characters except a safe set (numbers, operators, letters for function names, parentheses, commas, decimal)
      // After replacement, ensure we only have allowed characters
      if (!/^[0-9+\-*/%^().,eEPIa-zA-Z_\s*]+$/.test(expr)) {
        return null;
      }

      // Use Function constructor to evaluate in our context where helper functions (sin,cos,...) exist.
      // We return the value of the parenthesized expression.
      const result = Function('"use strict"; return (' + expr + ')').call(window);
      if (typeof result === 'number' && !Number.isNaN(result)) return result;
      return result;
    } catch (err) {
      return null;
    }
  }

  // Keyboard support
  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if ((k >= '0' && k <= '9') || '()+-*/.^'.includes(k) || k === '.') {
      appendToExpression(k);
      ev.preventDefault();
      return;
    }
    if (k === 'Enter') { evaluateAndShow(); ev.preventDefault(); }
    if (k === 'Backspace') { handleAction('back'); ev.preventDefault(); }
    if (k === 'Escape') { handleAction('clear'); ev.preventDefault(); }
    // support letters for functions: s for sin etc if convenient (not required)
  });

  // Expose a convenience for demo to prefill something (optional)
  // display.value = "2+2";
})();
