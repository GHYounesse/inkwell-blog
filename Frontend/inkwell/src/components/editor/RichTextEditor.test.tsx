import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { richText as copy } from "../../content/pages";
import RichTextEditor from "./RichTextEditor";

// Plain functions rather than vi.fn: vitest leaves an unhandled rejection behind for rejected mocks.
const api = vi.hoisted(() => ({
  uploadPostImage: (async () => "") as (file: File) => Promise<string>,
}));
vi.mock("../../api/blog", () => ({ uploadPostImage: (file: File) => api.uploadPostImage(file) }));

/** Shows what the editor reports, so a test can read the saved HTML. */
function Harness({ initial = "" }: { initial?: string }) {
  const [html, setHtml] = useState(initial);
  return (
    <>
      <RichTextEditor label="Post" value={initial} onChange={setHtml} />
      <output data-testid="html">{html}</output>
    </>
  );
}

const textbox = () => screen.getByRole("textbox", { name: "Post" });
const html = () => screen.getByTestId("html").textContent;
const tool = (name: string) => screen.getByRole("button", { name });

async function write(text: string) {
  await userEvent.click(textbox());
  await userEvent.keyboard(text);
}

/** Selects everything in the editor. */
async function selectAll() {
  await userEvent.click(textbox());
  await userEvent.keyboard("{Control>}a{/Control}");
}

beforeEach(() => {
  api.uploadPostImage = async () => "http://testserver/media/post_content/2026/12/a.png";
});

