// Run with the pinned React test tools from tests/emlis-q2-tools.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const Renderer = require('react-test-renderer');
const babel = require('@babel/core');
const { act } = Renderer;

function loadInputActionArea() {
  const filename = path.resolve(__dirname, '../screens/input/InputActionArea.js');
  const code = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, configFile: false, babelrc: false,
    presets: [require.resolve('@babel/preset-react')],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  const module = { exports: {} };
  const mocks = {
    'react-native': { Platform: { OS: 'ios' }, Text: 'Text', View: 'View' },
    'react-native-vector-icons/Ionicons': { __esModule: true, default: 'Icon' },
    '../../components/CocolonButton': { __esModule: true, default: 'Button' },
    '../../components/CocolonSwitch': { __esModule: true, default: 'Switch' },
  };
  Function('require', 'module', 'exports', code)(
    name => Object.hasOwn(mocks, name) ? mocks[name] : require(name), module, module.exports,
  );
  return module.exports.default;
}

const InputActionArea = loadInputActionArea();

for (const isTutorialMode of [false, true]) {
  test(`input action area keeps only the emotion notification switch (tutorial: ${isTutorialMode})`, async () => {
    const notifications = [];
    const props = {
      colors: {}, styles: {}, canSubmit: true, isTutorialMode,
      doNotSendEmotionNotification: false,
      setSendEmotionNotification: value => notifications.push(value),
    };
    let root;
    await act(async () => { root = Renderer.create(React.createElement(InputActionArea, props)); });
    const switches = root.root.findAllByType('Switch');
    assert.equal(switches.length, 1);
    assert.equal(switches[0].props.accessibilityLabel, '今回だけ感情通知を送らない');
    assert.equal(switches[0].props.disabled, isTutorialMode);
    await act(async () => switches[0].props.onValueChange(true));
    assert.deepEqual(notifications, isTutorialMode ? [] : [false]);
    const submit = root.root.findAllByType('Button').find(node => node.props.accessibilityLabel === 'この内容でOK');
    assert.equal(submit.props.disabled, false);
    await act(async () => root.unmount());
  });
}
