const UNICONNECT_API = 'http://127.0.0.1:3000/api';
const BENEFITS_API = 'http://127.0.0.1:3004/api';

// Navegación por pestañas laterales
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

const UNI_LOGOS = {
  UAGRM: 'logos/uagrm.svg',
  UCB: 'logos/ucb.svg',
  UPDS: 'logos/upds.png',
};

function uniLogo(id, cls = 'uni-logo') {
  const src = UNI_LOGOS[id];
  return src ? `<img class="${cls}" src="${src}" alt="Logo ${id}" />` : '';
}

function uniCell(id) {
  return `<span class="uni-badge">${uniLogo(id, 'uni-logo')}<span>${id}</span></span>`;
}

function statusPill(st) {
  if (st === 'ACTIVE') return '<span class="state-pill state-ok">Activo</span>';
  if (st === 'GRADUATED') return '<span class="state-pill state-warn">Graduado</span>';
  return '<span class="state-pill state-bad">Inactivo</span>';
}

// ==================== ETAPA 1 ====================
async function loadHealth() {
  const strip = document.getElementById('health-strip');
  const sideNodes = document.getElementById('sidebar-nodes');

  try {
    const res = await fetch(`${UNICONNECT_API}/universities/health`);
    const data = await res.json();
    const totalCount = data.sources.reduce((acc, s) => acc + s.recordCount, 0);

    strip.innerHTML = `
      <div class="kpi-cell">
        <div class="kpi-label"><span>Registros consolidados</span><span>${data.activeUniversities}/${data.totalUniversities} activas</span></div>
        <div class="kpi-value">${totalCount}</div>
        <div class="kpi-sub">Estado global: ${data.status}</div>
      </div>
      ${data.sources
        .map(
          (s) => `
        <div class="kpi-cell">
          <div class="kpi-label">
            <span class="kpi-title-wrap">${uniLogo(s.universityId, 'uni-logo-lg')}<span>${s.universityId}</span></span>
            <span><span class="dot ${s.status === 'UP' ? 'dot-up' : 'dot-down'}"></span> ${s.status}</span>
          </div>
          <div class="kpi-value">${s.recordCount}</div>
          <div class="kpi-sub">${s.status === 'UP' ? `${s.universityName.split('(')[1]?.replace(')', '') || ''} · ${s.latencyMs} ms` : 'Sin respuesta'}</div>
        </div>`,
        )
        .join('')}
    `;

    sideNodes.innerHTML = data.sources
      .map(
        (s) => `
      <div class="node-row">
        <span class="node-left">${uniLogo(s.universityId, 'uni-logo-sm')}<span>${s.universityId}</span></span>
        <span class="muted">${s.status === 'UP' ? `${s.latencyMs} ms` : 'OFF'}</span>
      </div>`,
      )
      .join('');
  } catch {
    strip.innerHTML = `<div class="kpi-cell" style="grid-column:1/-1;">No se pudo conectar con UniConnect API (${UNICONNECT_API}).</div>`;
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
      banner.innerHTML = `<strong>Respuesta parcial (Promise.allSettled):</strong> No respondieron ${data.unavailableUniversities.join(', ')}. Se muestran los registros disponibles del resto de fuentes.`;
    } else {
      banner.classList.add('hidden');
    }

    summary.textContent = `Mostrando ${data.totalRecords} de ${data.totalUnfiltered} registros (${data.complete ? 'consulta completa' : 'consulta parcial'}).`;

    if (!data.records.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="muted">No se encontraron estudiantes con los filtros indicados.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.records
      .map(
        (r) => `
      <tr>
        <td>${uniCell(r.universityId)}</td>
        <td class="mono">${r.enrollmentId}</td>
        <td><strong>${r.document}</strong></td>
        <td>${r.fullName}</td>
        <td>${r.program}</td>
        <td>${r.semester ? `Semestre ${r.semester}` : `Año ${r.academicYear}`}</td>
        <td class="num"><strong>${r.average}</strong></td>
        <td>${statusPill(r.status)}</td>
        <td class="num">
          <button class="btn btn-outline btn-xs" onclick="inspectDocument('${r.document}')">Ver historial</button>
        </td>
      </tr>`,
      )
      .join('');
  } catch {
    summary.textContent = 'Error de conexión con el centralizador.';
    tbody.innerHTML = `<tr><td colspan="9" class="muted">No se pudo consultar ${UNICONNECT_API}.</td></tr>`;
  }
}

