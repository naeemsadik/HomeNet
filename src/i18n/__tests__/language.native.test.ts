import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import { restoreSavedLanguage, useLanguageStore } from "@/i18n";

jest.mock("expo-localization", () => ({
  getCalendars: jest.fn(() => [{ timeZone: null }]),
  getLocales: jest.fn(() => [{ regionCode: null, languageTag: "en-US" }]),
}));

/**
 * On a phone there is no localStorage, so the language an owner picked used to
 * be forgotten every time the app was closed. It is kept in AsyncStorage there.
 */
const KEY = "homenet_lang";

beforeEach(async () => {
  await AsyncStorage.clear();
  useLanguageStore.setState({ language: "en", currentLanguage: "en" });
});

describe("the language on Android", () => {
  it("is remembered when it is chosen", async () => {
    useLanguageStore.getState().setLanguage("bn");
    expect(useLanguageStore.getState().language).toBe("bn"); // the screen changes at once
    await Promise.resolve();
    expect(await AsyncStorage.getItem(KEY)).toBe("bn");
  });

  it("is restored on the next launch", async () => {
    await AsyncStorage.setItem(KEY, "bn");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
    expect(useLanguageStore.getState().currentLanguage).toBe("bn");
  });

  it("stays English when nothing was saved", async () => {
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
  });

  it("ignores a saved value that is not a language we have", async () => {
    await AsyncStorage.setItem(KEY, "xx");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
  });

  it("still works when the storage fails", async () => {
    const getItem = jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));
    await expect(restoreSavedLanguage()).resolves.toBeUndefined();
    expect(useLanguageStore.getState().language).toBe("en");
    getItem.mockRestore();

    const setItem = jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("disk"));
    expect(() => useLanguageStore.getState().setLanguage("bn")).not.toThrow();
    expect(useLanguageStore.getState().language).toBe("bn");
    await Promise.resolve();
    setItem.mockRestore();
  });
});

describe("the language on a first visit", () => {
  let spy: jest.SpyInstance | undefined;
  const zone = (timeZone: string, locale = "en-US") => {
    spy = jest
      .spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions")
      .mockReturnValue({ timeZone, locale } as Intl.ResolvedDateTimeFormatOptions);
  };
  // Only this test's own spy: restoring every mock would also wipe the AsyncStorage mock.
  afterEach(() => spy?.mockRestore());

  it("is Bangla on a device in Dhaka", async () => {
    zone("Asia/Dhaka");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
  });

  it("is Bangla for a Bangladeshi region setting, wherever the clock is", async () => {
    zone("Europe/London", "en-BD");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
  });

  it("is English abroad, including for Bengali in India", async () => {
    zone("Asia/Kolkata", "bn-IN");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
  });

  it("never overrides a language the reader chose", async () => {
    zone("Asia/Dhaka");
    // The storage mock is a plain jest.fn that an earlier test's mockRestore emptied, so the saved value is queued on it.
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce("en");
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
  });

  it("is not saved, so only the switch counts as a choice", async () => {
    zone("Asia/Dhaka");
    (AsyncStorage.setItem as jest.Mock).mockClear();
    await restoreSavedLanguage();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it("leaves the language alone when the saved choice cannot be read", async () => {
    zone("Asia/Dhaka");
    const getItem = jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
    getItem.mockRestore();
  });
});

describe("the language on a phone whose JavaScript engine hides the time zone", () => {
  // Hermes on Android can answer "UTC" through Intl; the phone's own settings are the truth.
  let spy: jest.SpyInstance | undefined;
  beforeEach(() => {
    spy = jest
      .spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions")
      .mockReturnValue({ timeZone: "UTC", locale: "en-US" } as Intl.ResolvedDateTimeFormatOptions);
  });
  afterEach(() => spy?.mockRestore());

  it("is Bangla when the phone's time zone is Dhaka", async () => {
    (Localization.getCalendars as jest.Mock).mockReturnValueOnce([{ timeZone: "Asia/Dhaka" }]);
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
  });

  it("is Bangla when the phone's region is Bangladesh", async () => {
    (Localization.getLocales as jest.Mock).mockReturnValueOnce([{ regionCode: "BD", languageTag: "en-BD" }]);
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
  });

  it("stays English for a phone in India, even in Bengali", async () => {
    (Localization.getCalendars as jest.Mock).mockReturnValueOnce([{ timeZone: "Asia/Kolkata" }]);
    (Localization.getLocales as jest.Mock).mockReturnValueOnce([{ regionCode: "IN", languageTag: "bn-IN" }]);
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("en");
  });

  it("falls back to Intl when the OS module throws", async () => {
    (Localization.getCalendars as jest.Mock).mockImplementationOnce(() => {
      throw new Error("no module");
    });
    spy?.mockReturnValue({ timeZone: "Asia/Dhaka", locale: "en-US" } as Intl.ResolvedDateTimeFormatOptions);
    await restoreSavedLanguage();
    expect(useLanguageStore.getState().language).toBe("bn");
  });
});
