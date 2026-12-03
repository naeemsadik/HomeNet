import type * as React from "react";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CLIENT_ID = "63352692878-eb3rpke5sn8ojmq2svkfpjrq3pgnpbjm.apps.googleusercontent.com";

type Config = { callback: (r: { credential?: string }) => void; client_id: string };
type ButtonProps = { mode: "signin" | "signup"; onCredential: (t: string) => void };

// The component keeps Google's script and initialize() state at module level
// (that is the point of it), so every test loads a fresh copy. React and
// react-dom load in the same isolated registry: two copies of React in one tree
// would leave hooks without a dispatcher.
function setup() {
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID = CLIENT_ID;
  const initialize: Config[] = [];
  const rendered: { text: string; width: number; shape?: string; locale?: string }[] = [];
  const scriptSrcs: string[] = [];
  const scripts: HTMLScriptElement[] = [];
  let appended = 0;

  const api = {
    initialize: jest.fn((config: Config) => initialize.push(config)),
    renderButton: jest.fn((parent: HTMLElement, options: { text: string; width: number }) => {
      rendered.push(options);
      parent.appendChild(document.createElement("button"));
    }),
  };

  /** Makes appended <script> tags load (or fail) the way the real one would. */
  const answerScript = (outcome: "load" | "error") => {
    jest.spyOn(document.head, "appendChild").mockImplementation(((node: Node) => {
      appended += 1;
      const script = node as HTMLScriptElement;
      scriptSrcs.push(script.src);
      scripts.push(script);
      // Really in the page, so a test can see whether it is taken out again.
      Node.prototype.appendChild.call(document.head, script);
      setTimeout(() => {
        if (outcome === "load") {
          const w = window as unknown as { google?: Record<string, unknown> };
          w.google = { ...w.google, accounts: { id: api as never } };
          script.onload?.(new Event("load"));
        } else {
          script.onerror?.(new Event("error") as never);
        }
      }, 0);
      return node;
    }) as never);
  };

  let Button!: (props: ButtonProps & { disabled?: boolean }) => React.ReactElement | null;
  let createElement!: typeof React.createElement;
  let act!: (callback: () => Promise<unknown>) => Promise<void>;
  let createRoot!: (container: Element) => { render: (node: React.ReactNode) => void; unmount: () => void };
  let setLanguage!: (lang: "en" | "bn") => void;
  jest.isolateModules(() => {
    // The same copy of the language store the button reads.
    const languageStore = require("@/i18n").useLanguageStore;
    setLanguage = (lang) => languageStore.getState().setLanguage(lang);
    const react = require("react");
    createElement = react.createElement;
    act = react.act;
    createRoot = require("react-dom/client").createRoot;
    Button = require("@/components/GoogleSignInButton.web").GoogleSignInButton;
  });

  const mount = async (props: ButtonProps & { disabled?: boolean }) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => root.render(createElement(Button, props)));
    return {
      container,
      unmount: () => act(async () => root.unmount()),
    };
  };

  /** Lets timers and promises settle. */
  const settle = () =>
    act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

  const switchLanguage = (lang: "en" | "bn") => act(async () => setLanguage(lang));

  return {
    initialize,
    rendered,
    api,
    scriptsAppended: () => appended,
    scriptSrcs,
    scripts,
    answerScript,
    mount,
    settle,
    switchLanguage,
  };
}

afterEach(() => {
  jest.restoreAllMocks();
  delete (window as unknown as { google?: unknown }).google;
  delete process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
  document.body.replaceChildren();
  document.head.querySelectorAll("script").forEach((script) => script.remove());
  // A language switch is saved in the browser; the next test starts in English.
  window.localStorage.clear();
});

