// ===================== 사용자 가이드 (2026-12-11 · 12/15 상세판) =====================
// 건호 12/11: 각 화면 캡처를 뼈대로, 왼쪽 설명 + 오른쪽 캡처 자동 넘김
// 건호 12/15: 시연에도 쓰게 더 자세히 — ① 전체 업무 흐름 · 숫자 읽는 법 장 추가 ② 캡처마다 '따라 하기' 설명(캡처와 같이 넘어감)
//             ③ 캡처 위 번호 표시(어디를 보라는지) ④ 현장 개요·상세 탭·여러 사이트·대표 현장별 현황 장 추가
// 건호 12/16: 시뮬레이터 2종(발전량 예측·실행예산)을 영업·사업지원 장에 칸별 사용법으로 · Deal Sheet 구역별 작성·현장 인수 장 추가 (사업관리 장은 그대로)
//  캡처 = legacy/public/guide/*.jpg · 번호 표시 자리 = legacy/public/guide/marks.json (둘 다 scripts/guide-shots.mjs 가 로컬 서버에서 다시 만듦)
//  열기: 첫 화면 '사용자 가이드' 카드 → guide117() · 닫기는 [닫기] 버튼으로만
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CH=[["start","시작하기"],["sales","영업"],["support","사업지원"],["pm","사업관리"],["work","공통 업무"],["exec","대표·임원진"]];
// 슬라이드: c = 장 · t = 제목 · em = 강조 · what = 이 화면은 · tips = 알아두기 · fr = [캡처 파일, 한 줄 제목, 따라 하기 설명] · kind = 캡처 없는 장(flow·terms)
const S=[
 {c:"start",kind:"flow",t:"한눈에 보는",em:"업무 흐름",what:"한 사업이 영업에서 시작해 준공·O&M까지 가는 길입니다. 팀이 바뀌어도 같은 현장 자료가 그대로 이어집니다."},
 {c:"start",t:"첫 화면과",em:"로그인",what:"보는 사람과 팀에 따라 입구 카드가 나뉩니다. 카드마다 들어갈 수 있는 계정이 정해져 있습니다.",
  tips:["다른 화면으로 바꿀 때는 왼쪽 위 로고","임시 비밀번호는 발급 후 7일 안에 첫 로그인","비밀번호 10번 틀리면 15분 잠김"],
  fr:[["start_1","입구 카드 고르기","대표·임원진은 왼쪽 카드, 실무자는 가운데 카드에서 내 팀(영업·사업지원·사업관리)을 고릅니다."],
   ["start_2","로그인","카드를 누르면 로그인 창이 뜹니다. 사번(ID)과 비밀번호를 넣습니다. 처음에는 받은 임시 비밀번호로 들어가 내 비밀번호로 바꿉니다."],
   ["start_3","권한이 없는 카드","권한이 없는 화면은 들어가지지 않고 안내가 나옵니다. 필요하면 관리자(정건호 대리)에게 요청합니다."],
   ["start_4","내 팀 홈으로 이동","로그인하면 그 팀 홈이 바로 열립니다. 메뉴도 그 팀에 필요한 것만 보입니다."],
   ["start_5","내 계정 메뉴","오른쪽 위 내 이름을 누르면 첫 화면(보기 선택), 비밀번호 변경, 로그아웃이 있습니다."]]},
 {c:"start",t:"화면",em:"기본 구성",what:"위쪽 메뉴는 내 팀에 필요한 것만 보입니다. 오른쪽 위에는 어디서든 쓰는 도구가 모여 있습니다.",
  tips:["‹ 이전 = 바로 전 화면으로 (브라우저 뒤로가기와 같음)","엑셀 = 자료 입출력 · 화면 = 보기와 판단","화면마다 [? 도움말]에 그 화면 설명","☀/☾ 로 밝게·어둡게 전환"],
  fr:[["ui_1","메뉴와 도구","위쪽이 메뉴, 오른쪽 위가 도구입니다. '현장' 옆 빨간 숫자는 지연된 마일스톤·수금 건수입니다(현장 수가 아님)."],
   ["ui_2","+ 만들기","새 현장, 새 Task, 새 일정, 새 정기 업무, 발전소 추가, 업체 추가를 여기서 시작합니다."],
   ["ui_3","⇧ 업로드","올리는 엑셀은 두 가지입니다. ERP 실적 데이터와 진행 사업 현황. 아래 칸에 끌어다 놓으면 종류를 알아서 구분합니다."],
   ["ui_4","검색","⌕ 또는 Ctrl+K. 현장·Task·업체를 한 번에 찾아 바로 엽니다."]]},
 {c:"start",kind:"terms",t:"숫자",em:"읽는 법",what:"화면이 달라도 같은 이름이면 같은 기준입니다. 헷갈리기 쉬운 숫자만 모았습니다."},
 {c:"sales",t:"영업 홈 —",em:"파이프라인",what:"진행 중인 영업 기회와, 수주 후 계약 승인을 기다리는 현장을 한 화면에서 봅니다.",
  tips:["다음 마감이 지나면 빨간색","가중 파이프라인 = 금액 × 수주 가능성","수주하면 현장이 만들어지고 '계약 승인 대기'로 올라감"],
  fr:[["sales_1","영업 홈","위쪽 숫자는 진행 중 기회 · 파이프라인 금액 · 가중 파이프라인 · 올해 수주 · 마감 2주 이내입니다. 그 아래가 계약 승인 대기 현장과 진행 중 기회 표입니다."],
   ["sales_3","영업 기회 등록","[+ 영업 기회 등록]을 누르고 사업명 · 수주 구분(입찰/민간) · 단계 · 예상 계약금액 · 수주 가능성 · 다음 마감 · 다음 할 일을 넣습니다."],
   ["sales_2","단계 옮기기와 결과","표의 단계 막대를 누르면 단계가 바뀝니다. 입찰은 사업 발굴 → 입찰 준비·참여 → 낙찰·우선협상, 민간은 사업 발굴 → 제안·견적 → 계약 협상. 결과가 나오면 [수주] 또는 [실주]를 누릅니다."]]},
 {c:"sales",t:"발전량 예측 —",em:"제안 단계",what:"제안 · 견적 단계에서 예상 발전량과 수익을 계산해 제안서에 넣을 그림 · 표를 만듭니다. 메뉴는 영업 › 발전량 예측 시뮬레이터입니다.",
  tips:["입력 칸이 많으면 오른쪽 아래 [입력 항목 모아보기]","안을 [복제]해 조건만 바꿔 비교","단가(SMP · REC · 전기요금)는 기본값 그대로 쓰지 말고 현재 값 확인","정밀 설계값(PVsyst 등)을 대신하지 않음 — 제안 · 검토용"],
  fr:[["sim_1","새 안 만들기와 입지","[+ 새 안]을 누르거나 [현장에서 불러오기]로 현장의 용량 · 유형 · 위치를 가져옵니다. 사업명과 발주처를 적고, 지도에서 현장과 가까운 관측소를 고릅니다. 일사 자료는 기상청 10년이 기본이고, 관측소 값이 지역 실측과 많이 다르면 경고가 뜹니다."],
   ["gs_2","설비 조건","설치 유형(지붕 · 지상 · 수상)을 고르면 경사각 기본값이 들어옵니다. 설비 용량 · 경사각 · 방위각(남 0°) · 음영 손실을 현장 조건으로 고칩니다. 열화율과 분석 기간은 모듈 보증 조건에 맞춥니다."],
   ["gs_3","예측 기준","탭이 세 개입니다. '일사·경사면'은 계산 방식(시간자료 계산이 기본), '실측 보정'은 실제 발전소가 설계값보다 덜 나오는 정도(기본 −13.8%), '보증 검토'는 발전량 보증 조건이 있을 때 미달 확률을 봅니다."],
   ["gs_4","수익 모델","자가소비 · PPA · SMP+REC 판매 · 고정가격 계약 중 하나를 고르면 그 모델에 필요한 단가 칸만 나옵니다. 투자비 · 운영비 · 금융 조건은 아래 접힌 칸을 열어 넣습니다."],
   ["gs_5","결과 보고서","입력을 바꾸면 아래 보고서가 바로 다시 계산됩니다. 맨 위 4칸은 연간 발전량(1년차) · 일평균 발전시간 · 분석 기간 누적 수익 · 사업 IRR과 투자 회수 기간입니다."],
   ["gs_6","그림 · 표 복사","그림에 마우스를 올리면 [그림 복사] · [PNG 저장]이, 표 위에는 [표 복사]가 있습니다. 한글 · 워드 · PPT에 붙여 넣으면 서식이 유지됩니다."],
   ["gs_7","수익 모델 비교와 출력","같은 발전량으로 네 가지 수익 모델의 수익 · NPV · IRR · 투자 회수를 한 표에서 비교합니다. 맨 아래 종합 의견은 [문안 복사]로 옮기고, 화면 위 [보고서 (인쇄·PDF)]로 전체를 출력합니다."]]},
 {c:"sales",t:"실행예산 시뮬레이터 —",em:"견적 · 이윤 검토",what:"견적 금액에서 이윤이 얼마 남는지 품목별로 짜 보는 계산 도구입니다. 현장의 실행예산 원본은 바뀌지 않습니다. 메뉴는 영업 › 실행예산 시뮬레이터입니다.",
  tips:["흰 칸 = 입력 · 회색 점선 칸 = 자동 계산","모듈 출력(W)은 규격 칸 한 곳에만 입력","금액은 원 단위 · VAT 별도","안을 [복제]해 단가 · 계약금액만 바꿔 비교"],
  fr:[["sim_2","새 안과 기본 정보","[+ 새 안]으로 시작합니다. 사업명 · 용량(kWp) · 계약금액(VAT 별도) · 문서차수를 먼저 넣습니다. 용량과 계약금액은 아래 모든 줄의 계산 기준입니다. 그 아래 4칸은 계약금액 · 직접비계 · 이윤(계약금액 − 직접비계) · Wp당 직접비입니다."],
   ["bs_2","편성 — 산출 방법 6가지","표 위 '입력 방법'에 산출 방법별로 넣는 값과 예가 있습니다. 모듈 · 수량 × 단가 · 설비 용량 × Wp 단가 · 설비 용량 × kWp 단가 · 계약금액 × % · 일식 중에서 줄마다 고릅니다."],
   ["bs_3","편성 — 품목 추가와 산출 내역","분류(기자재 · 외주비 · 영업비 · 경비) 줄의 [+ 품목 추가]에서 품목을 고르면 맞는 산출 방법으로 줄이 생깁니다. 산출 방법에 따라 넣을 칸만 나옵니다. 모듈은 규격에 1매 출력(W), 산출 내역에 Wp당 단가를 넣으면 매수(올림)와 금액이 계산됩니다. 다른 품목의 규격은 엑셀에 찍히는 설명이라 비워도 계산에는 영향이 없습니다."],
   ["bs_4","분배 도구 — 목표 이윤률 역산","목표 이윤률을 넣으면 허용 직접비와 지금 직접비의 차이가 나옵니다. 나눌 줄을 체크하고 [적용]을 누르면 그 줄의 단가가 목표에 맞게 바뀝니다."],
   ["bs_5","민감도","모듈 단가 · 기자재 · 외주비 · 경비 · 계약금액이 바뀔 때 이윤이 얼마나 움직이는지 봅니다. 오른쪽 표는 모듈 단가와 외주비 변동 조합별 이윤률입니다. 빨강은 적자, 주황은 3% 미만입니다."],
   ["bs_6","자금수지와 엑셀","수금 회차와 품목별 지급조건(비율 · 월)을 넣으면 월별 현금흐름과 누적 최저점(필요 자금)이 나옵니다. 다 되면 위쪽 [엑셀 내려받기]로 갑지 · Supply list · 자금수지 세 시트를 받습니다."]]},
 {c:"sales",t:"수주 후 —",em:"Deal Sheet · 개요서",what:"수주한 현장은 Deal Sheet(사업 구조 요약)를 채우고, 그 내용으로 만들어지는 개요서로 승인을 받습니다.",
  tips:["입력 체크 n/10 — 빠진 칸이 보임","개요서는 여러 쪽이어도 표가 중간에 끊기지 않음","이익률이 기준 아래면 개요서에 표시"],
  fr:[["sales_4","현장 목록","영업 계정의 '현장'에는 영업 단계(계약 승인 대기) 현장만 보입니다. 카드를 눌러 엽니다."],
   ["sales_5","Deal Sheet 채우기","왼쪽 6개 구역(프로젝트 개요 · 계약 구도 · 수익 구조·조건 · 주요 기자재 · 특별조건·리스크 · 인수인계 자료)을 차례로 채웁니다. 오른쪽 손익 요약은 입력하는 대로 계산되고, 입력 체크에서 빠진 칸이 보입니다."],
   ["sales_6","개요서 미리보기","Deal Sheet 내용이 결재용 사업 개요서로 정리됩니다. 인쇄하거나 PDF로 저장합니다."]]},
 {c:"sales",t:"Deal Sheet —",em:"구역별 작성",what:"Deal Sheet는 사업 구조를 한 장으로 정리한 원본입니다. 여기에 쓴 내용이 개요서 · 승인 · 사업지원 인수 · 현장 개요까지 그대로 쓰입니다. 현장을 열고 위쪽 [Deal Sheet] 탭으로 들어갑니다.",
  tips:["* 표시 = 필수 칸 (완성도 계산에 포함)","자동 저장 · 바뀐 내용은 변경 이력에 칸 단위로 남음","화면에서 고쳐도 되고 엑셀로 올려도 됨 — 마지막 입력 우선","입력 체크는 막는 기능이 아니라 빠진 칸 안내"],
  fr:[["sales_5","1 프로젝트 개요","프로젝트명 · 사업 유형 · 설치용량 · 사업지 · 원청 · 준공 예정일 · 원청 계약 체결일 · 사업구도 한 줄 요약이 필수입니다. 아래 '운영 정보'(구분 · 설치방식 · 발주처 담당 · 태그)는 완성도에 들어가지 않습니다."],
   ["ds_2","2 계약 구도","원청(매출) 계약과 협력업체(매입) 계약을 업체 카드로 넣습니다. 카드마다 계약금액 · 계약일 · 상태와 회차(비율 · 금액 · 조건 · 예정일)를 적고, [+ 협력업체 추가]로 업체를 늘립니다. 여기 금액이 3번 수익 구조의 매출 · 매입 합계가 됩니다."],
   ["ds_3","3 수익 구조·조건","매출 − 매입 − 기타 직접비 = 예상 이익이 계산됩니다. 직접 넣는 금액은 기타 직접비(보험 · 금융비용 · 예비비)뿐입니다. 수금 · 지급 조건과 자금 부담은 글로 적고, 수금 회차가 있으면 [회차 내용으로 채우기]를 씁니다."],
   ["ds_4","4 주요 기자재","품목 · 제조사 · 모델 · 수량/규격 · 공급 업체 · 자사제품 여부를 줄 단위로 넣습니다. 모듈 · 인버터 줄은 현장 개요의 기자재와 같이 바뀝니다."],
   ["ds_5","5 특별조건·리스크","원청 계약과 협력업체 계약의 조건 차이를 항목별로 적습니다. 아래 칩(발전량 보증 · 준공 기한/지체상금 · 하자·성능 보증 등)을 눌러 해당하는 항목만 추가하고, 대응 방안과 상태(해소 / 확인 필요)를 넣습니다. 왼쪽 목록에 해소된 항목 수가 나옵니다."],
   ["ds_6","6 인수인계 자료","다음 팀으로 넘길 자료의 파일명 · 보관 위치를 적습니다. 인수 확인 칸은 받는 쪽에서 '확인'으로 바꿉니다."],
   ["ds_7","손익 요약 · 입력 체크 · 엑셀","오른쪽은 어느 구역에서든 보입니다. 입력 체크 항목을 누르면 그 칸으로 이동합니다. [엑셀 받기]는 지금 화면 값으로 사업구조 요약 양식을 만들고, [엑셀로 올리기]는 바뀌는 칸을 먼저 보여 준 뒤 반영합니다."]]},
 {c:"sales",t:"승인",em:"요청과 결재 의견",what:"그룹웨어 결재처럼 제목·내용·변경 내역을 붙여 요청하고, 의견을 대화처럼 주고받습니다.",
  tips:["변경 내역 표는 자동 — 따로 적지 않아도 됨","결재 창의 의견은 요청자·결재자 모두 볼 수 있음","승인되면 그 시점 내용이 Rev 로 저장"],
  fr:[["sales_7","승인 요청 작성","제목과 요청 내용을 확인하고 결재 라인(기안 → 승인)을 본 뒤 [승인 요청 올리기]를 누릅니다. 두 번째 요청부터는 직전 승인 대비 바뀐 내용이 자동으로 채워집니다."],
   ["sales_8","결재 창","결재 라인과 상태, 의견 대화, 그 시점 개요서를 한 창에서 봅니다. 반려되면 사유를 보고 고쳐서 [새 승인 요청]으로 다시 올립니다."]]},
 {c:"support",t:"사업지원 홈 —",em:"착공 준비",what:"계약 승인부터 착공 전까지(인수 · 설계 · 인허가 · 공사계획신고) 현장을 단계별로 봅니다.",
  tips:["지연 · 2주 안 일정 필터","오른쪽에 2주 일정 · 지연·주의 목록","착공하면 사업관리로 넘어감"],
  fr:[["sup_1","사업지원 홈","위쪽 숫자는 착공 전 현장 · 영업에서 인수 · 인허가 진행 · 이번 주 일정 · 지연 현장입니다. 단계별 현장 칸을 누르면 아래 표가 그 단계 현장만 남습니다."],
   ["sup_2","착공 전 현장 표","현장마다 단계 · 마일스톤 완료 개수 · Deal Sheet 완성도 · 다음 일정 · 지연 건수가 한 줄입니다. 행을 누르면 현장 개요로 들어갑니다."],
   ["sup_3","영업에서 넘어온 현장","계약 승인이 끝난 현장이 여기로 옵니다. Deal Sheet를 확인하고 인수한 뒤 설계·인허가를 시작합니다. 오른쪽은 다가오는 인허가 일정입니다."]]},
 {c:"support",t:"현장 인수 —",em:"Deal Sheet 확인",what:"영업에서 넘어온 현장은 Deal Sheet를 읽고 인수합니다. 받은 자료를 다시 입력하지 않고, 영업이 쓴 내용을 이어서 고쳐 씁니다.",
  tips:["구역별 작성 방법은 영업 장의 'Deal Sheet — 구역별 작성'","인수 확인이 모두 '확인'이면 인수인계 완료","고친 칸은 변경 이력에 누가 · 언제 · 이전 → 이후로 남음"],
  fr:[["sd_1","현장 열기","사업지원 홈의 표나 '현장' 메뉴에서 현장을 누르면 개요가 열립니다. 맨 위가 진행 단계, 그 아래 주황 띠가 아직 비어 있는 항목입니다. 위쪽 탭의 [Deal Sheet]나 개요의 Deal Sheet 완성도 칸을 누르면 Deal Sheet로 갑니다."],
   ["sd_2","계약 구도 확인","원청 계약과 협력업체 계약의 금액 · 계약일 · 상태를 확인합니다. 설계 · 인허가 중에 업체나 금액이 바뀌면 여기서 고칩니다. 오른쪽 손익 요약이 같이 바뀝니다."],
   ["sd_3","인수인계 자료","영업이 적어 둔 자료 목록을 받은 대로 '확인'으로 바꿉니다. 못 받은 자료는 '미확인'으로 두고 비고에 사유를 적습니다. 착공 뒤 사업관리팀으로 넘길 때도 같은 표를 씁니다."],
   ["ds_7","엑셀로 주고받기","[엑셀 받기]로 사업구조 요약 양식을 받아 보고 · 기안에 첨부합니다. 엑셀에서 고쳤으면 [엑셀로 올리기]로 반영합니다. 올리기 전에 바뀌는 칸을 먼저 보여 줍니다."]]},
 {c:"support",t:"시뮬레이터 —",em:"실행예산 · 발전량 검토",what:"사업지원 메뉴에도 같은 두 시뮬레이터가 있습니다. 실행예산을 확정하거나 바꾸기 전에 이윤 변화를 먼저 계산해 봅니다.",
  tips:["계산 도구 — 현장 실행예산은 이 화면에서 바뀌지 않음","기준안 = 불러온 시점의 현장 승인 실행예산","칸별 입력 방법은 영업 장의 시뮬레이터 설명"],
  fr:[["bsf_1","현장 실행예산에서 불러오기","[현장 실행예산에서 불러오기…]에서 현장을 고르면 승인된 실행예산 항목이 줄로 들어오고, 그 상태가 기준안으로 고정됩니다. 모듈 외의 줄은 '일식'(금액 직접)으로 들어오므로, 필요하면 산출 방법을 바꿔 단가로 풉니다."],
   ["bsf_2","기준 대비 비교","단가나 금액을 바꾼 뒤 '기준 대비 비교'를 보면 항목별 증감과 이윤 증감 원인이 큰 순서로 나옵니다. 변경 실행예산을 올리기 전에 확인합니다."],
   ["bs_4","분배 도구","목표 이윤률에 맞추려면 어느 줄을 얼마나 줄여야 하는지 역산합니다."],
   ["sim_2","엑셀 내려받기","[엑셀 내려받기]로 갑지 · Supply list · 자금수지를 받습니다. 현장 실행예산은 확정된 뒤 현장 원가 탭에서 실행예산 엑셀을 올려 반영합니다."],
   ["gs_8","발전량 보증 검토","발전량 보증 조건이 있는 계약은 발전량 예측의 예측 기준 › 보증 검토에서 보증량과 보전 단가를 넣어 미달 확률과 예상 보전액을 봅니다. 내부 검토용이라 보고서에는 들어가지 않습니다."]]},
 {c:"support",t:"인허가 ·",em:"Task · 진행사항",what:"사업지원 메뉴의 인허가 · Task · 진행사항은 사업지원 현장 것만 보입니다.",
  tips:["팀 구분: 적힌 팀 우선, 없으면 현장 단계 기준","새로 쓰는 Task·기록은 보고 있던 팀으로 저장","인허가 완료일을 넣으면 현장 단계 표시에도 반영"],
  fr:[["sup_4","인허가","현장별 인허가 마일스톤입니다. 담당 · 계획일 · 완료일 · 상태를 표에서 바로 고칩니다. 캘린더에 체크하면 일정에도 나옵니다."],
   ["sup_5","사업지원 Task","할 일은 Task로 만들고 마감을 넣습니다. 여기에는 사업지원 현장 Task만 보입니다."],
   ["sup_6","사업지원 진행사항","통화·협의 결과처럼 기록만 남길 것은 진행사항에 적습니다. Task 처리 내용도 현장 카드에 자동으로 모입니다."]]},
 {c:"pm",t:"사업관리 홈 —",em:"시공 · 수금",what:"착공 이후 현장의 단계 · 마일스톤 · 수금을 한 화면에서 봅니다.",
  tips:["수금 = 계약(VAT 포함) 대비 수금 완료","마일스톤은 %가 아니라 완료/전체 개수","단계 칸을 누르면 그 단계 현장만"],
  fr:[["pm_1","사업관리 홈","위쪽 숫자는 착공 이후 현장 · 평균 마일스톤 · 수금 완료 · 2주 수금 예정 · 지연 현장입니다. 단계별 현장은 착공 → 조달 → 시공 → 사용전검사 → 준공·인계 → O&M 순입니다."],
   ["pm_2","착공 이후 현장 표","[지연]·[2주 안 일정]으로 먼저 볼 현장을 고릅니다. 현장마다 단계 · 마일스톤 완료 개수 · 수금률 · 다음 일정 · 지연 건수가 보이고, 행을 누르면 현장 개요가 열립니다. 오른쪽은 2주 일정과 지연·주의 목록입니다."],
   ["pm_3","수금 현황","현장별로 받은 금액 / 계약금액(VAT 포함)과 다음 수금 회차를 보여 줍니다. 미수가 큰 순입니다."]]},
 {c:"pm",t:"현장 찾기와",em:"진행 단계",what:"현장 하나의 모든 자료는 현장 상세에 모여 있습니다. 들어가면 맨 위에서 지금 어느 단계인지부터 보입니다.",
  tips:["현장 목록은 내 팀 현장만 · [전체 현장 보기]로 전체","현재 단계는 깜박이는 원","미작성 항목은 미정이면 그대로 두어도 됨"],
  fr:[["pm_4","현장 목록","카드 · 표 · 단계 보드로 바꿔 볼 수 있습니다. 카드에는 계약금액 · 준공기한 · 단계(n/12) · 마일스톤 완료 개수 · 진행률(회계)이 나옵니다."],
   ["pm_5","진행 단계와 미작성 안내","맨 위 한 줄이 진행 단계입니다. 발굴·검토부터 O&M까지 12단계가 나열되고, 끝난 단계는 체크, 현재 단계는 깜박입니다. 단계마다 마일스톤 완료 개수와 다음 일정이 붙습니다. 그 아래 주황 띠는 비어 있는 항목이고, 누르면 입력하는 곳으로 갑니다."]]},
 {c:"pm",t:"현장 개요 —",em:"01 ~ 07 칸",what:"현장 개요는 한 장으로 보는 요약입니다. 계약 · 기자재 · 관계자 · 자금 흐름 · 원가 · 인허가 · 리스크 순서로 읽습니다.",
  tips:["표가 길어도 칸 안에서 따로 스크롤하지 않음","금액은 억 단위(소수 둘째 자리)","칸의 값은 각 탭에서 입력한 것이 모인 것"],
  fr:[["pm_11","01 ~ 03 · 계약과 관계자","01 기본정보·수익성은 계약금액 · 실행예산 · 그 차이(계획 마진) · 설치용량입니다. 02는 주요 기자재와 조달 일정, 03은 원청과 담당자입니다."],
   ["pm_12","04 · 공정 × 월별 자금 흐름","월마다 계획 공정률과 그 달 마일스톤, 수금 · 집행 금액이 카드 하나입니다. 아래 그래프는 수금 · 집행 · 누적 순현금 흐름입니다."],
   ["pm_13","05 ~ 07 · 원가 · 인허가 · 리스크","05는 실행예산 구성과 항목별 예산 대비 집행, 06은 인허가 · 계통 · 준공 관문의 완료 여부, 07은 지연 · 경고 목록입니다."]]},
 {c:"pm",t:"현장 상세 —",em:"탭별 입력",what:"개요에 보이는 숫자는 각 탭에서 입력합니다. 자주 쓰는 세 탭입니다.",
  tips:["같은 회차를 수금 회차와 월 기성 두 곳에 넣지 않기","실행예산은 화면에서 고치지 않고 ERP 엑셀로만","마일스톤 완료일을 넣으면 지연 · 단계 표시가 자동"],
  fr:[["pm_15","기성·수금·지급","위는 발주처에서 받을 수금 회차(비율 · 금액 · 조건 · 예정 · 청구일 · 입금), 가운데는 협력사에 줄 지급 회차, 아래는 월 기성 회차입니다."],
   ["pm_16","원가","실행예산은 ERP 엑셀 양식으로 올립니다. ERP 결산 · 전표가 올라오면 항목별 예산 대비 집행이 막대로 나옵니다."],
   ["pm_17","마일스톤","단계별로 묶여 있습니다. 끝난 일은 완료일을 넣고, 일정이 바뀌면 계획일을 고칩니다. [기본 마일스톤 불러오기]로 표준 목록을 넣을 수 있습니다."]]},
 {c:"pm",t:"사이트가",em:"여러 곳인 현장",what:"한 계약에 사이트가 여러 곳이면(예: 서부발전 6개소) Deal Sheet를 메인과 사이트로 나눠 씁니다.",
  tips:["메인 = 계약 전체와 사이트 배분","승인은 사이트 Deal Sheet마다 따로","원청 · 계약일 등 공통 칸은 메인 값을 그대로 씀"],
  fr:[["pm_18","메인 Deal Sheet — 사이트별 배분","Deal Sheet 위에 [메인]과 사이트 이름이 한 줄로 나옵니다. 메인에서 계약금액을 사이트별 매출 · 기타 직접비로 나눠 적고, 업체와 수금 회차를 사이트에 배정합니다."],
   ["pm_19","사이트 Deal Sheet","사이트 이름을 누르면 그 사이트의 Deal Sheet입니다. 메인에서 배분한 값이 들어와 있고, 입력 체크와 승인 요청은 사이트별로 합니다."],
   ["pm_20","사이트 탭","사이트별 단계 · 준공 예정 · 지연 마일스톤을 카드로 봅니다. 사이트 카드를 누르면 그 사이트 상세가 열립니다."]]},
 {c:"pm",t:"기성 · 실적 ·",em:"보고",what:"기성 청구, 실적 요약, 주간보고, 보고서·엑셀 출력을 다룹니다. ERP 엑셀을 올리면 대부분 자동으로 채워집니다.",
  tips:["주간보고 수금 = 선급금 포함 · 총누적 = 전년 이월 + 당해","발전량보증비는 영업이익에서 기본 제외(체크 시 반영)","회사 전체 매출·이익은 실적관리 › 연간 손익실적"],
  fr:[["pm_6","기성 청구","전체 현장의 청구 누계 · 선급금 · 수금 · 미수금 · 기한 지남 · 청구 예정을 봅니다. 현장 카드에서 그 현장의 청구 회차로 들어갑니다."],
   ["pm_8","실적 요약","현장별 분석 화면입니다. 계약잔액 · 미수금 · 현금 과부족과, 현장별 진행률(회계) 대 원가 집행률을 봅니다."],
   ["pm_9","주간보고","위의 STEP 1~5 순서로 진행합니다. ERP 데이터 업로드 → 검증 확인 → 계획공정률·RAG·현안 → 활동 내역 작성 → 주간 확정."],
   ["pm_10","보고서 · 엑셀","경영보고 · 실적 분석 · 실적현황 · 경영계획 · 주간보고 등 보고용 출력물을 한곳에서 내려받습니다."],
   ["pm_7","마일스톤 공정표","전체 현장의 마일스톤을 월별 한 장으로 봅니다. 사이트가 있는 현장은 사이트별로 줄이 나뉩니다."]]},
 {c:"work",t:"Task —",em:"할 일 관리",what:"Task는 마감이 있는 할 일입니다. 현장 · A/S · O&M · 개인 업무를 한곳에서 관리합니다.",
  tips:["보기 4가지: 현장별 · 목록 · 상태 보드 · 표","표 보기에서는 상태를 표에서 바로 변경","완료한 Task는 '완료 보관'으로"],
  fr:[["work_1","Task","위쪽 숫자는 진행중 · 대기 · 예정 · 마감 임박(7일 내) · 캘린더 등록입니다. 현장 칩과 상태 칩으로 거르고, [+ 새 Task]로 만듭니다."],
   ["work_6","표 보기","시공 · A/S · O&M으로 구분해 한 표로 봅니다. 인지일 · 마감일 · 우선순위 · 상태 · 잔여일 · 최근 진행이 한 줄이고, [엑셀 다운로드]로 그대로 내려받습니다."]]},
 {c:"work",t:"진행사항 —",em:"현장 경과",what:"진행사항은 현장에서 있었던 일의 기록입니다. Task · 마일스톤 · 사내 양식 · 직접 쓴 기록이 자동으로 모입니다.",
  tips:["14일 넘게 경과가 없으면 카드가 흐려짐","따로 남길 것만 [+ 기록 남기기]","전체 흐름 = 날짜별로 모든 현장"],
  fr:[["work_2","현장 카드","현장마다 미결 Task · 진행 기록 수와 최근 경과가 보입니다. 카드를 누르면 그 현장의 전체 경과가 열립니다."],
   ["work_3","전체 흐름","모든 현장의 기록을 날짜순으로 봅니다. 기간(7일 · 30일 · 90일)과 종류(Task · 마일스톤 · 사내 양식 · 진행 기록)로 거릅니다."]]},
 {c:"work",t:"결재",em:"이력",what:"지난 요청까지 모든 승인 · 반려 · 취소 기록을 한 표로 봅니다.",
  tips:["'내 요청만'으로 내가 올린 것만","지난 결재는 읽기 전용","결재 의견 · 반려 사유가 표에 한 줄로"],
  fr:[["work_4","결재 이력","결과별(진행 중 · 승인 · 반려 · 취소)로 거르거나 현장 · 제목 · 사람 · 사유로 검색합니다."],
   ["work_5","지난 결재 보기","행을 누르면 그 건의 결재 라인과 의견 대화, 그 시점 개요서가 열립니다."]]},
 {c:"exec",t:"대표 · 임원진",em:"홈",what:"사업부 전체를 숫자와 흐름으로 한 페이지에서 봅니다. 위에서 아래로 숫자 → 추이 → 흐름 → 안건 → 현장 순입니다.",
  tips:["같은 숫자는 한 곳에만 — 자세한 손익은 연간 손익실적","칸을 누르면 그 내용의 원본 화면으로","[이미지 저장] · [PDF·인쇄]로 그대로 보고"],
  fr:[["ex_1","핵심 숫자와 매출 추이","맨 위 6칸은 당월 매출(결산 전 예상) · 연간 매출 · 영업이익 · 신규 수주 · 수주잔고 · 수금입니다. 아래 그래프는 버튼으로 매출액 · 매출총이익 · 영업이익, 누적 · 월별을 바꿔 봅니다."],
   ["ex_7","원가 집행 흐름","ERP 원가 전표(외주비 · 경비)와 수금 전표를 날짜별로 봅니다. 기간은 30일 · 3개월 · 6개월입니다."],
   ["ex_2","사업 흐름과 요청 안건","사업 흐름은 영업 → 계약 승인 → 사업지원 → 사업관리 구간별 건수와 금액입니다. 요청 안건은 대표 판단 · 경영진 요청 · 사업부장 확인으로 나뉘고, [결정 기록]으로 결정 내용을 남깁니다."],
   ["ex_3","현장 지도","진행 중 현장의 위치와 지역별 합계입니다."]]},
 {c:"exec",t:"현장별 현황 —",em:"단계와 상태",what:"모든 현장을 한 표로 봅니다. 각 현장이 전체 절차 중 어디에 와 있는지, 무엇이 문제인지가 한 줄에 나옵니다.",
  tips:["진행률은 회계 기준 — 결산이 끝난 달까지만 반영","상태 배지 아래에 이유가 한 줄","행을 누르면 그 현장 개요"],
  fr:[["ex_4","현장별 현황 표","단계 칸의 점선이 전체 12단계이고 깜박이는 점이 현재 위치입니다. 진행률(회계) · 계획 마진 · 미수 · 다음 일정이 이어지고, 맨 오른쪽 상태는 ■ 지연·위험 / ▲ 주의 / ● 정상 세 가지입니다."],
   ["ex_8","현장을 누르면","그 현장의 개요가 열립니다. 맨 위에 같은 12단계가 크게 나오고, 단계마다 마일스톤과 다음 일정이 보입니다."]]},
 {c:"exec",t:"승인",em:"하기",what:"승인 요청이 자동으로 모입니다. 결재 창에서 내용 · 변경 내역 · 개요서를 보고 승인 · 반려합니다.",
  tips:["메뉴 숫자 = 대기 중인 요청 수","승인하면 그 시점 내용이 Rev 로 저장","반려는 사유가 필요"],
  fr:[["ex_5","승인 화면","위에 대기 중인 요청이 카드로 나오고, 아래는 지난 결재 이력입니다."],
   ["ex_6","결재 창","요청 내용과 직전 승인 대비 바뀐 숫자, 개요서를 확인합니다. 의견을 남기거나 [승인] · [반려]를 누릅니다."]]},
];
// ---- 캡처 없는 장 ① 업무 흐름
const FLOW=[
 {k:"sales",c:"#b26a00",n:"영업",st:["발굴·검토","입찰·제안","계약"],who:"영업팀",
  job:["영업 기회 등록 · 단계 관리","수주하면 현장 자동 생성","Deal Sheet 작성 → 개요서"],scr:"영업 홈 · Deal Sheet",go:"sales"},
 {k:"gate",c:"#d9770b",n:"계약 승인",st:["개요서 결재"],who:"대표·임원진",
  job:["승인 요청이 자동으로 모임","내용 · 변경 내역 · 개요서 확인","승인 시점 내용이 Rev로 저장"],scr:"승인",go:"exec"},
 {k:"support",c:"#7c3aed",n:"사업지원",st:["설계","인허가","착공 준비"],who:"사업지원팀",
  job:["영업에서 현장 인수","인허가 · 공사계획신고","실행예산 확정"],scr:"사업지원 홈 · 인허가",go:"support"},
 {k:"pm",c:"#2f6fed",n:"사업관리",st:["착공","조달","시공","사용전검사·COD","준공·인수인계"],who:"사업관리팀",
  job:["마일스톤 · 공정 관리","기성 청구 · 수금 · 지급","원가 · 주간보고"],scr:"사업관리 홈 · 현장 상세",go:"pm"},
 {k:"om",c:"#0f8a7e",n:"O&M",st:["O&M"],who:"O&M",
  job:["준공 후 발전소로 이관","하자보증 · 유상 O&M","A/S Task"],scr:"O&M · Task",go:"work"}];
