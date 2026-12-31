// Offline only. No network, device storage, Supabase session or real records.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const Renderer = require("react-test-renderer");
const { act } = Renderer;
const h = React.createElement;
const compiled = new Map();

function load(file, dependency) {
  if (!compiled.has(file)) {
    const source = fs.readFileSync(path.join(__dirname, "..", file + ".js"), "utf8");
    const out = ts.transpileModule(source, { fileName: file + ".tsx", reportDiagnostics: true,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.React, esModuleInterop: true } });
    assert.equal(out.diagnostics.length, 0);
    compiled.set(file, Function("require", "exports", out.outputText));
  }
  const result = {};
  compiled.get(file)(dependency, result);
  return result;
}
const contract = load("features/healthConsent/healthConsentClient", () => assert.fail("Unexpected import"));
const pending = (id = "fixture-user") => ({ user_id: id, version: "emlis-20261223-v2", decision: "pending",
  health: false, overseas: false, revision: 0, recorded_at: null });
const choose = (state, decision) => ({ ...state, decision, health: decision === "granted", overseas: decision === "granted",
  revision: state.revision + 1, recorded_at: "2026-12-22T00:00:00Z" });

function app(t, platform, options = {}) {
  const calls = [], urls = [];
  const flow = { owner: "fixture-user", generation: 1, focused: true, ready: true,
    flags: { tutorialFlagsLoaded: true, isTutorialMode: false, tutorialCompleted: true, tutorialSkipped: false },
    record: pending(), ...options };
  const stateListeners = new Set();
  const storage = new Map();
  const supabase = {
    auth: { getSession: async () => ({ data: { session: {
      user: { id: flow.tokenOwner || flow.owner }, access_token: "offline-test" } } }) },
    rpc(fn, args) {
      assert.equal(fn, "emlis_my_health_consent");
      assert.deepEqual(Object.keys(args).sort(), ["p_change", "p_expected_user_id", "p_version"]);
      assert.equal(args.p_version, "emlis-20261223-v2");
      assert.equal(args.p_expected_user_id, flow.owner);
      return { async abortSignal(signal) {
        assert.equal(signal.aborted, false);
        const body = args.p_change;
        const request = { method: body === null ? "GET" : "PUT", body, signal };
        calls.push(request);
        if (flow.transport) return { data: await flow.transport(request), error: flow.rpcError };
        if (body !== null) flow.record = choose(flow.record, body.decision);
        return { data: flow.record, error: flow.rpcError };
      } };
    },
  };
  const modules = new Map();
  const rn = { BackHandler: { exitApp() { flow.exited = true; } }, Platform: { OS: platform }, StyleSheet: { create: value => value },
    Modal: "Modal", View: "View", Pressable: "Pressable", ScrollView: "ScrollView", Text: "Text",
    ActivityIndicator: "Spinner", Linking: { openURL: async url => urls.push(url) },
    AppState: { currentState: "active", addEventListener: (_, fn) => {
      stateListeners.add(fn); return { remove: () => stateListeners.delete(fn) };
    } } };
  const resolve = name => {
    if (name === "react") return React;
    if (name === "react-native") return rn;
    if (name === "react-native-safe-area-context") return { SafeAreaProvider: React.Fragment, SafeAreaView: "Safe" };
    if (name === "@react-navigation/native") return { NavigationContainer: "NavigationContainer",
      useIsFocused: () => flow.focused, useFocusEffect() {} };
    if (name.endsWith("/bottom-tabs") || name.endsWith("/native-stack")) {
      const make = () => ({ Navigator: ({ children, ...props }) => {
        const screens = React.Children.toArray(children);
        const [active, setActive] = React.useState("WithdrawnHome");
        const screen = screens.find(x => x.props.name === active);
        // First-visit tests inspect route definitions only. The restricted
        // management stack also renders the active component for interaction.
        const navigation = { navigate: setActive, goBack: () => setActive("WithdrawnHome") };
        return h("Navigator", props, children, screen ? h(screen.props.component, { navigation }) : null);
      }, Screen: "Screen" });
      return { createBottomTabNavigator: make, createNativeStackNavigator: make };
    }
    if (name === "@react-native-firebase/messaging") return () => ({
      onNotificationOpenedApp(listener) { flow.opened = listener; return () => { flow.opened = null; }; },
      getInitialNotification: async () => ({ example: true }),
    });
    if (name.endsWith("/monitoring")) return { initProductionMonitoring() {} };
    if (name.endsWith("/notificationRouting")) return { requestOpenRouteFromNotification() {
      flow.notifications = (flow.notifications || 0) + 1;
    } };
    if (name.endsWith("/linkingRuntime")) return { appLinking: { enabled: true } };
    if (name.endsWith("/navigationRef")) return { tryOpenRouteIfPending() {} };
    if (name.endsWith("/RootNavigator")) return Workspace;
    if (name.endsWith("/WithdrawnConsentNavigator")) return renderModule("navigation/WithdrawnConsentNavigator");
    if (name.endsWith("/AppRuntimeBootstrapGate")) return React.Fragment;
    if (name.endsWith("/AppRuntimeContext")) return { AppRuntimeProvider: React.Fragment };
    if (name.endsWith("/UnreadContext")) return { UnreadProvider: React.Fragment, useUnread: () => ({ settings: {}, settingsUpdates: { beginNotices: () => () => {} } }) };
    if (name.endsWith("/SubscriptionContext")) return { SubscriptionProvider: React.Fragment,
      useSubscription: () => ({ subscriptionBootstrapLoaded: true }) };
    if (name.endsWith("/iapService")) return {
      startIapPurchaseObserver: async () => { flow.billingObserver = true; },
      stopIapPurchaseObserver: () => { flow.billingObserver = false; },
    };
    if (name.endsWith("/AuthContext")) return { AuthProvider: React.Fragment,
      useAuth: () => ({ session: flow.owner ? { user: { id: flow.owner } } : null,
        initializing: flow.initializing, recoveryMode: flow.recovery,
        user: { id: flow.owner }, authOwnerGeneration: flow.generation,
        signOut: async opts => {
          flow.signOutCalls = (flow.signOutCalls || 0) + 1;
          flow.signOutOptions = opts;
          if (flow.signOutAction) await flow.signOutAction();
          flow.owner = null;
        } }) };
    if (name.endsWith("/TutorialContext")) return { TutorialProvider: React.Fragment, useTutorial: () => flow.flags };
    if (name.endsWith("/ThemeContext")) return { ThemeProvider: React.Fragment, useTheme: () => ({ colors: {} }) };
    if (name.endsWith("/FirstVisitNavigator")) return renderModule("features/healthConsent/FirstVisitNavigator");
    if (name.endsWith("/uiTokens")) return { makeUiTokens: () => ({ typography: {} }) };
    if (name.endsWith("/applyTypographyTokens")) return { applyTypographyTokens: styles => styles };
    if (name.endsWith("/ConsentCheckbox")) return renderModule("components/ConsentCheckbox");
    if (name.endsWith("/healthConsentClient")) return contract;
    if (name.endsWith("/healthConsentStore")) return renderModule("features/healthConsent/healthConsentStore");
    if (name.endsWith("/supabase")) return { supabase };
    if (name.endsWith("/inputDraftModel")) return renderModule("screens/input/inputDraftModel");
    if (name.endsWith("/inputOptions")) return renderModule("screens/input/inputOptions");
    if (name === "@react-native-async-storage/async-storage") return {
      getItem: async key => storage.get(key), setItem: async (key, value) => storage.set(key, value),
      removeItem: async key => storage.delete(key),
    };
    if (name.endsWith("/useOwnerRequestScope")) return renderModule("hooks/useOwnerRequestScope");
    if (name.endsWith("/HealthConsent")) return renderModule("features/healthConsent/HealthConsent");
    if (name.endsWith("/AnalysisMenuCommon")) return { AnalysisMenuScroll: "ScrollView", useAnalysisMenuStyles: () => ({ ui: {}, colors: {} }) };
    return name.split("/").pop();
  };
  function renderModule(file) {
    if (!modules.has(file)) modules.set(file, load(file, resolve));
    return modules.get(file);
  }
  let root;
  t.after(() => { if (root) act(() => root.unmount()); });
  const Main = renderModule("App").default;
  const settings = renderModule("screens/SettingsScreen").SettingsHomeContent;
  function InputDraft() {
    const [memo, setMemo] = React.useState("");
    const { useInputDraftPersistence } = renderModule("screens/input/useInputDraftPersistence");
    const { pendingInputDraft } = useInputDraftPersistence({
      currentUserId: flow.owner, isTutorialMode: false, inputDraftData: { memo },
    });
    return h("Memo", { memo, setMemo, pendingInputDraft });
  }
  function Workspace() {
    React.useEffect(() => { flow.mounts = (flow.mounts || 0) + 1; }, []);
    if (flow.draft) return h(InputDraft);
    return flow.settings ? h(settings, { navigation: {}, subscription: { currentLabel: "Free", links: {} } }) :
      h("NoticeModal", { visible: true });
  }
  const build = () => h(Main);
  const show = async () => act(async () => { if (root) root.update(build()); else root = Renderer.create(build()); });
  const all = type => root.root.findAllByType(type);
  const button = label => all("CocolonButton").find(x => x.props.title === label);
  const checks = () => all("Pressable").filter(x => x.props.accessibilityRole === "checkbox");
  const press = node => act(async () => { assert.ok(node); assert.ok(!node.props.disabled); node.props.onPress(); });
  return { flow, show, calls, urls, all, button, checks, press, renderModule, storage,
    row: () => all("CocolonPressable").find(x => x.props.accessibilityLabel === "健康情報の取り扱い"),
    async appState(value) {
      await act(async () => { for (const fn of [...stateListeners]) fn(value); });
    } };
}