async function inspectDocument(doc) {
  const modal = document.getElementById('modal-backdrop');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');

  title.textContent = `Historial académico consolidado — ${doc}`;
  body.innerHTML = '<p class="muted">Consultando universidades A, B y C...</p>';
  modal.classList.remove('hidden');

  try {
    const res = await fetch(`${UNICONNECT_API}/universities/students/${encodeURIComponent(doc)}`);
    const data = await res.json();
    body.innerHTML = `
      <p class="small-desc">
        <strong>${data.totalRecords}</strong> registro(s) encontrado(s) ·
        Cobertura: <strong>${data.complete ? 'Completa (3/3 universidades)' : `Parcial (sin respuesta: ${data.unavailableUniversities.join(', ')})`}</strong>
      </p>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:6px;">
        <table>
          <thead>
            <tr><th>Fuente</th><th>Matrícula</th><th>Estudiante</th><th>Carrera</th><th class="num">Promedio</th><th>Estado</th></tr>
          </thead>
          <tbody>
            ${data.records
              .map(
                (r) => `
              <tr>
                <td>${uniCell(r.universityId)}</td>
                <td class="mono">${r.enrollmentId}</td>
                <td>${r.fullName}</td>
                <td>${r.program}</td>
                <td class="num"><strong>${r.average}</strong></td>
                <td>${statusPill(r.status)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-primary" onclick="sendToBenefits('${doc}')">Evaluar beneficio para este documento</button>
      </div>
    `;
  } catch {
    body.innerHTML = '<p class="muted">Error al consultar el historial.</p>';
  }
}

function sendToBenefits(doc) {
  document.getElementById('modal-backdrop').classList.add('hidden');
  document.getElementById('b-doc').value = doc;
  document.querySelector('.nav-item[data-tab="etapa2"]').click();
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
document.querySelectorAll('.text-link[data-doc]').forEach((c) => {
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
      <div class="strategy-card">
        <div class="strategy-code">${c.code}</div>
        <h3>${c.name}</h3>
        <p>${c.requirements}</p>
      </div>`,
      )
      .join('');
    select.innerHTML = catalog
      .map((c) => `<option value="${c.code}">${c.name} (${c.code})</option>`)
      .join('');
  } catch {
    grid.innerHTML = `<div class="notice notice-warn" style="grid-column:1/-1;">No se pudo conectar con Benefits API (${BENEFITS_API}).</div>`;
  }
}