function flowHtml(){const LN=FLOW.filter(f=>f.k!=="gate"),tot=LN.reduce((s,f)=>s+f.st.length,0);let no=0;
 return`<div class="g8-fl"><div class="g8-fll" style="grid-template-columns:repeat(${tot},minmax(0,1fr))">${LN.map(f=>f.st.map(x=>{no++;return`<div class="s ${no===8?"cur":""}" style="--c:${f.c}"><i>${no===8?"":no}</i><span>${esc(x)}</span></div>`}).join("")).join("")}</div>
 <p class="g8-fln">현장을 열면 맨 위에 이 줄이 그대로 나옵니다. 끝난 단계는 체크, 지금 단계는 깜박입니다 (위 예시는 12단계 중 8번째 '조달'). 계약 승인은 단계가 아니라 계약과 설계 사이의 결재입니다.</p>
 <div class="g8-flc">${FLOW.map((f,i)=>`<button class="g8-flk" style="--c:${f.c}" onclick="gd118Go(${S.findIndex(x=>x.c===f.go&&!x.kind)})"><span class="tg">${i+1} · ${esc(f.who)}</span><b>${esc(f.n)}</b><em>${f.st.map(esc).join(" → ")}</em><ul>${f.job.map(j=>`<li>${esc(j)}</li>`).join("")}</ul><span class="sc">쓰는 화면 <strong>${esc(f.scr)}</strong> →</span></button>`).join("")}</div>
 <div class="g8-flx"><div><b>한 번 넣은 자료는 다시 넣지 않습니다</b><span>영업이 쓴 Deal Sheet가 승인 · 인수 · 현장 개요까지 그대로 이어집니다. 팀이 바뀌어도 같은 현장입니다.</span></div>
  <div><b>엑셀은 자료 입출력, 화면은 보기</b><span>ERP 실적과 진행 사업 현황은 엑셀로 올리고, 화면에서는 카드 · 그래프로 확인합니다. 화면에서 고친 값은 마지막 입력이 우선입니다.</span></div>
  <div><b>빈 곳은 시스템이 알려 줍니다</b><span>현장에 들어가면 미작성 항목이 맨 위에 뜹니다. 미정이면 그대로 두고, 정해지면 눌러서 채웁니다.</span></div></div></div>`}