describe("RichTextEditor", () => {
  it("starts with the post's text", () => {
    render(<Harness initial="<p>Hello <strong>there</strong></p>" />);
    expect(textbox()).toHaveTextContent("Hello there");
    expect(textbox().querySelector("strong")).toHaveTextContent("there");
  });

  it("reports what is typed as HTML, and nothing when it is empty", async () => {
    render(<Harness />);
    await write("Hi");
    expect(html()).toBe("<p>Hi</p>");
    await userEvent.keyboard("{Control>}z{/Control}");
    expect(html()).toBe("");
  });

  it("makes text bold, italic, underlined and struck through", async () => {
    render(<Harness />);
    await write("word");
    await selectAll();
    for (const name of [copy.bold, copy.italic, copy.underline, copy.strike]) {
      await userEvent.click(tool(name));
    }
    for (const tag of ["strong", "em", "u", "s"]) expect(html()).toContain(`<${tag}>`);
    expect(tool(copy.bold)).toHaveAttribute("aria-pressed", "true");
  });

  it("makes headings, lists and quotes", async () => {
    render(<Harness />);
    await write("One");
    await userEvent.click(tool(copy.heading2));
    expect(html()).toContain("<h2>One</h2>");
    await userEvent.click(tool(copy.heading2));
    await userEvent.click(tool(copy.bulletList));
    expect(html()).toContain("<ul><li><p>One</p></li></ul>");
    await userEvent.click(tool(copy.bulletList));
    await userEvent.click(tool(copy.quote));
    expect(html()).toContain("<blockquote><p>One</p></blockquote>");
  });

  it("colours and highlights text with palette classes, never inline styles", async () => {
    render(<Harness />);
    await write("tint");
    await selectAll();
    await userEvent.click(tool(copy.textColor));
    await userEvent.click(screen.getByRole("button", { name: copy.colorNames.red }));
    await userEvent.click(tool(copy.highlight));
    await userEvent.click(screen.getByRole("button", { name: copy.colorNames.yellow }));

    expect(html()).toContain('<span class="c-red">');
    expect(html()).toContain('<mark class="h-yellow">');
    expect(html()).not.toContain("style=");
    // The picker closes after a choice.
    expect(screen.queryByRole("group", { name: copy.highlight })).not.toBeInTheDocument();
  });

  it("takes a colour off again", async () => {
    render(<Harness initial='<p><span class="c-blue">blue</span></p>' />);
    await selectAll();
    await userEvent.click(tool(copy.textColor));
    await userEvent.click(screen.getByRole("button", { name: copy.colorNone }));
    expect(html()).toBe("<p>blue</p>");
  });

  it("only offers the palette", async () => {
    render(<Harness />);
    await userEvent.click(tool(copy.textColor));
    const group = screen.getByRole("group", { name: copy.textColor });
    expect(group.querySelectorAll("button")).toHaveLength(7); // six colours and "No colour"
  });

  it("keeps colour classes the editor knows and drops ones it does not", () => {
    render(<Harness initial='<p><span class="c-red">a</span><span class="evil">b</span></p>' />);
    expect(textbox().querySelector(".c-red")).toHaveTextContent("a");
    expect(textbox().querySelector(".evil")).toBeNull();
  });

  it("aligns paragraphs with a class, and leaves left-aligned text plain", async () => {
    render(<Harness />);
    await write("middle");
    await userEvent.click(tool(copy.alignCenter));
    expect(html()).toBe('<p class="ta-center">middle</p>');
    expect(tool(copy.alignCenter)).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(tool(copy.alignLeft));
    expect(html()).toBe("<p>middle</p>");
  });

  it("adds a link, adding https:// to a bare address", async () => {
    render(<Harness />);
    await write("site");
    await selectAll();
    await userEvent.click(tool(copy.link));
    await userEvent.type(screen.getByLabelText(copy.linkAddress), "example.com{Enter}");
    expect(html()).toContain('href="https://example.com"');
    expect(html()).toContain("noopener");
  });

  it("removes a link", async () => {
    render(<Harness initial='<p><a href="https://example.com">site</a></p>' />);
    await userEvent.click(textbox().querySelector("a")!);
    await userEvent.click(tool(copy.link));
    expect(screen.getByLabelText(copy.linkAddress)).toHaveValue("https://example.com");
    await userEvent.click(screen.getByRole("button", { name: copy.linkRemove }));
    expect(html()).toBe("<p>site</p>");
  });

  it("uploads a picture and puts it in the text", async () => {
    const sent: File[] = [];
    api.uploadPostImage = async (file) => {
      sent.push(file);
      return "http://testserver/media/post_content/2026/12/a.png";
    };
    render(<Harness />);
    const file = new File(["x"], "cat.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText(copy.image, { selector: "input" }), file);

    await waitFor(() => expect(html()).toContain("<img"));
    expect(sent).toEqual([file]);
    expect(html()).toContain('src="http://testserver/media/post_content/2026/12/a.png"');
  });

  it("asks for a description of a picture that was just added", async () => {
    render(<Harness />);
    const file = new File(["x"], "cat.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText(copy.image, { selector: "input" }), file);

    const box = await screen.findByLabelText(copy.altText);
    await userEvent.type(box, "A cat on a sofa{Enter}");
    expect(html()).toContain('alt="A cat on a sofa"');
  });

  it("takes a pasted picture instead of pasting its data", async () => {
    const sent: File[] = [];
    api.uploadPostImage = async (file) => {
      sent.push(file);
      return "http://testserver/media/post_content/a.png";
    };
    render(<Harness />);
    await userEvent.click(textbox());
    const file = new File(["x"], "shot.png", { type: "image/png" });
    await userEvent.paste({ files: [file], types: ["Files"], getData: () => "" } as unknown as DataTransfer);

    await waitFor(() => expect(html()).toContain("<img"));
    expect(sent).toEqual([file]);
  });

  it("ignores files that are not pictures", async () => {
    let called = false;
    api.uploadPostImage = async () => {
      called = true;
      return "";
    };
    render(<Harness />);
    const pdf = new File(["x"], "a.pdf", { type: "application/pdf" });
    await act(async () => {
      await userEvent.upload(screen.getByLabelText(copy.image, { selector: "input" }), pdf, { applyAccept: false });
    });
    expect(called).toBe(false);
    expect(html()).toBe("");
  });

  it("says when a picture could not be uploaded, and adds nothing", async () => {
    api.uploadPostImage = () => Promise.reject(new Error("too big"));
    render(<Harness />);
    const file = new File(["x"], "cat.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText(copy.image, { selector: "input" }), file);

    expect(await screen.findByRole("alert")).toHaveTextContent(copy.uploadFailed);
    expect(html()).toBe("");
  });

  it("shows the field's error and ties it to the text box", () => {
    render(<RichTextEditor label="Post" value="" onChange={() => {}} error="Write something first." />);
    expect(textbox()).toHaveAccessibleDescription("Write something first.");
  });
});
