const UNICONNECT_API = 'http://127.0.0.1:3000/api';
const BENEFITS_API = 'http://127.0.0.1:3004/api';

// Tabs navigation
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

function uniBadge(id) {
  const cls = id === 'UNI-A' ? 'uni-a' : id === 'UNI-B' ? 'uni-b' : 'uni-c';
  return `<span class="badge ${cls}">${id}</span>`;
}

function statusBadge(st) {
  const cls = st === 'ACTIVE' ? 'ok' : st === 'GRADUATED' ? 'warn' : 'bad';
  return `<span class="badge ${cls}">${st}</span>`;
}

// ==================== ETAPA 1 ====================
async function loadHealth() {
  const grid = document.getElementById('health-grid');
  try {
    const res = await fetch(`${UNICONNECT_API}/universities/health`);
    const data = await res.json();
    grid.innerHTML = data.sources
      .map(
        (s) => `
      <div class="health-card ${s.status === 'UP' ? 'up' : 'down'}">
        <div>
          <h4>${s.universityId} · ${s.universityName}</h4>
          <p>${s.status === 'UP' ? `${s.recordCount} registros · ${s.latencyMs} ms` : 'Servicio no disponible'}</p>
        </div>
        <span class="badge ${s.status === 'UP' ? 'ok' : 'bad'}">${s.status}</span>
      </div>`,
      )
      .join('');
  } catch {
    grid.innerHTML = `<div class="alert warn">No se pudo conectar con UniConnect Centralizador (${UNICONNECT_API}).</div>`;
  }
}

