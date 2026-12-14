// Real startup owners with deferred I/O. This does not run a native device.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const {act} = Renderer;
const ROOT = path.resolve(__dirname, '..');
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => {resolve=a;reject=b;}); return {promise,resolve,reject}; };
function load(relative, mocks = {}) {
  const filename = path.resolve(ROOT, relative);
  const code = babel.transformSync(fs.readFileSync(filename,'utf8'), {filename,babelrc:false,configFile:false,
    presets:[require.resolve('@babel/preset-react')],plugins:[require.resolve('@babel/plugin-transform-modules-commonjs')]}).code;
  const module={exports:{}};
  Function('require','module','exports',code)(name => {
    if (name === 'react') return React;
    if (Object.hasOwn(mocks,name)) return mocks[name];
    if (name.startsWith('.')) return load(path.relative(ROOT,path.resolve(path.dirname(filename),name))+'.js',mocks);
    return require(name);
  },module,module.exports);
  return module.exports;
}
const native = {View:'View',Text:'Text',TouchableOpacity:'TouchableOpacity',ActivityIndicator:'Spinner',
  useWindowDimensions:()=>({width:390,height:844,fontScale:1}),
  AppState:{currentState:'active',addEventListener:()=>({remove(){}})}};
const theme={colors:{}};
const no = () => {};
const forever = () => new Promise(()=>{});

test('the app opens the same cold notification once through Firebase initial and event delivery', async () => {
  for (const initialFirst of [true, false]) {
    const initial = deferred(), routed = [];
    let opened, appStateChanged, cacheChecks = 0;
    const App = load('App.js', {
      'react-native': { ...native, AppState: { currentState: 'active', addEventListener: (_event, callback) => {
        appStateChanged = callback; return { remove: no };
      } } },
      'react-native-safe-area-context': { SafeAreaProvider: 'SafeAreaProvider' },
      '@react-navigation/native': { NavigationContainer: 'NavigationContainer' },
      '@react-native-firebase/messaging': () => ({
        onNotificationOpenedApp: callback => { opened = callback; return no; },
        getInitialNotification: () => initial.promise,
      }),
      './theme/ThemeContext': { ThemeProvider: 'ThemeProvider' },
      './AppRuntimeContext': { AppRuntimeProvider: 'AppRuntimeProvider' },
      './AuthContext': { AuthProvider: 'AuthProvider' },
      './SubscriptionContext': { SubscriptionProvider: 'SubscriptionProvider' },
      './TutorialContext': { TutorialProvider: 'TutorialProvider' },
      './runtime/AppRuntimeBootstrapGate': 'RuntimeGate',
      './navigation/RootNavigator': 'RootNavigator',
      './navigation/linkingRuntime': { appLinking: {} },
      './navigation/notificationRouting': { requestOpenRouteFromNotification: message => routed.push(message) },
      './navigation/navigationRef': { tryOpenRouteIfPending: no },
      './lib/monitoring': { initProductionMonitoring: no, captureClientError: no },
      './features/piece/pieceExportCache': { preparePieceExportCache: async () => { cacheChecks++; } },
    }).default;
    let view;
    await act(async () => { view = Renderer.create(React.createElement(App)); });
    assert.equal(cacheChecks, 1);
    appStateChanged('background'); assert.equal(cacheChecks, 1);
    appStateChanged('active'); assert.equal(cacheChecks, 2);
    const cold = { messageId: 'cold-tap' }, warm = { messageId: 'later-tap' };
    if (!initialFirst) opened(cold);
    await act(async () => initial.resolve(cold));
    if (initialFirst) opened(cold);
    opened(warm);
    assert.deepEqual(routed, [cold, warm]);
    await act(async () => view.unmount());
  }
});

test('the reset screen returns to login only after successful recovery cancellation', async () => {
  let pendingCancellation = deferred();
  const Screen = load('AuthScreen.js', {
    'react-native': {
      ...native, Platform: { OS: 'android' }, KeyboardAvoidingView: 'KeyboardAvoidingView',
      ScrollView: 'ScrollView', TextInput: 'TextInput', StyleSheet: { create: styles => styles },
    },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    './components/CocolonButton': props => React.createElement('AuthButton', props),
    './AuthContext': { useAuth: () => ({ recoveryMode: true, cancelRecoveryMode: () => pendingCancellation.promise }) },
    './theme/ThemeContext': { useTheme: () => theme },
    './SubscriptionContext': { useSubscription: () => ({}) },
  }).default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  const field = label => view.root.findAllByType('TextInput').find(node => node.props.accessibilityLabel === label);
  const cancel = () => view.root.findAllByType('TouchableOpacity').find(node => (
    node.findByType('Text').props.children === 'キャンセルしてログインに戻る'
  ));
  const passwordField = '新しいパスワード（6文字以上）';
  await act(async () => field(passwordField).props.onChangeText('example-password'));
  let cancellation;
  await act(async () => { cancellation = cancel().props.onPress(); });
  assert.equal(field(passwordField).props.value, 'example-password');
  await act(async () => { pendingCancellation.resolve(false); await cancellation; });
  assert.equal(field(passwordField).props.value, 'example-password');
  assert.equal(field('メールアドレス'), undefined);

  pendingCancellation = deferred();
  await act(async () => { cancellation = cancel().props.onPress(); });
  await act(async () => { pendingCancellation.resolve(true); await cancellation; });
  assert.equal(field(passwordField), undefined);
  assert.ok(field('メールアドレス'));
  await act(async () => view.unmount());
});

function renderTutorial(entry, calls, dimensions = { width: 390, height: 844, fontScale: 1 }, input = {}) {
  class AnimationValue {
    interpolate({ outputRange }) { return outputRange[1]; }
    setValue() {}
  }
  const ScrollView = React.forwardRef(({ children, contentOffset }, ref) => {
    const offset = React.useRef(contentOffset?.y ?? 0);
    React.useImperativeHandle(ref, () => ({ scrollTo: ({ y }) => { offset.current = y; } }), []);
    return React.createElement('TutorialScrollView', {
      readOffset: () => offset.current,
      changeOffset: (y) => { offset.current = y; },
    }, children);
  });
  const Screen = load('screens/EmlisTutorialScreen.js', {
    'react-native': {
      ...native,
      useWindowDimensions: () => dimensions,
      ScrollView,
      TextInput: 'TextInput',
      Image: 'Image',
      Switch: 'Switch',
      Platform: { OS: 'ios' },
      Modal: ({ visible, children }) => visible ? React.createElement('Modal', null, children) : null,
      StyleSheet: { create: (styles) => styles, hairlineWidth: 1, flatten: (style) => (
        Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style
      ) },
      AccessibilityInfo: {
        addEventListener: () => ({ remove: no }),
        isReduceMotionEnabled: async () => true,
      },
      BackHandler: {
        addEventListener: (event, handler) => {
          assert.equal(event, 'hardwareBackPress');
          input.back = handler;
          return { remove: () => { if (input.back === handler) delete input.back; } };
        },
      },
      Animated: { View: 'AnimatedView', Value: AnimationValue },
    },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView', SafeAreaProvider: 'SafeAreaProvider' },
    'react-native-svg': { __esModule: true, default: 'Svg', Circle: 'Circle', G: 'G', Path: 'Path' },
    'react-native-webview': { WebView: 'WebView' },
    'react-native-vector-icons/Ionicons': () => null,
    '../../assets/tutorial/piece-soft-paper.png': 'soft-paper-sample',
    '../components/CocolonBackButton': (props) => React.createElement('TutorialBack', props),
    '../components/CocolonButton': (props) => React.createElement('TutorialButton', props),
    '../components/CocolonPressable': (props) => React.createElement('TutorialPressable', props),
    '../../components/CocolonButton': (props) => React.createElement('TutorialButton', props),
    '../../components/CocolonPressable': (props) => React.createElement('TutorialPressable', props),
    '../../components/ModerationActions': () => { throw new Error('tutorial cannot moderate a practice post'); },
    '../theme/ThemeContext': { useTheme: () => theme },
    '../../theme/ThemeContext': { useTheme: () => theme },
    './KokoroGraphReport': () => { throw new Error('tutorial cannot access a private graph report'); },
    '../analysis/useKokoroWeather': { useKokoroWeather: (_period, _anchor, _revision, enabled) => {
      assert.equal(enabled, false, 'tutorial passes sample data and cannot request real emotion records');
      return {};
    } },
    '../TutorialContext': {
      useTutorial: () => ({
        acknowledgeTutorialIntro: input.acknowledgeTutorialIntro ?? (async () => calls.push('seen')),
        endTutorial: async () => calls.push('complete'),
      }),
    },
  }).default;
  const navigation = {
    isFocused: () => true,
    goBack: () => calls.push('back'),
    popToTop: () => calls.push('home'),
    getParent: () => ({ navigate: (destination, params) => calls.push(params ? [destination, params] : destination) }),
  };
  const props = input.onFirstVisitExit
    ? { onFirstVisitExit: input.onFirstVisitExit }
    : { navigation, route: { params: { entry } } };
  return Renderer.create(React.createElement(Screen, props));
}