async function loadApplicationsAndEvents() {
  const tbody = document.getElementById('applications-tbody');
  const feed = document.getElementById('observer-feed');
  const countEl = document.getElementById('apps-count');

  try {
    const [appsRes, evRes] = await Promise.all([
      fetch(`${BENEFITS_API}/benefits/applications`),
      fetch(`${BENEFITS_API}/benefits/events`),
    ]);
    const apps = await appsRes.json();
    const events = await evRes.json();

    countEl.textContent = `${apps.length} registro(s)`;

    if (!apps.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="muted">Aún no existen solicitudes registradas.</td></tr>`;
    } else {
      tbody.innerHTML = apps
        .map(
          (a) => `
        <tr>
          <td class="mono">${a.id}</td>
          <td><strong>${a.document}</strong></td>
          <td>${a.studentName} <span class="src-tag">${uniLogo(a.universityId, 'uni-logo-sm')}${a.universityId}</span></td>
          <td>${a.benefitName}</td>
          <td class="num">${a.studentAverage}</td>
          <td>${a.eligible ? '<span class="state-pill state-ok">Aprobado</span>' : '<span class="state-pill state-bad">Rechazado</span>'}</td>
          <td class="num"><strong>${a.discountPercent}%</strong> (-Bs. ${a.discountAmount})</td>
          <td class="num"><strong>Bs. ${a.finalTuition}</strong></td>
          <td class="num"><button class="btn btn-outline btn-xs" onclick="deleteApplication('${a.id}')">Eliminar</button></td>
        </tr>`,
        )
        .join('');
    }

    if (!events.length) {
      feed.innerHTML = `<p class="muted">Sin eventos registrados en esta sesión.</p>`;
    } else {
      feed.innerHTML = events
        .map(
          (ev) => `
        <div class="event-row ${ev.observer.includes('Notification') ? 'notif' : ''}">
          <div class="event-meta">${ev.observer} · ${new Date(ev.timestamp).toLocaleTimeString()} · ${ev.applicationId}</div>
          <div>${ev.message}</div>
        </div>`,
        )
        .join('');
    }
  } catch {
    tbody.innerHTML = `<tr><td colspan="8" class="muted">Error consultando historial en ${BENEFITS_API}.</td></tr>`;
  }
}

async function deleteApplication(id) {
  try {
    await fetch(`${BENEFITS_API}/benefits/applications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    loadApplicationsAndEvents();
  } catch {
    // ignore
  }
}
window.deleteApplication = deleteApplication;

document.getElementById('btn-eval-benefit').addEventListener('click', async () => {
  const btn = document.getElementById('btn-eval-benefit');
  if (btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'Evaluando...';

  const doc = document.getElementById('b-doc').value.trim();
  const benefitCode = document.getElementById('b-code').value;
  const baseTuition = Number(document.getElementById('b-tuition').value);
  const box = document.getElementById('benefit-result');
  box.classList.remove('hidden');
  box.innerHTML = '<p class="muted">Consultando UniConnect y ejecutando evaluación...</p>';

  try {
    const res = await fetch(`${BENEFITS_API}/benefits/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ document: doc, benefitCode, baseTuition }),
    });
    const data = await res.json();
    if (!res.ok) {
      box.innerHTML = `<span class="state-pill state-bad">${res.status === 409 ? 'Solicitud duplicada' : 'Error ' + res.status}</span> <p style="margin-top:6px;">${data.message || 'Error en evaluación'}</p>`;
      return;
    }
    const app = data.application;
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong>${app.studentName} (${app.document})</strong>
        ${app.eligible ? '<span class="state-pill state-ok">Aprobado</span>' : '<span class="state-pill state-bad">No elegible</span>'}
      </div>
      <div class="small-desc" style="margin-bottom:6px;">${app.universityId} · ${app.program} · Promedio ${app.studentAverage} · Estado ${app.studentStatus}</div>
      <div>${app.reason}</div>
      <div style="margin-top:6px;">Base: <strong>Bs. ${app.baseTuition}</strong> · Descuento: <strong>${app.discountPercent}% (Bs. ${app.discountAmount})</strong> · Final: <strong>Bs. ${app.finalTuition}</strong></div>
    `;
    loadApplicationsAndEvents();
  } catch {
    box.innerHTML = '<span class="state-pill state-bad">Error de conexión con Benefits API</span>';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Evaluar y registrar';
  }
});

document.getElementById('btn-sim-all').addEventListener('click', async () => {
  const doc = document.getElementById('b-doc').value.trim();
  const baseTuition = Number(document.getElementById('b-tuition').value);
  const box = document.getElementById('benefit-result');
  box.classList.remove('hidden');
  box.innerHTML = '<p class="muted">Simulando estrategias disponibles...</p>';

  try {
    const res = await fetch(
      `${BENEFITS_API}/benefits/simulate/${encodeURIComponent(doc)}?baseTuition=${baseTuition}`,
    );
    const data = await res.json();
    if (!res.ok) {
      box.innerHTML = `<span class="state-pill state-bad">Error ${res.status}</span> <p style="margin-top:6px;">${data.message}</p>`;
      return;
    }
    box.innerHTML = `
      <div><strong>${data.academicProfile.fullName}</strong> (${data.academicProfile.document}) · Promedio ${data.academicProfile.bestAverage} · ${data.academicProfile.status}</div>
      ${data.simulations
        .map(
          (s) => `
        <div class="sim-row">
          <div>
            <strong>${s.name}</strong>
            <div class="muted" style="font-size:12px;">${s.reason}</div>
          </div>
          <div class="num" style="white-space:nowrap;">
            ${s.eligible ? `<span class="state-pill state-ok">${s.discountPercent}% · Bs. ${s.finalTuition}</span>` : '<span class="state-pill state-bad">No aplica</span>'}
          </div>
        </div>`,
        )
        .join('')}
    `;
  } catch {
    box.innerHTML = '<span class="state-pill state-bad">Error de conexión con Benefits API</span>';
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

// Carga inicial + soporte opcional por parámetros de URL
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
    const btn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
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