async function checkBoth(a) {
  const before = a.calls.length;
  const state = () => a.checks().map(node => node.props.accessibilityState.checked);
  const grant = () => a.button("同意する");
  assert.deepEqual(state(), [false, false]);
  assert.equal(grant().props.disabled, true);
  for (const [i, expected] of [[0, [true, false]], [1, [true, true]], [0, [false, true]], [0, [true, true]]]) {
    await a.press(a.checks()[i]);
    assert.deepEqual(state(), expected);
    assert.equal(grant().props.disabled, !expected.every(Boolean));
    if (grant().props.disabled) await act(async () => grant().props.onPress());
  }
  assert.equal(a.calls.length, before);
}

for (const os of ["ios", "android"]) {
  test(os + " an unsubmitted choice never survives resume or an ambiguous write", async t => {
    const a = app(t, os);
    await a.show();
    await checkBoth(a);
    await a.appState("background");
    await a.appState("active");
    await checkBoth(a);
    a.flow.transport = async () => ({ conflict: true });
    await a.press(a.button("同意する"));
    a.flow.transport = null;
    await a.press(a.button("設定を読み直す"));
    await checkBoth(a);
    assert.equal(a.calls.filter(c => c.method === "PUT").length, 1);
    assert.equal(a.button("同意しない").props.disabled, false);
  });
  test(os + " decline logs out without granting, blocks duplicates, and reports failure", async t => {
    let finish;
    const a = app(t, os, { signOutAction: () => new Promise((resolve, reject) => { finish = { resolve, reject }; }) });
    await a.show();
    const decline = a.button("同意しない");
    await act(async () => { decline.props.onPress(); decline.props.onPress(); });
    assert.equal(a.flow.signOutCalls, 1);
    assert.deepEqual(a.flow.signOutOptions, { skipPushTokenClear: true, rethrow: true, expectedUserId: "fixture-user" });
    assert.equal(a.calls.filter(c => c.method === "PUT").length, 0);
    assert.equal(a.all("NavigationContainer").length, 0);
    await act(async () => finish.reject(new Error("offline")));
    assert.ok(a.all("Text").some(x => String(x.props.children).includes("ログアウトできませんでした")));
    assert.ok(a.button("同意しない"));
    await act(async () => { a.button("同意しない").props.onPress(); });
    assert.equal(a.flow.signOutCalls, 2);
    await act(async () => finish.resolve());
    await a.show();
    assert.equal(a.all("AuthScreen").length, 1);
    assert.equal(a.calls.filter(c => c.method === "PUT").length, 0);
  });
  test(os + " a mismatched Supabase session cannot read or change another account", async t => {
    const a = app(t, os, { tokenOwner: "different", record: choose(pending(), "granted") });
    await a.show();
    assert.equal(a.calls.length, 0);
    assert.equal(a.all("NavigationContainer").length, 0);
    assert.ok(a.button("設定を読み直す"));
    a.flow.tokenOwner = a.flow.owner;
    a.flow.rpcError = { code: "42501" };
    await a.press(a.button("設定を読み直す"));
    assert.equal(a.all("NavigationContainer").length, 0);
    assert.ok(a.button("設定を読み直す"));
  });
  for (const skipped of [false, true]) test(os + " after tutorial " + (skipped ? "close" : "finish"), async t => {
    const a = app(t, os);
    const { flags } = a.flow;
    flags.tutorialCompleted = false;
    flags.isTutorialMode = true;
    await a.show();
    assert.equal(a.all("Modal").length, 0);
    if (skipped) {
      flags.skipTutorial = () => { flags.tutorialSkipped = true; flags.isTutorialMode = false; };
      const Leave = a.renderModule("components/TutorialOverlay").LeaveTutorial;
      let exit;
      act(() => { exit = Renderer.create(h(Leave)); });
      await a.press(exit.root.findByType("Pressable"));
      act(() => exit.unmount());
    } else {
      flags.isTutorialMode = false;
      flags.tutorialCompleted = true;
    }
    assert.deepEqual(a.all("Screen").map(x => x.props.name), ["Input", "Analysis", "Piece"]);
    assert.equal(a.all("NavigationContainer")[0].props.linking, undefined);
    assert.ok(!a.flow.opened);
    flags.tutorialCompletionInProgress = true;
    await a.show();
    assert.equal(a.calls.length, 0);
    flags.tutorialCompletionInProgress = false;
    await a.show();
    assert.equal(a.calls.length, 1);
    assert.equal(a.all("HomeScreenIntro").length, 1);
    assert.equal(a.all("NavigationContainer").length, 0);
    assert.equal(a.all("NoticeModal").length, 0);
    assert.ok(!a.flow.notifications);
    assert.deepEqual(a.checks().map(c => c.props.accessibilityLabel), [
      "健康情報の取得・保存およびEmlisAIによる利用に同意します。",
      "AI処理に必要な情報を国外の委託先に提供することに同意します。",
    ]);
    assert.ok(a.all("Text").some(x => String(x.props.children).includes("健康情報を含まない通常の記録も、AI処理のため国外の委託先で取り扱います。")));
    assert.deepEqual(a.all("CocolonButton").map(n => n.props.title), ["同意する", "同意しない"]);
    assert.ok(a.all("Text").some(x => String(x.props.children).includes("国外の委託先への提供について、ご同意いただける場合は")));
    assert.ok(a.all("Text").some(x => String(x.props.children).includes("Emlisでは、ご自身の健康に関することも記録できます。健康情報の取り扱いについて、以下の内容をご確認ください。")));
    assert.ok(a.all("Text").some(x => String(x.props.children).includes("ほかの方を特定できる健康情報は書かないでください。")));
    assert.ok(!a.all("Text").some(x => String(x.props.children).includes("同意しない場合")));
    const links = a.all("Pressable").filter(x => x.props.accessibilityRole === "link");
    for (const link of links) await a.press(link);
    assert.deepEqual(a.urls, ["https://emlis.app/terms#health", "https://emlis.app/privacy#health", "https://emlis.app/privacy#partners"]);
    await checkBoth(a);
    const grant = a.button("同意する");
    await act(async () => { grant.props.onPress(); grant.props.onPress(); });
    assert.equal(a.calls.length, 2);
    assert.deepEqual(a.calls[1].body, { version: "emlis-20261223-v2", decision: "granted",
      health: true, overseas: true, form_version: "checks-20261226-v1", expected_revision: 0 });
    assert.equal(a.all("NoticeModal")[0].props.visible, true);
    assert.equal(a.flow.notifications, 1);
    assert.ok(a.flow.opened);
    assert.ok(a.all("NavigationContainer")[0].props.linking);
  });
  test(os + " backing out cannot dismiss, save, or expose any protected route", async t => {
    const a = app(t, os);
    await a.show();
    await act(async () => a.all("Modal")[0].props.onRequestClose());
    assert.equal(!!a.flow.exited, os === "android");
    await a.appState("background");
    await a.appState("active");
    assert.ok(a.button("同意する"));
    assert.ok(!a.flow.opened);
    assert.equal(a.all("NavigationContainer").length, 0);
    assert.ok(a.calls.every(c => c.method === "GET"));
  });
  test(os + " confirmed consent is reused without flashing the sheet on launch and resume", async t => {
    let resolve;
    const a = app(t, os, { transport: () => new Promise(done => { resolve = done; }) });
    await a.show();
    for (let i = 0; i < 2; i++) {
      if (i) { await a.appState("background"); await a.appState("active"); }
      assert.equal(a.button("同意する"), undefined);
      assert.equal(a.all("AppStartupLoadingView").length, 1);
      assert.equal(a.all("NavigationContainer").length, i);
      assert.equal(a.all("NavigationContainer")[0]?.props.linking, undefined);
      assert.ok(!a.flow.opened);
      await act(async () => resolve(choose(pending(), "granted")));
      assert.equal(a.all("Modal").length, 0);
      assert.equal(a.all("NoticeModal").length, 1);
    }
    assert.deepEqual(a.calls.map(c => c.method), ["GET", "GET"]);
    assert.equal(a.flow.notifications, 1);
    assert.equal(a.flow.mounts, 1);
  });
  test(os + " resume preserves the input and persisted draft for the same account only", async t => {
    const a = app(t, os, { record: choose(pending(), "granted"), draft: true });
    await a.show();
    await act(async () => a.all("Memo")[0].props.setMemo("架空の下書き"));
    await a.appState("background");
    assert.equal(JSON.parse(a.storage.get("cocolon.inputDraft.v1:fixture-user")).data.memo, "架空の下書き");
    let resolve;
    a.flow.transport = () => new Promise(done => { resolve = done; });
    await a.appState("active");
    assert.equal(a.all("AppStartupLoadingView").length, 1);
    assert.ok(a.all("View").some(node => node.props.pointerEvents === "none" && node.props.style.display === "none"));
    assert.ok(!a.flow.opened);
    await act(async () => resolve(choose(pending(), "granted")));
    assert.equal(a.all("Memo")[0].props.memo, "架空の下書き");
    assert.equal(a.flow.mounts, 1);
    a.flow.owner = "second";
    a.flow.generation++;
    a.flow.transport = null;
    a.flow.record = choose(pending("second"), "granted");
    await a.show();
    assert.equal(a.all("Memo")[0].props.memo, "");
    assert.equal(a.all("Memo")[0].props.pendingInputDraft, null);
    assert.equal(a.flow.mounts, 2);
  });
  test(os + " remote withdrawal on resume removes the previously accepted workspace", async t => {
    const a = app(t, os, { record: choose(pending(), "granted") });
    await a.show();
    await a.appState("background");
    a.flow.record = choose(a.flow.record, "withdrawn");
    await a.appState("active");
    assert.equal(a.all("NavigationContainer").length, 1);
    assert.equal(a.all("NavigationContainer")[0].props.linking, undefined);
    assert.equal(a.all("NoticeModal").length, 0);
    assert.ok(a.button("送信").props.disabled);
    assert.ok(!a.flow.opened);
  });
  test(os + " withdrawal switches to restricted management until a new affirmative action", async t => {
    const a = app(t, os, { settings: true, record: choose(pending(), "granted") });
    await a.show();
    await a.press(a.row());
    await a.press(a.button("閉じる"));
    assert.equal(a.all("Modal").length, 0);
    await a.press(a.row());
    await a.press(a.button("同意を撤回する"));
    assert.deepEqual(a.calls.at(-1).body, { version: "emlis-20261223-v2", decision: "withdrawn",
      health: false, overseas: false, expected_revision: 1 });
    assert.equal(a.button("閉じる"), undefined);
    assert.equal(a.all("NavigationContainer").length, 1);
    assert.equal(a.all("NavigationContainer")[0].props.linking, undefined);
    assert.equal(a.all("NoticeModal").length, 0);
    assert.ok(!a.flow.opened);
    assert.ok(!a.row());
    assert.ok(a.button("送信").props.disabled);
    assert.equal(a.button("送信").props.onPress, undefined);
    assert.equal(a.flow.billingObserver, true);
    assert.deepEqual(a.all("Screen").map(x => x.props.name), ["WithdrawnHome", "WithdrawnHistory", "WithdrawnPieces", "WithdrawnSubscriptions", "WithdrawnAccount"]);
    await a.press(a.button("感情入力履歴"));
    assert.equal(a.all("AnalysisHistoryScreen")[0].props.withdrawnManagement, true);
    await act(async () => a.all("AnalysisHistoryScreen")[0].props.onBack());
    await a.press(a.button("保存済みピース"));
    assert.equal(a.all("PieceOwnerHistoryScreen")[0].props.withdrawnManagement, true);
    await act(async () => a.all("PieceOwnerHistoryScreen")[0].props.navigation.goBack());
    await a.press(a.button("プランと契約の管理"));
    assert.equal(a.all("SubscriptionSelectScreen").length, 1);
    await act(async () => a.all("SubscriptionSelectScreen")[0].props.navigation.goBack());
    await a.press(a.button("アカウントの管理"));
    assert.equal(a.all("SettingsOtherScreen")[0].props.withdrawnManagement, true);
    await act(async () => a.all("SettingsOtherScreen")[0].props.navigation.goBack());
    a.flow.settings = false;
    await a.press(a.button("健康情報の取り扱い"));
    await checkBoth(a);
    await a.press(a.button("同意する"));
    assert.equal(a.calls.at(-1).body.expected_revision, 2);
    assert.equal(a.all("NoticeModal").length, 1);
  });
}

