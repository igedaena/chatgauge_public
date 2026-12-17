# Changelog

## 2026-12-18 — Maintenance ended

Documentation/archival only. Existing extension 0.3.8 and theme editor 0.1.1 releases are retained; no runtime changes or new release.

## 0.3.8 — Published on Firefox Add-ons, 2026-11-01

- Refresh automatically when a message is submitted, using full server-stored
  conversation data by default without waiting for the AI response to finish.
- Add optional Refresh from recent messages for lightweight estimates from a
  full baseline and recent rendered messages. Attempt a full refresh when that
  recent range cannot be read. Entry and manual refresh use full server data;
  View and Export remain independent.
- Preserve explicitly stored full/recent choices. Unset, reset or unreadable
  preferences use full refreshes. Explain server timing and screen-formatting
  differences in the refresh help.
- Show full large counts with the existing themed scrolling display. With
  reduced motion, stop scrolling and retain the 10M+ abbreviation and exact tooltip.
- Offer 24-hour or 12-hour conversation entry-time digits, preserving the original
  visit time and keeping a 24-hour tooltip. The 12-hour display omits AM/PM.
- Keep permissions, data handling, theme format and the separate theme editor
  0.1.1 release unchanged.

### 한국어

- 사용자 메시지를 보내면 AI 응답 완료를 기다리지 않고 자동 갱신하며,
  기본은 서버에 저장된 대화 전체 조회입니다.
- 선택적인 ‘최근 메시지로 갱신’은 전체 기준값에 최근 화면 메시지를 반영합니다.
  최근 구간을 읽지 못하면 전체 조회를 시도합니다. 입장·수동 갱신은 전체 조회이며
  펼쳐보기·내보내기는 독립적인 서버 조회를 유지합니다.
- 명시적으로 저장된 전체/최근 선택을 보존하며 미설정·초기화·읽기 실패는 전체입니다.
  물음표 도움말에서 서버 시점과 화면 표현에 따른 차이를 설명합니다.
- 테마의 큰 숫자는 전체 숫자와 기존 넘침 흐르기를 사용합니다. 움직임 줄이기에서는
  흐르기를 멈추고 천만 이상은10M+로 축약하되 정확한 수치는 툴팁에 남깁니다.
- 입장 시각에24/12시간제를 선택할 수 있습니다. 원래 입장 시각을 유지하며
  12시간제는 오전/오후 없이 표시하고 툴팁은24시간제를 사용합니다.
- 권한·데이터 처리·테마 형식과 독립 제작기0.1.1 배포본은 유지합니다.
  Firefox 부가 기능 스토어에 게시했습니다.

## 0.3.7 — Published on Firefox Add-ons, 2026-10-25

- Support the optional character-unit visibility setting in v2 themes.
  Existing themes continue to show character units by default.
- Make visible character units follow the character-count element's color.
- Include the independently versioned theme editor 0.1.1 with a Show character
  unit checkbox. Hidden-unit themes require the updated extension.
- Keep permissions and data handling unchanged.

### 한국어

- v2 테마의 문자 수 단위 표시/숨김 설정을 지원합니다. 기존 테마는 기본 표시를 유지합니다.
- 표시 중인 단위가 숫자와 같은 요소 색상을 따르도록 수정했습니다.
- 별도 테마 에디터0.1.1에 ‘단위 표시 (자 / chars)’ 체크박스를 추가했습니다.
  단위를 숨긴 테마에는 업데이트된 본체가 필요합니다.
- 권한과 데이터 처리 방식은 변경하지 않았습니다.

## 0.3.6 — Published on Firefox Add-ons, 2026-10-24

- Keep the meter aligned when ChatGPT's summary panel opens or closes.
- Prevent tall theme decorations from covering the visible summary panel.
- Refresh the store screenshots to match the current options interface.
- Include the separately versioned theme editor 0.1.0 in the source release;
  its improved transform controls and image downscaling are editor-only changes.

### 한국어

- ChatGPT 요약 패널을 열거나 닫을 때 계기판 위치가 따라오도록 수정했습니다.
- 높은 테마 장식이 표시 중인 요약 패널을 가리지 않도록 수정했습니다.
- 현재 옵션 화면에 맞춘 스토어 스크린샷을 준비했습니다.
- 별도 버전으로 관리하는 테마 에디터0.1.0을 소스 배포에 포함합니다.
  조절점과 축소 품질 개선은 독립 제작기에 적용됩니다.

## 0.3.5 — 2026-10-21

- Add locally stored user themes with validated ZIP import, built-in fallback,
  optional entry-time display and conversation-size background stages.
- Add an optional 1.5-second stage-2 transition on entry before displaying stage 3;
  usage measurement and exports do not wait for the visual transition.
- Add reset-to-defaults for extension preferences and the locally stored user theme.
- Provide a separate theme editor with image/text editing, stage previews, theme
  ZIP output and optional editor-only background recovery ZIPs. Preserve home-icon
  layer colors and sizing during export and reopening.
- Keep theme decorations behind the host page's menus.

### 한국어

- 테마 ZIP 검증·불러오기와 브라우저 내부 저장, 내장 기본 테마 복귀,
  입장 시각 표시 및 대화 용량별 배경 전환을 추가했습니다.
- 입장 후 첫 측정이3단계일 때2단계를1.5초 보여주는 선택적 연출을 추가했습니다.
  사용량 표시·측정·내보내기는 연출을 기다리지 않습니다.
- 확장 설정과 저장된 사용자 테마를 기본값으로 초기화하는 기능을 추가했습니다.
- 별도 테마 에디터에서 그림·글자 편집, 단계 미리보기, 테마 ZIP 저장과 선택적
  배경 복원 ZIP을 제공합니다. 홈 아이콘의 층별 색상과 크기 맞춤을 보존합니다.
- 테마 장식이 ChatGPT 메뉴를 가리지 않도록 표시 순서를 조정했습니다.

## 0.3.4 — Published on Firefox Add-ons, 2026-10-14

- Refresh the extension icon across supported sizes.
- Build the meter with native DOM APIs instead of `innerHTML`, preserving its appearance and behavior.
- Improve Markdown exports by cleaning known ChatGPT display annotations and complete writing wrappers in assistant text. Preserve user text, code, escaped examples and unknown or incomplete markup.
- Align Markdown and HTML handling of display annotations while preserving JSON message content and measurement totals.

### 한국어

- 확장 아이콘을 새 디자인으로 변경했습니다.
- 계기판의 모양과 동작을 유지하면서 `innerHTML` 대신 기본 DOM API로 구성합니다.
- Markdown 내보내기에서 AI 본문의 알려진 표시 표지와 완전한 writing 감싸기를 정리합니다. 사용자 본문·코드·이스케이프 예시와 알 수 없거나 불완전한 표지는 보존합니다.
- Markdown과 HTML의 표시 표지 처리를 맞추며 JSON 메시지 본문과 측정 집계는 유지합니다.

## 0.3.3 — Published on Firefox Add-ons, 2026-10-14

- First Firefox Add-ons release of the conversation text-size meter, separate-tab View, and Markdown/JSON/HTML Export.
- Supports Firefox Desktop 140 or later with a signed-in ChatGPT account.
