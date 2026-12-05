const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const deferred = () => { let resolve; const promise = new Promise(a => { resolve = a; }); return { promise, resolve }; };
const tick = async () => { for (let i=0;i<40;i++) await Promise.resolve(); };
const strip = source => source.replace(/^import\s[\s\S]*?;\r?\n/gm,'').replace(/^export\s+(?=(?:async\s+)?(?:function|const)\b)/gm,'').replace(/^export\s*\{[^}]*\};?\s*$/gm,'');
const sku='test.plus', purchase={ productId:sku,transactionId:'synthetic-tx',transactionReceipt:'synthetic-receipt',purchaseToken:'synthetic-purchase-token' };
function service(platform='ios', { androidBasePlanId = '', androidOffers = [] } = {}) {
  let owner='A', connectHold=null, lookupHold=null, restoreHold=null, authHold=null, authHoldAt=0, authCalls=0, nativeHandler=null, postHold=null, updateResponse=null;
  const posts=[], native=[], finishes=[], alerts=[], restoreLookups=[];
  const purchaseListeners = new Set(), purchaseErrorListeners = new Set();
  const addListener = (listeners, callback) => {
    listeners.add(callback);
    return { remove: () => listeners.delete(callback) };
  };
  const supabase={auth:{getSession:async()=>{authCalls++;if(authHold&&authCalls===authHoldAt)await authHold.promise;return {data:{session:owner?{user:{id:owner},access_token:'synthetic-'+owner}:null}};}}};
  const bindings={Platform:{OS:platform},supabase,readRuntimeApiBaseUrl:()=> 'https://example.test',captureApiError(){},AbortController,
    setTimeout:(fn,ms)=>{const t=setTimeout(fn,ms);t.unref();return t;},clearTimeout,process:{env:{}},
    fetch:async(url,opts)=>{if(opts.signal?.aborted)throw Object.assign(Error('cancelled'),{name:'AbortError'}); posts.push({owner:opts.headers.Authorization,body:JSON.parse(opts.body)});if(postHold)await postHold.promise;return updateResponse ?? {ok:true,status:200,text:async()=>JSON.stringify({subscription_tier:'plus'})};}};
  const client=Function(...Object.keys(bindings),strip(read('lib/apiClient.js'))+'\nreturn {apiPost};')(...Object.values(bindings));
  const ib={Platform:{OS:platform},supabase,postSubscriptionUpdate:(payload,opts)=>client.apiPost('/subscription/update',payload,opts),
    RNIap:{initConnection:async()=>{if(connectHold)await connectHold.promise;return true;},
      getSubscriptions:async()=>{if(lookupHold)await lookupHold.promise;return [{ productId: sku, subscriptionOfferDetails: androidOffers }];},
      requestSubscription:async args=>{native.push(args);if(nativeHandler)return nativeHandler(args,native.length);return purchase;},finishTransaction:async args=>finishes.push(args),
      getAvailablePurchases:async()=>{restoreLookups.push(owner);if(restoreHold)await restoreHold.promise;return [purchase];},
      purchaseUpdatedListener: callback => addListener(purchaseListeners, callback),
      purchaseErrorListener: callback => addListener(purchaseErrorListeners, callback)},
    getAllSkus:()=>[sku],getPlanSku:()=>sku,SUBSCRIPTION_PUBLIC_CONFIG:{},getPlanForProductAndBasePlan:()=> 'plus',getPlanForProductId:()=> 'plus',getPurchaseBasePlanId:()=>androidBasePlanId,
    getPurchaseSku:()=>sku,getRecognizedBasePlanIdsForPlan:()=>[],getRecognizedSkus:()=>[sku],getRecognizedSkusForPlan:()=>[sku]};
  const api=Function(...Object.keys(ib),strip(read('lib/iap/iapService.js'))+'\nreturn {syncPurchaseToSubscriptionTier,requestSubscriptionForPlan,restoreAvailablePurchases,startIapPurchaseObserver,stopIapPurchaseObserver};')(...Object.values(ib));
  return {...api,platform,posts,native,finishes,alerts,restoreLookups,supabase,setOwner:id=>{owner=id;},get authCalls(){return authCalls;},
    setUpdateResponse(response){updateResponse=response;},
    get purchaseListeners() { return [...purchaseListeners]; },
    get purchaseErrorListenerCount() { return purchaseErrorListeners.size; },
    emitPurchase: event => Promise.all([...purchaseListeners].map(listener => listener(event))),
    onNative(handler){nativeHandler=handler;},holdAuthAt(call){authHoldAt=call;authHold=deferred();return authHold;},holdPost(){postHold=deferred();return postHold;},
    holdConnect(){connectHold=deferred();return connectHold;},holdLookup(){lookupHold=deferred();return lookupHold;},holdRestore(){restoreHold=deferred();return restoreHold;}};
}
for(const next of ['B',null])test(`in-flight A transaction cannot post or finish after ${next||'logout'}`,async()=>{
  const p=service(),held=p.holdConnect(),work=p.syncPurchaseToSubscriptionTier(purchase,{expectedUserId:'A'});
  await tick();p.setOwner(next);held.resolve();await assert.rejects(work,{name:'AccountChangedError'});
  assert.equal(p.posts.length,0);assert.equal(p.finishes.length,0);
});

