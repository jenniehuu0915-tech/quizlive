// UI strings for the 5 supported languages.
const LANGS = ['zh', 'en', 'es', 'pt', 'sv'];
const LANG_NAMES = { zh: '中文', en: 'English', es: 'Español', pt: 'Português', sv: 'Svenska' };
const LANG_FLAGS = { zh: '🇨🇳', en: '🇬🇧', es: '🇪🇸', pt: '🇵🇹', sv: '🇸🇪' };

const STR = {
  appName:        { zh: 'QuizLive', en: 'QuizLive', es: 'QuizLive', pt: 'QuizLive', sv: 'QuizLive' },
  tagline:        { zh: '多语言实时答题', en: 'Live multilingual quizzes', es: 'Quizzes multilingües en vivo', pt: 'Quizzes multilingues ao vivo', sv: 'Flerspråkiga quiz i realtid' },
  gamePin:        { zh: '游戏 PIN', en: 'Game PIN', es: 'PIN del juego', pt: 'PIN do jogo', sv: 'Spel-PIN' },
  enter:          { zh: '进入', en: 'Enter', es: 'Entrar', pt: 'Entrar', sv: 'Gå med' },
  nickname:       { zh: '昵称', en: 'Nickname', es: 'Apodo', pt: 'Alcunha', sv: 'Smeknamn' },
  language:       { zh: '语言', en: 'Language', es: 'Idioma', pt: 'Idioma', sv: 'Språk' },
  join:           { zh: '加入！', en: 'Join!', es: '¡Unirse!', pt: 'Entrar!', sv: 'Gå med!' },
  hostAQuiz:      { zh: '我要出题 / 主持', en: 'Create & host a quiz', es: 'Crear y presentar un quiz', pt: 'Criar e apresentar um quiz', sv: 'Skapa och leda ett quiz' },
  youreIn:        { zh: '你已加入！', en: "You're in!", es: '¡Estás dentro!', pt: 'Estás dentro!', sv: 'Du är med!' },
  seeName:        { zh: '在大屏幕上找到你的名字吧', en: 'See your name on the big screen?', es: '¿Ves tu nombre en la pantalla?', pt: 'Vês o teu nome no ecrã?', sv: 'Ser du ditt namn på skärmen?' },
  waitingStart:   { zh: '等待主持人开始…', en: 'Waiting for the host to start…', es: 'Esperando a que el anfitrión empiece…', pt: 'À espera que o anfitrião comece…', sv: 'Väntar på att värden ska börja…' },
  getReady:       { zh: '准备！', en: 'Get ready!', es: '¡Prepárate!', pt: 'Prepara-te!', sv: 'Gör dig redo!' },
  question:       { zh: '第 {n} 题', en: 'Question {n}', es: 'Pregunta {n}', pt: 'Pergunta {n}', sv: 'Fråga {n}' },
  of:             { zh: '/', en: 'of', es: 'de', pt: 'de', sv: 'av' },
  answerSent:     { zh: '答案已提交！', en: 'Answer sent!', es: '¡Respuesta enviada!', pt: 'Resposta enviada!', sv: 'Svar skickat!' },
  waitOthers:     { zh: '等待其他人作答…', en: 'Waiting for the others…', es: 'Esperando a los demás…', pt: 'À espera dos outros…', sv: 'Väntar på de andra…' },
  correct:        { zh: '回答正确！', en: 'Correct!', es: '¡Correcto!', pt: 'Correto!', sv: 'Rätt!' },
  incorrect:      { zh: '回答错误', en: 'Incorrect', es: 'Incorrecto', pt: 'Incorreto', sv: 'Fel' },
  timesUp:        { zh: '时间到！', en: "Time's up!", es: '¡Se acabó el tiempo!', pt: 'Acabou o tempo!', sv: 'Tiden är ute!' },
  streak:         { zh: '连对 {n} 题 🔥', en: 'Answer streak {n} 🔥', es: 'Racha de {n} 🔥', pt: 'Sequência de {n} 🔥', sv: '{n} rätt i rad 🔥' },
  youAreRank:     { zh: '你目前第 {n} 名', en: "You're in place {n}", es: 'Estás en el puesto {n}', pt: 'Estás em {n}.º lugar', sv: 'Du ligger på plats {n}' },
  points:         { zh: '分', en: 'pts', es: 'pts', pt: 'pts', sv: 'p' },
  correctAnswer:  { zh: '正确答案', en: 'Correct answer', es: 'Respuesta correcta', pt: 'Resposta correta', sv: 'Rätt svar' },
  gameOver:       { zh: '游戏结束！', en: 'Game over!', es: '¡Fin del juego!', pt: 'Fim do jogo!', sv: 'Spelet är slut!' },
  finalRank:      { zh: '最终排名：第 {n} 名', en: 'Final place: {n}', es: 'Puesto final: {n}', pt: 'Lugar final: {n}.º', sv: 'Slutplacering: {n}' },
  totalScore:     { zh: '总分', en: 'Total score', es: 'Puntuación total', pt: 'Pontuação total', sv: 'Total poäng' },
  playAgain:      { zh: '加入新游戏', en: 'Join another game', es: 'Unirse a otro juego', pt: 'Entrar noutro jogo', sv: 'Gå med i ett nytt spel' },
  errNotFound:    { zh: '找不到这个 PIN 的游戏', en: 'No game found with that PIN', es: 'No hay ningún juego con ese PIN', pt: 'Nenhum jogo com esse PIN', sv: 'Inget spel med den PIN-koden' },
  errNameTaken:   { zh: '这个昵称已被使用', en: 'That nickname is taken', es: 'Ese apodo ya está en uso', pt: 'Essa alcunha já está em uso', sv: 'Smeknamnet är upptaget' },
  errName:        { zh: '请输入昵称', en: 'Please enter a nickname', es: 'Escribe un apodo', pt: 'Escreve uma alcunha', sv: 'Skriv ett smeknamn' },
  errGameOver:    { zh: '游戏已结束', en: 'This game has ended', es: 'Este juego ha terminado', pt: 'Este jogo terminou', sv: 'Spelet har avslutats' },
  errConn:        { zh: '连接中断，正在重连…', en: 'Connection lost, reconnecting…', es: 'Conexión perdida, reconectando…', pt: 'Ligação perdida, a religar…', sv: 'Anslutningen bröts, återansluter…' },
  kicked:         { zh: '你已被主持人移出游戏', en: 'You were removed by the host', es: 'El anfitrión te ha expulsado', pt: 'Foste removido pelo anfitrião', sv: 'Du togs bort av värden' },
  doublePoints:   { zh: '双倍积分！', en: 'Double points!', es: '¡Puntos dobles!', pt: 'Pontos a dobrar!', sv: 'Dubbla poäng!' },
  noPoints:       { zh: '本题不计分', en: 'No points', es: 'Sin puntos', pt: 'Sem pontos', sv: 'Inga poäng' },
  multiHint:      { zh: '（有多个正确答案，任选其一）', en: '(several answers are correct — pick one)', es: '(hay varias correctas: elige una)', pt: '(há várias corretas — escolhe uma)', sv: '(flera svar är rätt — välj ett)' },
  leaderboard:    { zh: '排行榜', en: 'Leaderboard', es: 'Clasificación', pt: 'Classificação', sv: 'Topplista' },
  // host
  myQuizzes:      { zh: '我的测验', en: 'My quizzes', es: 'Mis quizzes', pt: 'Os meus quizzes', sv: 'Mina quiz' },
  newQuiz:        { zh: '＋ 新建测验', en: '+ New quiz', es: '+ Nuevo quiz', pt: '+ Novo quiz', sv: '+ Nytt quiz' },
  edit:           { zh: '编辑', en: 'Edit', es: 'Editar', pt: 'Editar', sv: 'Redigera' },
  del:            { zh: '删除', en: 'Delete', es: 'Eliminar', pt: 'Eliminar', sv: 'Ta bort' },
  host:           { zh: '开始游戏', en: 'Host live', es: 'Presentar', pt: 'Apresentar', sv: 'Starta spel' },
  questionsN:     { zh: '{n} 道题', en: '{n} questions', es: '{n} preguntas', pt: '{n} perguntas', sv: '{n} frågor' },
  confirmDel:     { zh: '确定删除这个测验吗？', en: 'Delete this quiz?', es: '¿Eliminar este quiz?', pt: 'Eliminar este quiz?', sv: 'Ta bort detta quiz?' },
  back:           { zh: '← 返回', en: '← Back', es: '← Volver', pt: '← Voltar', sv: '← Tillbaka' },
  save:           { zh: '保存', en: 'Save', es: 'Guardar', pt: 'Guardar', sv: 'Spara' },
  saved:          { zh: '已保存 ✓', en: 'Saved ✓', es: 'Guardado ✓', pt: 'Guardado ✓', sv: 'Sparat ✓' },
  quizTitle:      { zh: '测验标题', en: 'Quiz title', es: 'Título del quiz', pt: 'Título do quiz', sv: 'Quizets titel' },
  writeIn:        { zh: '出题语言', en: 'I write in', es: 'Escribo en', pt: 'Escrevo em', sv: 'Jag skriver på' },
  translateAll:   { zh: '🌐 翻译全部', en: '🌐 Translate all', es: '🌐 Traducir todo', pt: '🌐 Traduzir tudo', sv: '🌐 Översätt allt' },
  translate:      { zh: '🌐 翻译本题', en: '🌐 Translate', es: '🌐 Traducir', pt: '🌐 Traduzir', sv: '🌐 Översätt' },
  translating:    { zh: '翻译中…', en: 'Translating…', es: 'Traduciendo…', pt: 'A traduzir…', sv: 'Översätter…' },
  translateOver:  { zh: '覆盖已有译文？（取消 = 只填空白）', en: 'Overwrite existing translations? (Cancel = fill blanks only)', es: '¿Sobrescribir traducciones existentes? (Cancelar = solo vacías)', pt: 'Substituir traduções existentes? (Cancelar = só vazias)', sv: 'Skriva över befintliga översättningar? (Avbryt = bara tomma)' },
  translateFail:  { zh: '部分翻译失败：', en: 'Some translations failed: ', es: 'Algunas traducciones fallaron: ', pt: 'Algumas traduções falharam: ', sv: 'Vissa översättningar misslyckades: ' },
  addQuestion:    { zh: '＋ 添加题目', en: '+ Add question', es: '+ Añadir pregunta', pt: '+ Adicionar pergunta', sv: '+ Lägg till fråga' },
  questionText:   { zh: '题目', en: 'Question', es: 'Pregunta', pt: 'Pergunta', sv: 'Fråga' },
  option:         { zh: '选项 {n}', en: 'Answer {n}', es: 'Respuesta {n}', pt: 'Resposta {n}', sv: 'Svar {n}' },
  markCorrect:    { zh: '标记为正确答案', en: 'Mark as correct', es: 'Marcar como correcta', pt: 'Marcar como correta', sv: 'Markera som rätt' },
  timeLimit:      { zh: '限时', en: 'Time limit', es: 'Tiempo', pt: 'Tempo', sv: 'Tidsgräns' },
  sec:            { zh: '秒', en: 's', es: 's', pt: 's', sv: 's' },
  pointsLbl:      { zh: '积分', en: 'Points', es: 'Puntos', pt: 'Pontos', sv: 'Poäng' },
  standard:       { zh: '标准', en: 'Standard', es: 'Estándar', pt: 'Normal', sv: 'Standard' },
  double:         { zh: '双倍', en: 'Double', es: 'Doble', pt: 'Dobro', sv: 'Dubbla' },
  none:           { zh: '不计分', en: 'None', es: 'Ninguno', pt: 'Nenhum', sv: 'Inga' },
  moveUp:         { zh: '上移', en: 'Move up', es: 'Subir', pt: 'Subir', sv: 'Flytta upp' },
  moveDown:       { zh: '下移', en: 'Move down', es: 'Bajar', pt: 'Descer', sv: 'Flytta ned' },
  duplicate:      { zh: '复制', en: 'Duplicate', es: 'Duplicar', pt: 'Duplicar', sv: 'Duplicera' },
  addOption:      { zh: '＋ 选项', en: '+ Answer', es: '+ Respuesta', pt: '+ Resposta', sv: '+ Svar' },
  removeOption:   { zh: '删除选项', en: 'Remove answer', es: 'Quitar respuesta', pt: 'Remover resposta', sv: 'Ta bort svar' },
  needCorrect:    { zh: '第 {n} 题还没有选正确答案', en: 'Question {n} has no correct answer', es: 'La pregunta {n} no tiene respuesta correcta', pt: 'A pergunta {n} não tem resposta correta', sv: 'Fråga {n} saknar rätt svar' },
  needText:       { zh: '第 {n} 题的题目或选项为空', en: 'Question {n} has an empty question or answer', es: 'La pregunta {n} tiene campos vacíos', pt: 'A pergunta {n} tem campos vazios', sv: 'Fråga {n} har tomma fält' },
  missingTr:      { zh: '有 {n} 处译文为空，玩家会看到出题语言原文。继续？', en: '{n} translations are empty; players will see the original text there. Continue?', es: 'Hay {n} traducciones vacías; se mostrará el texto original. ¿Continuar?', pt: 'Há {n} traduções vazias; será mostrado o texto original. Continuar?', sv: '{n} översättningar saknas; originaltexten visas där. Fortsätta?' },
  joinAt:         { zh: '用手机扫码加入，或打开', en: 'Scan to join, or go to', es: 'Escanea para unirte, o entra en', pt: 'Lê o código para entrar, ou vai a', sv: 'Skanna för att gå med, eller gå till' },
  andEnterPin:    { zh: '输入 PIN', en: 'and enter PIN', es: 'e introduce el PIN', pt: 'e introduz o PIN', sv: 'och ange PIN' },
  players:        { zh: '玩家', en: 'Players', es: 'Jugadores', pt: 'Jogadores', sv: 'Spelare' },
  waitingPlayers: { zh: '等待玩家加入…', en: 'Waiting for players…', es: 'Esperando jugadores…', pt: 'À espera de jogadores…', sv: 'Väntar på spelare…' },
  start:          { zh: '开始 ▶', en: 'Start ▶', es: 'Empezar ▶', pt: 'Começar ▶', sv: 'Starta ▶' },
  skip:           { zh: '结束计时', en: 'Skip', es: 'Saltar', pt: 'Saltar', sv: 'Hoppa över' },
  next:           { zh: '下一步 ▶', en: 'Next ▶', es: 'Siguiente ▶', pt: 'Seguinte ▶', sv: 'Nästa ▶' },
  showBoard:      { zh: '排行榜 ▶', en: 'Scoreboard ▶', es: 'Clasificación ▶', pt: 'Classificação ▶', sv: 'Topplista ▶' },
  finish:         { zh: '查看最终结果 🏆', en: 'Final results 🏆', es: 'Resultados finales 🏆', pt: 'Resultados finais 🏆', sv: 'Slutresultat 🏆' },
  endGame:        { zh: '结束游戏', en: 'End game', es: 'Terminar juego', pt: 'Terminar jogo', sv: 'Avsluta spel' },
  confirmEnd:     { zh: '确定提前结束游戏吗？', en: 'End the game now?', es: '¿Terminar el juego ahora?', pt: 'Terminar o jogo agora?', sv: 'Avsluta spelet nu?' },
  answers:        { zh: '已作答', en: 'Answers', es: 'Respuestas', pt: 'Respostas', sv: 'Svar' },
  displayLangs:   { zh: '大屏显示语言', en: 'Screen languages', es: 'Idiomas en pantalla', pt: 'Idiomas no ecrã', sv: 'Språk på skärmen' },
  podium:         { zh: '颁奖台', en: 'Podium', es: 'Podio', pt: 'Pódio', sv: 'Prispall' },
  exit:           { zh: '退出', en: 'Exit', es: 'Salir', pt: 'Sair', sv: 'Avsluta' },
  kick:           { zh: '移出', en: 'Remove', es: 'Expulsar', pt: 'Remover', sv: 'Ta bort' },
  copyLink:       { zh: '复制链接', en: 'Copy link', es: 'Copiar enlace', pt: 'Copiar link', sv: 'Kopiera länk' },
  copied:         { zh: '已复制', en: 'Copied', es: 'Copiado', pt: 'Copiado', sv: 'Kopierat' },
  localWarn:      { zh: '⚠️ 你正在用 localhost 打开，手机无法访问。二维码已自动改用局域网地址 {ip}（手机需连同一个 Wi‑Fi）。', en: '⚠️ You opened this via localhost. The QR code uses your network address {ip} instead (phones must be on the same Wi‑Fi).', es: '⚠️ Abriste esto en localhost. El QR usa tu dirección de red {ip} (los móviles deben estar en la misma Wi‑Fi).', pt: '⚠️ Abriste isto em localhost. O QR usa o endereço de rede {ip} (os telemóveis têm de estar na mesma Wi‑Fi).', sv: '⚠️ Du öppnade via localhost. QR-koden använder nätverksadressen {ip} (telefonerna måste vara på samma wifi).' },
  noLan:          { zh: '⚠️ 未检测到局域网地址，手机可能无法连接。', en: '⚠️ No network address found; phones may not be able to connect.', es: '⚠️ No se encontró dirección de red; los móviles quizá no puedan conectarse.', pt: '⚠️ Endereço de rede não encontrado; os telemóveis podem não conseguir ligar.', sv: '⚠️ Ingen nätverksadress hittades; telefoner kanske inte kan ansluta.' },
  untitled:       { zh: '未命名测验', en: 'Untitled quiz', es: 'Quiz sin título', pt: 'Quiz sem título', sv: 'Namnlöst quiz' },
  unsaved:        { zh: '有未保存的修改，确定离开？', en: 'You have unsaved changes. Leave anyway?', es: 'Hay cambios sin guardar. ¿Salir?', pt: 'Há alterações por guardar. Sair?', sv: 'Osparade ändringar. Lämna ändå?' },
  emptyQuizzes:   { zh: '还没有测验，点击右上角新建一个吧', en: 'No quizzes yet — create one!', es: 'Aún no hay quizzes: ¡crea uno!', pt: 'Ainda não há quizzes — cria um!', sv: 'Inga quiz än — skapa ett!' },
  uiLang:         { zh: '界面语言', en: 'Interface', es: 'Interfaz', pt: 'Interface', sv: 'Gränssnitt' },
};

function detectLang() {
  try { const s = localStorage.getItem('ql_ui_lang'); if (LANGS.includes(s)) return s; } catch {}
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const c = String(l).slice(0, 2).toLowerCase();
    if (LANGS.includes(c)) return c;
    if (c === 'nb' || c === 'no' || c === 'da') return 'sv';
  }
  return 'en';
}
let UI_LANG = detectLang();
function setUiLang(l) { UI_LANG = l; try { localStorage.setItem('ql_ui_lang', l); } catch {} }
function t(key, vars, lang) {
  const e = STR[key]; if (!e) return key;
  let s = e[lang || UI_LANG] || e.en;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
// pick a translated field with fallback to the source language / any non-empty value
function pick(obj, lang, src) {
  if (!obj) return '';
  if (obj[lang]) return obj[lang];
  if (src && obj[src]) return obj[src];
  for (const l of LANGS) if (obj[l]) return obj[l];
  return '';
}
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k instanceof Node ? k : String(k));
  return n;
}
const SHAPES = ['▲', '◆', '●', '■'];
