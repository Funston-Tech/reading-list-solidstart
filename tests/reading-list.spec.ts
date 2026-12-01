import { expect, test } from "@playwright/test";

const originalTitle = "The Glass Observatory";
const editedTitle = "The Glass Observatory at Dawn";

test("a reading list survives a complete add, edit, reload, and delete round trip", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator(".book-card")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "The Night Post" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A Field Guide to Small Gardens" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Salt & Starlight" })).toBeVisible();

  await page.reload();
  await expect(page.locator(".book-card")).toHaveCount(3);

  const addPanel = page.locator(".add-panel");
  await addPanel.getByLabel("Title", { exact: true }).fill(originalTitle);
  await addPanel.getByLabel("Author", { exact: true }).fill("Rowan Hale");
  await addPanel.getByLabel("Status", { exact: true }).selectOption("reading");
  await addPanel.getByRole("button", { name: "Add to my shelf" }).click();

  const addedBook = page.getByRole("article", {
    name: originalTitle,
    exact: true,
  });
  await expect(addedBook).toBeVisible();
  await expect(page.locator(".book-card")).toHaveCount(4);

  await addedBook.getByRole("button", {
    name: `Edit ${originalTitle}`,
  }).click();
  await addedBook.getByLabel("Title", { exact: true }).fill(editedTitle);
  await addedBook.getByLabel("Author", { exact: true }).fill("Rowan J. Hale");
  await addedBook.getByLabel("Status", { exact: true }).selectOption("finished");
  await addedBook.getByRole("button", { name: "Save changes" }).click();

  const editedBook = page.getByRole("article", {
    name: editedTitle,
    exact: true,
  });
  await expect(editedBook.getByText("by Rowan J. Hale")).toBeVisible();
  await expect(
    editedBook.getByLabel(`Status for ${editedTitle}`),
  ).toHaveValue("finished");

  await editedBook
    .getByLabel(`Status for ${editedTitle}`)
    .selectOption("to-read");
  await expect(
    editedBook.getByLabel(`Status for ${editedTitle}`),
  ).toHaveValue("to-read");

  await page.reload();
  const reloadedBook = page.getByRole("article", {
    name: editedTitle,
    exact: true,
  });
  await expect(reloadedBook.getByText("by Rowan J. Hale")).toBeVisible();
  await expect(
    reloadedBook.getByLabel(`Status for ${editedTitle}`),
  ).toHaveValue("to-read");
  await expect(page.locator(".book-card")).toHaveCount(4);

  while ((await page.locator(".book-card").count()) > 0) {
    await page
      .locator(".book-card")
      .first()
      .getByRole("button", { name: /^Remove / })
      .click();
  }

  await expect(page.getByRole("heading", { name: "Your shelf is empty" })).toBeVisible();
  await expect(page.locator(".book-card")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Your shelf is empty" })).toBeVisible();
  await expect(page.locator(".book-card")).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("shelf.books.v1") ?? "null"),
    ),
  ).toEqual([]);
});