// ---- 캡처 없는 장 ② 숫자 읽는 법
const TERMS=[
 ["진행률(회계)","누적 진행매출 ÷ 계약금액","원가 투입 기준(누적원가 ÷ 실행예산)이라 ERP 결산이 끝난 달까지만 반영됩니다. 주간보고의 '공정률'과 같은 값입니다.","대표 홈 · 실적 요약 · 현장 목록"],
 ["마일스톤 4/9","완료한 마일스톤 수 / 전체","일정이 얼마나 끝났는지입니다. 진행률과 다른 숫자라 %로 쓰지 않습니다.","팀 홈 표 · 현장 목록 · 진행 단계"],
 ["계획 마진","(계약금액 − 실행예산) ÷ 계약금액","실행예산이 있어야 나옵니다. 없으면 Deal Sheet의 예상 이익률을 씁니다.","현장 개요 · 대표 홈 현장별 현황"],
 ["수금률","수금 완료 ÷ 계약금액(VAT 포함)","등록한 회차가 아니라 계약금액 전체가 분모입니다.","사업관리 홈 · 현장 목록"],
 ["수주잔고","계약금액 − 현장 누적 진행매출","앞으로 매출로 잡힐 남은 금액입니다.","대표 홈"],
 ["상태 3단계","■ 지연·위험 / ▲ 주의 / ● 정상","■ 준공기한 경과 · 적자 예상 · 현안 진행 · 핵심 일정(착공 · 사용전검사 · 준공 · 수금 조건) 30일 넘게 지연. ▲ 그 밖의 일정 지연 · 미수금.","대표 홈 현장별 현황"],
 ["금액 단위","억 원 · 소수 둘째 자리","계약금액은 VAT 별도, 수금은 VAT 포함으로 적습니다. 1억 미만도 0.82억처럼 억으로 씁니다.","모든 화면"],
 ["영업이익","발전량보증비 제외가 기본","체크하면 반영한 값으로 바뀌고, 회계 기준 값도 함께 적혀 있습니다.","대표 홈 · 연간 손익실적"]];