test('aborted purchase lifetime rejects before looking up auth',async()=>{
  const p=service(),controller=new AbortController();controller.abort();
  await assert.rejects(p.requestSubscriptionForPlan('plus',{expectedUserId:'A',signal:controller.signal}),{name:'AbortError'});
  assert.equal(p.authCalls,0);assert.equal(p.native.length,0);assert.equal(p.posts.length,0);
});

test('A to B to A during product lookup cannot revive an aborted purchase lifetime',async()=>{
  const p=service(),controller=new AbortController(),held=p.holdLookup();
  const work=p.requestSubscriptionForPlan('plus',{expectedUserId:'A',signal:controller.signal});await tick();
  p.setOwner('B');controller.abort();p.setOwner('A');held.resolve();
  await assert.rejects(work,{name:'AbortError'});assert.equal(p.native.length,0);assert.equal(p.posts.length,0);assert.equal(p.finishes.length,0);
});

test('identity auth lookup rechecks the purchase lifetime after its await',async()=>{
  const p=service(),controller=new AbortController(),held=p.holdAuthAt(2);
  const work=p.requestSubscriptionForPlan('plus',{expectedUserId:'A',signal:controller.signal});await tick();
  assert.equal(p.authCalls,2);p.setOwner('B');controller.abort();p.setOwner('A');held.resolve();
  await assert.rejects(work,{name:'AbortError'});assert.equal(p.authCalls,2);assert.equal(p.native.length,0);assert.equal(p.posts.length,0);
});

for(const [platform,abortAt,change] of [['ios',1,false],['ios',2,false],['android',1,false],['android',2,false],['android',1,true]]) {
  test(`${platform} ${change?'upgrade':'purchase'} fallback ${abortAt} retains the original aborted lifetime`,async()=>{
    const p=service(platform),controller=new AbortController();
    p.onNative((_args,count)=>{if(count===abortAt){p.setOwner('B');controller.abort();p.setOwner('A');}throw Error('synthetic native signature rejection');});
    await assert.rejects(p.requestSubscriptionForPlan(change?'premium':'plus',{expectedUserId:'A',signal:controller.signal,...(change?{fromPlan:'plus'}:{})}),{name:'AbortError'});
    assert.equal(p.native.length,abortAt);assert.equal(p.posts.length,0);assert.equal(p.finishes.length,0);
  });
}

for(const [platform,succeedsAt,change] of [['ios',2,false],['ios',3,false],['android',2,false],['android',3,false],['android',2,true]]) {
  test(`${platform} same-owner ${change?'upgrade':'purchase'} legacy attempt ${succeedsAt} still completes`,async()=>{
    const p=service(platform),controller=new AbortController();
    p.onNative((_args,count)=>{if(count<succeedsAt)throw Error('synthetic native signature rejection');return purchase;});
    await p.requestSubscriptionForPlan(change?'premium':'plus',{expectedUserId:'A',signal:controller.signal,...(change?{fromPlan:'plus'}:{})});
    assert.equal(p.native.length,succeedsAt);assert.equal(p.posts.length,1);assert.equal(p.posts[0].owner,'Bearer synthetic-A');assert.equal(p.finishes.length,1);
  });
}