test("stale account, legacy refusal, ambiguous write and withdrawal cannot unlock", async t => {
  const a = app(t, "ios", { record: choose(pending(), "declined") });
  await a.show();
  assert.equal(a.all("NavigationContainer").length, 0);
  let resolve;
  a.flow.transport = () => new Promise(done => { resolve = done; });
  await checkBoth(a);
  await a.press(a.button("同意する"));
  a.flow.owner = "fixture-user-b";
  a.flow.record = pending(a.flow.owner);
  a.flow.transport = null;
  await a.show();
  await act(async () => resolve(choose(choose(pending(), "declined"), "granted")));
  assert.equal(a.all("NavigationContainer").length, 0);
  a.flow.transport = async () => ({ conflict: true });
  await checkBoth(a);
  await a.press(a.button("同意する"));
  assert.equal(a.all("NavigationContainer").length, 0);
  a.flow.transport = null;
  a.flow.record = choose(a.flow.record, "withdrawn");
  await a.press(a.button("設定を読み直す"));
  assert.equal(a.all("NavigationContainer").length, 1);
  assert.equal(a.all("NavigationContainer")[0].props.linking, undefined);
  assert.ok(a.button("送信").props.disabled);
  assert.ok(!a.flow.opened);
});

test("authentication, recovery and unknown tutorial state precede access", async t => {
  const a = app(t, "ios", { owner: null });
  await a.show();
  assert.equal(a.all("AuthScreen").length, 1);
  a.flow.owner = "fixture-user";
  a.flow.recovery = true;
  await a.show();
  assert.equal(a.all("AuthScreen").length, 1);
  a.flow.recovery = false;
  a.flow.flags.tutorialFlagsLoaded = false;
  await a.show();
  assert.equal(a.all("AppStartupLoadingView").length, 1);
  assert.equal(a.calls.length, 0);
});

