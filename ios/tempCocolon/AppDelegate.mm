#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <React/RCTConstants.h>
#import <React/RCTLinkingManager.h>
#import <FirebaseCore/FirebaseCore.h>
#import <RNFBMessaging/RNFBMessaging+UNUserNotificationCenter.h>
#import <RNFBMessaging/RNFBMessagingSerializer.h>

@interface AppDelegate ()
@property (nonatomic, copy) NSDictionary *applicationLaunchOptions;
@end

@interface CocolonSceneDelegate : UIResponder <UIWindowSceneDelegate>
@property (nonatomic, strong) UIWindow *window;
@end

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  // ✅ Firebase 初期化（これが無いと messaging() で No Firebase App [DEFAULT] が出る）
  if ([FIRApp defaultApp] == nil) {
    [FIRApp configure];
  }

  self.moduleName = @"Emlis";

  // You can add your custom initial props in the dictionary below.
  // They will be passed down to the ViewController used by React Native.
  self.initialProps = @{};

  self.applicationLaunchOptions = launchOptions;
  self.automaticallyLoadReactNativeWindow = NO;
  BOOL didFinish = [super application:application didFinishLaunchingWithOptions:launchOptions];
  if (didFinish && application.applicationState == UIApplicationStateBackground) {
    // A silent push can launch the JS handler without connecting a window scene.
    self.bridge = [self createBridgeWithDelegate:(id<RCTBridgeDelegate>)self.rootViewFactory
                                    launchOptions:launchOptions];
  }
  return didFinish;
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self getBundleURL];
}

- (BOOL)application:(UIApplication *)application
            openURL:(NSURL *)url
            options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  return [RCTLinkingManager application:application openURL:url options:options];
}

- (BOOL)application:(UIApplication *)application
 continueUserActivity:(NSUserActivity *)userActivity
 restorationHandler:(void (^)(NSArray<id<UIUserActivityRestoring>> * _Nullable))restorationHandler
{
  return [RCTLinkingManager application:application
                 continueUserActivity:userActivity
                   restorationHandler:restorationHandler];
}

- (NSURL *)getBundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end

@implementation CocolonSceneDelegate

- (void)scene:(UIScene *)scene
    willConnectToSession:(UISceneSession *)session
                 options:(UISceneConnectionOptions *)connectionOptions
{
  if (![scene isKindOfClass:[UIWindowScene class]]) {
    return;
  }

  UIApplication *application = [UIApplication sharedApplication];
  AppDelegate *appDelegate = (AppDelegate *)application.delegate;
  NSMutableDictionary *launchOptions =
      [appDelegate.applicationLaunchOptions mutableCopy] ?: [NSMutableDictionary dictionary];
  appDelegate.applicationLaunchOptions = nil;

  // RN 0.77's Linking.getInitialURL still reads the bridge launch options.
  UIOpenURLContext *urlContext = connectionOptions.URLContexts.anyObject;
  NSURL *sceneURL = urlContext.URL;
  if (sceneURL) {
    launchOptions[UIApplicationLaunchOptionsURLKey] = sceneURL;
    if (urlContext.options.sourceApplication) {
      launchOptions[UIApplicationLaunchOptionsSourceApplicationKey] = urlContext.options.sourceApplication;
    }
  }
  for (NSUserActivity *activity in connectionOptions.userActivities) {
    if ([activity.activityType isEqualToString:NSUserActivityTypeBrowsingWeb] && activity.webpageURL) {
      launchOptions[UIApplicationLaunchOptionsUserActivityDictionaryKey] = @{
        UIApplicationLaunchOptionsUserActivityTypeKey : activity.activityType,
        @"UIApplicationLaunchOptionsUserActivityKey" : activity,
      };
      sceneURL = sceneURL ?: activity.webpageURL;
      break;
    }
  }

  // A notification that opens a scene can arrive in its connection options.
  NSDictionary *notification = connectionOptions.notificationResponse.notification.request.content.userInfo;
  if (notification[@"gcm.message_id"]) {
    RNFBMessagingUNUserNotificationCenter *notificationCenter =
        [RNFBMessagingUNUserNotificationCenter sharedInstance];
    notificationCenter.initialNotification =
        [RNFBMessagingSerializer remoteMessageUserInfoToDict:notification];
  }

  self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
  appDelegate.window = self.window;
  NSDictionary *initialProps = appDelegate.initialProps;
  if (appDelegate.bridge && sceneURL) {
    // An already-running bridge keeps the options from its original launch.
    NSMutableDictionary *sceneProps = [initialProps mutableCopy] ?: [NSMutableDictionary dictionary];
    sceneProps[@"initialSceneURL"] = sceneURL.absoluteString;
    initialProps = sceneProps;
  }
  UIView *rootView = [appDelegate.rootViewFactory viewWithModuleName:appDelegate.moduleName
                                                  initialProperties:initialProps
                                                      launchOptions:launchOptions];
  UIViewController *controller = [appDelegate createRootViewController];
  [appDelegate setRootView:rootView toRootViewController:controller];
  self.window.rootViewController = controller;
  [self.window makeKeyAndVisible];
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)URLContexts
{
  UIApplication *application = [UIApplication sharedApplication];
  for (UIOpenURLContext *context in URLContexts) {
    NSMutableDictionary *options = [NSMutableDictionary dictionary];
    if (context.options.sourceApplication) {
      options[UIApplicationOpenURLOptionsSourceApplicationKey] = context.options.sourceApplication;
    }
    if (context.options.annotation) {
      options[UIApplicationOpenURLOptionsAnnotationKey] = context.options.annotation;
    }
    options[UIApplicationOpenURLOptionsOpenInPlaceKey] = @(context.options.openInPlace);
    [RCTLinkingManager application:application openURL:context.URL options:options];
  }
}

- (void)scene:(UIScene *)scene continueUserActivity:(NSUserActivity *)userActivity
{
  [RCTLinkingManager application:[UIApplication sharedApplication]
             continueUserActivity:userActivity
               restorationHandler:^(NSArray<id<UIUserActivityRestoring>> *restorableObjects) {}];
}

- (void)windowScene:(UIWindowScene *)windowScene
    didUpdateCoordinateSpace:(id<UICoordinateSpace>)previousCoordinateSpace
        interfaceOrientation:(UIInterfaceOrientation)previousInterfaceOrientation
             traitCollection:(UITraitCollection *)previousTraitCollection
{
  [[NSNotificationCenter defaultCenter] postNotificationName:RCTWindowFrameDidChangeNotification object:self];
}

#if __IPHONE_OS_VERSION_MAX_ALLOWED >= 260000
- (void)windowScene:(UIWindowScene *)windowScene
    didUpdateEffectiveGeometry:(UIWindowSceneGeometry *)previousEffectiveGeometry API_AVAILABLE(ios(26.0))
{
  [[NSNotificationCenter defaultCenter] postNotificationName:RCTWindowFrameDidChangeNotification object:self];
}
#endif

@end
