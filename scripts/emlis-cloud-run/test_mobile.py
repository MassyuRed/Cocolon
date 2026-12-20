"""Run python3 -IB scripts/emlis-cloud-run/test_mobile.py with Node 20+ and the reviewed input tree."""
import hashlib
import os
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
APP = runpy.run_path(str(HERE / "stage_mobile.py"))
NUMBER = "1234567890"
TARGET = NUMBER + ":emlis-prod-" + "a" * 16
DIRECT = "https://emlis-api-" + NUMBER + ".asia-northeast1.run.app"
DOMAIN = "https://api.emlis.app"
FIXTURE_HASH = hashlib.sha256(TARGET.encode("utf8")).hexdigest()


class MobileSource(unittest.TestCase):
    def test_shallow_checkout_needs_only_head_inputs(self):
        calls = []
        git = APP["git"]
        def shallow(*args, **kwargs):
            calls.append(args)
            self.assertIn(args, [("ls-tree", "-rz", "HEAD", "--", *APP["INPUTS"]),
                                 ("cat-file", "--batch")])
            return git(*args, **kwargs)

        with TemporaryDirectory() as tmp, patch.dict(APP["copy_inputs"].__globals__, git=shallow):
            root = Path(tmp) / "mobile"
            APP["stage"](root, DOMAIN)
            self.assertEqual(len(calls), 2)
            self.assertIn(DOMAIN, (root / "lib/compat/legacyWireContracts.js").read_text())

    def test_input_drift_never_reuses_reviewed_commit(self):
        args = ("ls-tree", "-rz", "HEAD", "--", *APP["INPUTS"])
        tree = APP["git"](*args)
        self.assertEqual(hashlib.sha256(tree).hexdigest(), APP["INPUT_TREE_SHA256"])
        first, rest = tree.split(b"\0", 1)
        mode, kind, tail = first.split(b" ", 2)
        oid, path = tail.split(b"\t", 1)
        changes = {
            "mode": tree.replace(mode, b"100755" if mode == b"100644" else b"100644", 1),
            "blob": tree.replace(oid, b"0" * len(oid), 1),
            "path": tree.replace(path, path + b".new", 1),
            "missing": rest,
            "extra": tree + first + b".new\0",
            "omitted": tree.replace(b"android/key.properties\0", b"android/key.other\0"),
        }
        for name, changed in changes.items():
            with self.subTest(name=name), TemporaryDirectory() as tmp:
                self.assertNotEqual(changed, tree)
                calls = []
                def drift(*params, **kwargs):
                    calls.append(params)
                    return changed if params == args else APP["git"](*params, **kwargs)
                with patch.dict(APP["copy_inputs"].__globals__, git=drift), self.assertRaises(ValueError):
                    APP["stage"](Path(tmp) / "mobile", DOMAIN)
                self.assertEqual(calls, [args])
                self.assertFalse(list(Path(tmp).iterdir()))

    def test_only_reviewed_origin(self):
        with patch.dict(APP["origin"].__globals__, TARGET_HASH=FIXTURE_HASH):
            self.assertEqual(APP["origin"](DIRECT, TARGET), DIRECT)
            for api in ("", "http://api.emlis.app", DOMAIN + "/", DOMAIN + ":443",
                        DOMAIN + ".invalid", DOMAIN + "@invalid", DIRECT + "/path",
                        DIRECT.replace(NUMBER, "1234567891"), DIRECT.replace("northeast", "east"),
                        "https://retired.onrender.com"):
                with self.assertRaises(ValueError):
                    APP["origin"](api, TARGET)
            for target in ("", "not-a-target", NUMBER + ":unrelated-project", TARGET[:-1] + "b"):
                with self.assertRaises(ValueError):
                    APP["origin"](DIRECT, target)

    def test_matching_url_and_wrong_project_blocked_before_staging(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "mobile"
            env = {"PATH": os.environ["PATH"], "EMLIS_MOBILE_API_ORIGIN": DIRECT,
                   "EMLIS_PRODUCTION_TARGET": TARGET}
            result = subprocess.run([sys.executable, "-IB", str(HERE / "stage_mobile.py"), str(root)],
                                    env=env, capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, b"")
            self.assertEqual(result.stderr, b"Emlis-STOP mobile-source\n")
            self.assertFalse(root.exists())

    def test_both_release_sources(self):
        for origin, target in ((DOMAIN, ""), (DIRECT, TARGET)):
            with TemporaryDirectory() as tmp:
                root = Path(tmp) / "mobile"
                env = {"PATH": os.environ["PATH"], "EMLIS_MOBILE_API_ORIGIN": origin,
                       "EMLIS_PRODUCTION_TARGET": target, "EXPO_PUBLIC_API_BASE_URL": "https://old.invalid"}
                command = [sys.executable, "-IB", str(HERE / "stage_mobile.py"), str(root)]
                if target:
                    with patch.dict(APP["origin"].__globals__, TARGET_HASH=FIXTURE_HASH):
                        APP["stage"](root, origin, target)
                else:
                    result = subprocess.run(command, cwd=tmp, capture_output=True, env=env, check=True)
                    self.assertEqual(result.stdout, b"Emlis-MOBILE-SOURCE-READY\n")
                    self.assertEqual(result.stderr, b"")
                self.assertEqual(root.stat().st_mode & 0o077, 0)
                for item in (*APP["OMIT"], ".git", ".github", ".env", "android/app/libs"):
                    self.assertFalse((root / item).exists())
                self.assertFalse(list(root.rglob("*.keystore")))
                for name in ("babel.config.js", "metro.config.js", "lib/compat/legacyWireContracts.js",
                             "screens/AnalysisEnsureClient.js"):
                    self.assertNotIn("EXPO_PUBLIC_", (root / name).read_text())
                for name in ("android/app/build.gradle", "ios/Podfile", "lib/iap/iapConfig.js",
                             "screens/SettingsAppSettingsScreen.js", "screens/input/EmlisThreadModal.js", "package-lock.json"):
                    self.assertTrue((root / name).read_bytes() == APP["git"]("show", "HEAD:" + name))
                subprocess.run(["node", "--experimental-vm-modules", "--no-warnings",
                                str(HERE / "check_mobile.mjs")], cwd=root, env=env, check=True, timeout=30)
                with patch.dict(APP["origin"].__globals__, TARGET_HASH=FIXTURE_HASH), self.assertRaises(ValueError):
                    APP["stage"](root, origin, target)

    @unittest.skipUnless(os.environ.get("EMLIS_MOBILE_TEST_MODULES"), "provide RN and test dependencies via NODE_PATH")
    def test_staged_initial_reader(self):
        # Run the existing React Native reader harness against the staged copy only.
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "mobile"
            APP["stage"](root, DOMAIN)
            tests = root / "tests"
            tests.mkdir()
            suite = tests / "emlis-thread.test.js"
            reader = APP["git"]("show", "HEAD:tests/emlis-thread.test.js")
            self.assertEqual(hashlib.sha256(reader).hexdigest(),
                             "72a90066e82feb2713632422c9d6589d8ea5eee9c9951b93126eeae113651909")
            suite.write_bytes(reader + READER_TESTS.encode())
            subprocess.run(["node", "--test", "--test-name-pattern=confirmed initial|natural reply waits|pending reader|GPU queue",
                            str(suite)], cwd=root, check=True, timeout=60,
                           env={"PATH": os.environ["PATH"], "NODE_PATH": os.environ["EMLIS_MOBILE_TEST_MODULES"]})

    def test_output_cannot_be_in_checkout(self):
        with self.assertRaises(ValueError):
            APP["stage"](APP["ROOT"] / "mobile-copy", DOMAIN)

    def test_invalid_input_is_not_logged(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "mobile"
            result = subprocess.run([sys.executable, "-IB", str(HERE / "stage_mobile.py"), str(root)],
                                    env={"EMLIS_MOBILE_API_ORIGIN": "https://invalid.invalid/private"},
                                    capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, b"")
            self.assertEqual(result.stderr, b"Emlis-STOP mobile-source\n")
            self.assertFalse(root.exists())


READER_TESTS = r"""
test('confirmed initial queue backs off, then respects the first active deadline', async t => {
  t.mock.timers.enable({ apis: ['setTimeout','Date'], now:1000 });
  const item = { state:'NOT_CREATED', original:{id:'input'}, can_write:true, timeline:[] };
  let gets = 0;
  const h = await mountPollingReader(t,{get:async(id, signal, owner) => {
    assert.equal(owner,'owner'); assert.equal(id,'input'); gets++;
    return Date.now() < 251000 ? {...item} : {...item, state:'INITIALIZING', attempt_id:'saved',
      processing_deadline_at:new Date(Date.now()===251000?311000:9999999).toISOString()};
  }});
  await act(async()=>h.value.open('input',{showNotCreated:true, waitForInitial:true}));
  for(let i=0;i<250;i++) await act(async()=>t.mock.timers.tick(1000));
  assert.equal(h.value.dto.attempt_id,'saved');
  assert.ok(gets<85 && gets>10);
  const before=gets;
  await act(async()=>t.mock.timers.tick(55000));
  assert.equal(gets,before+1);
  await act(async()=>t.mock.timers.tick(5000));
  assert.equal(gets,before+1);
  assert.match(JSON.stringify(h.root.toJSON()),/応答の準備が続いています/);
});

test('confirmed initial wait ends after five minutes including background time', async t => {
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  let gets=0;
  const h=await mountPollingReader(t,{get:async(id, signal, owner)=>{
    assert.equal(id,'input'); assert.equal(owner,'owner'); gets++;
    return {state:'NOT_CREATED',original:{id:'input'},can_write:true};
  },action:()=>assert.fail('manual check must never regenerate'),answer:()=>assert.fail('no POST')});
  await act(async()=>h.value.open('input',{showNotCreated:true,waitForInitial:true}));
  const status=()=>h.root.root.findByProps({accessibilityLiveRegion:'polite'}).props.children;
  assert.equal(status(),'記録を保存しました。Emlisの返事を確認しています。');
  await h.appState('background');
  await act(async()=>t.mock.timers.tick(299000));
  await h.appState('active');
  await act(async()=>t.mock.timers.tick(1000));
  assert.equal(gets,1);
  assert.equal(status(),'記録は保存されています。返事はまだ確認できません。再入力は不要です。');
  const button=h.root.root.findAllByType('Button').find(x=>x.props.children==='応答を確認する');
  assert.ok(button && !button.props.disabled);
  await act(async()=>button.props.onPress());
  assert.equal(gets,2);
  assert.equal(status(),'記録を保存しました。Emlisの返事を確認しています。');
});

test('confirmed initial status keeps a failed read visible', async t => {
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  let gets=0;
  const h=await mountPollingReader(t,{get:async()=>{
    if(++gets>1) throw Error('offline');
    return {state:'NOT_CREATED',original:{id:'input'},can_write:true};
  }});
  await act(async()=>h.value.open('input',{showNotCreated:true,waitForInitial:true}));
  await act(async()=>t.mock.timers.tick(1000));
  await act(async()=>t.mock.timers.tick(300000));
  assert.equal(gets,2);
  assert.match(h.root.root.findByProps({accessibilityLiveRegion:'polite'}).props.children,/通信結果を確認できませんでした/);
});

test('confirmed initial status does not bypass read-only, history or active attempt identity', async t => {
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  for(const mode of ['readonly','history','different','gone']){
    let gets=0;
    const h=await mountPollingReader(t,{get:async()=>{
      ++gets;
      const item={state:'NOT_CREATED',original:{id:'input'},can_write:mode!=='readonly'};
      if(gets===1 || (mode==='gone' && gets>2))return item;
      return {...item,state:'INITIALIZING',attempt_id:gets===2?'first':'second'};
    }});
    await act(async()=>h.value.open('input',{showNotCreated:true,waitForInitial:mode!=='history'}));
    for(let i=0;i<5;i++)await act(async()=>t.mock.timers.tick(1000));
    assert.equal(gets,['readonly','history'].includes(mode)?1:3);
    if(mode==='readonly')assert.match(JSON.stringify(h.root.toJSON()),/現在は返事の更新を一時停止しています/);
    if(mode==='history')assert.match(JSON.stringify(h.root.toJSON()),/この記録への返事はまだ用意されていません/);
    await act(async()=>h.value.close());
  }
});

test('confirmed initial in-flight GET cannot reopen the previous owner', async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  let finish,gets=0;
  const h=await mountPollingReader(t,{get:async()=>++gets===1
    ? {state:'NOT_CREATED',original:{id:'input'},can_write:true}
    : new Promise(resolve=>{finish=resolve;})});
  await act(async()=>h.value.open('input',{showNotCreated:true,waitForInitial:true}));
  await act(async()=>t.mock.timers.tick(1000));
  await h.user('new-owner');
  await act(async()=>finish({state:'COMPLETED',original:{id:'input'},current_observation:{text:'stale'}}));
  await act(async()=>t.mock.timers.tick(5000));
  assert.equal(h.value.visible,false);
  assert.equal(h.value.dto,null);
  assert.equal(gets,2);
});
"""


if __name__ == "__main__":
    unittest.main()
