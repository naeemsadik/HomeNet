import { usePropertyWizardStore } from "../propertyWizardStore";

describe("low-resolution flag on wizard photos", () => {
  it("survives the upload that swaps the local photo for the server's", () => {
    const store = usePropertyWizardStore.getState();
    store.setMedia([{ id: "local-1", url: "file://a.jpg", displayOrder: 0, mediaType: "image", lowRes: true }]);
    usePropertyWizardStore.getState().replaceMedia("local-1", { id: "srv-9", url: "https://cdn/a.jpg", displayOrder: 0, mediaType: "image" });
    expect(usePropertyWizardStore.getState().media[0]).toMatchObject({ id: "srv-9", lowRes: true });
  });
});
