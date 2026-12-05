// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.

// 13단계: 로그인 사용자·기기·세션 표시
const DEVICE_LABELS = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
const SESSION_LABELS = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
const MODE_LABELS = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };
const GOOD = new Set(['compliant', 'active']);

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}

// 목록에 없는 상태값은 정상으로 보이지 않게 확인 불가로 표시한다. 색과 함께 글자와 원래 값을 보여 준다.
function statusLine(name, labels, value) {
  const code = Object.hasOwn(labels, value) ? value : 'unknown';
  const kind = GOOD.has(code) ? 'ok' : code === 'unknown' ? 'empty' : 'error';
  const line = node('p', `${name}: ${labels[code]} (${String(value ?? 'unknown')})`, `state state-${kind}`);
  line.dataset.state = code;
  return line;
}

// 매번 새 요소를 만들어 돌려주므로 다시 불러오면 이전 표시가 통째로 교체되고, 오류일 때 이전 사용자 값은 남지 않는다.
function section(title, resource, renderOk) {
  const box = node('section');
  box.append(node('h3', title));
  const status = resource?.status;
  if (resource?.mode != null && resource.mode !== 'connected') {
    box.append(node('p', `연결 모드: ${MODE_LABELS[resource.mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  }
  if (status === 'loading') box.append(node('p', '불러오는 중…', 'state state-loading'));
  else if (status === 'error') {
    const prefix = resource.error?.code === 'CONTRACT_MISMATCH' ? '확인 불가' : '연결 실패';
    const line = node('p', `${prefix}: ${resource.error?.message ?? '서버 메시지 없음'}`, 'state state-error');
    line.setAttribute('role', 'alert');
    box.append(line);
  } else if (status === 'ok') box.append(...renderOk(resource.data));
  else box.append(node('p', '확인 불가: 알 수 없는 상태입니다.', 'state state-empty'));
  return box;
}

function renderIdentity({ me, devices, sessions } = {}) {
  const root = node('div', null, 'student-identity');
  root.append(
    section('내 계정과 현재 접속', me, (data) => [
      node('p', `사용자: ${data?.user?.label ?? '확인 불가'} (ID: ${data?.user?.id ?? '확인 불가'})`),
      node('p', `현재 기기: ${data?.device?.label ?? '확인 불가'} (ID: ${data?.device?.id ?? '확인 불가'})`),
      statusLine('기기 보안 상태', DEVICE_LABELS, data?.device?.status),
      node('p', `현재 세션 ID: ${data?.session?.id ?? '확인 불가'}`),
      statusLine('세션 상태', SESSION_LABELS, data?.session?.status),
    ]),
    section('내 기기 목록', devices, (list) => {
      if (!Array.isArray(list) || list.length === 0) return [node('p', '등록된 기기가 없습니다.', 'state state-empty')];
      const items = node('ul');
      for (const device of list) {
        const item = node('li');
        item.append(node('p', `${device?.label ?? '이름 확인 불가'} (ID: ${device?.id ?? '확인 불가'})`), statusLine('보안 상태', DEVICE_LABELS, device?.status));
        items.append(item);
      }
      return [items];
    }),
    section('내 세션 목록', sessions, (list) => {
      if (!Array.isArray(list) || list.length === 0) return [node('p', '세션이 없습니다.', 'state state-empty')];
      const items = node('ul');
      for (const session of list) {
        const item = node('li');
        item.append(statusLine(`세션 ${session?.id ?? 'ID 확인 불가'}`, SESSION_LABELS, session?.status));
        items.append(item);
      }
      return [items];
    }),
  );
  return root;
}

// 14단계: 업무 앱 접근 요청 결과 표시
const DECISIONS = {
  allow: { label: '접근 허용', kind: 'ok', note: '정책상 접근 허용 판정이며 실제 앱 접속 성공을 보장하지 않습니다.' },
  deny: { label: '접근 거부', kind: 'error', note: '정책에 따라 이 앱에 대한 접근이 거부되었습니다.' },
  challenge: { label: '추가 인증 또는 확인 필요', kind: 'error', note: '추가 확인이 필요합니다. 이 앱은 추가 인증 절차를 대신 수행하지 않습니다.' },
  unknown: { label: '판정 확인 불가', kind: 'empty', note: '허용되지 않음: 판정을 확인할 수 없으므로 접근 허용으로 간주하지 않습니다.' },
};

function renderDecision({ status, mode, data, error, appId } = {}) {
  const root = node('div', null, 'student-decision');
  root.dataset.status = String(status ?? 'unknown');
  if (mode != null && mode !== 'connected') root.append(node('p', `연결 모드: ${MODE_LABELS[mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  if (status === 'idle') root.append(node('p', '앱을 골라 접속을 요청하세요.', 'state state-empty'));
  else if (status === 'loading') root.append(node('p', `판정 확인 중… (대상 앱: ${appId ?? '확인 불가'})`, 'state state-loading'));
  else if (status === 'error') {
    const line = node('p', `요청 실패: ${error?.message ?? '서버 메시지 없음'}`, 'state state-error');
    line.setAttribute('role', 'alert');
    root.append(line, node('p', `대상 앱: ${appId ?? '확인 불가'}`), node('p', '서버의 판정을 받지 못했습니다. 이 결과는 접근 거부 판정이 아니며 접근 허용도 아닙니다.'));
  } else if (status === 'ok') {
    // 네 값이 아니면 원래 값과 상관없이 unknown으로 보고, 허용으로 보이지 않게 한다.
    const code = Object.hasOwn(DECISIONS, data?.decision) ? data.decision : 'unknown';
    const decision = DECISIONS[code];
    root.dataset.decision = code;
    root.append(
      node('p', `대상 앱: ${data?.appId ?? appId ?? '확인 불가'}`),
      node('p', `판정: ${decision.label}(${code})`, `state state-${decision.kind}`),
      node('p', decision.note),
      node('p', `판정 이유: ${data?.reason || '서버가 이유를 보내지 않았습니다.'}`),
      node('p', `판정 시각: ${data?.checkedAt ?? '확인 불가'}`),
    );
  } else root.append(node('p', '확인 불가: 알 수 없는 요청 상태입니다. 접근 허용으로 간주하지 않습니다.', 'state state-empty'));
  return root;
}

// 15단계: 접속 기록·XDR 경보 목록과 상세 보기
const KIND_LABELS = { access: '접속 기록', xdr: 'XDR 경보' };
const ACCESS_LABELS = { allowed: '접속 허용', denied: '접속 거부', unknown: '확인 불가' };
const NO_APP = ''; // appId가 없는 옛 기록을 고르는 필터 값

function labelOf(labels, value) {
  const code = Object.hasOwn(labels, value) ? value : 'unknown';
  return `${labels[code] ?? '확인 불가'}(${String(value ?? 'unknown')})`;
}

// 상세의 상태 한 줄: "확인 불가(unknown)"처럼 한국어 뜻과 원래 값을 붙여 쓰고 색으로도 구분한다.
function stateLine(name, labels, value, good) {
  const code = Object.hasOwn(labels, value) ? value : 'unknown';
  const line = node('p', `${name}: ${labelOf(labels, value)}`, `state state-${code === good ? 'ok' : code === 'unknown' ? 'empty' : 'error'}`);
  line.dataset.state = code;
  return line;
}

function koreanTime(at) {
  const time = Date.parse(at);
  return Number.isNaN(time) ? '시각 확인 불가' : new Date(time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

function filterSelect(name, values, describe) {
  const label = node('label', `${name} `);
  const select = node('select');
  const all = node('option', '전체');
  all.value = 'all';
  select.append(all);
  for (const value of values) {
    const option = node('option', describe(value));
    option.value = value;
    select.append(option);
  }
  label.append(select);
  return { label, select };
}

function textRows(title, rows) {
  const box = node('div');
  box.append(node('h4', title));
  if (!Array.isArray(rows) || rows.length === 0) {
    box.append(node('p', `${title} 없음`));
    return box;
  }
  const list = node('ul');
  for (const row of rows) list.append(node('li', `${row?.id ?? 'ID 확인 불가'}: ${row?.text ?? ''}`));
  box.append(list);
  return box;
}

function eventDetail(event) {
  const detail = node('section', null, 'student-event-detail');
  detail.dataset.studentEventDetail = event.id;
  detail.append(
    node('h4', `${event.id} 상세`),
    node('p', `사건 ID: ${event.id}`),
    node('p', `업무 앱: ${event.appId ?? '앱 확인 불가(appId 없음)'}`),
    textRows('근거(evidence)', event.evidence),
    textRows('규칙(rules)', event.rules),
    node('h4', '상태(state)'),
    stateLine('접속 상태(access)', ACCESS_LABELS, event.state?.access, 'allowed'),
    stateLine('세션 상태(session)', SESSION_LABELS, event.state?.session, 'active'),
    stateLine('기기 상태(device)', DEVICE_LABELS, event.state?.device, 'compliant'),
  );
  // 16단계: 연결되지 않은 조치가 넘어온 경우에만 요청을 보내지 않는 비활성 안내 버튼을 둔다. 빈 배열이면 아무것도 만들지 않는다.
  const actions = Array.isArray(event.supportedActions) ? event.supportedActions : [];
  if (actions.length > 0) {
    detail.append(node('h4', '조치'), node('p', '아직 지원하지 않는 조치입니다. 조치 실행 연결은 준비 중이며, 버튼을 눌러도 요청을 보내지 않습니다.'));
    for (const action of actions) {
      const button = node('button', `${action} 미지원`);
      button.type = 'button';
      button.disabled = true;
      detail.append(button);
    }
  }
  return detail;
}

function renderEvents({ status, mode, data, error } = {}) {
  const root = node('div', null, 'student-events');
  if (mode != null && mode !== 'connected') root.append(node('p', `연결 모드: ${MODE_LABELS[mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  root.append(node('p', '조회 범위: 본인의 최근 기록(최대 40건)과 서버에 저장된 XDR 경보입니다. 전체 직원 이력이나 실시간 탐지가 아닙니다.'));
  if (status === 'loading') {
    root.append(node('p', '불러오는 중…', 'state state-loading'));
    return root;
  }
  if (status === 'error') {
    const text = error?.code === 'CONTRACT_MISMATCH'
      ? `확인 불가: 기록 형식을 확인할 수 없어 목록을 표시하지 않습니다. ${error?.message ?? ''}`
      : `기록을 불러오지 못했습니다: ${error?.message ?? '서버 메시지 없음'}`;
    const line = node('p', text, 'state state-error');
    line.setAttribute('role', 'alert');
    root.append(line);
    return root;
  }
  if (status !== 'ok' || !Array.isArray(data)) {
    root.append(node('p', '확인 불가: 알 수 없는 상태입니다.', 'state state-empty'));
    return root;
  }
  if (data.length === 0) {
    root.append(node('p', '표시할 기록이 없습니다.', 'state state-empty'));
    return root;
  }

  // 원본 배열은 바꾸지 않고 복사본을 최신순으로 정렬한다.
  const events = [...data].sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
  const unique = (pick) => [...new Set(events.map(pick))];
  const kind = filterSelect('기록 종류', unique((e) => e.kind), (v) => labelOf(KIND_LABELS, v));
  const app = filterSelect('업무 앱', unique((e) => e.appId ?? NO_APP), (v) => (v === NO_APP ? '앱 확인 불가(appId 없음)' : v));
  const access = filterSelect('접속 상태', unique((e) => e.state?.access), (v) => labelOf(ACCESS_LABELS, v));
  const filters = node('div', null, 'student-event-filters');
  // CSP가 style 속성 문자열은 막지만 DOM의 style 속성 설정은 허용한다.
  Object.assign(filters.style, { display: 'flex', flexWrap: 'wrap', gap: '8px 16px' });
  filters.append(kind.label, app.label, access.label);
  const count = node('p');
  count.setAttribute('aria-live', 'polite');
  const list = node('ul');
  const detailArea = node('div');

  function draw() {
    const shown = events.filter((e) => (kind.select.value === 'all' || e.kind === kind.select.value)
      && (app.select.value === 'all' || (e.appId ?? NO_APP) === app.select.value)
      && (access.select.value === 'all' || e.state?.access === access.select.value));
    count.textContent = `표시 ${shown.length}건 / 받은 기록 ${events.length}건`;
    list.replaceChildren();
    detailArea.replaceChildren();
    if (shown.length === 0) list.append(node('li', '필터 조건에 맞는 기록이 없습니다.'));
    for (const event of shown) {
      const row = node('li');
      row.dataset.studentEventId = event.id;
      const button = node('button', `${event.id} 상세`);
      button.type = 'button';
      button.addEventListener('click', () => detailArea.replaceChildren(eventDetail(event)));
      row.append(
        node('p', `${event.id} · ${koreanTime(event.at)} (${event.at}) · ${labelOf(KIND_LABELS, event.kind)} · 앱: ${event.appId ?? '앱 확인 불가(appId 없음)'}`),
        node('p', event.summary ?? ''),
        button,
      );
      list.append(row);
    }
  }
  for (const { select } of [kind, app, access]) select.addEventListener('change', draw);
  draw();
  root.append(filters, count, list, detailArea);
  return root;
}

// 16단계: 알림·빈 상태·오류·진단 정보
const RETRY_GUIDE = '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.';

// 불러오는 중·실패·빈 목록·목록을 서로 다른 문장으로 보여 준다. 매번 새로 그리므로 다시 불러와 성공하면 이전 실패 안내가 사라진다.
function listSection(title, what, emptyText, resource, renderItem) {
  const box = node('section');
  box.append(node('h3', title));
  if (resource?.mode != null && resource.mode !== 'connected') box.append(node('p', `연결 모드: ${MODE_LABELS[resource.mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  if (resource?.status === 'loading') box.append(node('p', `${what} 불러오는 중…`, 'state state-loading'));
  else if (resource?.status === 'error') {
    const timeout = /TIMEOUT/.test(resource.error?.code ?? '');
    const line = node('p', `${what} 불러오지 못했습니다${timeout ? '(시간 초과)' : ''}: ${resource.error?.message ?? '서버 메시지 없음'} (${resource.error?.code ?? 'UNKNOWN'})`, 'state state-error');
    line.setAttribute('role', 'alert');
    box.append(line, node('p', RETRY_GUIDE));
  } else if (resource?.status === 'ok' && Array.isArray(resource.data)) {
    if (resource.data.length === 0) box.append(node('p', emptyText, 'state state-empty'));
    else {
      const list = node('ul');
      for (const item of resource.data) {
        const li = node('li');
        li.append(...renderItem(item));
        list.append(li);
      }
      box.append(list);
    }
  } else box.append(node('p', `${what} 확인 불가: 알 수 없는 상태입니다.`, 'state state-empty'));
  return box;
}

// 진단 결과에서 정해진 값만 고른다. 그 밖의 필드(인증·AI 설정 등)는 화면에도 복사에도 넣지 않는다.
function safeDiagnostics(data) {
  return {
    requestId: data?.requestId ?? null,
    component: data?.component ?? null,
    version: data?.version ?? null,
    checkedAt: data?.checkedAt ?? null,
    engineMode: data?.engine?.mode ?? null,
    engineCode: data?.engine?.code ?? null,
  };
}

function diagnosticsSection(resource) {
  const box = node('section');
  box.append(node('h3', '도움정보'), node('p', '도움 요청에 쓸 수 있도록 비밀이 없는 점검 값만 복사합니다. 복사 버튼을 누를 때만 복사하며 어디에도 전송하지 않습니다.'));
  const copy = node('button', '도움정보 복사');
  copy.type = 'button';
  copy.disabled = true;
  const result = node('p');
  result.setAttribute('aria-live', 'polite');
  const status = resource?.status;
  if (status === 'ok') {
    const safe = safeDiagnostics(resource.data);
    const list = node('dl');
    for (const [key, value] of [['requestId', safe.requestId], ['component', safe.component], ['version', safe.version], ['checkedAt', safe.checkedAt], ['engine.mode', safe.engineMode], ['engine.code', safe.engineCode]]) {
      list.append(node('dt', key), node('dd', value ?? '확인 불가'));
    }
    box.append(list);
    copy.disabled = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(safe, null, 2));
        result.textContent = '도움정보를 클립보드에 복사했습니다. 붙여 넣기 전에 내용을 직접 확인하세요.';
      } catch {
        result.textContent = '클립보드에 복사하지 못했습니다. 위 값을 직접 선택해 복사하세요.';
      }
    });
  } else if (status === 'loading') box.append(node('p', '도움정보 불러오는 중…', 'state state-loading'));
  else if (status === 'error') {
    const line = node('p', `도움정보를 불러오지 못했습니다: ${resource.error?.message ?? '서버 메시지 없음'} (${resource.error?.code ?? 'UNKNOWN'})`, 'state state-error');
    line.setAttribute('role', 'alert');
    box.append(line, node('p', '다시 시도는 아래 도움정보 영역의 도움정보 불러오기 버튼을 직접 누르세요.'));
  } else box.append(node('p', '도움정보를 아직 불러오지 않았습니다. 아래 도움정보 영역의 도움정보 불러오기 버튼을 누르면 이 칸에도 표시됩니다.', 'state state-empty'));
  box.append(copy, result);
  return box;
}

function renderStatus({ devices, sessions, notifications, diagnostics, mode } = {}) {
  const root = node('div', null, 'student-status');
  if (mode != null && mode !== 'connected') root.append(node('p', `연결 모드: ${MODE_LABELS[mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));

  const alerts = node('section');
  alerts.append(node('h3', '알림'));
  if (!Array.isArray(notifications) || notifications.length === 0) alerts.append(node('p', '주의할 알림이 없습니다.', 'state state-ok'));
  else {
    const list = node('ul');
    for (const item of notifications) list.append(node('li', `[${item?.resource ?? '자료 확인 불가'}] ${item?.code ?? 'UNKNOWN'}: ${item?.message ?? ''}`));
    alerts.append(list);
  }

  root.append(
    alerts,
    listSection('등록 기기', '기기 목록을', '등록된 기기가 없습니다.', devices,
      (device) => [node('p', `${device?.label ?? '이름 확인 불가'} (ID: ${device?.id ?? '확인 불가'})`), statusLine('보안 상태', DEVICE_LABELS, device?.status)]),
    listSection('현재 세션', '세션 정보를', '현재 연결 없음: 검증된 세션이 없습니다.', sessions,
      (session) => [statusLine(`세션 ${session?.id ?? 'ID 확인 불가'}`, SESSION_LABELS, session?.status)]),
    node('p', '세션은 현재 검증된 연결 하나만 표시합니다. 지난 세션 목록이 아닙니다.'),
    diagnosticsSection(diagnostics),
  );
  return root;
}

// 17단계: 앱 내부 AI 연결 상태 표시
const RECHECK_GUIDE = '다시 점검은 AI 연결 점검 버튼(연결 완료 뒤에는 현재 API 연결 점검 버튼)을 직접 누르세요. 자동으로 다시 점검하지 않습니다.';
const AI_ERROR_GROUPS = [
  { codes: ['ON_AI_PROVISIONING_PENDING', 'ON_AI_AUTHORIZATION_CHANGED', 'SUBJECT_SCOPE_UNVERIFIED', 'AI_REQUEST_UNVERIFIED', 'ON_AI_INVALID_INPUT', 'ON_AI_INVALID_OUTPUT'],
    title: '권한 준비 중 또는 확인 불가', guide: '학생 작업의 오류가 아닙니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.' },
  { codes: ['WB_CLCO_AUTH_REQUIRED'], title: '인증 실패', guide: '계정 연결을 다시 확인하고, 계속되면 담당자에게 확인하세요. Workbench 열쇠를 복사하지 마세요.' },
  { codes: ['WB_CLCO_ACCESS_BLOCKED'], title: '접근 제한', guide: '계정 연결을 다시 확인하고, 담당자에게 이용 권한을 확인하세요.' },
  { codes: ['WB_CLCO_COHORT_BUDGET_EXHAUSTED', 'WB_CLCO_LIMIT_REACHED'], title: '사용량 소진 또는 이용 한도 도달', guide: '담당자에게 확인하세요.' },
  { codes: ['WB_CLCO_SESSION_CLOSED'], title: '이용 시간 아님', guide: 'AI 이용 시간을 확인하세요.' },
  { codes: ['WB_CLCO_RATE_LIMITED', 'WB_CLCO_TIMEOUT', 'REQUEST_TIMEOUT', 'ENGINE_TIMEOUT', 'TIMEOUT', 'NETWORK_ERROR'],
    title: '요청 제한·시간 초과·네트워크 오류', guide: `잠시 뒤 직접 다시 점검하세요. ${RECHECK_GUIDE}` },
  { codes: ['WB_CLCO_CANCELLED', 'CANCELLED', 'REQUEST_CANCELLED'], title: '취소됨', guide: '점검을 취소했습니다. 이전 결과는 현재 결과가 아닙니다.' },
  { codes: ['ON_AI_MODEL_LIST_EMPTY', 'MODEL_NOT_CONFIGURED'], title: '사용 가능한 모델 없음', guide: '담당자에게 모델 허용 설정 확인을 요청하세요.' },
];
const AI_AUDIENCE = { test: '시험 연결 점검(test)', verified: '앱 권한 확인 후 점검(verified)' };

// 매번 새로 그리므로 재점검 성공·idle 복귀 시 이전 오류나 점검 결과가 남지 않는다. 열쇠나 원문 오류는 입력에 없고 표시하지도 않는다.
function renderAiConnection({ status, mode, data, error, checkedAt } = {}) {
  const root = node('div', null, 'student-ai-connection');
  root.dataset.status = String(status ?? 'unknown');
  if (mode != null && mode !== 'connected') root.append(node('p', `연결 모드: ${MODE_LABELS[mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  if (status === 'idle') root.append(node('p', 'AI 연결 점검 전', 'state state-empty'), node('p', RECHECK_GUIDE));
  else if (status === 'loading') root.append(node('p', 'AI 연결 점검 중…', 'state state-loading'));
  else if (status === 'ok') {
    root.append(
      node('p', `AI 연결 점검 완료: ${AI_AUDIENCE[data?.audienceAuthorization] ?? `확인 불가(${String(data?.audienceAuthorization ?? 'unknown')})`}`, 'state state-ok'),
      node('p', `사용 가능한 모델 수: ${Number.isInteger(data?.modelCount) ? data.modelCount : '확인 불가'}`),
      node('p', `점검 시각: ${checkedAt ?? '확인 불가'}`),
      node('p', '이 결과는 앱 서버를 통한 연결과 모델 목록 응답만 점검한 것입니다. 사건 설명은 아직 실행하지 않았습니다. 사건 설명은 보안 기록에서 따로 요청하고 확인합니다.'),
    );
  } else if (status === 'error') {
    const code = String(error?.code ?? 'AI_REQUEST_UNVERIFIED');
    const group = AI_ERROR_GROUPS.find((g) => g.codes.includes(code)) ?? AI_ERROR_GROUPS[0];
    const line = node('p', `AI 연결 점검 실패 · ${group.title}: ${error?.message ?? '서버 메시지 없음'} (${code})`, 'state state-error');
    line.setAttribute('role', 'alert');
    root.append(line, node('p', group.guide));
  } else root.append(node('p', 'AI 연결 상태 확인 불가', 'state state-empty'));
  return root;
}

// 18단계: 근거에 연결된 AI 보안 이벤트 설명
const STATE_NAMES = { access: '접속', session: '세션', device: '기기' };
const EXPLAIN_FAIL_REASONS = {
  ON_AI_INVALID_INPUT: '근거 부족: 설명에 필요한 기록의 근거·규칙을 확인할 수 없습니다.',
  ON_AI_INVALID_OUTPUT: '근거 불일치 또는 응답 형식 오류: 설명이 이 기록의 근거·조치와 맞지 않습니다.',
};

function lineList(lines) {
  const list = node('ul');
  for (const line of lines) list.append(node('li', line));
  return list;
}

function explanationFailure(root, title, code, message, reason) {
  const line = node('p', `${title}: ${message} (${code})`, 'state state-error');
  line.setAttribute('role', 'alert');
  root.append(line);
  if (reason) root.append(node('p', reason));
  root.append(node('p', '보안 기록은 그대로입니다. AI 설명 실패는 과제 실패가 아닙니다.'));
  return root;
}

// 제공 코드가 이미 검사했지만, 화면에 쓰기 전에 이 기록의 근거와 다시 대조한다. 맞지 않으면 지어내지 않고 실패로 표시한다.
function explanationMismatch(event, data) {
  if (!event || !Array.isArray(event.evidence)) return '근거 부족: 선택한 기록의 근거를 확인할 수 없습니다.';
  if (data?.executed !== false) return 'AI가 조치를 이미 실행했다고 응답한 설명은 쓸 수 없습니다.';
  const ids = new Set(event.evidence.map((e) => e?.id));
  const refs = [data.evidenceIds, ...(Array.isArray(data.proposals) ? data.proposals.map((p) => p?.evidenceIds) : [null])];
  if (!refs.every((list) => Array.isArray(list) && list.length > 0 && list.every((id) => ids.has(id)))) {
    return '근거가 맞지 않음: 설명이 인용한 근거 ID가 선택한 기록에 없습니다.';
  }
  return null;
}

// 매번 새 요소를 만들므로 다른 기록 선택·다시 불러오기·실패 시 이전 설명과 성공 속성이 남지 않는다. 실행 버튼은 만들지 않는다.
function renderExplanation({ event, explanation, checkedAt } = {}) {
  const root = node('div', null, 'student-explanation');
  const status = explanation?.status;
  root.dataset.status = String(status ?? 'unknown');
  if (explanation?.mode != null && explanation.mode !== 'connected') {
    root.append(node('p', `연결 모드: ${MODE_LABELS[explanation.mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  }
  // 오류는 event가 null이어도 먼저 보여 준다.
  if (status === 'error') {
    const code = String(explanation.error?.code ?? 'AI_REQUEST_UNVERIFIED');
    return explanationFailure(root, 'AI 설명 실패', code, explanation.error?.message ?? '서버 메시지 없음', EXPLAIN_FAIL_REASONS[code]);
  }
  if (!event) {
    root.append(node('p', '보안 기록에서 기록을 먼저 고르세요.', 'state state-empty'));
    return root;
  }
  if (status === 'loading') {
    root.append(node('p', `AI 설명 요청 중… (사건 ID: ${event.id})`, 'state state-loading'));
    return root;
  }
  if (status !== 'ok') {
    root.append(node('p', `사건 ID: ${event.id}`), node('p', 'AI 설명 요청 전입니다. 보안 기록에서 AI 설명 요청을 직접 누르세요.', 'state state-empty'));
    return root;
  }

  const data = explanation.data ?? {};
  const mismatch = explanationMismatch(event, data);
  if (mismatch) return explanationFailure(root, 'AI 설명을 쓸 수 없음', 'ON_AI_INVALID_OUTPUT', '설명을 이 기록에 연결할 수 없습니다.', mismatch);

  root.dataset.studentExplanationEvent = event.id;
  const evidenceText = new Map(event.evidence.map((e) => [e.id, e.text]));
  const unknownStates = Object.keys(STATE_NAMES).filter((key) => event.state?.[key] === 'unknown');
  const proposals = Array.isArray(data.proposals) ? data.proposals : [];
  const supported = Array.isArray(event.supportedActions) ? event.supportedActions : [];

  root.append(
    node('p', `사건 ID: ${event.id}`),
    node('h4', 'AI 설명(참고용)'),
    node('p', 'AI 요약은 해석입니다. 사실 판단은 아래 근거 글과 연동 시스템이 알려 준 상태로 하세요.'),
    node('p', data.summary ?? '요약 없음'),
    node('p', `설명 시각: ${checkedAt ?? '확인 불가'}`),
    node('h5', '인용한 근거'),
    lineList(data.evidenceIds.map((id) => `${id} — ${evidenceText.get(id)}`)),
    node('h5', '규칙'),
    lineList((Array.isArray(event.rules) ? event.rules : []).map((r) => `${r?.id ?? 'ID 확인 불가'} — ${r?.text ?? ''}`)),
    node('h5', '확인 불가 상태'),
    unknownStates.length === 0
      ? node('p', '없음')
      : lineList(unknownStates.map((key) => `${STATE_NAMES[key]}: 확인 불가(unknown)`)),
    node('h5', 'AI 제안'),
  );
  if (proposals.length === 0) {
    root.append(node('p', supported.length === 0
      ? '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).'
      : 'AI가 제안한 조치가 없습니다.'));
  } else {
    root.append(lineList(proposals.map((p) => `${p.action}: ${p.reason} — 사람 확인이 필요하며 실행되지 않았습니다. (근거: ${p.evidenceIds.join(', ')})`)));
  }
  root.append(node('p', 'AI 설명·제안만으로는 보안 조치가 실행되지 않습니다.'));
  return root;
}

// 19단계: 보안 조치 요청 상태와 실제 결과 구분
const RESULT_RECHECK = '효과 없음으로도 성공으로도 판단하지 마세요. 제공 화면의 「원천 결과만 재조회」 버튼으로 결과만 다시 조회하세요.';
const ACTION_STATES = {
  idle: { text: '아직 미실행(idle)', kind: 'empty', guide: '조치 제안은 실행되지 않았습니다.' },
  loading: { text: '조치 준비 또는 결과 조회 중(loading) · 결과 미확인', kind: 'loading' },
  prepared: { text: '준비됨·미실행(prepared)', kind: 'empty', guide: '대상과 조치를 확인한 뒤 제공 화면의 「대상과 조치를 확인했으며 집행합니다」 버튼을 직접 누르세요. 누르기 전에는 서버에 전달되지 않습니다.' },
  executing: { text: '서버에 전달 중(executing) · 결과가 아직 없습니다', kind: 'loading', guide: '완료 아님: 연동 시스템의 결과를 아직 받지 않았습니다.' },
  pending: { text: '서버 접수·처리 중(pending)', kind: 'loading', guide: '서버가 요청을 받았다는 응답(ACK)은 효과가 아닙니다. 완료 아님: 실제 효과는 아직 확인되지 않았습니다.' },
  succeeded: { text: '효과 확인(succeeded)', kind: 'ok' },
  denied: { text: '거절(denied)', kind: 'error', guide: '연동 시스템이 조치를 거절했습니다. 효과가 적용되지 않았습니다.' },
  failed: { text: '실패(failed)', kind: 'error', guide: '연동 시스템이 조치를 처리하지 못했습니다.' },
  unknown: { text: '결과 불명(unknown)', kind: 'empty', guide: RESULT_RECHECK },
  expired: { text: '확인 기한 지남(expired)', kind: 'error', guide: '이번 준비로는 집행할 수 없습니다. 현재 기록의 AI 제안에서 조치를 다시 준비하세요.' },
  error: { text: '요청이 처리되지 않았습니다(error)', kind: 'error' },
};

// 확인 번호·티켓은 입력에 없고 만들지도 않는다. 버튼도 만들지 않고 제공 화면 버튼을 쓰게 안내한다.
// 매번 새 요소를 만들므로 새 입력이 오면 이전 대상·요청·결과 표시가 남지 않는다.
function renderAction({ status, event, actionId, target, receipt, observation, message, confirmationExpiresAt, error } = {}) {
  const root = node('div', null, 'student-action');
  let code = Object.hasOwn(ACTION_STATES, status) ? status : 'unknown';
  let downgrade = null;
  // 연동 시스템이 효과를 관측한 경우에만 성공으로 본다.
  if (code === 'succeeded' && observation?.effectApplied !== true) {
    code = 'unknown';
    downgrade = 'succeeded 상태지만 연동 시스템의 효과 관측(effectApplied: true)이 없어 결과 불명으로 표시합니다.';
  }
  // 영수증이 현재 사건·조치와 다르면 다른 요청의 결과를 붙이지 않는다.
  if (receipt && ((receipt.eventId != null && receipt.eventId !== event?.id) || (receipt.actionId != null && receipt.actionId !== actionId))) {
    code = 'unknown';
    downgrade = '영수증의 사건·조치가 현재 선택과 달라 이 결과를 현재 조치에 연결할 수 없습니다.';
  }
  if (status != null && !Object.hasOwn(ACTION_STATES, status)) downgrade = `알 수 없는 상태값(${String(status)})이라 결과 불명으로 표시합니다.`;
  const info = ACTION_STATES[code];
  root.dataset.state = code;
  if (event?.id) root.dataset.studentActionEvent = event.id;
  if (receipt?.requestId) root.dataset.studentActionRequest = receipt.requestId;

  const line = node('p', `조치 상태: ${info.text}`, `state state-${info.kind}`);
  if (info.kind === 'error') line.setAttribute('role', 'alert');
  root.append(line);
  if (downgrade) root.append(node('p', downgrade));
  if (info.guide) root.append(node('p', info.guide));
  if (code === 'unknown' && downgrade) root.append(node('p', RESULT_RECHECK));
  if (code === 'succeeded') {
    root.append(
      node('p', `관측 시각: ${observation.observedAt ?? '확인 불가'}`),
      node('p', 'effectApplied: true'),
      node('p', `receiptId: ${receipt?.receiptId ?? '확인 불가'}`),
    );
  }
  if ((code === 'denied' || code === 'failed') && message) root.append(node('p', `연동 시스템 메시지: ${message}`));
  if (error && (code === 'error' || code === 'expired' || code === 'unknown')) {
    root.append(node('p', `${error.code ?? 'UNKNOWN'}: ${error.message ?? '서버 메시지 없음'}`, 'state state-error'));
  }

  const facts = [];
  if (event?.id) facts.push(`사건 ID: ${event.id}`);
  if (Array.isArray(event?.evidence) && event.evidence.length > 0) facts.push(`근거 ID: ${event.evidence.map((e) => e?.id).join(', ')}`);
  if (actionId) facts.push(`조치(actionId): ${actionId}`);
  if (target?.id) facts.push(`실제 대상(target.id): ${target.id}`);
  if (target?.generation != null) facts.push(`대상 세대(target.generation): ${target.generation}`);
  if (confirmationExpiresAt && (code === 'prepared' || code === 'expired')) facts.push(`확인 기한: ${confirmationExpiresAt}`);
  if (receipt?.requestId) facts.push(`requestId: ${receipt.requestId}`);
  if (receipt?.receiptId) facts.push(`receiptId: ${receipt.receiptId}`);
  if (receipt?.version != null) facts.push(`version: ${receipt.version}`);
  if (observation && code !== 'succeeded') facts.push(`연동 시스템 관측: ${observation.observedAt ?? '시각 확인 불가'} · effectApplied: ${String(observation.effectApplied)}`);
  if (facts.length > 0) {
    const list = node('ul');
    for (const fact of facts) list.append(node('li', fact));
    root.append(list);
  }
  // 같은 요청을 다시 보낸 경우 서버가 기존 결과를 돌려준다. 새 집행이 아니다.
  if (receipt?.replayed === true) root.append(node('p', '같은 요청에 대한 기존 결과입니다(replayed). 조치를 다시 집행하지 않았습니다.'));
  if (receipt?.superseded === true) root.append(node('p', '이전 조회 결과는 최신 결과를 대신하지 않습니다(superseded). 결과만 다시 조회하세요.'));
  if (code === 'idle' && !event) root.append(node('p', '기록에 연동 시스템이 지원하는 조치가 없으면(supportedActions 빈 배열) 조치 준비 버튼이 나오지 않으며, 이것이 정상입니다.'));
  root.append(node('p', 'AI 제안·사람 확인·서버 접수(ACK)는 실제 효과가 아닙니다. 효과는 연동 시스템이 관측한 결과(effectApplied: true)로만 확인합니다. 「조치 화면 취소」는 이미 서버에 전달된 효과를 되돌리지 않습니다.'));
  return root;
}

// 20단계: 설치 패키지 버전과 알려진 취약점 조회 결과
const SCAN_LABELS = {
  complete: '모두 조회',
  partial: '일부 조회 실패',
  not_checked: '아직 조회 안 함',
  not_configured: '조회 준비 미완료',
  unverifiable: 'lock 파일 확인 불가',
};
const SCAN_GUIDE = {
  complete: '허용된 공개 패키지를 모두 OSV에서 조회했습니다.',
  partial: '일부 패키지 조회에 실패했습니다. 조회 실패는 취약점 없음이 아닙니다. 이미 받은 취약점 ID는 그대로 표시합니다.',
  not_checked: '승인된 공개 조회 대상이 없어 조회하지 않았습니다(미조회). 취약점 없음이 아닙니다.',
  not_configured: '조회 대상 프로젝트 설정이 필요합니다(미조회). 설정은 담당자가 준비합니다. 취약점 없음이 아닙니다.',
  unverifiable: 'package-lock.json을 확인할 수 없어 조회하지 않았습니다. 취약점 없음이 아닙니다.',
};
const PACKAGE_LABELS = {
  known_vulnerabilities: '알려진 항목 있음',
  none_found: '알려진 항목 없음',
  unverifiable: '조회 확인 불가',
};
// ^1.2.0 같은 범위가 아니라 설치된 정확한 버전만 표시한다.
const EXACT_VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]+)?$/;

function packageRow(pkg) {
  const row = node('li', null, 'student-package');
  const exact = typeof pkg?.version === 'string' && EXACT_VERSION.test(pkg.version);
  const code = Object.hasOwn(PACKAGE_LABELS, pkg?.status) ? pkg.status : 'unverifiable';
  const vulns = Array.isArray(pkg?.vulnerabilities) ? pkg.vulnerabilities : [];
  row.dataset.studentPackageName = String(pkg?.name ?? '');
  row.dataset.studentPackageVersion = exact ? pkg.version : '';
  const kind = code === 'none_found' ? 'ok' : code === 'known_vulnerabilities' ? 'error' : 'empty';
  row.append(
    node('p', `${pkg?.name ?? '이름 확인 불가'} ${exact ? pkg.version : `설치 버전 확인 불가(${String(pkg?.version ?? 'unknown')})`}`),
    node('p', `상태: ${PACKAGE_LABELS[code]}(${String(pkg?.status ?? 'unknown')})`, `state state-${kind}`),
  );
  if (code === 'none_found') row.append(node('p', '조회 범위의 OSV 데이터베이스에 알려진 항목이 없다는 뜻입니다. 안전을 보장하지 않습니다.'));
  if (code === 'unverifiable') {
    row.append(node('p', vulns.length > 0
      ? '일부 확인·전체 조회 확인 불가: 아래 받은 취약점 ID 외에 다른 항목이 있을 수 있습니다.'
      : '조회를 확인할 수 없습니다. 취약점 없음이 아닙니다.'));
  }
  if (vulns.length > 0) {
    const list = node('ul');
    for (const v of vulns) list.append(node('li', `${v?.id ?? 'ID 확인 불가'} (수정 시각: ${v?.modified ?? '확인 불가'})`));
    row.append(list);
  }
  row.append(node('p', `출처: ${pkg?.source ?? '확인 불가'} · 조회 시각: ${pkg?.checkedAt ?? '확인 불가'}`));
  return row;
}

// 매번 새 요소를 만들므로 조회 중·오류·다시 조회 때 이전 표가 현재 결과처럼 남지 않는다.
// 늦은 응답·취소는 제공 코드(app.js)가 세대 번호로 버린 뒤 이 함수를 부른다.
function renderVulnerabilities({ status, mode, data, error } = {}) {
  const root = node('div', null, 'student-vulnerabilities');
  root.dataset.status = String(status ?? 'unknown');
  if (mode != null && mode !== 'connected') root.append(node('p', `연결 모드: ${MODE_LABELS[mode] ?? MODE_LABELS.unknown}`, 'state state-empty'));
  if (status === 'idle') {
    root.append(node('p', '조회 전: 보호 현황의 설치 패키지 조회 버튼을 직접 누르세요.', 'state state-empty'));
    return root;
  }
  if (status === 'loading') {
    root.append(node('p', '조회 중… 이전 결과는 현재 결과가 아닙니다.', 'state state-loading'));
    return root;
  }
  if (status === 'error') {
    const line = node('p', `조회 실패: ${error?.message ?? '서버 메시지 없음'} (${error?.code ?? 'UNKNOWN'})`, 'state state-error');
    line.setAttribute('role', 'alert');
    root.append(line, node('p', '조회 실패는 취약점 없음이 아닙니다. 다시 조회는 설치 패키지 조회 버튼을 직접 누르세요.'));
    return root;
  }
  if (status !== 'ok') {
    root.append(node('p', '조회 상태 확인 불가', 'state state-empty'));
    return root;
  }

  const scan = Object.hasOwn(SCAN_LABELS, data?.status) ? data.status : null;
  const kind = scan === 'complete' ? 'ok' : scan === 'partial' ? 'error' : 'empty';
  root.dataset.scanStatus = String(data?.status ?? 'unknown');
  root.append(
    node('p', `전체 조회 상태: ${scan ? SCAN_LABELS[scan] : '확인 불가'}(${String(data?.status ?? 'unknown')})${data?.code ? ` · ${data.code}` : ''}`, `state state-${kind}`),
    node('p', scan ? SCAN_GUIDE[scan] : '조회 상태를 확인할 수 없습니다. 취약점 없음이 아닙니다.'),
  );
  const facts = [];
  if (data?.lockfileVersion != null) facts.push(`lockfileVersion: ${data.lockfileVersion}`);
  if (data?.lockfileHash != null) facts.push(`lockfileHash: ${data.lockfileHash}`);
  if (data?.checkedAt != null) facts.push(`조회 시각(checkedAt): ${data.checkedAt}`);
  if (facts.length > 0) {
    const list = node('ul');
    for (const fact of facts) list.append(node('li', fact));
    root.append(list);
  }
  const packages = Array.isArray(data?.packages) ? data.packages : [];
  if (packages.length === 0) root.append(node('p', '표시할 조회 패키지가 없습니다. 미조회이며 취약점 없음이 아닙니다.'));
  else {
    root.append(node('p', '버전은 package-lock.json과 설치된 node_modules 메타데이터를 대조한 정확한 설치 버전입니다.'));
    const list = node('ul');
    for (const pkg of packages) list.append(packageRow(pkg));
    root.append(list);
  }
  root.append(node('p', 'OSV는 알려진 취약점 데이터베이스입니다. 조회 결과가 없어도 패키지나 앱 전체가 안전하다고 보장하지 않습니다.'));
  return root;
}

// 22단계 이후: 관제 대시보드. 맨 위 상태 카드 4개, 아래 기록 추이와 최근 기록.
// 각 render 함수가 받은 최신 입력만 다시 보여 준다(새 요청 없음).
const latest = {};
let dashboard = null;
const SOURCE_TAGS = {
  demo: ['[예시] 예제 자료 · 실제 조회 아님', 'state-empty'],
  connected: ['[실제] 연결된 시스템 응답', 'state-ok'],
};
// res가 아직 응답을 받지 않은 상태(요청 전·불러오는 중)면 출처 꼬리표 대신 '응답 전'으로 둔다.
function sourceTag(mode, res) {
  const answered = res === undefined || res?.status === 'ok' || res?.status === 'error';
  const [text, kind] = !answered ? ['응답 전 · 아직 값 없음', 'state-empty']
    : SOURCE_TAGS[mode] ?? ['[실제] 이 PC 앱 서버 응답 · 연결 없음/확인 불가', 'state-error'];
  const tag = node('small', text, `state ${kind}`);
  tag.style.cssText = 'display:block;width:fit-content;margin:6px 0 0';
  return tag;
}
// 카드의 다시 조회는 제공 화면 버튼이 맡는다(겹치는 버튼을 새로 만들지 않음). 실패면 다음에 할 일을 함께 적는다.
function card(title, value, res, again, mode = res?.mode) {
  const box = node('div', null, 'student-dash-card');
  box.style.cssText = 'border:1px solid #d0d5dd;border-radius:8px;padding:10px;background:#fff';
  box.append(node('h4', title), node('p', value), sourceTag(mode, res ?? {}));
  if (res?.status === 'error') {
    const next = node('p', `실패한 항목: ${title}. 다음에 할 일: ${res.error?.retryable === false && res.error?.code !== 'TIMEOUT' ? '담당자에게 연결 상태를 확인한 뒤 ' : '잠시 후 '}${again}`, 'state state-error');
    box.append(next);
  } else box.append(node('small', `다시 조회: ${again}`, 'muted'));
  return box;
}
const PC_NEXT = {
  timeout: '잠시 후 「다시 조회」를 누르세요.',
  permission_denied: '관리자 권한으로 바꾸지 말고 담당자에게 문의하세요.',
  unsupported: '이 PC에서는 이 항목을 볼 수 없습니다.',
};
const pcNext = (reason) => PC_NEXT[reason] ?? '「다시 조회」를 누르고, 계속 실패하면 PowerShell 창에서 앱이 켜져 있는지 확인하세요.';
const gap = (el) => { el.style.marginTop = '16px'; return el; };
const SCAN_SHORT = { not_configured: '조회 준비 미완료', loading: '조회 중', ok: '조회 완료' };
const result = (res, okText, idle) => (res?.status === 'ok' ? okText : res?.status === 'error' ? `실패 (${res.error?.code ?? '코드 없음'})` : res?.status === 'loading' ? '불러오는 중…' : idle);

function drawDashboard() {
  if (!dashboard) return;
  const { status, identity, decision, ai, scan, events } = latest;
  const devices = identity?.devices ?? status?.devices;
  const device = Array.isArray(devices?.data) ? devices.data[0] : null;
  const cards = node('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px';
  cards.append(
    card('기기 상태', device ? `${device.label ?? '이름 확인 불가'}: ${labelOf(DEVICE_LABELS, device.status)}` : result(devices, '등록 기기 없음', '확인 전'), devices, '화면 위쪽 「다시 불러오기」 버튼'),
    card('접속 판정', result(decision, `${decision?.appId ?? '앱'}: ${DECISIONS[decision?.data?.decision]?.label ?? '확인 불가'}`, '요청 전'), decision, '「업무 앱」 탭의 앱 접속 요청 버튼'),
    card('AI 연결', result(ai, '연결 점검 성공', '점검 전'), ai, '아래 제공 칸의 「AI 연결 점검」 버튼'),
    card('패키지 조회', result(scan, SCAN_SHORT[scan?.data?.status] ?? String(scan?.data?.status ?? '확인 불가'), '조회 전'), scan, '아래 제공 칸의 「설치 패키지 조회」 버튼'),
  );

  // 추이: 받은 기록을 날짜별로 센 막대. 기록이 예제면 추이도 예시다.
  const trend = node('section');
  trend.append(node('h4', '보안 기록 추이 (날짜별 건수)'));
  const list = events?.status === 'ok' && Array.isArray(events.data) ? events.data : [];
  if (!list.length) trend.append(node('p', events?.status === 'error' ? '기록을 받지 못했습니다(0건이라는 뜻이 아님).' : '받은 기록이 없습니다.', 'state state-empty'));
  const counts = new Map();
  for (const e of list) { const day = String(e?.at ?? '날짜 없음').slice(0, 10); counts.set(day, (counts.get(day) ?? 0) + 1); }
  const max = Math.max(1, ...counts.values());
  for (const [day, n] of [...counts].sort()) {
    const row = node('div');
    row.style.cssText = 'display:flex;gap:8px;align-items:center';
    const bar = node('span');
    bar.style.cssText = `display:inline-block;height:12px;background:#2357c6;width:${Math.round((n / max) * 200)}px`;
    bar.setAttribute('aria-hidden', 'true');
    row.append(node('span', day), bar, node('span', `${n}건`));
    trend.append(row);
  }
  trend.append(sourceTag(events?.mode, events ?? {}));

  const recent = node('section');
  recent.append(node('h4', '최근 기록 (최대 5건 · 전체는 보안 기록 탭)'));
  const ul = node('ul');
  for (const e of [...list].sort((a, b) => String(b?.at).localeCompare(String(a?.at))).slice(0, 5)) {
    ul.append(node('li', `${koreanTime(e?.at)} · ${labelOf(KIND_LABELS, e?.kind)} · ${e?.summary ?? ''}`));
  }
  recent.append(ul);

  // 다시 그리면 버튼이 새로 만들어지므로, 키보드 포커스가 있던 요소를 같은 표식으로 찾아 돌려준다.
  const focusKey = dashboard.contains(document.activeElement) ? document.activeElement.dataset.studentFocus : null;
  const title = node('h3', '관제 대시보드');
  title.id = 'student-dashboard-title';
  dashboard.setAttribute('aria-labelledby', title.id);
  dashboard.replaceChildren(title, sdpLine(status ?? identity?.me), cards, gap(pcTrendSection()), gap(pcSecuritySection()), gap(trend), gap(recent));
  if (focusKey) dashboard.querySelector(`[data-student-focus="${focusKey}"]`)?.focus();
}

// SDP 연결 상태는 PC 조회와 섞지 않는다. 서버 모드가 connected일 때만 연결로 본다.
function sdpLine(status) {
  const mode = status?.mode ?? status?.devices?.mode;
  const [text, kind] = mode === 'connected' ? ['SDP 연결됨 · [실제] 연결된 시스템 응답', 'state-ok']
    : mode === 'demo' ? ['SDP 미연결 · 위 카드와 기록은 [예시] 예제 자료입니다', 'state-error']
      : mode == null ? ['SDP 연결 확인 전', 'state-empty']
        : ['SDP 미연결 · 연결 없음 또는 확인 불가', 'state-error'];
  const box = node('p', `SDP 서버: ${text}. 아래 「이 PC」 값은 SDP와 별개로 이 PC에서 읽은 것입니다.`, `state ${kind}`);
  box.style.cssText = 'border:1px solid #d0d5dd;border-radius:8px;padding:8px 10px;margin:0 0 10px';
  return box;
}

// 이 PC 보안 설정: 「조회·다시 조회」으로 받은 가장 최근 응답을 그대로 보여 준다(추가 요청 없음, 읽기만).
function pcSecuritySection() {
  const box = node('section', null, 'student-pc-security');
  box.append(node('h4', '이 PC 보안 설정 (네트워크·방화벽·Windows 기록)'));
  // 이번 조회가 실패했으면 이전 값을 현재 값처럼 보이지 않게 숨긴다(추이 표에는 잰 시각과 함께 이력으로만 남음).
  const s = pcError ? null : pcSamples[0];
  if (pcError) box.append(node('p', `실패한 항목: 네트워크·방화벽·Windows 기록 전체. ${pcError}`, 'state state-error'));
  else if (!s) box.append(node('p', '아직 읽지 않았습니다. 위 「조회」 버튼을 누르면 함께 읽습니다. 값이 없다는 것은 정상이라는 뜻이 아닙니다.', 'state state-empty'));
  else {
    box.append(node('p', `잰 시각: ${new Date(s.at).toLocaleString('ko-KR')} (위 「다시 조회」와 같은 조회 결과)`));
    const ul = node('ul');
    for (const [key, title] of [['network', '네트워크 구성'], ['firewall', 'Windows 방화벽'], ['events', 'Windows 기록 (System·Application)']]) {
      const v = s[key];
      ul.append(v.missing ? node('li', `${title}: 확인 불가 (${v.missing}) — 다음에 할 일: ${pcNext(v.reason)}`, 'state state-error') : node('li', `${title}: ${v.text}`));
    }
    box.append(ul);
    const tag = node('small', '[실측] 이 PC에서 제공 기능이 읽은 값', 'state state-ok');
    tag.style.cssText = 'display:block;width:fit-content;margin:6px 0';
    box.append(tag);
  }
  box.append(
    node('p', '경고·오류 건수는 Windows가 남긴 기록의 개수일 뿐, 침해나 공격 탐지 결과가 아닙니다.'),
    node('p', '방화벽이 켜져 있어도 PC 보호 전체가 안전하다는 뜻은 아닙니다. 이 앱은 방화벽·보안 설정을 읽기만 하고 바꾸지 않습니다.'),
  );
  return box;
}

// PC 값 추이 비교: 제공 기능 GET /api/pc/status(일반 권한, 관리자 권한 없음)를 버튼을 누를 때만 한 번 읽어
// 최근 10회를 브라우저 메모리에만 보관한다. 값을 직접 재지 않고, 읽지 못한 값은 이유와 함께 확인 불가로 둔다.
const PC_LIMIT = 10;
const PC_REASONS = {
  permission_denied: '읽기 권한 없음 · 관리자 권한으로 바꾸지 않음', unsupported: '이 운영체제에서 조회 안 함', timeout: '시간 초과',
  cancelled: '조회 취소', query_failed: '조회 실패', invalid_response: '응답 값 이상',
};
const pcSamples = [];
let pcApi = null;
let pcBusy = false;
let pcError = null;
const GB = 1024 ** 3;
const okNum = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;

// 각 지표를 {value(숫자), text} 또는 {missing: 이유}로 바꾼다. 형식이 맞지 않으면 정상처럼 보이지 않게 확인 불가.
function pcValue(key, m) {
  if (m?.state !== 'ok') return { missing: PC_REASONS[m?.reason] ?? `값 없음(${m?.reason ?? '이유 미제공'})`, reason: m?.reason };
  if (key === 'cpu' && okNum(m.usagePercent) && m.usagePercent <= 100) return { value: m.usagePercent, text: `${m.usagePercent.toFixed(1)} %` };
  if (key === 'memory' && okNum(m.usedBytes) && okNum(m.totalBytes) && m.totalBytes > 0 && m.usedBytes <= m.totalBytes) {
    return { value: m.usedBytes / GB, text: `${(m.usedBytes / GB).toFixed(1)} GB / ${(m.totalBytes / GB).toFixed(1)} GB` };
  }
  if (key === 'disk' && okNum(m.freeBytes) && okNum(m.totalBytes) && m.totalBytes > 0 && m.freeBytes <= m.totalBytes) {
    return { value: m.freeBytes / GB, text: `${(m.freeBytes / GB).toFixed(1)} GB 남음 / ${(m.totalBytes / GB).toFixed(1)} GB` };
  }
  const count = (n) => Number.isSafeInteger(n) && n >= 0;
  if (key === 'network' && count(m.interfaceCount) && count(m.ipv4Count)) return { text: `네트워크 인터페이스 ${m.interfaceCount}개 · IPv4 주소 ${m.ipv4Count}개` };
  if (key === 'firewall' && Array.isArray(m.profiles) && ['Domain', 'Private', 'Public'].every((n) => m.profiles.some((p) => p?.name === n && typeof p.enabled === 'boolean'))) {
    return { text: ['Domain', 'Private', 'Public'].map((n) => `${n} ${m.profiles.find((p) => p.name === n).enabled ? '켜짐' : '꺼짐'}`).join(' · ') };
  }
  if (key === 'events' && count(m.warningCount) && count(m.errorCount)) {
    return { text: `최근 24시간 경고 ${m.warningCount}건 · 오류 ${m.errorCount}건${m.truncated ? ` (최대 ${m.sampleLimit ?? 5000}건까지만 집계)` : ''}` };
  }
  return { missing: '응답 형식·단위 확인 불가' };
}
function pcDiff(cur, prev, unit) {
  if (cur.value == null || prev?.value == null) return '';
  const d = Math.round((cur.value - prev.value) * 10) / 10; // 표시 자릿수로 맞춰 ▼0.0 같은 표시를 없앤다
  return ` (직전 대비 ${d > 0 ? '▲' : d < 0 ? '▼' : '＝'}${Math.abs(d).toFixed(1)} ${unit})`;
}
async function recordPc() {
  if (!pcApi || pcBusy) return;
  pcBusy = true; pcError = null; drawDashboard();
  try {
    const res = await pcApi.get('/api/pc/status');
    const data = res?.ok === true ? res.data : null;
    const at = Date.parse(data?.measuredAt);
    if (data?.source !== 'local-pc' || !Number.isFinite(at)) {
      const code = res?.error?.code ?? 'INVALID_RESPONSE';
      pcError = `확인 불가: ${res?.error?.message ?? '응답에 잰 시각이나 출처가 없습니다.'} (${code}) — 다음에 할 일: ${pcNext(code === 'TIMEOUT' ? 'timeout' : null)}`;
    }
    else {
      const sample = { at };
      for (const key of ['cpu', 'memory', 'disk', 'network', 'firewall', 'events']) sample[key] = pcValue(key, data.metrics?.[key]);
      pcSamples.unshift(sample);
      pcSamples.length = Math.min(pcSamples.length, PC_LIMIT);
    }
  } catch {
    pcError = `확인 불가: 로컬 앱 서버에서 값을 받지 못했습니다. — 다음에 할 일: ${pcNext(null)}`;
  } finally {
    pcBusy = false; drawDashboard();
  }
}
function pcTrendSection() {
  const box = node('section', null, 'student-pc-trend');
  box.setAttribute('aria-busy', String(pcBusy));
  box.append(node('h4', 'PC 값 추이 비교 (CPU·메모리·디스크)'));
  const button = node('button', pcSamples.length || pcError ? '다시 조회' : '조회', 'btn');
  button.type = 'button';
  button.dataset.studentFocus = 'pc-refresh';
  // disabled 대신 aria-disabled: 읽는 동안에도 포커스가 버튼에 남는다.
  button.setAttribute('aria-disabled', String(pcBusy || !pcApi));
  button.addEventListener('click', recordPc);
  const wait = node('p', pcBusy ? '이 PC에서 읽는 중… (보통 몇 초)' : '', 'state state-loading');
  wait.setAttribute('role', 'status');
  box.append(button, wait, node('p', '누를 때마다 한 번만 읽습니다(자동 반복 없음). 최근 10회만 이 화면에 두며 새로고침하면 사라지고, 저장·외부 전송은 없습니다.', 'muted'));
  if (!pcApi) box.append(node('p', '확인 불가: 제공 조회 기능(api)을 받지 못했습니다. — 다음에 할 일: 브라우저에서 F5를 누르세요.', 'state state-error'));
  if (pcError) { const line = node('p', pcError, 'state state-error'); line.setAttribute('role', 'alert'); box.append(line); }
  if (!pcSamples.length) { box.append(node('p', '아직 기록이 없습니다. 값이 없다는 것은 0이나 정상이라는 뜻이 아닙니다.', 'state state-empty')); return box; }
  const table = node('table');
  table.style.cssText = 'border-collapse:collapse;margin-top:8px;width:100%';
  table.append(node('caption', `[실측] 이 PC 값 최근 ${pcSamples.length}회 (최신이 위)`));
  const head = node('tr');
  for (const h of ['잰 시각', 'CPU 사용률 (%)', '메모리 사용 (GB)', '디스크 남은 공간 (GB)']) { const th = node('th', h); th.scope = 'col'; head.append(th); }
  table.append(head);
  pcSamples.forEach((s, i) => {
    const prev = pcSamples[i + 1];
    const row = node('tr');
    row.append(node('td', `${new Date(s.at).toLocaleString('ko-KR')}`));
    for (const [key, unit] of [['cpu', '%p'], ['memory', 'GB'], ['disk', 'GB']]) {
      const v = s[key];
      row.append(v.missing ? node('td', `확인 불가 (${v.missing}) — ${pcNext(v.reason)}`, 'state state-error') : node('td', v.text + pcDiff(v, prev?.[key], unit)));
    }
    table.append(row);
  });
  for (const cell of table.querySelectorAll('th,td')) cell.style.cssText += ';border:1px solid #d0d5dd;padding:6px 10px;text-align:left';
  const tag = node('small', '[실측] 이 PC에서 제공 기능이 잰 값 · 예제 모드에서도 PC 값은 실제 값입니다', 'state state-ok');
  tag.style.cssText = 'display:block;width:fit-content;margin:6px 0 0';
  box.append(table, tag);
  return box;
}
// 받은 입력을 기억해 두고 대시보드를 다시 그린 뒤 원래 표시 함수를 그대로 부른다.
function remember(key, render) {
  return (input = {}) => { latest[key] = input; queueMicrotask(drawDashboard); return render(input); };
}
// 대시보드는 첫 번째 학생 칸(계정·기기·세션) 맨 위에 둬서 핵심 기능이 먼저 보이게 한다.
function renderIdentityWithDashboard(input = {}) {
  latest.identity = input;
  dashboard = node('section', null, 'student-dashboard');
  drawDashboard();
  const root = renderIdentity(input);
  root.prepend(dashboard);
  return root;
}

export function createStudentView({ api } = {}) {
  pcApi = typeof api?.get === 'function' ? api : null;
  return {
    renderIdentity: renderIdentityWithDashboard,
    renderDecision: remember('decision', renderDecision),
    renderEvents: remember('events', renderEvents),
    renderStatus: remember('status', renderStatus),
    renderAiConnection: remember('ai', renderAiConnection),
    renderExplanation,
    renderVulnerabilities: remember('scan', renderVulnerabilities),
    renderAction,
  };
}
