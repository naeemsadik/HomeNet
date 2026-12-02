// A fixed time zone and locale, so the first-visit language (Bangla on a Dhaka clock
// or a BD region) never depends on the machine running the tests. A test that needs
// another place spies on resolvedOptions itself and restores that spy afterwards.
process.env.TZ = "UTC";
const resolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
Intl.DateTimeFormat.prototype.resolvedOptions = function () {
  return { ...resolvedOptions.call(this), timeZone: "UTC", locale: "en-US" };
};

// AsyncStorage's official in-memory mock; the real module needs a native side.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// The app's map runs in a WebView, whose native side Jest does not have; see jest/webviewStub.js.
jest.mock("react-native-webview", () => require("./jest/webviewStub"));