function termsHtml(){return`<div class="g8-tm">${TERMS.map(([n,f,d,w])=>`<div class="g8-tmc"><b>${esc(n)}</b><em>${esc(f)}</em><p>${esc(d)}</p><span>${esc(w)}</span></div>`).join("")}</div>`}
const IMG=f=>"/guide/"+f+".jpg";
let cur=0,timer=null,paused=false,fi=0,MK=null;
const INT=6500;
function chIdx(c){return CHX(c)}
function CHX(c){return CH.findIndex(x=>x[0]===c)}
function marksOf(f){return(MK&&MK[f])||[]}
function head(s){const n=CHX(s.c)+1,cn=CH[n-1][1],within=S.filter(x=>x.c===s.c),k=within.indexOf(s)+1;
 return`<div class="g8-k"><span class="no">${n}</span>${esc(cn)}${within.length>1?` <span class="g8-kn">${k} / ${within.length}</span>`:""}</div><h1 class="g8-t">${esc(s.t)} <em>${esc(s.em)}</em></h1>${subNav(s,within)}`}
function subNav(s,within){const i=S.indexOf(s),nx=S[i+1],same=nx&&nx.c===s.c;
 return`<nav class="g8-sub">${within.map((x,k)=>`<button class="${x===s?"on":""}" onclick="gd118Go(${S.indexOf(x)})"><i>${k+1}</i>${esc(x.t+" "+x.em)}</button>`).join("")}${nx?`<button class="nx" onclick="gd118Go(${i+1})">${same?"다음":"다음 장 · "+esc(CH[CHX(nx.c)][1])} →</button>`:""}</nav>`}