async function loadStudents() {
  const params = new URLSearchParams();
  const search = document.getElementById('f-search').value.trim();
  const uni = document.getElementById('f-uni').value;
  const status = document.getElementById('f-status').value;
  const minAvg = document.getElementById('f-min').value;

  if (search) params.set('search', search);
  if (uni) params.set('universityId', uni);
  if (status) params.set('status', status);
  if (minAvg) params.set('minAverage', minAvg);

  const tbody = document.getElementById('students-tbody');
  const summary = document.getElementById('records-summary');
  const banner = document.getElementById('degraded-banner');

  try {
    const res = await fetch(`${UNICONNECT_API}/universities/students?${params.toString()}`);
    const data = await res.json();

    if (!data.complete && data.unavailableUniversities?.length) {
      banner.classList.remove('hidden');
      banner.innerHTML = `⚠️ <strong>Degradación elegante activa (Promise.allSettled):</strong> No respondieron ${data.unavailableUniversities.join(', ')}. Se muestran los registros disponibles del resto de universidades.`;
    } else {
      banner.classList.add('hidden');
    }

    summary.textContent = `Mostrando ${data.totalRecords} de ${data.totalUnfiltered} registros consolidados (estado: ${data.complete ? 'COMPLETO' : 'PARCIAL'}).`;

    if (!data.records.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="muted">No se encontraron estudiantes con los filtros aplicados.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.records
      .map(
        (r) => `
      <tr>
        <td>${uniBadge(r.universityId)}</td>
        <td><code>${r.enrollmentId}</code></td>
        <td><strong>${r.document}</strong></td>
        <td>${r.fullName}</td>
        <td>${r.program}</td>
        <td>${r.semester ? `Sem. ${r.semester}` : `Año ${r.academicYear}`}</td>
        <td><strong>${r.average}</strong></td>
        <td>${statusBadge(r.status)}</td>
        <td>
          <button class="btn secondary sm" onclick="inspectDocument('${r.document}')">Historial</button>
        </td>
      </tr>`,
      )
      .join('');
  } catch (err) {
    summary.textContent = 'Error consultando UniConnect API';
    tbody.innerHTML = `<tr><td colspan="9" class="muted">Error de conexión con ${UNICONNECT_API}</td></tr>`;
  }
}

async function inspectDocument(doc) {
  const modal = document.getElementById('modal-backdrop');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');

  title.textContent = `Historial Consolidado — Documento ${doc}`;
  body.innerHTML = '<p class="muted">Consultando universidades A, B y C...</p>';
  modal.classList.remove('hidden');

  try {
    const res = await fetch(`${UNICONNECT_API}/universities/students/${encodeURIComponent(doc)}`);
    const data = await res.json();
    body.innerHTML = `
      <p style="margin-bottom:12px;">
        <strong>Total encontrados:</strong> ${data.totalRecords} registro(s) ·
        <strong>Consulta completa:</strong> ${data.complete ? 'Sí (3/3 universidades)' : `Parcial (caídas: ${data.unavailableUniversities.join(', ')})`}
      </p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Universidad</th><th>Matrícula</th><th>Nombre</th><th>Carrera</th><th>Promedio</th><th>Estado</th></tr>
          </thead>
          <tbody>
            ${data.records
              .map(
                (r) => `
              <tr>
                <td>${uniBadge(r.universityId)}</td>
                <td><code>${r.enrollmentId}</code></td>
                <td>${r.fullName}</td>
                <td>${r.program}</td>
                <td><strong>${r.average}</strong></td>
                <td>${statusBadge(r.status)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:14px;text-align:right;">
        <button class="btn primary" onclick="sendToBenefits('${doc}')">Evaluar Beca en Etapa 2 →</button>
      </div>
    `;
  } catch {
    body.innerHTML = '<p class="muted">Error al consultar detalle.</p>';
  }
}

function sendToBenefits(doc) {
  document.getElementById('modal-backdrop').classList.add('hidden');
  document.getElementById('b-doc').value = doc;
  document.querySelector('[data-tab="etapa2"]').click();
}

window.inspectDocument = inspectDocument;
window.sendToBenefits = sendToBenefits;

document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('modal-backdrop').classList.add('hidden');
});
document.getElementById('btn-refresh-e1').addEventListener('click', () => {
  loadHealth();
  loadStudents();
});
document.getElementById('btn-apply-filters').addEventListener('click', loadStudents);
document.getElementById('btn-clear-filters').addEventListener('click', () => {
  document.getElementById('f-search').value = '';
  document.getElementById('f-uni').value = '';
  document.getElementById('f-status').value = '';
  document.getElementById('f-min').value = '';
  loadStudents();
});
document.getElementById('f-search').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadStudents();
});
document.querySelectorAll('.chip[data-doc]').forEach((c) => {
  c.addEventListener('click', () => inspectDocument(c.dataset.doc));
});

// ==================== ETAPA 2 ====================
async function loadBenefitsCatalog() {
  const grid = document.getElementById('catalog-grid');
  const select = document.getElementById('b-code');
  try {
    const res = await fetch(`${BENEFITS_API}/benefits/catalog`);
    const catalog = await res.json();
    grid.innerHTML = catalog
      .map(
        (c) => `
      <div class="catalog-card">
        <h4>${c.name} (<code>${c.code}</code>)</h4>
        <p>${c.description}</p>
        <p class="req">📌 ${c.requirements}</p>
      </div>`,
      )
      .join('');
    select.innerHTML = catalog
      .map((c) => `<option value="${c.code}">${c.name} (${c.code})</option>`)
      .join('');
  } catch {
    grid.innerHTML = `<div class="alert warn">No se pudo conectar con Benefits API (${BENEFITS_API}).</div>`;
  }
}

async function loadApplicationsAndEvents() {
  const tbody = document.getElementById('applications-tbody');
  const feed = document.getElementById('observer-feed');
  try {
    const [appsRes, evRes] = await Promise.all([
      fetch(`${BENEFITS_API}/benefits/applications`),
      fetch(`${BENEFITS_API}/benefits/events`),
    ]);
    const apps = await appsRes.json();
    const events = await evRes.json();

    if (!apps.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="muted">Aún no hay solicitudes registradas. Evalúa una arriba.</td></tr>`;
    } else {
      tbody.innerHTML = apps
        .map(
          (a) => `
        <tr>
          <td><code>${a.id}</code></td>
          <td><strong>${a.document}</strong></td>
          <td>${a.studentName} (${uniBadge(a.universityId)})</td>
          <td>${a.benefitName}</td>
          <td>${a.studentAverage}</td>
          <td>${a.eligible ? '<span class="badge ok">APROBADO</span>' : '<span class="badge bad">NO ELEGIBLE</span>'}</td>
          <td><strong>${a.discountPercent}%</strong> (-Bs. ${a.discountAmount})</td>
          <td><strong>Bs. ${a.finalTuition}</strong></td>
        </tr>`,
        )
        .join('');
    }

    if (!events.length) {
      feed.innerHTML = `<p class="muted">Sin eventos registrados todavía.</p>`;
    } else {
      feed.innerHTML = events
        .map(
          (ev) => `
        <div class="obs-item ${ev.observer.includes('Audit') ? 'audit' : 'notif'}">
          <div class="obs-meta">${ev.observer} · ${new Date(ev.timestamp).toLocaleTimeString()} · ${ev.applicationId}</div>
          <div>${ev.message}</div>
        </div>`,
        )
        .join('');
    }
  } catch {
    tbody.innerHTML = `<tr><td colspan="8" class="muted">Error cargando historial desde ${BENEFITS_API}</td></tr>`;
  }
}

document.getElementById('btn-eval-benefit').addEventListener('click', async () => {
  const doc = document.getElementById('b-doc').value.trim();
  const benefitCode = document.getElementById('b-code').value;
  const baseTuition = Number(document.getElementById('b-tuition').value);
  const box = document.getElementById('benefit-result');
  box.classList.remove('hidden');
  box.innerHTML = '<p class="muted">Consultando UniConnect y ejecutando Strategy + Observers...</p>';

  try {
    const res = await fetch(`${BENEFITS_API}/benefits/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ document: doc, benefitCode, baseTuition }),
    });
    const data = await res.json();
    if (!res.ok) {
      box.innerHTML = `<span class="badge bad">ERROR ${res.status}</span> <p style="margin-top:6px;">${data.message || 'Error en evaluación'}</p>`;
      return;
    }
    const app = data.application;
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>${app.studentName} (${app.document})</strong>
        ${app.eligible ? '<span class="badge ok">ELEGIBLE · APROBADO</span>' : '<span class="badge bad">NO ELEGIBLE</span>'}
      </div>
      <p><strong>Perfil consolidado:</strong> ${app.universityId} · ${app.program} · Promedio ${app.studentAverage} · Estado ${app.studentStatus} (${data.academicProfile.enrollmentsCount} matrícula/s encontradas)</p>
      <p style="margin-top:6px;"><strong>Resultado Strategy (${app.benefitCode}):</strong> ${app.reason}</p>
      <p style="margin-top:6px;">Base: <strong>Bs. ${app.baseTuition}</strong> · Descuento: <strong>${app.discountPercent}% (Bs. ${app.discountAmount})</strong> · Total a pagar: <strong>Bs. ${app.finalTuition}</strong></p>
    `;
    loadApplicationsAndEvents();
  } catch {
    box.innerHTML = '<span class="badge bad">Error de conexión con Benefits API</span>';
  }
});

document.getElementById('btn-sim-all').addEventListener('click', async () => {
  const doc = document.getElementById('b-doc').value.trim();
  const baseTuition = Number(document.getElementById('b-tuition').value);
  const box = document.getElementById('benefit-result');
  box.classList.remove('hidden');
  box.innerHTML = '<p class="muted">Simulando las 4 estrategias...</p>';

  try {
    const res = await fetch(
      `${BENEFITS_API}/benefits/simulate/${encodeURIComponent(doc)}?baseTuition=${baseTuition}`,
    );
    const data = await res.json();
    if (!res.ok) {
      box.innerHTML = `<span class="badge bad">ERROR ${res.status}</span> <p style="margin-top:6px;">${data.message}</p>`;
      return;
    }
    box.innerHTML = `
      <p style="margin-bottom:8px;"><strong>Simulación completa para ${data.academicProfile.fullName}</strong> (Promedio ${data.academicProfile.bestAverage} · ${data.academicProfile.status}):</p>
      ${data.simulations
        .map(
          (s) => `
        <div style="padding:7px 0;border-top:1px solid #334155;">
          ${s.eligible ? '<span class="badge ok">✓ ' + s.discountPercent + '%</span>' : '<span class="badge bad">✕ 0%</span>'}
          <strong>${s.name}</strong> — Final: Bs. ${s.finalTuition} <br/>
          <span class="muted" style="font-size:0.8rem;">${s.reason}</span>
        </div>`,
        )
        .join('')}
    `;
  } catch {
    box.innerHTML = '<span class="badge bad">Error de conexión con Benefits API</span>';
  }
});

document.querySelectorAll('.b-doc').forEach((c) => {
  c.addEventListener('click', () => {
    document.getElementById('b-doc').value = c.dataset.bdoc;
  });
});
document.getElementById('btn-refresh-e2').addEventListener('click', () => {
  loadBenefitsCatalog();
  loadApplicationsAndEvents();
});

// Initial load
async function init() {
  await Promise.all([
    loadHealth(),
    loadStudents(),
    loadBenefitsCatalog(),
    loadApplicationsAndEvents(),
  ]);

  const urlParams = new URLSearchParams(window.location.search);
  const tab = urlParams.get('tab');
  if (tab) {
    const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
    if (btn) btn.click();
  }
  const inspectDoc = urlParams.get('inspect');
  if (inspectDoc) {
    inspectDocument(inspectDoc);
  }
  const autoSim = urlParams.get('simulate');
  if (autoSim) {
    document.getElementById('b-doc').value = autoSim;
    document.getElementById('btn-sim-all').click();
  }
}

init();