test('already verified server success still finishes its native transaction after lifetime abort',async()=>{
  const p=service(),controller=new AbortController(),held=p.holdPost();
  const work=p.syncPurchaseToSubscriptionTier(purchase,{expectedUserId:'A',signal:controller.signal});await tick();
  assert.equal(p.posts.length,1);assert.equal(p.posts[0].owner,'Bearer synthetic-A');
  controller.abort();p.setOwner('B');held.resolve();const result=await work;
  assert.equal(result.ok,true);assert.equal(p.finishes.length,1);assert.equal(p.posts.length,1);
});
test('an A transaction marked done cannot suppress verification for B',async()=>{
  const p=service();await p.syncPurchaseToSubscriptionTier(purchase,{expectedUserId:'A'});p.setOwner('B');
  const result=await p.syncPurchaseToSubscriptionTier(purchase,{expectedUserId:'B'});
  assert.equal(result.skipped,undefined);assert.deepEqual(p.posts.map(x=>x.owner),['Bearer synthetic-A','Bearer synthetic-B']);
});
test('purchase product lookup preserves starting owner before opening native store',async()=>{
  const p=service(),held=p.holdLookup(),work=p.requestSubscriptionForPlan('plus',{expectedUserId:'A'});
  await tick();p.setOwner('B');held.resolve();await assert.rejects(work,{name:'AccountChangedError'});assert.equal(p.native.length,0);assert.equal(p.posts.length,0);
});
test('same-owner purchase preserves native account token and server verification before finish',async()=>{
  const p=service();await p.requestSubscriptionForPlan('plus',{expectedUserId:'A'});
  assert.equal(p.native[0].appAccountToken,'A');assert.equal(p.posts[0].owner,'Bearer synthetic-A');assert.equal(p.finishes.length,1);
  assert.equal(Object.hasOwn(p.posts[0].body, 'test_checkout'), false);
});

test('ownership conflict uses the Emlis name without completing the transaction', async () => {
  const p = service();
  p.setUpdateResponse({ ok: false, status: 409, text: async () => JSON.stringify({
    detail: { code: 'purchase_already_claimed', message: 'This purchase belongs to another Cocolon account.' },
  }) });
  await assert.rejects(p.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A', reverify: true }), {
    httpStatus: 409,
    apiCode: 'purchase_already_claimed',
    message: 'この購入は、すでに別のEmlisアカウントに紐づいています。',
  });
  assert.equal(p.finishes.length, 0);
});

test('test checkout preserves the provider owner on both platforms and marks verification', async () => {
  const android = { androidBasePlanId: 'plus-monthly', androidOffers: [
    { basePlanId: 'other-monthly', offerToken: 'other-token' },
    { basePlanId: 'plus-monthly', offerToken: 'plus-token' },
  ] };
  for (const platform of ['ios', 'android']) {
    const p = service(platform, android);
    await p.requestSubscriptionForPlan('plus', { expectedUserId: 'A', testCheckout: true });
    assert.equal(p.native.length, 1);
    const ownerField = platform === 'ios' ? 'appAccountToken' : 'obfuscatedAccountIdAndroid';
    assert.equal(p.native[0][ownerField], 'A');
    if (platform === 'android') {
      assert.deepEqual(p.native[0].subscriptionOffers, [{ sku, offerToken: 'plus-token' }]);
      assert.equal(p.posts[0].body.base_plan_id, 'plus-monthly');
    }
    assert.equal(p.posts[0].owner, 'Bearer synthetic-A');
    assert.equal(p.posts[0].body.test_checkout, true);
    assert.equal(p.finishes.length, 1);

    const restore = service(platform, android);
    await restore.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A', reverify: true });
    assert.equal(Object.hasOwn(restore.posts[0].body, 'test_checkout'), false);
  }
});

test('test checkout does not use a different Android base plan or an identity-free native fallback', async () => {
  const android = service('android', { androidBasePlanId: 'plus-monthly', androidOffers: [
    { basePlanId: 'other-monthly', offerToken: 'other-token' },
  ] });
  const options = { expectedUserId: 'A', testCheckout: true };
  await assert.rejects(android.requestSubscriptionForPlan('plus', options), { code: 'E_ANDROID_BASE_PLAN_NOT_FOUND' });
  assert.equal(android.native.length, 0);
  assert.equal(android.posts.length, 0);

  const ios = service('ios');
  ios.onNative(() => { throw Error('native checkout unavailable'); });
  await assert.rejects(ios.requestSubscriptionForPlan('plus', options), /native checkout unavailable/);
  assert.equal(ios.native.length, 1);
  assert.equal(ios.native[0].appAccountToken, 'A');
  assert.equal(ios.posts.length, 0);
});