function stepHtml(s){return s.fr.map(([f,cap,d],j)=>{const M=marksOf(f);
 return`<li class="${j===0?"on":""}" onclick="gd118Fr(${j},1)"><span class="n">${j+1}</span><div><b>${esc(cap)}</b><p>${esc(d||"")}</p>${M.length?`<ol class="mk">${M.map((m,k)=>`<li><i>${k+1}</i>${esc(m[4])}</li>`).join("")}</ol>`:""}</div></li>`}).join("")}
function slideHtml(i){if(i<0)return tocHtml();const s=S[i];
 if(s.kind)return`${head(s)}<p class="g8-lead">${esc(s.what)}</p>${s.kind==="flow"?flowHtml():termsHtml()}`;
 return`${head(s)}
 <div class="g8-case"><div class="g8-info"><div class="g8-ci"><span class="cl">이 화면은</span><p>${esc(s.what)}</p></div>
  <div class="g8-ci ask"><span class="cl">따라 하기 <small>누르면 그 화면에서 멈춤</small></span><ol class="g8-st" id="g8st">${stepHtml(s)}</ol></div>
  <div class="g8-ci"><span class="cl">알아두기</span><ul>${s.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div></div>
 <div class="g8-car"><div class="g8-chd"><i class="lv"></i><b>실제 화면</b><span class="cnt" id="g8cnt">1 / ${s.fr.length}</span></div>
  <div class="g8-frs" onclick="gd118Pause()">${s.fr.map(([f,cap],j)=>`<figure class="g8-fr ${j===0?"on":""}"><div class="g8-shot"><div class="g8-im"><img src="${IMG(f)}" alt="" loading="${j<2?"eager":"lazy"}" onerror="this.closest('.g8-shot').classList.add('miss')">${marksOf(f).map((m,k)=>`<span class="g8-mk" style="left:${m[0]}%;top:${m[1]}%;width:${m[2]}%;height:${m[3]}%"><i>${k+1}</i></span>`).join("")}</div><div class="ph"><b>캡처 준비 중</b><small>${esc(f)}.jpg</small></div></div><figcaption><span class="fn">${j+1}</span>${esc(cap)}</figcaption></figure>`).join("")}</div>
  <div class="g8-bar"><button class="g8-pb" onclick="gd118Fr(fi118()-1,0)" aria-label="이전 화면">‹</button><div class="g8-dots">${s.fr.map((_,j)=>`<i class="${j===0?"on":""}" onclick="gd118Fr(${j},0)"></i>`).join("")}</div><button class="g8-pb" onclick="gd118Fr(fi118()+1,0)" aria-label="다음 화면">›</button><div class="g8-prog"><i id="g8pg"></i></div><button class="g8-pz" id="g8pz" onclick="gd118Pause()">자동 넘김 · 누르면 멈춤</button></div></div></div>`}
