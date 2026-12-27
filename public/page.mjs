import { plusValue } from './plus.mjs';

const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// The runner does one lap of the lane you pick, then waits for you.
const PACE = {
  3: 'A pace where you can talk the whole way. Nobody is left behind.',
  5: 'A little faster and a little longer. Nobody is left behind here either.',
};
const runner = document.querySelector('.runner');
let lap;
function pickPace(km, move = true) {
  $('pace').textContent = PACE[km];
  const lanes = [...document.querySelectorAll('.lane')];
  lanes.forEach(lane => lane.classList.toggle('on', lane.dataset.km === km));
  const lane = lanes.find(l => l.dataset.km === km), length = lane.getTotalLength();
  const place = t => { const { x, y } = lane.getPointAtLength(length * t); runner.setAttribute('transform', `translate(${x} ${y})`); };
  cancelAnimationFrame(lap);
  place(0);
  if (!move || still.matches) return;
  const time = km === '3' ? 2600 : 2900, start = performance.now();
  const step = now => {
    const t = Math.min((now - start) / time, 1);
    place((t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) % 1);
    if (t < 1) lap = requestAnimationFrame(step);
  };
  lap = requestAnimationFrame(step);
}
document.querySelectorAll('[name=km]').forEach(i => i.addEventListener('change', () => pickPace(i.value)));
pickPace(document.querySelector('[name=km]:checked').value, false);

// A short rally on the court you pick. Beginners get a slow one.
const COURT = {
  1: ['For complete beginners. It starts with the basics.', 760],
  2: ['For people who can already return the ball.', 560],
  3: ['For confident players.', 380],
};
const SPOTS = [[52, 30], [150, 68], [58, 74], [146, 34], [62, 52]];
let rally;
function pickCourt(input, move = true) {
  const [text, beat] = COURT[input.value];
  $('court').textContent = `Court ${input.value}`;
  $('court-text').textContent = text;
  rally?.cancel();
  const ball = input.parentElement.querySelector('.ball'), at = ([x, y], s = 1) => `translate(${x}px, ${y}px) scale(${s})`;
  ball.style.transform = at(SPOTS.at(-1));
  if (!move || still.matches) return;
  const frames = SPOTS.flatMap((p, i) => {
    const next = SPOTS[i + 1];
    return next ? [{ transform: at(p) }, { transform: at([(p[0] + next[0]) / 2, (p[1] + next[1]) / 2], 1.7) }] : [{ transform: at(p) }];
  });
  rally = ball.animate(frames, { duration: beat * (SPOTS.length - 1), easing: 'linear' });
}
document.querySelectorAll('[name=court]').forEach(i => i.addEventListener('change', () => pickCourt(i)));
pickCourt(document.querySelector('[name=court]:checked'), false);

// The calculator runs the same function as the assistant's check_plus_value tool.
const money = n => `€${Math.abs(n).toFixed(2)}`;
const signed = n => `${n < 0 ? '−' : '+'}${money(n)}`;
const numbers = () => ({ paidEventsPerMonth: +$('events').value, averagePriceEur: +$('price').value, clothingPerYearEur: +$('clothes').value });
function calculate() {
  const n = numbers(), r = plusValue(n), net = r.netWithYearlyPlanEur;
  $('events-out').value = n.paidEventsPerMonth;
  $('price-out').value = `€${n.averagePriceEur}`;
  $('clothes-out').value = `€${n.clothingPerYearEur}`;
  document.querySelectorAll('#calc input').forEach(i => i.style.setProperty('--fill', `${(i.value - i.min) / (i.max - i.min) * 100}%`));
  const answer = net < 0 ? 'Stay on the free RODEO ID.' : net < 20 ? 'It is a close call.' : 'Yes, it pays off.';
  if ($('answer').textContent !== answer) $('answer').textContent = answer;
  $('why').textContent = net < 0
    ? `You would save ${money(r.savedPerYearEur)} a year, less than the €79 yearly plan costs.`
    : `You would save ${money(r.savedPerYearEur)} a year and pay €79 for the yearly plan.`;
  $('saved').textContent = money(r.savedPerYearEur);
  $('yearly').textContent = signed(net);
  $('monthly').textContent = signed(r.netWithMonthlyPlanEur);
}
$('calc').addEventListener('input', calculate);
$('calc').addEventListener('submit', e => e.preventDefault());
calculate();

// Calls the MCP server directly, so the tools can be checked without any AI.
let request = 0;
document.querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', async () => {
  const id = ++request, name = button.dataset.tool;
  const args = button.dataset.args ? JSON.parse(button.dataset.args) : numbers();
  document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  $('call').textContent = `${name}(${Object.keys(args).length ? JSON.stringify(args) : ''})`;
  $('out').textContent = 'Asking the server…';
  let text;
  try {
    const response = await fetch('/api/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } }),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const body = await response.text();
    const message = JSON.parse(body.split('\n').find(l => l.startsWith('data:'))?.slice(5) ?? body);
    text = JSON.stringify(JSON.parse(message.result.content[0].text), null, 2);
  } catch (error) {
    text = `The server did not answer (${error.message}). Choose the question again to retry.`;
  }
  if (id !== request) return;
  $('out').textContent = text;
  $('out').scrollTop = 0;
}));