test('deferred native purchase requests one same-owner refresh after verification', async () => {
  const p = service(), refreshes = [];
  await p.startIapPurchaseObserver({ expectedUserId: 'A', onVerifiedPurchase: scope => refreshes.push(scope) });
  p.onNative(() => null);
  const pending = await p.requestSubscriptionForPlan('plus', { expectedUserId: 'A' });
  assert.equal(pending.listenerCompletionPending, true);
  assert.deepEqual(p.posts, []);
  assert.deepEqual(refreshes, []);

  const server = p.holdPost();
  const event = { ...purchase, appAccountToken: 'a' };
  const firstDelivery = p.emitPurchase(event);
  const duplicateDelivery = p.emitPurchase(event);
  await tick();
  assert.deepEqual(p.posts.map(post => post.owner), ['Bearer synthetic-A']);
  assert.deepEqual(refreshes, []);
  server.resolve();
  await Promise.all([firstDelivery, duplicateDelivery]);
  await p.emitPurchase(event);
  assert.equal(p.finishes.length, 1);
  assert.equal(refreshes.length, 1);
  assert.equal(refreshes[0].expectedUserId, 'A');
  assert.equal(refreshes[0].signal.aborted, false);
});

test('changing observer owners while the store connects installs only the new listener', async () => {
  const p = service(), connection = p.holdConnect(), refreshedOwners = [];
  const onVerifiedPurchase = scope => refreshedOwners.push(scope.expectedUserId);
  const previousStart = p.startIapPurchaseObserver({ expectedUserId: 'A', onVerifiedPurchase });
  p.stopIapPurchaseObserver();
  p.setOwner('B');
  const currentStart = p.startIapPurchaseObserver({ expectedUserId: 'B', onVerifiedPurchase });
  connection.resolve();
  await Promise.all([previousStart, currentStart]);
  assert.equal(p.purchaseListeners.length, 1);
  assert.equal(p.purchaseErrorListenerCount, 1);
  await p.emitPurchase({ ...purchase, appAccountToken: 'B' });
  assert.deepEqual(p.posts.map(post => post.owner), ['Bearer synthetic-B']);
  assert.deepEqual(refreshedOwners, ['B']);
});

for (const [platform, ownerField] of [['ios', 'appAccountToken'], ['android', 'obfuscatedAccountIdAndroid']]) {
  test(`${platform} observer leaves a different owner's delayed store event untouched`, async () => {
    const p = service(platform), refreshes = [];
    p.setOwner('B');
    await p.startIapPurchaseObserver({
      expectedUserId: 'B',
      onVerifiedPurchase: scope => refreshes.push(scope),
    });
    await p.emitPurchase({ ...purchase, [ownerField]: 'A' });
    assert.deepEqual(p.posts, []);
    assert.deepEqual(p.finishes, []);
    assert.deepEqual(refreshes, []);
  });
}

test('an observed verification awaiting auth cannot use the next owner session', async () => {
  const p = service(), auth = p.holdAuthAt(1), refreshes = [];
  await p.startIapPurchaseObserver({
    expectedUserId: 'A',
    onVerifiedPurchase: scope => refreshes.push(scope),
  });
  const event = p.emitPurchase(purchase);
  p.setOwner('B');
  auth.resolve();
  await event;
  assert.deepEqual(p.posts, []);
  assert.deepEqual(p.finishes, []);
  assert.deepEqual(refreshes, []);
});

test('a retired observer can finish a verified transaction without refreshing a returning owner', async () => {
  const p = service(), server = p.holdPost(), refreshes = [];
  const options = { expectedUserId: 'A', onVerifiedPurchase: scope => refreshes.push(scope) };
  await p.startIapPurchaseObserver(options);
  const retiredListener = p.purchaseListeners[0];
  const queuedEvent = p.emitPurchase(purchase);
  await tick();
  assert.deepEqual(p.posts.map(post => post.owner), ['Bearer synthetic-A']);
  p.stopIapPurchaseObserver();
  p.setOwner('B');
  p.setOwner('A');
  await p.startIapPurchaseObserver(options);
  server.resolve();
  await queuedEvent;
  await retiredListener({ ...purchase, purchaseToken: 'another-delayed-event' });
  assert.equal(p.posts.length, 1);
  assert.equal(p.finishes.length, 1);
  assert.deepEqual(refreshes, []);
  await p.emitPurchase({ ...purchase, purchaseToken: 'current-observation' });
  assert.equal(refreshes.length, 1);
  assert.equal(refreshes[0].expectedUserId, 'A');
});