function tocHtml(){const tm=window.mgrTeamNow&&mgrTeamNow();
 return`<div class="g8-k"><span class="no">✓</span>사용자 가이드</div><h1 class="g8-t">에스에너지 EPC사업부 관리시스템 <em>사용 방법</em></h1><p class="g8-lead">업무 흐름 순서대로 구성했습니다. 장마다 실제 화면이 자동으로 넘어가고, 왼쪽 '따라 하기'가 같이 움직입니다. ← → 키로 장을 넘깁니다.</p>
 <div class="g8-toc">${CH.map(([c,nm],k)=>{const L=S.filter(x=>x.c===c),f=S.indexOf(L[0]);return`<button class="g8-tc ${tm===c?"mine":""}" onclick="gd118Go(${f})"><span class="no">${k+1}</span><b>${esc(nm)}</b><ul>${L.map(x=>`<li onclick="event.stopPropagation();gd118Go(${S.indexOf(x)})">${esc(x.t+" "+x.em)}</li>`).join("")}</ul><em>${L.length}장 · 화면 ${L.reduce((t,x)=>t+(x.fr?x.fr.length:0),0)}개 →</em></button>`}).join("")}</div>`}
function frames(){return[...document.querySelectorAll("#gd118 .g8-fr")]}
// 캡처(16:9)를 칸에 맞춰 넣기 — 번호 표시가 그림과 정확히 겹치도록 그림 상자 크기를 직접 계산
function fit(){document.querySelectorAll("#gd118 .g8-shot").forEach(b=>{const im=b.querySelector(".g8-im");if(!im)return;const w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;const iw=Math.min(w,h*16/9);im.style.width=iw+"px";im.style.height=iw*9/16+"px"})}
function showFr(j){const F=frames();if(!F.length)return;fi=(j+F.length)%F.length;F.forEach((f,k)=>f.classList.toggle("on",k===fi));document.querySelectorAll("#gd118 .g8-dots i").forEach((d,k)=>d.classList.toggle("on",k===fi));
 const st=document.getElementById("g8st");if(st){[...st.children].forEach((l,k)=>l.classList.toggle("on",k===fi));const a=st.children[fi],box=st.closest(".g8-info");if(a&&box&&box.scrollHeight>box.clientHeight)a.scrollIntoView({block:"nearest",behavior:"smooth"})}
 const c=document.getElementById("g8cnt");if(c)c.textContent=(fi+1)+" / "+F.length;fit();run()}
function pz(){const z=document.getElementById("g8pz");if(z){z.textContent=paused?"멈춤 · 누르면 다시 재생":"자동 넘김 · 누르면 멈춤";z.classList.toggle("p",paused)}}
function run(){clearTimeout(timer);const pg=document.getElementById("g8pg");if(pg){pg.style.animation="none";void pg.offsetWidth;pg.style.animation=paused?"none":`g8pg ${INT}ms linear`}if(paused||frames().length<2)return;timer=setTimeout(()=>showFr(fi+1),INT)}
function paint(){const d=document.getElementById("gd118");if(!d)return;fi=0;paused=false;
 d.querySelector(".g8-body").innerHTML=slideHtml(cur);d.querySelector(".g8-body").scrollTop=0;
 d.querySelectorAll(".g8-nav button[data-c]").forEach(b=>b.classList.toggle("on",cur>=0&&S[cur].c===b.dataset.c||cur<0&&b.dataset.c==="toc"));
 d.querySelector("#g8no").textContent=cur<0?"목차":(cur+1)+" / "+S.length;fit();run()}
window.fi118=()=>fi;
window.gd118Go=i=>{cur=Math.max(-1,Math.min(S.length-1,i));paint()};
window.gd118Fr=(j,stop)=>{if(stop){paused=true;pz()}showFr(j)};
window.gd118Pause=()=>{paused=!paused;pz();run()};
window.gd118Close=()=>{clearTimeout(timer);const d=document.getElementById("gd118");if(d)d.remove();document.removeEventListener("keydown",key);window.removeEventListener("resize",fit)};
function key(e){if(!document.getElementById("gd118"))return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();gd118Go(cur+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();gd118Go(cur-1)}
 else if(e.key===" "){e.preventDefault();gd118Pause()}else if(e.key==="ArrowDown"){e.preventDefault();gd118Fr(fi+1,1)}else if(e.key==="ArrowUp"){e.preventDefault();gd118Fr(fi-1,1)}}
