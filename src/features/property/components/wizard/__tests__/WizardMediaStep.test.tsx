import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { usePropertyWizardStore } from "../../../stores/propertyWizardStore";
import { WizardMediaStep } from "../WizardMediaStep";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});

it("names every delete button and gives a video's a finger-sized target", async () => {
  useLanguageStore.getState().setLanguage("en");
  usePropertyWizardStore.setState({
    media: [
      { id: "p", url: "blob:p", mediaType: "image" },
      { id: "v", url: "blob:v", mediaType: "video", name: "tour.mp4" },
    ] as never,
  });
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  const onDeleteMedia = jest.fn();
  await act(async () => root.render(<WizardMediaStep isUploading={false} onDeleteMedia={onDeleteMedia} onPickMedia={jest.fn()} />));

  expect(container.querySelector('[aria-label="Remove image 1"]')).not.toBeNull();
  const removeVideo = container.querySelector<HTMLElement>('[aria-label="Remove video 1"]')!;
  expect([getComputedStyle(removeVideo).width, getComputedStyle(removeVideo).height]).toEqual(["44px", "44px"]);
  await act(async () => removeVideo.click());
  expect(onDeleteMedia).toHaveBeenCalledWith("v");

  await act(async () => root.unmount());
  container.remove();
});