test('completed Plus checkout refreshes the same owner after store verification', async () => {
  const p = service();
  const options = { expectedUserId: 'A', signal: new AbortController().signal };
  const restoreScope = { owner: 'A', options };
  const refreshes = [];
  const bindings = {
    ...p,
    actionBusy: false,
    loading: false,
    subscriptionBootstrapLoading: false,
    iapReady: true,
    effectiveSalesEnabled: true,
    testCheckoutEnabled: false,
    plusPlan: { purchasable: true },
    plusPurchaseSku: sku,
    tier: 'free',
    restoreScope,
    isRestoreScopeCurrent: candidate => candidate === restoreScope && !options.signal.aborted,
    setPurchaseBusyPlan() {},
    Alert: { alert: (...args) => p.alerts.push(args) },
    refreshSubscriptionBootstrap: async () => ({ client_sales_enabled: true, plans: { plus: { purchasable: true } } }),
    refreshScreenState: async opts => refreshes.push(opts),
  };
  const source = read('screens/SubscriptionSelectScreen.js')
    .split('  const onSelectPlus = useCallback(async () => {')[1].split('  }, [\n    actionBusy,')[0];
  const run = Function(...Object.keys(bindings), 'return async function(){' + source + '\n};')(...Object.values(bindings));
  await run();
  assert.equal(p.posts.length, 1);
  assert.equal(p.finishes.length, 1);
  assert.deepEqual(refreshes, [{ force: true, afterStoreVerification: options }]);
  assert.equal(p.alerts[0][0], 'お申し込みが完了しました');
});

test('tester admission uses the pinned owner and leaves the public catalog anonymous', async () => {
  const requests = [];
  const record = async (path, options) => requests.push({ path, options });
  const api = Function('apiGet', 'apiPost', strip(read('lib/subscriptionApi.js')) +
    '\nreturn { getSubscriptionBootstrap, getSubscriptionTestCheckout };')(record, record);
  const scope = { expectedUserId: 'A', signal: new AbortController().signal };
  await api.getSubscriptionBootstrap({ auth: true });
  await api.getSubscriptionTestCheckout(scope);
  assert.deepEqual(requests, [
    { path: '/subscription/bootstrap', options: { auth: false } },
    { path: '/subscription/test-checkout', options: { ...scope, auth: true } },
  ]);
});

function restoreFromScreen(p, caller = 'subscription') {
  const controller = new AbortController();
  const restoreScope = { owner: 'A', options: { expectedUserId: 'A', signal: controller.signal } };
  const refreshes = [];
  const bindings={...p,user:{id:'A'},restoreLoading:false,actionBusy:false,setRestoreLoading(){},setRestoreRequest(){},getPlanSku:()=>sku,
    restoreScope, isRestoreScopeCurrent: candidate => candidate === restoreScope && !candidate.options.signal.aborted,
    plusRecognizedSkus:new Set([sku]),premiumRecognizedSkus:new Set(),Platform:{OS:p.platform},Alert:{alert:(...args)=>p.alerts.push(args)},
    refreshSubscriptionState:async()=>{},refreshScreenState:async options=>refreshes.push(options),buildIapErrorMessage:e=>e.message};
  let source;
  if(caller==='account'){
    source=read('screens/account/useAccountSubscription.js').split('  const onRestorePurchases = async () => {')[1].split('\n  return {')[0];
  }else{
    source=read('screens/SubscriptionSelectScreen.js').split('  const onRestorePurchases = useCallback(async () => {')[1].split('  }, [\n    actionBusy,')[0]+'\n  };';
  }
  source=source.replace(/\n  };\s*$/,'');
  const run=Function(...Object.keys(bindings),'return async function(){'+source+'\n};')(...Object.values(bindings));
  return { run, controller, refreshes, restoreOptions: restoreScope.options };
}