describe("GoogleSignInButton (web)", () => {
  it("loads Google's script and draws Google's own button", async () => {
    const t = setup();
    t.answerScript("load");

    const view = await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();

    expect(t.api.renderButton).toHaveBeenCalledTimes(1);
    expect(t.rendered[0].text).toBe("signin_with");
    // Squared like the fields beside it.
    expect(t.rendered[0].shape).toBe("rectangular");
    // In the page's language: `hl` words Google's plain first button, `locale` its iframe.
    expect(t.scriptSrcs[0]).toContain("hl=en");
    expect(t.rendered[0].locale).toBe("en");
    expect(t.rendered[0].width).toBeGreaterThanOrEqual(200);
    expect(t.rendered[0].width).toBeLessThanOrEqual(400);
    expect(t.initialize).toHaveLength(1);
    expect(t.initialize[0].client_id).toBe(CLIENT_ID);
    expect(t.scriptsAppended()).toBe(1);
    expect(view.container.querySelector("button")).not.toBeNull();
  });

  it("redraws in the new language without reloading Google's script or touching Google Maps", async () => {
    const t = setup();
    const maps = { importLibrary: jest.fn() };
    (window as unknown as { google?: unknown }).google = { maps };
    t.answerScript("load");

    await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();
    await t.switchLanguage("bn");
    await t.settle();

    expect(t.rendered.map((options) => options.locale)).toEqual(["en", "bn"]);
    expect(t.scriptsAppended()).toBe(1);
    expect(t.initialize).toHaveLength(1);
    expect((window as unknown as { google?: { maps?: unknown } }).google?.maps).toBe(maps);
  });

  it("loads Google's script in Bangla when the page is already in Bangla", async () => {
    const t = setup();
    t.answerScript("load");
    await t.switchLanguage("bn");

    await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();

    expect(t.scriptSrcs).toEqual(["https://accounts.google.com/gsi/client?hl=bn"]);
    expect(t.rendered[0].locale).toBe("bn");
  });

  it("words the button for sign-up in the sign-up form", async () => {
    const t = setup();
    t.answerScript("load");

    await t.mount({ mode: "signup", onCredential: () => undefined });
    await t.settle();

    expect(t.rendered[0].text).toBe("signup_with");
  });

  // Google's Bangla "sign up with Google" is about 320px: wider than the sign-in box on a small
  // phone, so it ran off both edges. "Continue with Google" is short enough in both forms.
  it.each(["signin", "signup"] as const)("uses Google's short wording in Bangla (%s)", async (mode) => {
    const t = setup();
    t.answerScript("load");
    await t.switchLanguage("bn");

    await t.mount({ mode, onCredential: () => undefined });
    await t.settle();

    expect(t.rendered[0].text).toBe("continue_with");
  });

  it("hands the credential Google returns to the current form, and ignores an empty one", async () => {
    const t = setup();
    t.answerScript("load");
    const onCredential = jest.fn();

    await t.mount({ mode: "signin", onCredential });
    await t.settle();

    t.initialize[0].callback({ credential: "a.b.c" });
    expect(onCredential).toHaveBeenCalledWith("a.b.c");

    t.initialize[0].callback({});
    expect(onCredential).toHaveBeenCalledTimes(1);
  });

  it("initializes Google once, even when the form is opened and closed again", async () => {
    const t = setup();
    t.answerScript("load");

    const first = await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();
    await first.unmount();

    const onCredential = jest.fn();
    await t.mount({ mode: "signin", onCredential });
    await t.settle();

    expect(t.api.renderButton).toHaveBeenCalledTimes(2);
    expect(t.initialize).toHaveLength(1);
    expect(t.scriptsAppended()).toBe(1);
    t.initialize[0].callback({ credential: "x.y.z" });
    expect(onCredential).toHaveBeenCalledWith("x.y.z");
  });

  it("does not deliver a credential to a form that has been closed", async () => {
    const t = setup();
    t.answerScript("load");
    const onCredential = jest.fn();

    const view = await t.mount({ mode: "signin", onCredential });
    await t.settle();
    await view.unmount();

    t.initialize[0].callback({ credential: "late.token.x" });
    expect(onCredential).not.toHaveBeenCalled();
  });

  it("draws nothing, and does not throw, when Google's script cannot be loaded", async () => {
    const t = setup();
    t.answerScript("error");

    const view = await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();

    expect(t.scriptsAppended()).toBe(1);
    expect(t.api.renderButton).not.toHaveBeenCalled();
    expect(view.container.querySelector("button")).toBeNull();
  });

  it("takes its own script out of the page when the load fails", async () => {
    const t = setup();
    t.answerScript("error");

    await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();

    expect(t.scripts).toHaveLength(1);
    expect(document.head.contains(t.scripts[0])).toBe(false);
  });

  it("tries again after a failed load", async () => {
    const t = setup();
    t.answerScript("error");

    const first = await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();
    await first.unmount();

    jest.restoreAllMocks();
    t.answerScript("load");
    await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();

    expect(t.api.renderButton).toHaveBeenCalledTimes(1);
  });

  it("dims and blocks the button while a sign-in is in progress", async () => {
    const t = setup();
    t.answerScript("load");

    const view = await t.mount({ mode: "signin", onCredential: () => undefined, disabled: true });
    const slot = view.container.querySelector<HTMLElement>('[data-testid="google-sign-in"]');

    expect(slot?.style.pointerEvents).toBe("none");
    expect(slot?.style.opacity).toBe("0.5");
  });

  it("keeps a fixed height while Google swaps its plain button for its iframe", async () => {
    const t = setup();
    t.answerScript("load");

    const view = await t.mount({ mode: "signin", onCredential: () => undefined });
    await t.settle();
    const slot = view.container.querySelector<HTMLElement>('[data-testid="google-sign-in"]');

    // A min-height let the slot grow while both buttons were briefly drawn,
    // which made the centred sign-in modal jump.
    expect(slot?.style.height).toBe("44px");
    expect(slot?.style.minHeight).toBe("");
  });
});