window.guide117=function(c){gd118Close();const d=document.createElement("div");d.id="gd118";d.className="g8";
 d.innerHTML=`<div class="g8-top"><b class="g8-lg">사용자 가이드</b><nav class="g8-nav"><button data-c="toc" onclick="gd118Go(-1)">목차</button>${CH.map(([c,nm])=>`<button data-c="${c}" onclick="gd118Go(${S.findIndex(x=>x.c===c)})">${esc(nm)}</button>`).join("")}</nav><span class="g8-sp"></span><span class="g8-hk">← → 장 · ↑ ↓ 화면 · Space 멈춤</span><span class="g8-no" id="g8no"></span><button class="g8-ar" aria-label="이전">‹</button><button class="g8-ar" aria-label="다음">›</button><button class="btn btn-secondary btn-sm" onclick="gd118Close()">닫기</button></div><div class="g8-body"></div>`;
 d.querySelectorAll(".g8-ar").forEach((b,k)=>b.onclick=()=>gd118Go(cur+(k?1:-1)));
 document.body.appendChild(d);document.addEventListener("keydown",key);window.addEventListener("resize",fit);
 const tm=c||(window.mgrTeamNow&&mgrTeamNow());cur=tm&&CHX(tm)>=0&&c?S.findIndex(x=>x.c===tm):-1;paint();
 if(!MK)fetch("/guide/marks.json").then(r=>r.ok?r.json():{}).then(j=>{MK=j||{};if(document.getElementById("gd118")){const f0=fi,p0=paused;paint();paused=p0;pz();showFr(f0)}}).catch(()=>{MK={}})};
