import { describe, expect, it, vi } from "vitest";
import MockAdapter from "axios-mock-adapter";

import api from "./api";
import { useAuthStore } from "../stores/authStore";

describe("api refresh interceptor", () => {
  it("uses one refresh request for concurrent 401 responses", async () => {
    const mock = new MockAdapter(api);

    useAuthStore.setState({
      user: {
        _id: "user-1",
        firstname: "Test",
        lastname: "User",
        email: "test@example.com",
      },
      accessToken: "expired-token",
      isInitializing: false,
    });

    let refreshRequestCount = 0;

    mock.onPost("/auth/refresh").reply(() => {
      refreshRequestCount += 1;

      return [
        200,
        {
          message: "Token refreshed successfully",
          data: {
            token: "new-access-token",
            user: {
              _id: "user-1",
              firstname: "Test",
              lastname: "User",
              email: "test@example.com",
            },
          },
        },
      ];
    });

    mock.onPost("/services").replyOnce(401);
    mock.onPost("/services").replyOnce(401);
    mock.onPost("/services").replyOnce(401);

    mock.onPost("/services").reply(201, {
      message: "Service created successfully",
    });

    const results = await Promise.all([
      api.post("/services", { title: "Service 1" }),
      api.post("/services", { title: "Service 2" }),
      api.post("/services", { title: "Service 3" }),
    ]);

    expect(refreshRequestCount).toBe(1);

    expect(results).toHaveLength(3);

    expect(results[0].status).toBe(201);
    expect(results[1].status).toBe(201);
    expect(results[2].status).toBe(201);

    expect(useAuthStore.getState().accessToken).toBe("new-access-token");

    mock.reset();
  });

  it("logs the user out when refresh fails", async () => {
    const mock = new MockAdapter(api);

    useAuthStore.setState({
      user: {
        _id: "user-1",
        firstname: "Test",
        lastname: "User",
        email: "test@example.com",
      },
      accessToken: "expired-token",
      isInitializing: false,
    });

    mock.onPost("/services").reply(401);

    mock.onPost("/auth/refresh").reply(401, {
      message: "Invalid or expired refresh token",
    });

    await expect(
      api.post("/services", {
        title: "Service",
      }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
      },
    });

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();

    mock.reset();
  });
});
