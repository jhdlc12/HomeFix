import { describe, it, expect } from "vitest";

import { buildServiceQuery } from "./serviceQuery";

describe("buildServiceQuery", () => {
  it("should build a query string from service filters", () => {
    const result = buildServiceQuery({
      page: 1,
      limit: 10,
      category: "Cleaning",
      location: "Dagupan",
      search: "repair",
    });

    expect(result).toBe(
      "page=1&limit=10&category=Cleaning&location=Dagupan&search=repair",
    );
  });

  it("should ignore empty values", () => {
    const result = buildServiceQuery({
      page: 1,
      category: "",
      location: undefined,
      search: "repair",
    });

    expect(result).toBe("page=1&search=repair");
  });
});