function tutorialControls(view) {
  const includesText = (value) => view.root.findAllByType('Text').some(({ props }) => (
    React.Children.toArray(props.children).join('').includes(value)
  ));
  const button = (title) => view.root.findAllByType('TutorialButton').find(({ props }) => (
    (props.title ?? props.children) === title
  ));
  const byId = (id) => view.root.findAll((element) => element.props.testID === id).at(-1);
  const choice = (label) => view.root.findAllByType('TutorialPressable').find(({ props }) => (
    props.accessibilityLabel === label
  ));
  const press = async (element) => {
    assert.ok(element);
    assert.ok(!element.props.disabled);
    await act(async () => { await element.props.onPress(); });
  };
  return { includesText, button, byId, choice, press };
}

async function enterSampleRecord({ button, choice, press }) {
  await press(button('チュートリアルをはじめる'));
  await press(choice('平穏'));
  await press(choice('平穏の強さ：弱'));
  await press(choice('仕事カテゴリを選択する'));
  await press(button('この内容でOK'));
}

async function selectSampleReportRange({ byId, press }) {
  await press(byId('emlis-tutorial-open-report'));
  await press(byId('kokoro-report-calendar-date-2026-11-23'));
  await press(byId('kokoro-report-calendar-date-2026-11-26'));
  await press(byId('emlis-tutorial-report-preview'));
}

async function enterTutorialPiece({ button, byId, press }) {
  await press(button('こころグラフを見る'));
  await press(byId('emlis-tutorial-chart-period-week'));
  await press(byId('emlis-tutorial-chart-day-26'));
  await selectSampleReportRange({ byId, press });
  await press(byId('emlis-tutorial-open-piece'));
}