const st=document.createElement("style");st.textContent=`
.g8{position:fixed;inset:0;z-index:100001;background:var(--bg,#f5f7fb);display:flex;flex-direction:column;--g8a:#0a79a6;--g8o:#d9480f;--g8n:#0b1530;--g8line:var(--border,#e3e8f1);--g8bg:var(--bg-elev2,#f5f7fb)}
.g8-top{display:flex;align-items:center;gap:10px;padding:12px 24px;background:var(--bg-elev,#fff);border-bottom:1px solid var(--g8line)}
.g8-lg{font-size:16px;font-weight:800;letter-spacing:-.02em;margin-right:8px}
.g8-nav{display:flex;gap:4px;flex-wrap:wrap}.g8-nav button{all:unset;cursor:pointer;font-size:13.5px;font-weight:700;padding:7px 12px;border-radius:8px;color:var(--text-dim,#4b5563)}.g8-nav button:hover{background:var(--g8bg)}.g8-nav button.on{background:var(--g8n);color:#fff}
.g8-sp{flex:1}.g8-no{font-size:13px;font-weight:700;color:var(--text-dim);font-variant-numeric:tabular-nums;min-width:56px;text-align:right}
.g8-ar{all:unset;cursor:pointer;width:32px;height:32px;border-radius:8px;border:1px solid var(--g8line);display:grid;place-items:center;font-size:20px;color:var(--text)}.g8-ar:hover{border-color:var(--g8a)}
.g8-body{flex:1;min-height:0;overflow:auto;padding:26px 40px 30px;display:flex;flex-direction:column;max-width:1500px;width:100%;margin:0 auto;box-sizing:border-box}
.g8-k{font-size:14px;font-weight:700;letter-spacing:.04em;color:var(--g8a);display:flex;align-items:center;gap:10px}.g8-k .no{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:7px;background:var(--g8a);color:#fff;font-size:13px}
.g8-t{font-size:30px;font-weight:800;letter-spacing:-.04em;margin:10px 0 0;color:var(--text)}.g8-t em{font-style:normal;color:var(--g8a)}
.g8-sub{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px;padding:6px;border-radius:12px;background:var(--bg-elev,#fff);border:1px solid var(--g8line)}
.g8-sub button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:8px;font-size:13.5px;font-weight:700;color:var(--text-dim,#4b5563);white-space:nowrap}.g8-sub button:hover{background:var(--g8bg);color:var(--text)}
.g8-sub button i{font-style:normal;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:800;background:var(--g8bg);color:var(--text-dim)}
.g8-sub button.on{background:var(--g8n);color:#fff}.g8-sub button.on i{background:#7fe0ff;color:#0b1530}
.g8-sub button.nx{margin-left:auto;color:var(--g8a);border:1px solid color-mix(in srgb,var(--g8a) 40%,transparent)}.g8-sub button.nx:hover{background:color-mix(in srgb,var(--g8a) 9%,transparent);color:var(--g8a)}
.g8-lead{margin:10px 0 0;color:var(--text-dim);font-size:15px}
.g8-case{display:grid;grid-template-columns:372px 1fr;gap:22px;flex:1;min-height:520px;margin-top:20px}
.g8-info{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto;padding-right:2px}
.g8-ci{border:1px solid var(--g8line);border-radius:14px;background:var(--bg-elev,#fff);padding:13px 15px}.g8-ci .cl{font-size:12px;font-weight:800;color:var(--g8a);letter-spacing:.04em}
.g8-ci p{font-size:15px;line-height:1.55;margin:5px 0 0;font-weight:600;color:var(--text)}
.g8-ci.ask{background:var(--g8n);border-color:var(--g8n)}.g8-kn{font-size:12px;font-weight:700;color:var(--text-dim);letter-spacing:0}.g8-ci.ask .cl{color:#7fe0ff}.g8-ci.ask p{color:#e8edff;font-weight:500}
.g8-ci ul{list-style:none;margin:4px 0 0;padding:0}.g8-ci li{font-size:14px;line-height:1.45;padding:3px 0 3px 18px;position:relative;font-weight:600;color:var(--text)}.g8-ci li:before{content:"✓";position:absolute;left:0;color:#14a37f;font-weight:800}
.g8-car{position:relative;display:flex;flex-direction:column;background:var(--bg-elev,#fff);border:1px solid var(--g8line);border-radius:20px;box-shadow:0 18px 40px rgba(11,21,48,.10);overflow:hidden;min-height:0}.g8-frs{cursor:pointer}
.g8-chd{display:flex;align-items:center;gap:9px;padding:11px 18px;background:var(--g8bg);border-bottom:1px solid var(--g8line)}.g8-chd .lv{width:9px;height:9px;border-radius:50%;background:#12a37f;box-shadow:0 0 0 4px rgba(18,163,127,.14)}.g8-chd b{font-size:14px;color:var(--text-dim);font-weight:800}.g8-chd .cnt{margin-left:auto;font-size:13px;color:var(--text-dim);font-weight:700;font-variant-numeric:tabular-nums}
.g8-frs{position:relative;flex:1;min-height:0}
.g8-fr{position:absolute;inset:0;margin:0;padding:14px 16px 10px;display:flex;flex-direction:column;gap:9px;opacity:0;transform:scale(1.015);transition:opacity .6s ease,transform .6s ease;pointer-events:none}.g8-fr.on{opacity:1;transform:none;pointer-events:auto}
.g8-shot{position:relative;flex:1;min-height:0;max-width:100%;align-self:stretch;border-radius:12px;background:#eef1f7;border:1px solid var(--g8line);overflow:hidden;display:flex}
.g8-shot{align-items:center;justify-content:center;width:100%}.g8-im{position:relative;flex:none;width:100%;height:100%}.g8-shot img{display:block;width:100%;height:100%;object-fit:contain;background:#fff}
.g8-shot .ph{display:none}.g8-shot.miss .g8-im{display:none}.g8-shot.miss .ph{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:2px dashed #c3cce0;border-radius:12px;color:#7a86a3;background:repeating-linear-gradient(135deg,#f6f8fc,#f6f8fc 14px,#f0f3f9 14px,#f0f3f9 28px)}
.g8-fr figcaption{color:var(--text);font-size:15px;font-weight:700;padding:0 2px;display:flex;align-items:center;gap:9px}.g8-fr figcaption .fn{width:22px;height:22px;border-radius:50%;background:var(--g8n);color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.g8-bar{display:flex;align-items:center;gap:14px;padding:9px 18px;border-top:1px solid var(--g8line)}
.g8-dots{display:flex;gap:7px}.g8-dots i{width:9px;height:9px;border-radius:50%;background:#d5dbe8;cursor:pointer;transition:.3s}.g8-dots i.on{background:var(--g8a);width:24px;border-radius:5px}
.g8-prog{flex:1;height:3px;background:var(--g8line);border-radius:2px;overflow:hidden}.g8-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0a79a6,#4f6bed)}
@keyframes g8pg{from{width:0}to{width:100%}}
.g8-pz{all:unset;cursor:pointer;font-size:12px;color:var(--text-dim);font-weight:700;padding:4px 10px;border-radius:7px;border:1px solid var(--g8line)}.g8-pz.p{color:#b26a00;border-color:#e8c27a;background:#fff8ea}.g8-pb{all:unset;cursor:pointer;width:26px;height:26px;border-radius:7px;border:1px solid var(--g8line);display:grid;place-items:center;font-size:17px;color:var(--text)}.g8-pb:hover{border-color:var(--g8a)}
.g8-toc{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin-top:24px}
.g8-tc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:18px 20px;border-radius:14px;border:1px solid var(--g8line);background:var(--bg-elev,#fff);transition:border-color .15s,transform .15s}.g8-tc:hover{border-color:var(--g8a);transform:translateY(-2px)}
.g8-tc .no{width:26px;height:26px;border-radius:7px;background:var(--g8n);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center}.g8-tc b{font-size:18px;font-weight:800;color:var(--text)}.g8-tc span:not(.no){font-size:13.5px;color:var(--text-dim);line-height:1.5}.g8-tc em{font-style:normal;font-size:13px;font-weight:700;color:var(--g8a);margin-top:4px}
.g8-tc.mine{border-color:var(--g8a);box-shadow:0 0 0 3px color-mix(in srgb,#1fa9d6 18%,transparent)}
.g8-hk{font-size:11.5px;color:var(--text-faint,#8a93a6);font-weight:600;margin-right:6px}
.g8-ci .cl small{font-weight:600;letter-spacing:0;opacity:.75;margin-left:6px;font-size:11px}
.g8-st{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}
.g8-st>li{display:flex;gap:10px;padding:8px 9px;border-radius:10px;cursor:pointer;border:1px solid transparent;transition:background .2s,border-color .2s}
.g8-st>li:hover{background:rgba(255,255,255,.06)}.g8-st>li:before{display:none!important}.g8-st>li{padding-left:9px!important}
.g8-st>li .n{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:rgba(255,255,255,.14);color:#c9d4f5}
.g8-st>li b{display:block;font-size:14px;font-weight:700;color:#c9d4f5;line-height:1.4}
.g8-st>li p{display:none;margin:5px 0 0;font-size:13.5px;line-height:1.6;color:#e8edff;font-weight:500}
.g8-st>li.on{background:rgba(255,255,255,.09);border-color:rgba(127,224,255,.35)}
.g8-st>li.on .n{background:#7fe0ff;color:#0b1530}.g8-st>li.on b{color:#fff;font-size:15px}.g8-st>li.on p{display:block}
.g8-st .mk{display:none;list-style:none;margin:8px 0 2px;padding:0;flex-direction:column;gap:5px}.g8-st>li.on .mk{display:flex}
.g8-st .mk li{display:flex;gap:7px;align-items:flex-start;font-size:12.5px;line-height:1.45;color:#dfe6ff;padding:0;font-weight:500}.g8-st .mk li:before{display:none}
.g8-st .mk i{flex:none;font-style:normal;width:18px;height:18px;border-radius:50%;background:var(--g8o);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;margin-top:1px}
.g8-mk{position:absolute;box-sizing:border-box;border:2px solid var(--g8o);border-radius:8px;box-shadow:0 0 0 3px rgba(217,72,15,.2);pointer-events:none;opacity:0;transition:opacity .5s .35s}
.g8-fr.on .g8-mk{opacity:1}
.g8-mk i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--g8o);color:#fff;font-style:normal;font-size:12.5px;font-weight:800;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.25);border:2px solid #fff;box-sizing:border-box}
.g8-tc ul{list-style:none;margin:2px 0 0;padding:0;display:flex;flex-direction:column;gap:2px}.g8-tc ul li{font-size:13.5px;color:var(--text-dim);line-height:1.5;padding:2px 6px;margin-left:-6px;border-radius:6px}.g8-tc ul li:hover{background:var(--g8bg);color:var(--text)}
.g8-fl{margin-top:22px;display:flex;flex-direction:column;gap:14px}
.g8-fll{display:grid;background:var(--bg-elev,#fff);border:1px solid var(--g8line);border-radius:16px;padding:22px 14px 16px}
.g8-fll .s{position:relative;display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center;min-width:0}
.g8-fll .s:before{content:"";position:absolute;top:14px;left:-50%;width:100%;height:3px;background:color-mix(in srgb,var(--c) 60%,transparent)}.g8-fll .s:first-child:before{display:none}
.g8-fll .s i{position:relative;z-index:1;width:30px;height:30px;border-radius:50%;background:var(--c);color:#fff;font-style:normal;font-weight:800;font-size:13px;display:grid;place-items:center}
.g8-fll .s.cur i{box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 22%,transparent)}.g8-fll .s.cur i:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c);animation:g8pl 1.6s ease-out infinite}
.g8-fll .s.cur~.s i{background:var(--bg-elev,#fff);border:2px solid var(--g8line);color:var(--text-faint,#8a93a6)}.g8-fll .s.cur~.s:before{background:var(--g8line)}
@keyframes g8pl{0%{transform:scale(.8);opacity:.95}100%{transform:scale(1.5);opacity:0}}
.g8-fll .s span{font-size:13px;font-weight:700;color:var(--text);line-height:1.3;word-break:keep-all}.g8-fll .s.cur span{color:var(--c)}.g8-fll .s.cur~.s span{color:var(--text-dim)}
.g8-fln{margin:-4px 2px 0;font-size:13px;color:var(--text-dim)}
.g8-flc{display:grid;grid-template-columns:3fr 1.6fr 3fr 4fr 1.9fr;gap:12px}
.g8-flk{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:16px 16px 14px;border-radius:14px;background:var(--bg-elev,#fff);border:1px solid var(--g8line);border-top:4px solid var(--c);transition:transform .15s,box-shadow .15s}.g8-flk:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(11,21,48,.08)}
.g8-flk .tg{font-size:12px;font-weight:800;color:var(--c);letter-spacing:.02em}.g8-flk b{font-size:19px;font-weight:800;color:var(--text);letter-spacing:-.02em}.g8-flk em{font-style:normal;font-size:12.5px;color:var(--text-dim);line-height:1.5;word-break:keep-all}
.g8-flk ul{list-style:none;margin:6px 0 0;padding:8px 0 0;border-top:1px solid var(--g8line);flex:1}.g8-flk li{font-size:13.5px;line-height:1.5;padding:2px 0 2px 14px;position:relative;color:var(--text);font-weight:600;word-break:keep-all}.g8-flk li:before{content:"";position:absolute;left:2px;top:10px;width:5px;height:5px;border-radius:50%;background:var(--c)}
.g8-flk .sc{font-size:12.5px;color:var(--text-dim);margin-top:6px}.g8-flk .sc strong{color:var(--c)}
.g8-flx{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.g8-flx>div{border-radius:14px;background:var(--g8n);padding:15px 17px;display:flex;flex-direction:column;gap:5px}.g8-flx b{font-size:15px;color:#fff}.g8-flx span{font-size:13.5px;line-height:1.6;color:#d6def8}
.g8-tm{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
.g8-tmc{border:1px solid var(--g8line);border-radius:14px;background:var(--bg-elev,#fff);padding:16px 17px;display:flex;flex-direction:column;gap:6px}
.g8-tmc b{font-size:17px;font-weight:800;color:var(--text);letter-spacing:-.02em}.g8-tmc em{font-style:normal;font-size:13.5px;font-weight:700;color:var(--g8a);background:color-mix(in srgb,var(--g8a) 9%,transparent);border-radius:8px;padding:6px 9px;line-height:1.45}
.g8-tmc p{margin:2px 0 0;font-size:13.5px;line-height:1.6;color:var(--text);flex:1}.g8-tmc span{font-size:12px;color:var(--text-dim);border-top:1px solid var(--g8line);padding-top:7px}
@media (prefers-reduced-motion:reduce){.g8-fll .s.cur i:after{animation:none}}
@media(max-width:1200px){.g8-flc{grid-template-columns:1fr 1fr}.g8-tm{grid-template-columns:1fr 1fr}.g8-flx{grid-template-columns:1fr}.g8-hk{display:none}}
:root[data-theme="dark"] .g8{--g8n:#16264d;--g8a:#4cc3ea}:root[data-theme="dark"] .g8-k .no{color:#06122b}:root[data-theme="dark"] .g8-pz.p{background:#3a2a08;color:#f0b45a;border-color:#7a5a1a}:root[data-theme="dark"] .g8-shot{background:#0d1421}
@media(max-width:1000px){.g8-case{grid-template-columns:1fr}.g8-info{overflow:visible}.g8-body{padding:18px}.g8-car{min-height:420px}}`;document.head.appendChild(st);
})();