test("settings cannot retain a stale grant after a withdrawal on another device", async t => {
  const a = app(t, "ios", { settings: true, record: choose(pending(), "granted") });
  await a.show();
  a.flow.record = choose(a.flow.record, "withdrawn");
  await a.press(a.row());
  assert.equal(a.all("NavigationContainer").length, 1);
  assert.equal(a.all("NavigationContainer")[0].props.linking, undefined);
  assert.equal(a.button("閉じる"), undefined);
  assert.ok(a.button("送信").props.disabled);
  assert.ok(!a.flow.opened);
});

test("an unavailable tutorial can be closed but does not grant access", async t => {
  const a = app(t, "android");
  const { flags } = a.flow;
  flags.tutorialCompleted = false;
  flags.startTutorial = () => false;
  flags.skipTutorial = () => { flags.tutorialSkipped = true; };
  await a.show();
  assert.equal(a.calls.length, 0);
  await a.press(a.button("チュートリアルを閉じる"));
  await a.show();
  assert.ok(a.button("同意する"));
  assert.equal(a.all("NavigationContainer").length, 0);
  assert.deepEqual(a.calls.map(x => x.method), ["GET"]);
});

test("invalid records, partial consent, stale revisions and owner mismatches are rejected", async () => {
  const options = { expectedUserId: "fixture-user", signal: new AbortController().signal };
  let value = pending(), writes = 0;
  const service = contract.createHealthConsentClient(async (_, request) => {
    if (request.method === "PUT") writes++;
    return value;
  });
  for (const patch of [{ version: "old" }, { user_id: "another" }, { revision: -1 }, { overseas: true },
    { decision: "other" }, { recorded_at: "invalid" }, { decision: "granted", health: true, overseas: true }]) {
    value = { ...pending(), ...patch };
    await assert.rejects(service.read(options));
  }
  for (const [health, overseas] of [[true, false], [false, true], [true, undefined], ["true", true]]) {
    await assert.rejects(service.save(options, pending(), "granted", health, overseas));
  }
  await assert.rejects(service.save(options, pending(), "withdrawn", false, false));
  await assert.rejects(service.save(options, pending(), "declined", false, false));
  assert.equal(writes, 0);
  value = { ...choose(pending(), "granted"), revision: 0 };
  await assert.rejects(service.read(options));
  for (const revision of [0, 2]) {
    value = { ...choose(pending(), "granted"), revision };
    await assert.rejects(service.save(options, pending(), "granted", true, true));
  }
});