for(const caller of ['account','subscription'])test(`${caller} restoration keeps A while native purchase lookup waits`,async()=>{
  const p=service(),held=p.holdRestore();
  const { run } = restoreFromScreen(p, caller);
  const work=run();await tick();p.setOwner('B');held.resolve();await work;
  assert.equal(p.posts.length,0);assert.equal(p.finishes.length,0);assert.equal(p.alerts.length,1);
  assert.match(p.alerts[0][1],/アカウントが切り替わりました/);
});

test('subscription restore never starts native lookup when the first session belongs to another owner', async () => {
  const p = service(), held = p.holdAuthAt(1);
  const { run, refreshes } = restoreFromScreen(p);
  const work = run();
  await tick();
  p.setOwner('B');
  held.resolve();
  await work;
  assert.deepEqual(p.restoreLookups, []);
  assert.deepEqual(p.posts, []);
  assert.deepEqual(p.finishes, []);
  assert.deepEqual(p.alerts, []);
  assert.deepEqual(refreshes, []);
});

test('a retired subscription screen cannot start restore even when the same account returns', async () => {
  const p = service(), held = p.holdAuthAt(1);
  const { run, controller } = restoreFromScreen(p);
  const work = run();
  await tick();
  p.setOwner('B');
  controller.abort();
  p.setOwner('A');
  held.resolve();
  await work;
  assert.deepEqual(p.restoreLookups, []);
  assert.deepEqual(p.posts, []);
  assert.deepEqual(p.alerts, []);
});

test('same-owner subscription restore verifies, finishes and refreshes the plan', async () => {
  const p = service();
  const { run, refreshes, restoreOptions } = restoreFromScreen(p);
  await run();
  assert.deepEqual(p.restoreLookups, ['A']);
  assert.deepEqual(p.posts.map(post => post.owner), ['Bearer synthetic-A']);
  assert.equal(p.finishes.length, 1);
  assert.deepEqual(refreshes, [{ force: true, afterStoreVerification: restoreOptions }]);
  assert.equal(p.alerts[0][0], '復元が完了しました');
});

test('subscription restore ignores completed native lookup after the screen lifetime ends', async () => {
  const p = service(), held = p.holdRestore();
  const { run, controller, refreshes } = restoreFromScreen(p);
  const work = run();
  await tick();
  assert.deepEqual(p.restoreLookups, ['A']);
  controller.abort();
  held.resolve();
  await work;
  assert.deepEqual(p.posts, []);
  assert.deepEqual(p.alerts, []);
  assert.deepEqual(refreshes, []);
});

for (const platform of ['ios', 'android']) {
  test(`${platform} restore checks the current store status of a previously verified purchase`, async () => {
    const p = service(platform);
    await p.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A' });
    p.setUpdateResponse({ ok: false, status: 422,
      text: async () => JSON.stringify({ detail: { code: 'subscription_inactive',
        message: 'Subscription is inactive', entitlement_status: 'expired' } }) });
    const { run, refreshes, restoreOptions } = restoreFromScreen(p);
    await run();
    assert.deepEqual(p.posts.map(post => post.owner), ['Bearer synthetic-A', 'Bearer synthetic-A']);
    assert.equal(p.finishes.length, 1);
    assert.deepEqual(refreshes, [{ force: true, afterStoreVerification: restoreOptions }]);
    assert.equal(p.alerts[0][0], '復元できませんでした');
  });
}

test('normal IAP listeners stay deduplicated and coalesce with an explicit restore', async () => {
  const p = service();
  await p.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A' });
  const duplicate = await p.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A' });
  assert.equal(duplicate.skipped, true);
  assert.equal(p.posts.length, 1);

  const held = p.holdPost();
  const { run, refreshes, restoreOptions } = restoreFromScreen(p);
  const restore = run();
  try {
    await tick();
    assert.equal(p.posts.length, 2);
    const listener = p.syncPurchaseToSubscriptionTier(purchase, { expectedUserId: 'A' });
    await tick();
    assert.equal(p.posts.length, 2);
    held.resolve();
    await Promise.all([restore, listener]);
  } finally {
    held.resolve();
  }
  assert.equal(p.finishes.length, 2);
  assert.deepEqual(refreshes, [{ force: true, afterStoreVerification: restoreOptions }]);
  assert.equal(p.alerts[0][0], '復元が完了しました');
});
