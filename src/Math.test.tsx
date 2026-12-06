import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MathText, RichText, plainText } from "./Math";

describe("RichText", () => {
  it("shows **...** in bold", () => {
    const html = renderToStaticMarkup(<RichText text="Use the **product rule** here." />);
    expect(html).toBe("Use the <strong>product rule</strong> here.");
  });

  it("leaves single stars and unclosed markers alone", () => {
    const html = renderToStaticMarkup(<RichText text="2 * 3 and **open" />);
    expect(html).toBe("2 * 3 and **open");
  });

  it("escapes HTML from the model", () => {
    const html = renderToStaticMarkup(<RichText text="**<b>x</b>**" />);
    expect(html).toBe("<strong>&lt;b&gt;x&lt;/b&gt;</strong>");
  });
});

describe("MathText", () => {
  it("renders $...$ with KaTeX and bold around it", () => {
    const html = renderToStaticMarkup(<MathText text={String.raw`**Rule:** $\frac{1}{2}$`} />);
    expect(html).toContain("<strong>Rule:</strong>");
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("$");
  });

  it("shows broken LaTeX as text instead of crashing", () => {
    const html = renderToStaticMarkup(<MathText text={String.raw`$\frac{1}{$`} />);
    expect(html).toContain("katex-error");
  });
});

describe("plainText", () => {
  it("removes the bold markers before read-aloud", () => {
    expect(plainText("First **find u**, then **v**.")).toBe("First find u, then v.");
  });
});