for (const os of ["ios", "android"]) test(os + " registration requires a fresh, explicit terms check", async t => {
  const urls = [], registrations = [];
  let accountError = null;
  const supabase = { auth: {
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signUp: async args => {
      registrations.push(args);
      return { data: { user: null, session: null }, error: accountError };
    },
    resend: async () => ({ error: accountError }),
  } };
  function resolve(name) {
    if (name === "react") return React;
    if (name === "react-native") return {
      Platform: { OS: os }, StyleSheet: { create: x => x },
      KeyboardAvoidingView: "KeyboardAvoidingView", ScrollView: "ScrollView",
      Text: "Text", TextInput: "TextInput", View: "View", TouchableOpacity: "TouchableOpacity", Pressable: "Pressable",
      Linking: { getInitialURL: async () => null, openURL: async url => urls.push(url) },
    };
    if (name === "react-native-safe-area-context") return { SafeAreaView: "Safe" };
    if (name.endsWith("/ThemeContext")) return { useTheme: () => ({ colors: {} }) };
    if (name.endsWith("/uiTokens")) return { makeUiTokens: () => ({ typography: {}, layout: {}, radius: {}, shadow: {} }) };
    if (name.endsWith("/ConsentCheckbox")) return load("components/ConsentCheckbox", resolve);
    if (name.endsWith("/supabase")) return { supabase };
    if (name.endsWith("/AuthContext")) return auth;
    return name.split("/").pop();
  }
  const auth = load("AuthContext", resolve);
  const Screen = load("AuthScreen", resolve).default;
  let root, context;
  function Form() {
    context = auth.useAuth();
    return h(Screen);
  }
  await act(async () => { root = Renderer.create(h(auth.AuthProvider, null, h(Form))); });
  t.after(() => act(() => root.unmount()));
  const all = type => root.root.findAllByType(type);
  const action = () => all("CocolonButton")[0];
  const change = (label, value) => act(() => all("TextInput").find(n => n.props.accessibilityLabel === label).props.onChangeText(value));
  const toggle = () => act(() => all("TouchableOpacity").at(-1).props.onPress());
  const box = () => all("Pressable").find(n => n.props.accessibilityRole === "checkbox");
  const check = () => act(() => box().props.onPress());
  assert.equal(box(), undefined);
  await act(async () => {
    for (const termsAccepted of [undefined, false, "true"]) {
      await assert.rejects(context.signUp({ termsAccepted }), /利用規約への同意/);
    }
  });
  toggle();
  assert.equal(box().props.accessibilityLabel, "利用規約に同意します。");
  assert.equal(box().props.accessibilityState.checked, false);
  for (const link of all("TouchableOpacity").filter(n => n.props.accessibilityRole === "link")) {
    await act(async () => link.props.onPress());
  }
  assert.deepEqual(urls, ["https://emlis.app/terms", "https://emlis.app/privacy"]);
  change("メールアドレス", "one@example.test");
  change("パスワード", "test-only");
  change("パスワード（確認）", "test-only");
  change("ユーザー名", "  テスト  ");
  assert.equal(action().props.disabled, true);
  await act(async () => action().props.onPress());
  assert.equal(registrations.length, 0);
  check();
  assert.equal(action().props.disabled, false);
  change("メールアドレス", "two@example.test");
  assert.equal(box().props.accessibilityState.checked, false);
  assert.equal(action().props.disabled, true);
  check();
  toggle();
  assert.equal(box(), undefined);
  assert.equal(action().props.disabled, false);
  toggle();
  assert.equal(action().props.disabled, true);
  check();
  await act(async () => action().props.onPress());
  assert.equal(registrations.length, 1);
  assert.deepEqual(registrations[0].options.data, {
    display_name: "テスト", terms_version: "terms-20261223", terms_accepted: true,
  });
  assert.equal(action().props.title, "ログイン");
  assert.equal(box(), undefined);
  const visible = () => all("Text").map(n => n.children.join(""));
  const resend = () => all("TouchableOpacity").find(n => n.findByType("Text").children.join("") === "確認メールを再送する");
  const hint = "すでに登録されている場合は、ログインまたはパスワードの再設定をお試しください。";
  const afterSignup = visible();
  assert.ok(afterSignup.some(text => text.includes("確認メール") && text.includes(hint)));
  await act(async () => resend().props.onPress());
  const afterResend = visible();
  assert.ok(afterResend.some(text => text.includes(hint)));
  for (const code of ["email_exists", "user_already_exists", "user_not_found", "email_not_confirmed"]) {
    accountError = { code, message: "private account state" };
    toggle();
    change("パスワード", "test-only");
    check();
    await act(async () => action().props.onPress());
    assert.equal(action().props.title, "ログイン");
    assert.deepEqual(visible(), afterSignup);
    await act(async () => resend().props.onPress());
    assert.deepEqual(visible(), afterResend);
  }
  accountError = { code: "over_email_send_rate_limit", message: "送信制限" };
  await act(async () => { await assert.rejects(context.resendSignupConfirmationEmail({ email: "two@example.test" })); });
  assert.ok(visible().includes("送信制限"));
});