test('Emlis tutorial takes one local record through response, graph and PDF, posting, notifications and sharing scope in order', async t => {
  const calls = [];
  let view;
  await act(async () => { view = renderTutorial('first', calls); });
  t.after(async () => { await act(async () => view.unmount()); });
  const { includesText, button, byId, choice, press } = tutorialControls(view);

  const welcomeText = view.root.findAllByType('Text');
  const welcomeHeader = view.root.findByProps({ accessibilityRole: 'header' });
  assert.equal(welcomeHeader.props.children, 'はじめに');
  const firstParagraph = welcomeText.indexOf(welcomeHeader) + 1;
  const paragraphs = welcomeText.slice(firstParagraph, firstParagraph + 4);
  assert.deepEqual(paragraphs.map(({ props }) => props.children), [
    'Emlis（エムリス）は、日々の気持ちや考えを、自分の言葉で入力して残すアプリです。',
    'Emlisに入力した文章を読めるのは、あなただけです。',
    '誰かの目を気にせず、感じたことや考えたことを、あなた自身のために残してください。',
    'それでは、言葉の入力方法からご案内します。',
  ]);
  assert.equal(Object.assign({}, ...paragraphs[1].props.style).fontWeight, '700');
  assert.ok(!includesText('ホームで記録する'));
  assert.ok(!includesText('Free'));
  assert.ok(!includesText('Plus'));
  await press(button('チュートリアルをはじめる'));
  assert.ok(!includesText('Emlis（エムリス）'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'ホームで記録する');
  assert.ok(includesText('ホームでは、考えたことや感じたことを、あなたの言葉で入力して残せます。'));
  assert.ok(includesText('このチュートリアルでは、見本の文章が入力された状態から始めます。'));
  assert.ok(!includesText('きっかけや自分がしたことも添えられます'));
  assert.ok(!includesText('自分だけが読み返せます'));
  assert.ok(includesText('少しほっとした。'));
  assert.ok(includesText('先に約束していた提出に間に合うよう、同僚の資料の確認だけ引き受けた。'));
  assert.ok(includesText('次に「今の気持ち」で、ほっとした気持ちに近い「平穏」を選びましょう。'));
  assert.ok(choice('平穏'));
  assert.ok(button('この内容でOK').props.disabled);
  assert.ok(includesText('考えたこと・感じたこと'));
  assert.ok(includesText('出来事・行動'));
  assert.equal(choice('考えたこと・感じたこと'), undefined);
  assert.equal(choice('出来事・行動'), undefined);
  await press(choice('喜び'));
  assert.ok(choice('喜び').props.accessibilityState.selected);
  assert.ok(button('この内容でOK').props.disabled);
  await press(choice('喜び'));
  await press(choice('平穏'));
  assert.ok(choice('平穏の強さ：中').props.accessibilityState.selected);
  assert.ok(!choice('仕事カテゴリを選択する'));
  await press(choice('平穏の強さ：弱'));
  assert.ok(button('この内容でOK').props.disabled);
  assert.ok(includesText('少しほっとした。'));
  assert.ok(includesText('資料の確認だけ引き受けた。'));
  await press(choice('仕事カテゴリを選択する'));
  await press(button('この内容でOK'));
  assert.ok(includesText('Emlisからの応答'));
  assert.ok(includesText('内容に沿った応答がEmlisAIから届きます'));
  assert.ok(includesText('資料の確認だけ引き受けた'));
  assert.ok(includesText('「少しほっとした」と聞かせてくださって'));
  assert.ok(!includesText('Plus'));
  assert.ok(!byId('emlis-tutorial-answer-field'));
  assert.ok(!button('ピースの作成'));
  await press(button('こころグラフを見る'));

  assert.ok(!byId('emlis-tutorial-chart-day-26'));
  assert.ok(includesText('4件の入力から見える気持ち'));
  assert.ok(choice('深夜、0:00–6:00、0件'));
  assert.ok(choice('朝、6:00–12:00、1件'));
  assert.ok(choice('昼、12:00–18:00、2件'));
  assert.ok(choice('夜、18:00–24:00、1件'));
  assert.ok(!byId('emlis-tutorial-open-report') || byId('emlis-tutorial-open-report').props.disabled);
  await press(byId('emlis-tutorial-chart-period-month'));
  assert.ok(includesText('55件の入力から見える気持ち'));
  assert.ok(includesText('24日分の記録'));
  await press(byId('emlis-tutorial-chart-period-week'));
  assert.ok(includesText('18件の入力から見える気持ち'));
  assert.ok(includesText('6日分の記録'));
  const markers = byId('emlis-tutorial-chart-week-grid').findAllByType('View')
    .map(({ props }) => props.testID)
    .filter((id) => id?.startsWith('emlis-tutorial-chart-emotion-'));
  assert.deepEqual([...new Set(markers.map(id => id.split('-').at(-1)))].sort(), ['23', '24', '25', '26', '27', '29']);
  for (const emotion of ['joy', 'sadness', 'anger', 'anxiety', 'calm']) {
    assert.ok(markers.some(id => id.startsWith(`emlis-tutorial-chart-emotion-${emotion}-`)), emotion);
  }
  assert.ok(!byId('emlis-tutorial-chart-detail'));
  await press(byId('emlis-tutorial-chart-day-25'));
  assert.ok(includesText('不安・中'));
  await press(byId('emlis-tutorial-chart-day-26'));
  assert.ok(includesText('平穏・弱'));
  await press(byId('emlis-tutorial-open-report'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'こころグラフのレポート');
  assert.ok(!button('グラフに戻る'));
  await press(view.root.findByType('TutorialBack'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'こころグラフ');
  await selectSampleReportRange({ byId, press });
  assert.ok(includesText('PDF'));
  assert.ok(!button('グラフに戻る'));
  assert.ok(!includesText('Free'));
  const reportView = byId('emlis-tutorial-report-sample').findByType('WebView');
  const { html } = reportView.props.source;
  for (const heading of ['こころグラフ｜感情記録', '期間の全体像', '週ごとの感情と強さ', '日ごとの記録']) {
    assert.ok(html.includes(heading), heading);
  }
  assert.ok(html.includes('対象4日間・記録あり4日・12件'));
  assert.equal([...html.matchAll(/<td><time>\d{2}:\d{2}<\/time><\/td>/g)].length, 12);
  const mixedRow = html.match(/<td><time>18:35<\/time><\/td><td>(.*?)<\/td><\/tr>/s);
  assert.ok(mixedRow?.[1].includes('悲しみ・弱'));
  assert.ok(mixedRow?.[1].includes('怒り・弱'));
  const reportRow = html.match(/<tr><td>[^<]*11月26日<\/td>\s*<td><time>10:00<\/time><\/td><td>(.*?)<\/td><\/tr>/s);
  assert.ok(reportRow?.[1].includes('平穏・弱'));
  assert.equal(reportView.props.javaScriptEnabled, false);
  assert.ok(!button('Emlisの応答に戻る'));
  await press(button('ピースの作成'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'ピースの作成');
  assert.ok(!includesText('Emlisからの応答'));
  assert.ok(includesText('ホームで文章を入力したあと、「ピースの作成」を押すと、その文章をもとにピースを作れます。'));
  const piecePrivacy = view.root.findAllByType('Text').find(({ props }) => (
    props.children === 'あなたが誰かに見せたいと思った文章だけを、自分の欠片（ピース）としてEmlisに投稿したり、画像にして保存や共有したりできます。'
  ));
  assert.equal(piecePrivacy?.props.style.fontWeight, '700');
  assert.ok(includesText('下に表示しているのは、先ほど入力した文章から作ったピースです。この画面では投稿の操作をご案内します。'));
  assert.ok(includesText('資料の確認だけ引き受けた'));
  const textBody = byId('piece-canonical-text').props.children;
  assert.ok(!button('画像化'));
  await press(view.root.findByType('TutorialBack'));
  assert.ok(byId('emlis-tutorial-report-sample'));
  await press(view.root.findByType('TutorialBack'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'こころグラフ');
  await press(byId('emlis-tutorial-open-report'));
  await press(byId('emlis-tutorial-report-preview'));
  await press(button('ピースの作成'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'ピースの作成');
  await press(button('ピースとして投稿'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'ピース');
  const feed = byId('emlis-tutorial-post-feed');
  const postBodies = feed.findAllByType('Text').map(({ props }) => props.children);
  assert.equal(postBodies.filter(body => body === textBody).length, 1);
  assert.ok(!byId('emlis-tutorial-search-id'));
  assert.ok(!button('フォローする'));
  assert.ok(byId('emlis-tutorial-open-summary').props.disabled);
  assert.equal(byId('emlis-tutorial-tab-posts').props.accessibilityState.selected, true);
  assert.ok(includesText('ピース画面の「投稿」では、自分が投稿したピースと、自分がフォローしている人のピースを読めます。'));
  const postAudience = view.root.findAllByType('Text').find(({ props }) => (
    props.children === 'あなたが投稿したピースを読めるのは、あなた自身と、あなたのフォロワーだけです。あなたをフォローしていない人には表示されません。'
  ));
  assert.equal(postAudience?.props.style.fontWeight, '700');
  assert.ok(includesText('このチュートリアルでは、先ほど練習で投稿したピースと、架空のユーザー「かれん」の投稿を表示しています。'));
  assert.ok(includesText('次に「感情通知」を開いてみましょう。'));
  assert.ok(includesText('かれん'));
  assert.ok(includesText('少しだけ早く起きて'));
  assert.ok(includesText('自分'));
  assert.ok(includesText(textBody));
  await press(byId('emlis-tutorial-tab-notifications'));
  assert.equal(byId('emlis-tutorial-tab-notifications').props.accessibilityState.selected, true);
  assert.ok(includesText('あなたがフォローしている人がホームで文章を入力すると、'));
  const notificationCopy = view.root.findAllByType('Text').find(({ props }) => (
    props.children === 'その人が選んだ感情とその強さだけが通知で届きます。'
  ));
  assert.equal(notificationCopy?.props.style.fontWeight, '700');
  assert.ok(includesText('届いた内容は、この「感情通知」で確認できます。'));
  const noticeRows = byId('emlis-tutorial-notification-feed').findAllByType('View')
    .filter(({ props }) => typeof props.onLayout === 'function');
  assert.deepEqual(noticeRows.map(row => row.findAllByType('Text').map(({ props }) => React.Children.toArray(props.children).join(''))), [
    ['かれん', '11/26 08:10', '平穏（中）'],
    ['かれん', '11/25 18:30', '喜び（強）', '平穏（弱）'],
    ['かれん', '11/25 12:20', '不安（中）'],
    ['かれん', '11/24 17:45', '悲しみ（弱）', '怒り（中）'],
    ['かれん', '11/24 08:30', '喜び（中）'],
  ]);
  for (const row of noticeRows) {
    const [name, timestamp] = row.findAllByType('Text');
    assert.equal(name.parent, timestamp.parent.parent);
    assert.equal(name.parent.props.style.flexDirection, 'row');
    assert.equal(name.parent.props.style.justifyContent, 'space-between');
    assert.equal(Object.assign({}, ...timestamp.props.style).textAlign, 'right');
  }
  assert.ok(includesText('感情とその強さ、記録した時刻'));
  assert.ok(!byId('emlis-tutorial-open-summary').props.disabled);
  assert.ok(!includesText('少しだけ早く起きて'));
  assert.ok(!includesText('自分の感情通知を届ける'));
  assert.deepEqual(calls, ['seen']);
  await press(byId('emlis-tutorial-open-summary'));
  assert.deepEqual(view.root.findAllByType('Text').filter(({ props }) => props.accessibilityRole === 'header')
    .map(({ props }) => props.children), [
    '入力の公開範囲まとめ', '１．誰にも見せない', '２．感情だけ送る', '３．文章を共有する',
  ]);
  assert.ok(!button('自分の記録をはじめる'));
  assert.ok(includesText('「今回だけ感情通知を送らない」がオフのときは、フォロワーに選んだ感情とその強さだけが届きます。ホームで書いた文章は、送信されません。'));
  assert.ok(includesText('共有したい記録からピースを作り、内容を確認してEmlisに投稿すると、フォロワーが閲覧できます。ピースを画像にして、SNSで共有したり、メッセージで知り合いに送ったりすることもできます。'));
  const examples = ['home-notification', 'follower-notification', 'follower-post']
    .map(name => byId(`emlis-tutorial-${name}-example`));
  assert.deepEqual(examples.map(example => example.props.accessibilityLabel), [
    'ホーム。 今回だけ感情通知を送らない、オン',
    'かれんのフォロー設定。 感情通知、非公開',
    'かれんのフォロー設定。 ピース投稿、非公開',
  ]);
  assert.deepEqual(examples.map(example => example.findByType('Switch').props.value), [true, false, false]);
  for (const example of examples) {
    assert.equal(example.props.accessibilityRole, 'image');
    assert.equal(example.props.pointerEvents, 'none');
    assert.equal(example.findByType('Switch').props.onValueChange, undefined);
  }
  const postExample = byId('emlis-tutorial-sharing-post-example');
  const imageExample = byId('emlis-tutorial-soft-paper-example');
  assert.ok(postExample.findAllByType('Text').some(({ props }) => props.children === textBody));
  assert.equal(imageExample.props.accessibilityLabel, textBody);
  assert.equal(imageExample.props.source, 'soft-paper-sample');
  const imageStyle = imageExample.props.style;
  assert.equal(imageStyle.height, 'auto', 'the bundled PNG height does not set the scroll content height');
  assert.equal(imageStyle.aspectRatio, 9 / 16);
  assert.equal(imageStyle.maxHeight, imageStyle.maxWidth / imageStyle.aspectRatio);
  assert.equal(postExample.parent, imageExample.parent);
  assert.equal(postExample.parent.children.indexOf(imageExample), postExample.parent.children.indexOf(postExample) + 1);
  assert.deepEqual(calls, ['seen']);
  await press(byId('emlis-tutorial-open-feature-list'));
  assert.ok(includesText('Emlisの機能一覧'));
  assert.ok(includesText('フォローした人の投稿や感情通知をみたり、自分の気持ちをフォロワーに届けたりできます。'));
  assert.ok(includesText('感情入力とEmlisの応答'));
  assert.ok(includesText('わたしマップ'));
  const planLabels = view.root.findAllByType('Text').map(({ props }) => props.children)
    .filter(label => label === 'Freeプラン・Plusプラン' || label === 'Plusプラン');
  assert.deepEqual(planLabels, [
    'Freeプラン・Plusプラン', 'Freeプラン・Plusプラン', 'Freeプラン・Plusプラン', 'Freeプラン・Plusプラン',
    'Plusプラン', 'Plusプラン', 'Plusプラン',
  ]);
  assert.ok(!includesText('サブスク会員限定'));
  assert.ok(!includesText('詳しい内容は「アプリの使い方」をご覧ください。'));
  assert.ok(!button('アプリの使い方'));
  await press(button('自分の記録をはじめる'));
  assert.deepEqual(calls, ['seen', 'complete', 'home']);
});

test('repeating the tutorial post returns to the posts tab with one local sample', async t => {
  const calls = [];
  let view;
  await act(async () => { view = renderTutorial('first', calls); });
  t.after(async () => { await act(async () => view.unmount()); });
  const controls = tutorialControls(view);
  const { button, byId, press } = controls;
  await enterSampleRecord(controls);
  await enterTutorialPiece(controls);
  const textBody = byId('piece-canonical-text').props.children;
  await press(button('ピースとして投稿'));
  await press(byId('emlis-tutorial-tab-notifications'));
  await press(view.root.findByType('TutorialBack'));
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'ピースの作成');
  await press(button('ピースとして投稿'));
  assert.equal(byId('emlis-tutorial-tab-posts').props.accessibilityState.selected, true);
  assert.ok(byId('emlis-tutorial-open-summary').props.disabled);
  const ownPosts = byId('emlis-tutorial-post-feed').findAllByType('Text').filter(({ props }) => props.children === textBody);
  assert.equal(ownPosts.length, 1);
  assert.deepEqual(calls, ['seen']);
});

test('each tutorial explanation starts at the top while controls within a page keep its scroll', async t => {
  const input = {};
  let view;
  await act(async () => { view = renderTutorial('replay', [], { width: 320, height: 568, fontScale: 1.6 }, input); });
  t.after(async () => { await act(async () => view.unmount()); });
  const { button, byId, choice, press } = tutorialControls(view);
  const scroll = () => view.root.findByType('TutorialScrollView').props;
  const heading = () => view.root.findAllByType('Text').find(({ props }) => props.accessibilityRole === 'header').props.children;
  const expectAtTop = (title) => {
    assert.equal(heading(), title);
    assert.equal(scroll().readOffset(), 0, title);
  };
  const changePage = async (action, title) => {
    scroll().changeOffset(320);
    await action();
    expectAtTop(title);
  };
  const openPage = (control, title) => changePage(() => press(control), title);
  const stayOnPage = async (control) => {
    scroll().changeOffset(180);
    await press(control);
    assert.equal(scroll().readOffset(), 180, control.props.testID ?? control.props.accessibilityLabel);
  };
  const back = (title) => openPage(view.root.findByType('TutorialBack'), title);
  const date = (day) => byId(`kokoro-report-calendar-date-2026-11-${day}`);

  expectAtTop('はじめに');
  await openPage(button('チュートリアルをはじめる'), 'ホームで記録する');
  await stayOnPage(choice('平穏'));
  await stayOnPage(choice('平穏の強さ：弱'));
  await stayOnPage(choice('仕事カテゴリを選択する'));
  await openPage(button('この内容でOK'), 'Emlisからの応答');
  await back('ホームで記録する');
  await openPage(button('この内容でOK'), 'Emlisからの応答');
  await openPage(button('こころグラフを見る'), 'こころグラフ');
  await stayOnPage(byId('emlis-tutorial-chart-period-week'));
  await stayOnPage(byId('emlis-tutorial-chart-day-26'));

  await openPage(byId('emlis-tutorial-open-report'), 'こころグラフのレポート');
  await stayOnPage(date(28));
  await stayOnPage(date(28));
  await openPage(byId('emlis-tutorial-report-preview'), 'こころグラフのレポート');
  assert.ok(byId('emlis-tutorial-report-sample'));
  await openPage(button('期間を選び直す'), 'こころグラフのレポート');
  assert.ok(!byId('emlis-tutorial-report-sample'));
  await stayOnPage(date(23));
  await stayOnPage(date(26));
  await openPage(byId('emlis-tutorial-report-preview'), 'こころグラフのレポート');
  assert.ok(byId('emlis-tutorial-report-sample'));
  assert.ok(!button('期間を選び直す'));
  await openPage(byId('emlis-tutorial-open-piece'), 'ピースの作成');
  await changePage(() => act(async () => { assert.equal(input.back(), true); }), 'こころグラフのレポート');
  assert.ok(byId('emlis-tutorial-report-sample'));
  await back('こころグラフ');
  await openPage(byId('emlis-tutorial-open-report'), 'こころグラフのレポート');
  await openPage(byId('emlis-tutorial-report-preview'), 'こころグラフのレポート');

  await openPage(byId('emlis-tutorial-open-piece'), 'ピースの作成');
  await openPage(byId('emlis-tutorial-practice-post'), 'ピース');
  assert.ok(byId('emlis-tutorial-post-feed'));
  await stayOnPage(byId('emlis-tutorial-tab-posts'));
  await openPage(byId('emlis-tutorial-tab-notifications'), 'ピース');
  assert.ok(byId('emlis-tutorial-notification-feed'));
  await stayOnPage(byId('emlis-tutorial-tab-notifications'));
  await openPage(byId('emlis-tutorial-tab-posts'), 'ピース');
  assert.ok(byId('emlis-tutorial-post-feed'));
  await openPage(byId('emlis-tutorial-tab-notifications'), 'ピース');
  await openPage(byId('emlis-tutorial-open-summary'), '入力の公開範囲まとめ');
  await openPage(byId('emlis-tutorial-open-feature-list'), 'Emlisの機能一覧');
  await back('入力の公開範囲まとめ');
  await back('ピース');
  assert.ok(byId('emlis-tutorial-notification-feed'));
  await back('ピースの作成');
  await openPage(byId('emlis-tutorial-practice-post'), 'ピース');
  assert.ok(byId('emlis-tutorial-post-feed'));
  assert.ok(byId('emlis-tutorial-open-summary').props.disabled);
});

test('signup opens the existing legal documents without submitting or clearing the form', async () => {
  const configuredPrivacy = 'https://example.com/privacy';
  const openCalls = [];
  const alerts = [];
  const signupCalls = [];
  const Screen = load('AuthScreen.js', {
    'react-native': {
      ...native, Platform: { OS: 'ios' }, KeyboardAvoidingView: 'KeyboardAvoidingView',
      ScrollView: 'ScrollView', TextInput: 'TextInput', StyleSheet: { create: styles => styles },
      Linking: { openURL: async url => { openCalls.push(url); if (url === configuredPrivacy) throw new Error('browser unavailable'); } },
      Alert: { alert: (...args) => alerts.push(args) },
    },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    './components/CocolonButton': props => React.createElement('SignupButton', props),
    './AuthContext': { useAuth: () => ({ signUp: data => signupCalls.push(data) }) },
    './theme/ThemeContext': { useTheme: () => theme },
    './SubscriptionContext': { useSubscription: () => ({ subscriptionBootstrap: { links: { privacy_url: configuredPrivacy } } }) },
    './iapConfig': { getPlanSku: () => null, getPlanBasePlanId: () => null, getAllSkus: () => [] },
  }).default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Screen)); });
  const links = () => view.root.findAllByType('TouchableOpacity').filter(({ props }) => props.accessibilityRole === 'link');
  assert.equal(links().length, 0);
  const openSignup = view.root.findAllByType('TouchableOpacity').find(button => (
    button.findByType('Text').props.children === 'アカウントを作成する'
  ));
  await act(async () => openSignup.props.onPress());
  const email = view.root.findByProps({ accessibilityLabel: 'メールアドレス' });
  await act(async () => email.props.onChangeText('reader@example.com'));
  const [terms, privacy] = links();
  assert.equal(terms.findByType('Text').props.children, '利用規約');
  assert.equal(privacy.findByType('Text').props.children, 'プライバシーポリシー');
  await act(async () => terms.props.onPress());
  await act(async () => privacy.props.onPress());
  assert.match(openCalls[0], /^https:\/\/sunrise-arrow-09e\.notion\.site\/Emlis-/);
  assert.equal(openCalls[1], configuredPrivacy);
  assert.match(alerts[0][1], /^プライバシーポリシーを開けませんでした/);
  assert.equal(email.props.value, 'reader@example.com');
  assert.deepEqual(signupCalls, []);
  await act(async () => view.unmount());
});

async function renderAuthEntry(t, platform, palette, auth = {}) {
  const Screen = load('AuthScreen.js', {
    'react-native': {
      ...native, Platform: { OS: platform }, KeyboardAvoidingView: 'KeyboardAvoidingView',
      ScrollView: 'ScrollView', TextInput: 'TextInput', StyleSheet: { create: styles => styles },
    },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    './components/CocolonButton': props => React.createElement('AuthButton', props),
    './AuthContext': { useAuth: () => auth },
    './theme/ThemeContext': { useTheme: () => palette },
    './SubscriptionContext': { useSubscription: () => ({}) },
    './iapConfig': { getPlanSku: () => null, getPlanBasePlanId: () => null, getAllSkus: () => [] },
  }).default;
  const focused = [];
  let view;
  await act(async () => {
    view = Renderer.create(React.createElement(Screen), {
      createNodeMock: element => ({ focus: () => focused.push(element.props.accessibilityLabel) }),
    });
  });
  t.after(() => act(async () => view.unmount()));
  const fields = () => view.root.findAllByType('TextInput');
  const input = label => fields().find(node => node.props.accessibilityLabel === label);
  const link = label => view.root.findAllByType('TouchableOpacity').find(node => node.props.accessibilityLabel === label);
  const title = () => view.root.findByProps({ accessibilityRole: 'header' }).props.children;
  const button = () => view.root.findByType('AuthButton');
  const text = phrase => view.root.findAllByType('Text').some(node => typeof node.props.children === 'string' && node.props.children.includes(phrase));
  return { view, focused, fields, input, link, title, button, text,
    change: (label, value) => act(async () => input(label).props.onChangeText(value)),
    press: label => act(async () => link(label).props.onPress()),
  };
}

test('Android auth entry fields stay readable and offer the correct autofill types in every app theme', async t => {
  const { THEME_PALETTES } = load('theme/ThemeContext.js', {
    '@react-native-async-storage/async-storage': {}, '../AuthContext': {}, '../SubscriptionContext': {},
  });
  for (const [themeName, colors] of Object.entries(THEME_PALETTES)) {
    const h = await renderAuthEntry(t, 'android', { themeName, colors });
    const labels = () => h.fields().map(node => node.props.accessibilityLabel);
    const assertVisible = () => {
      for (const { props } of h.fields()) {
        assert.equal(props.style.color, colors.TEXT_ON_LIGHT);
        assert.equal(props.style.backgroundColor, colors.FIELD_BG);
        assert.equal(props.style.borderColor, colors.SECTION_BORDER);
        assert.equal(props.placeholderTextColor, colors.TEXT_SUBTLE);
        assert.equal(props.selectionColor, colors.SURFACE_HIGHLIGHT);
        assert.equal(props.cursorColor, colors.TITLE_GOLD);
        assert.equal(props.selectionHandleColor, colors.TITLE_GOLD);
        assert.equal(props.underlineColorAndroid, 'transparent');
        assert.equal(props.allowFontScaling, true);
        assert.equal(props.style.height, undefined);
        assert.equal(props.style.lineHeight, undefined);
        assert.equal(props.style.includeFontPadding, true);
      }
      assert(h.view.root.findAllByType('Text').every(node => node.props.numberOfLines === undefined));
    };

    assert.equal(h.title(), 'ログイン');
    assert.deepEqual(labels(), ['メールアドレス', 'パスワード']);
    assert.equal(h.input('パスワード').props.autoComplete, 'current-password');
    assert.equal(h.input('パスワード').props.secureTextEntry, true);
    assertVisible();
    await act(async () => h.input('メールアドレス').props.onSubmitEditing());
    assert.deepEqual(h.focused, ['パスワード']);
    await h.press('アカウントを作成する');
    assert.equal(h.title(), 'アカウント作成');
    assert.deepEqual(labels(), ['ユーザー名', 'メールアドレス', 'パスワード', 'パスワード（確認）']);
    assert.equal(h.input('パスワード').props.autoComplete, 'new-password');
    assert.equal(h.input('パスワード（確認）').props.importantForAutofill, 'no');
    assertVisible();
    await h.press('ログインに戻る');
    await h.press('パスワードを忘れた方はこちら');
    assert.equal(h.title(), 'パスワード再設定');
    assert.deepEqual(labels(), ['メールアドレス']);
    assert.equal(h.input('メールアドレス').props.autoComplete, 'email');
    assertVisible();
  }
});

test('registration sends the chosen initial password once, then the user can log in with it', async t => {
  const register = deferred();
  const calls = [];
  const h = await renderAuthEntry(t, 'ios', theme, {
    signUp: data => { calls.push(['signup', data]); return register.promise; },
    signIn: async data => calls.push(['signin', data]),
    resendSignupConfirmationEmail: async data => calls.push(['resend', data]),
  });
  await h.press('アカウントを作成する');
  await h.change('ユーザー名', '  かれん  ');
  await h.change('メールアドレス', '  reader@example.com  ');
  await h.change('パスワード', 'short');
  await h.change('パスワード（確認）', 'short');
  assert.equal(h.button().props.disabled, true);
  await h.change('パスワード', ' chosen password ');
  assert.equal(h.button().props.disabled, true);
  assert.equal(h.text('パスワードが一致しません'), true);
  await h.change('パスワード（確認）', ' chosen password ');
  assert.equal(h.button().props.disabled, false);
  let submission;
  await act(async () => {
    const submit = h.button().props.onPress;
    submission = submit();
    submit();
  });
  assert.equal(h.button().props.loading, true);
  assert.equal(h.link('ログインに戻る').props.disabled, true);
  assert.equal(h.input('パスワード').props.editable, false);
  assert.deepEqual(calls, [['signup', { displayName: 'かれん', email: 'reader@example.com', password: ' chosen password ' }]]);
  await act(async () => { register.resolve({ needsConfirmation: true }); await submission; });
  assert.equal(h.title(), 'ログイン');
  assert.equal(h.input('パスワード').props.value, '');
  assert.equal(h.text('登録時のパスワードでログインできます'), true);
  await h.press('確認メールを再送する');
  await h.change('パスワード', ' chosen password ');
  await act(async () => h.button().props.onPress());
  assert.deepEqual(calls.slice(1), [
    ['resend', { email: 'reader@example.com' }], ['signin', { email: 'reader@example.com', password: ' chosen password ' }],
  ]);
});

test('forgot password sends only the address and recovery uses a distinct secure form', async t => {
  let recoveryMode = false;
  const calls = [];
  const auth = {
    get recoveryMode() { return recoveryMode; },
    sendPasswordResetEmail: async data => calls.push(['reset email', data]),
    completePasswordRecovery: async data => calls.push(['change password', data]),
  };
  const h = await renderAuthEntry(t, 'android', theme, auth);
  await h.change('パスワード', 'old-password');
  await h.press('パスワードを忘れた方はこちら');
  await h.change('メールアドレス', '   reader@example.com  ');
  await act(async () => h.input('メールアドレス').props.onSubmitEditing());
  assert.deepEqual(calls, [['reset email', { email: 'reader@example.com' }]]);
  assert.equal(h.text('アカウントがある場合、再設定リンクが届きます'), true);
  await h.press('ログインに戻る');
  assert.equal(h.input('パスワード').props.value, '');

  recoveryMode = true;
  const Screen = h.view.root.type;
  await act(async () => h.view.update(React.createElement(Screen)));
  assert.equal(h.title(), '新しいパスワード設定');
  assert.equal(h.input('メールアドレス'), undefined);
  const newPassword = h.input('新しいパスワード（6文字以上）');
  assert.equal(newPassword.props.secureTextEntry, true);
  assert.equal(newPassword.props.autoComplete, 'new-password');
  await h.change('新しいパスワード（6文字以上）', 'new-password');
  assert.equal(h.button().props.disabled, true);
  await h.change('新しいパスワード（確認）', 'new-password');
  await act(async () => h.button().props.onPress());
  assert.deepEqual(calls.at(-1), ['change password', { newPassword: 'new-password' }]);
  assert.equal(h.input('新しいパスワード（確認）').props.value, '');
});

test('dismissing the first Emlis tutorial acknowledges the intro and closing replay returns to Settings', async () => {
  for (const [entry, title, expected] of [
    ['first', '閉じる', ['seen', 'home']],
    ['replay', '閉じる', ['back', 'Settings']],
  ]) {
    const calls = [];
    let view;
    await act(async () => { view = renderTutorial(entry, calls); });
    const button = view.root.findAllByType('TutorialButton').find(({ props }) => props.title === title);
    await act(async () => { await button.props.onPress(); });
    assert.deepEqual(calls, expected);
    await act(async () => view.unmount());
  }
});

test('a standalone first tutorial holds the intro until the choice can be recorded', async t => {
  const calls = [];
  let result = deferred(), view;
  await act(async () => {
    view = renderTutorial('first', calls, undefined, {
      acknowledgeTutorialIntro: () => { calls.push('seen'); return result.promise; },
      onFirstVisitExit: () => calls.push('home'),
    });
  });
  t.after(() => act(async () => view.unmount()));
  const controls = tutorialControls(view);
  const header = () => view.root.findByProps({ accessibilityRole: 'header' }).props.children;
  await act(async () => { controls.button('チュートリアルをはじめる').props.onPress(); });
  assert.equal(header(), 'はじめに');
  assert.equal(controls.button('閉じる').props.disabled, true);
  await act(async () => result.resolve(false));
  assert.equal(header(), 'はじめに');
  assert.ok(controls.includesText('表示状況を保存できませんでした'));
  result = deferred();
  await act(async () => { controls.button('チュートリアルをはじめる').props.onPress(); });
  await act(async () => result.resolve(true));
  assert.equal(header(), 'ホームで記録する');
  assert.deepEqual(calls, ['seen', 'seen'], 'Start records the choice but does not enter the app');
  const close = view.root.findAllByType('Text').find(node => node.props.children === '閉じる');
  await act(async () => close.props.onPress());
  assert.deepEqual(calls, ['seen', 'seen', 'seen', 'home']);
});

test('the first tutorial renders before any private tabs and queues notification routing until exit', async t => {
  let auth = { session: null, authOwnerGeneration: 0 };
  let flags = {};
  let mounts = 0, shownOwner, retryCalled = 0;
  const navigated = [];
  const navigation = {
    isReady: () => !!shownOwner,
    getRootState: () => shownOwner ? { routes: [{ name: 'Input' }, { name: 'Piece' }] } : undefined,
    navigate: (name) => { navigated.push([shownOwner, name]); },
  };
  const routes = load('navigation/navigationRef.js', {
    '@react-navigation/native': { createNavigationContainerRef: () => navigation },
  });
  const Root = load('navigation/RootNavigator.js', {
    '../AuthContext': { useAuth: () => auth },
    '../AuthScreen': 'Auth',
    '../SubscriptionContext': { useSubscription: () => ({}) },
    '../TutorialContext': { useTutorial: () => ({ ...flags, retryTutorialFlags: () => retryCalled++ }) },
    '../UnreadContext': { UnreadProvider: p => p.children },
    '../lib/iap/iapService': { startIapPurchaseObserver: async () => {}, stopIapPurchaseObserver: no },
    '../lib/pushToken': { syncPushTokenOnce: async () => {}, startPushTokenSync: () => no },
    '../lib/monitoring': { captureClientError: no },
    './navigationRef': routes,
    '../runtime/AppStartupLoadingView': 'Loading',
    '../screens/EmlisTutorialScreen': 'Intro',
    './MainTabs': () => {
      React.useLayoutEffect(() => {
        mounts++;
        shownOwner = auth.session.user.id;
        return () => { shownOwner = undefined; };
      }, []);
      return React.createElement('Tabs');
    },
  }).default;
  let view;
  await act(async () => { view = Renderer.create(React.createElement(Root)); });
  t.after(() => act(async () => view.unmount()));
  assert.ok(view.root.findByType('Auth'));
  auth = { session: { user: { id: 'A' } }, authOwnerGeneration: 1 };
  await act(async () => view.update(React.createElement(Root)));
  assert.ok(view.root.findByType('Loading'));
  assert.equal(mounts, 0);
  flags = { tutorialFlagsError: true };
  await act(async () => view.update(React.createElement(Root)));
  view.root.findByType('Loading').props.onRetry();
  assert.equal(retryCalled, 1);
  flags = { tutorialFlagsLoaded: true, tutorialIntroSeen: false, tutorialCompleted: true, tutorialSkipped: true };
  await act(async () => view.update(React.createElement(Root)));
  assert.ok(view.root.findByType('Intro'));
  routes.requestOpenRoute({ name: 'Piece', expectedUserId: 'A' });
  assert.equal(mounts, 0);
  assert.deepEqual(navigated, []);
  flags.tutorialIntroSeen = true;
  await act(async () => view.update(React.createElement(Root)));
  assert.ok(view.root.findByType('Intro'), 'the first choice does not unmount the guide');
  await act(async () => view.root.findByType('Intro').props.onFirstVisitExit());
  await act(async () => new Promise(resolve => setTimeout(resolve, 0)));
  assert.ok(view.root.findByType('Tabs'));
  assert.deepEqual(navigated, [['A', 'Piece']]);
  auth = { session: { user: { id: 'B' } }, authOwnerGeneration: 2 };
  flags = { tutorialFlagsLoaded: true, tutorialIntroSeen: true, tutorialCompleted: false, tutorialSkipped: false };
  await act(async () => view.update(React.createElement(Root)));
  assert.ok(view.root.findByType('Tabs'), 'an already acknowledged account enters the app directly');
  auth = { ...auth, recoveryMode: true };
  await act(async () => view.update(React.createElement(Root)));
  assert.ok(view.root.findByType('Auth'));
});

test('replaying Emlis can backtrack at large text and start a Piece from the original record', async () => {
  const calls = [];
  const input = {};
  let view;
  await act(async () => { view = renderTutorial('replay', calls, { width: 320, height: 568, fontScale: 1.6 }, input); });
  const button = (title) => view.root.findAllByType('TutorialButton').find(({ props }) => ((props.title ?? props.children) === title));
  const control = (label) => view.root.findAllByType('TutorialPressable').find(({ props }) => props.accessibilityLabel === label);
  const press = async (node) => {
    assert.ok(node && !node.props.disabled);
    await act(async () => { await node.props.onPress(); });
  };
  await press(button('チュートリアルをはじめる'));
  await press(control('平穏'));
  await press(control('平穏の強さ：弱'));
  await press(control('仕事カテゴリを選択する'));
  await press(button('この内容でOK'));
  await act(async () => { assert.equal(input.back(), true); });
  assert.ok(control('仕事カテゴリを選択する').props.accessibilityState.selected);
  await press(button('この内容でOK'));
  assert.ok(!button('回答を送る'));
  await enterTutorialPiece(tutorialControls(view));
  assert.ok(view.root.findAllByType('Text').some(({ props }) => (
    typeof props.children === 'string' && props.children.includes('先に約束していた提出に間に合うよう')
  )));
  assert.ok(view.root.findAllByType('Text').every(({ props }) => (
    typeof props.children !== 'string' || !props.children.includes('先の約束も、同僚を手伝いたい気持ちも')
  )));
  await act(async () => { assert.equal(input.back(), true); });
  assert.ok(tutorialControls(view).byId('emlis-tutorial-report-sample'));
  await act(async () => { assert.equal(input.back(), true); });
  assert.equal(view.root.findByProps({ accessibilityRole: 'header' }).props.children, 'こころグラフ');
  assert.deepEqual(calls, []);
  await act(async () => view.unmount());
});

test('startup covers the mounted home until subscription I/O and home/draft settle, then preserves drafts on refresh', async t => {
  let mounts=0, readyHome, setDraft, owner='A', navLayoutScale=1, navLayoutWidth=390;
  function Input(props) {
    const [draft,update]=React.useState(''); setDraft=update;
    readyHome=()=>props.onInitialInputSettled('A');
    React.useEffect(()=>{mounts++;},[]);
    return React.createElement('Input',{draft,ready:props.appStartupReady,saveRecovery:props.saveRecovery});
  }
  const subscription={tier:'plus',get ownerId(){return owner;},isPaid:true,loading:false,subscriptionBootstrapLoaded:true,subscriptionBootstrapLoading:true};
  const tutorial={isTutorialMode:false,tutorialFlagsLoaded:true,tutorialIntroSeen:true};
  const unread={getScopeUnread:no,getFeatureUnread:no,setUnread:no,setUnreadGroup:no,getPrefetchEntryFresh:no,setPrefetch:no,applyStartupSnapshot:no};
  function Navigator(props){return React.createElement('Navigator',props,React.Children.toArray(props.children)
    .filter(screen => ['Input', 'Piece'].includes(screen.props.name)));}
  const Screen=props=>typeof props.children==='function'?props.children({}):null;
  function loadStack(file, screen) {
    const screenMocks = Object.fromEntries(Array.from(fs.readFileSync(path.join(ROOT, file), 'utf8')
      .matchAll(/from ["'](\.\.\/screens\/[^"']+)["']/g), match => [match[1], () => null]));
    return load(file, { ...screenMocks, ...screen, 'react-native': native,
      '../AuthContext': { useAuth: () => ({ user: { id: owner }, authOwnerGeneration: owner }) },
      '../SubscriptionContext': { useSubscription: () => subscription },
      '../screens/DeepInsightScreen': { default: () => null, DeepInsightReturnCacheContext: React.createContext(null) },
      '@react-navigation/native-stack': { createNativeStackNavigator: () => ({
      Navigator: ({ children }) => React.Children.toArray(children).find(child => ['Input', 'PieceCreate'].includes(child.props.name)),
      Screen,
    }) } }).default;
  }
  const InputStack = loadStack('navigation/InputStackNavigator.js', { '../screens/InputScreen': Input });
  const PieceStack = loadStack('navigation/PieceStackNavigator.js', {
    '../screens/PieceCreateScreen': props => React.createElement('Piece', { saveRecovery: props.saveRecovery }),
  });
  const Main=load('navigation/MainTabs.js',{
    'react-native':{...native,useWindowDimensions:()=>({width:navLayoutWidth,height:844,fontScale:navLayoutScale})},
    'react-native-vector-icons/Ionicons':()=>null,
    'react-native-safe-area-context':{useSafeAreaInsets:()=>({top:0,bottom:0,left:0,right:0})},
    '@react-navigation/native':{StackActions:{popToTop:no}},
    '@react-navigation/bottom-tabs':{createBottomTabNavigator:()=>({Navigator,Screen}),BottomTabBar:()=>null},
    '@react-native-async-storage/async-storage':{getItem:forever,setItem:forever},
    '@react-native-firebase/messaging':()=>({onMessage:()=>no}),
    '../AuthContext':{useAuth:()=>({session:{user:{id:owner}}})},'../UnreadContext':{useUnread:()=>unread},
    '../SubscriptionContext':{useSubscription:()=>subscription},'../TutorialContext':{useTutorial:()=>tutorial},
    '../theme/ThemeContext':{useTheme:()=>theme},'../lib/supabase':{supabase:{auth:{getUser:forever,getSession:forever}}},
    '../lib/user':{getCurrentUserId:forever},'../lib/apiClient':{apiFetch:forever,apiGet:forever,apiPost:forever},
    '../../lib/apiClient':{apiGet:forever},
    '../apiClient':{apiGet:forever},
    '../lib/noticeApi':{getNoticesCurrent:forever},
    '../lib/pushToken':{hasPushNotificationPermission:async()=>false},
    '../lib/nexusApi':{getNexusPiecesAsQnaList:forever},'../components/UnreadBadge':{BottomTabUnreadBadge:()=>null},
    '../components/GlobalFrameLayout':({children})=>React.createElement('Frame',null,children),
    './navigationRef':{navigationRef:{isReady:()=>false},buildAnalysisRootNavigationParams:no},
    './InputStackNavigator':InputStack,'./AnalysisStackNavigator':()=>null,
    './PieceStackNavigator':PieceStack,
    './SettingsStackNavigator':()=>null,
    '../runtime/AppStartupLoadingView':()=>React.createElement('Loading'),
  }).default;
  let root;await act(async()=>{root=Renderer.create(React.createElement(Main));});t.after(()=>act(async()=>root.unmount()));
  assert.equal(root.root.findAllByType('Loading').length,1);
  await act(async()=>{setDraft('保存前の下書き');readyHome();});
  assert.equal(root.root.findAllByType('Loading').length,1,'fallback loaded is not subscription network completion');
  subscription.subscriptionBootstrapLoading=false;
  await act(async()=>root.update(React.createElement(Main)));
  assert.equal(root.root.findAllByType('Loading').length,0);
  assert.equal(root.root.findByType('Input').props.draft,'保存前の下書き');assert.equal(mounts,1);
  subscription.subscriptionBootstrapLoading=true;
  await act(async()=>root.update(React.createElement(Main)));
  assert.equal(root.root.findAllByType('Loading').length,0,'foreground refresh must not restore full startup gate');
  assert.equal(mounts,1);
  const recovery = root.root.findByType('Input').props.saveRecovery;
  assert.equal(root.root.findByType('Piece').props.saveRecovery, recovery);
  const entry = { operation: { expectedUserId: 'A', request: { source_ref: { source_input_id: 'source' } } } };
  assert.equal(recovery.remember(entry), true);
  owner = 'B'; await act(async () => root.update(React.createElement(Main)));
  const replacement = root.root.findByType('Input').props.saveRecovery;
  assert.notEqual(replacement, recovery);
  assert.equal(root.root.findByType('Piece').props.saveRecovery, replacement);
  assert.equal(recovery.find('A', 'source'), undefined);
  assert.equal(recovery.remember(entry), false);
  for (const width of [320, 390]) for (const scale of [1, 1.3, 1.6]) {
    navLayoutWidth=width; navLayoutScale=scale;
    await act(async()=>root.update(React.createElement(Main)));
    const options=root.root.findByType('Navigator').props.screenOptions({route:{name:'Input'}});
    const icon=options.tabBarIcon({color:'#000000',size:25,focused:true});
    const label=options.tabBarLabel({color:'#000000',focused:true});
    const iconStyle=flatStyle(icon.props.style);
    assert.equal(options.tabBarLabelPosition,'below-icon','keep the same stack in landscape');
    assert.equal(options.tabBarIconStyle.height,iconStyle.minHeight,'reserve the displayed icon area');
    assert.equal(options.tabBarIconStyle.width,iconStyle.width);
    assert.ok(options.tabBarIconStyle.width<=width/4-10,'icon fits the item padding at narrow width');
    const required=options.tabBarIconStyle.height+label.props.style.lineHeight*scale+10;
    assert.ok(options.tabBarStyle.height-options.tabBarStyle.paddingBottom-options.tabBarStyle.paddingTop>=required,
      'scaled icon and label fit the actual item content area');
  }
});

test('home initial read settles on failure, can retry, and ignores requests from a previous owner', async t => {
  const reads=[];const navigation={addListener:()=>()=>{}};let value,root;
  const hook=load('features/home/useHomeState.js',{
    'react-native':native,
    '../../lib/api/home/homeStateApi':{getHomeState:()=>{const d=deferred();reads.push(d);return d.promise;}},
  }).useHomeState;
  const candidate=()=>null;
  function Home({owner}){value=hook({currentUserId:owner,isTutorialMode:false,tutorialFlagsLoaded:true,navigation,buildTutorialStartupCandidate:candidate});return null;}
  t.mock.method(console,'warn',no);
  await act(async()=>{root=Renderer.create(React.createElement(Home,{owner:'A'}));});t.after(()=>act(async()=>root.unmount()));
  assert.equal(value.initialHomeReadComplete,false);
  const old=[...reads];await act(async()=>root.update(React.createElement(Home,{owner:'B'})));
  await act(async()=>old.forEach(d=>d.resolve({sections:{}})));
  assert.equal(value.initialHomeReadComplete,false,'old owner cannot release B startup');
  await act(async()=>reads.filter(d=>!old.includes(d)).forEach(d=>d.reject(Error('offline'))));
  assert.equal(value.initialHomeReadComplete,true);assert.equal(value.homeReadError,true);
  let retry;await act(async()=>{retry=value.loadHomeState({force:true,includeStartupCandidate:false});});
  await act(async()=>{reads.at(-1).resolve({sections:{input_summary:{today_count:2}}});await retry;});
  assert.equal(value.homeReadError,false);assert.equal(value.homeTodayCount,2);assert.equal(value.initialHomeReadComplete,true);
});

test('home navigation reuses the successful read until the source or access changes', async t => {
  const listeners = new Map(), reads = [];
  const navigation = { addListener: (event, listener) => {
    listeners.set(event, listener);
    return () => listeners.delete(event);
  } };
  const changes = load('lib/emotionRecordChanges.js');
  const { useHomeState } = load('features/home/useHomeState.js', {
    'react-native': native,
    '../../lib/emotionRecordChanges': changes,
    '../../lib/api/home/homeStateApi': { getHomeState: async options => {
      reads.push(options);
      return { sections: { input_summary: { today_count: 2 } } };
    } },
  });
  const candidate = () => null;
  function Home({ generation }) {
    const data = useHomeState({ currentUserId: 'A', authOwnerGeneration: generation,
      isTutorialMode: false, tutorialFlagsLoaded: true, navigation, buildTutorialStartupCandidate: candidate });
    return React.createElement('Home', { count: data.homeTodayCount });
  }
  let root;
  await act(async () => { root = Renderer.create(React.createElement(Home, { generation: 1 })); });
  t.after(() => act(async () => root.unmount()));
  assert.equal(root.root.findByType('Home').props.count, 2);
  const initial = reads.length;
  await act(async () => { listeners.get('blur')(); listeners.get('focus')(); });
  assert.equal(reads.length, initial);
  changes.notifyEmotionRecordsChanged('A');
  await act(async () => { listeners.get('blur')(); listeners.get('focus')(); });
  assert.equal(reads.length, initial + 1);
  assert.equal(reads.at(-1).expectedUserId, 'A');
  await act(async () => root.update(React.createElement(Home, { generation: 2 })));
  assert(reads.length > initial + 1);
});

function loadTutorialOverlay({ width = 844, height = 390, insets } = {}) {
  return load('components/TutorialOverlay.js', {
    'react-native': {
      View: 'View', Text: 'Text', ScrollView: 'ScrollView', Pressable: 'Pressable',
      StyleSheet: { create: x => x, absoluteFillObject: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } },
      useWindowDimensions: () => ({ width, height, fontScale: 1 }),
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => insets || { top: 0, right: 0, bottom: 21, left: 0 } },
    '../theme/ThemeContext': { useTheme: () => ({ colors: {}, themeName: 'default' }) },
  });
}

const flatStyle = value => Array.isArray(value)
  ? Object.assign({}, ...value.filter(Boolean).map(flatStyle)) : value || {};
const nextFrame = () => new Promise(resolve => setImmediate(resolve));

// These use the real overlay and public measurement helpers. Native measurement
// is replaced; physical layout, gestures, and OS safe areas still need a device.
test('tall tutorial information keeps the card usable and identical targets settle', async t => {
  const oldRaf = global.requestAnimationFrame;
  global.requestAnimationFrame = cb => setImmediate(cb);
  let view;
  t.after(async () => {
    if (view) await act(async () => view.unmount());
    await nextFrame(); await nextFrame();
    if (oldRaf) global.requestAnimationFrame = oldRaf; else delete global.requestAnimationFrame;
  });
  const insets = { top: 0, left: 44, right: 44, bottom: 21 };
  const Overlay = loadTutorialOverlay({ insets }).default;
  for (const targetHeight of [339, 392, 503]) {
    let metrics, emissions = 0;
    function Host() {
      const [target, setTarget] = React.useState({ x: 20, y: 36, width: 300, height: targetHeight });
      const onMetrics = React.useCallback(value => {
        if (!value) return;
        metrics = value;
        emissions += 1;
        // This matches the callers remeasuring into a new object. Bound a
        // regression's runaway feedback rather than hanging the test process.
        if (emissions < 12) setTarget(prev => ({ ...prev }));
      }, []);
      return React.createElement(Overlay, { visible: true, mode: 'info', targetRect: target,
        title: '説明', message: '長い欄の使い方', nextLabel: '次へ', onNext: no,
        onMetricsChange: onMetrics, testID: 'tutorial-layout-root' });
    }
    await act(async () => {
      view = Renderer.create(React.createElement(Host), { createNodeMock: node =>
        node.props.testID === 'tutorial-layout-root'
          ? { measureInWindow: cb => cb(44, 55, 756, 335) } : null });
    });
    await act(async () => view.root.findAllByType('View').find(node => node.props.testID === 'tutorial-layout-root').props.onLayout({
      nativeEvent: { layout: { width: 756, height: 335 } },
    }));
    await act(async () => { for (let frame = 0; frame < 8; frame += 1) await nextFrame(); });
    const card = view.root.findAllByType('View').find(node =>
      node.props.onLayout && flatStyle(node.props.style).maxHeight != null);
    const bounds = flatStyle(card.props.style);
    assert.ok(bounds.maxHeight >= 116, `target ${targetHeight}: explanation must not collapse`);
    assert.ok(metrics.cardRect.bottom <= 335 - 21, 'card remains above the home-indicator inset');
    assert.equal(metrics.safeInsets.top, 0);
    assert.equal(metrics.safeInsets.left, 0, 'already consumed horizontal inset is not added twice');
    assert.equal(metrics.cardRect.width, 640);
    assert.ok(emissions < 12, 'equal measured coordinates stop the metrics feedback');
    const primary = view.root.findAllByType('Pressable').find(node => node.props.onPress === no);
    assert.ok(primary, 'next action remains available');
    let ancestor = primary.parent;
    while (ancestor && ancestor.type !== 'ScrollView') ancestor = ancestor.parent;
    assert.ok(ancestor, 'next remains within the readable card scroll');
    await act(async () => view.unmount()); view = null;
  }
});

test('oversized tutorial target stays at its start without alternating scrolls', async t => {
  const oldRaf = global.requestAnimationFrame;
  global.requestAnimationFrame = cb => setImmediate(cb);
  t.after(() => { if (oldRaf) global.requestAnimationFrame = oldRaf; else delete global.requestAnimationFrame; });
  const { syncTutorialSpotlightTarget } = loadTutorialOverlay();
  const currentScrollYRef = { current: 0 }, scrolls = [];
  const options = {
    targetRef: { current: { measureInWindow: cb => cb(20, 36 - currentScrollYRef.current, 300, 392) } },
    rootRef: { current: { measureInWindow: cb => cb(0, 0, 390, 335) } },
    scrollRef: { current: { scrollTo: value => scrolls.push(value.y) } }, currentScrollYRef,
    overlayMetrics: { overlayHeight: 335, overlayWindowRect: { x: 0, y: 0, width: 390, height: 335 },
      safeInsets: { top: 0, bottom: 21 }, cardPlacement: 'bottom',
      cardRect: { x: 16, y: 67, width: 358, height: 247 } },
    measureOptions: { maxAttempts: 1, settleFrames: 0 },
  };
  for (let repeat = 0; repeat < 4; repeat += 1) await syncTutorialSpotlightTarget(options);
  assert.deepEqual(scrolls, [], 'the visible start is already aligned; never chase the impossible bottom');
  assert.equal(currentScrollYRef.current, 0);
});

test('tutorial fallback card is bounded by usable height including both insets', () => {
  const { buildTutorialViewport } = loadTutorialOverlay();
  const view = buildTutorialViewport({ windowHeight: 70, safeInsets: { top: 28, bottom: 21 },
    cardBottomMargin: -16, fallbackCardHeight: 220 });
  assert.equal(view.cardRect.y, 32);
  assert.equal(view.cardRect.height, 17);
  assert.equal(view.cardRect.bottom, 49, 'negative margin cannot consume the bottom safe area');
});

test('back controls keep overrides and history priority with a registered home fallback', async () => {
  const calls=[];
  let canGoBack=false;
  const navigation={canGoBack:()=>canGoBack,goBack:()=>calls.push(['back']),navigate:(...args)=>calls.push(['navigate',...args])};
  const Back=load('components/CocolonBackButton.js',{
    'react-native':{TouchableOpacity:'BackControl',StyleSheet:{create:value=>value}},
    'react-native-vector-icons/Ionicons':()=>null,
    '@react-navigation/native':{useNavigation:()=>navigation},
    '../theme/ThemeContext':{useTheme:()=>({colors:{}})},
  }).default;
  const scenarios=[
    {props:{},back:false,expected:[['navigate','Input',undefined]]},
    {props:{navigation},back:true,expected:[['back']]},
    {props:{onPress:()=>calls.push(['custom'])},back:true,expected:[['custom']]},
    {props:{disabled:true},back:true,expected:[]},
    {props:{fallbackRouteName:''},back:false,expected:[]},
    {props:{fallbackRouteName:'Piece',fallbackParams:{screen:'ResonanceHistoryList'}},back:false,
      expected:[['navigate','Piece',{screen:'ResonanceHistoryList'}]]},
  ];
  for(const scenario of scenarios){
    calls.length=0;canGoBack=scenario.back;
    let view;await act(async()=>{view=Renderer.create(React.createElement(Back,scenario.props));});
    const button=view.root.findByType('BackControl');
    assert.equal(button.props.accessibilityState.disabled,!!scenario.props.disabled);
    await act(async()=>button.props.onPress());
    assert.deepEqual(calls,scenario.expected);
    await act(async()=>view.unmount());
  }
  assert.match(fs.readFileSync(path.join(ROOT,'navigation/MainTabs.js'),'utf8'),/<Tab\.Screen\s+name="Input"/);
  for(const file of ['screens/AccountScreen.js','screens/SubscriptionSelectScreen.js'])
    assert.match(fs.readFileSync(path.join(ROOT,file),'utf8'),/fallbackRouteName="Input"/);
});
