import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import { authenticate } from "../middleware/authMiddleware.js";
import errorHandler from "../middleware/errorMiddleware.js";

const makeResponse = () => ({
    statusCode: null,
    body: null,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test("authenticate rejects a missing bearer token", () => {
    const response = makeResponse();
    let nextCalled = false;

    authenticate({ headers: {} }, response, () => {
        nextCalled = true;
    });

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("authenticate rejects an invalid bearer token", () => {
    const response = makeResponse();

    authenticate(
        { headers: { authorization: "Bearer invalid-token" } },
        response,
        () => assert.fail("next should not be called")
    );

    assert.equal(response.statusCode, 401);
});

test("authenticate attaches claims from a valid token", () => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = "test-secret";
    const response = makeResponse();
    const request = {
        headers: {
            authorization: `Bearer ${jwt.sign({ id: 42 }, process.env.JWT_SECRET)}`,
        },
    };
    let nextCalled = false;

    try {
        authenticate(request, response, () => {
            nextCalled = true;
        });

        assert.equal(request.user.id, 42);
        assert.equal(nextCalled, true);
    } finally {
        if (previousSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = previousSecret;
        }
    }
});

test("production error responses hide internal server messages", () => {
    const previousEnvironment = process.env.NODE_ENV;
    const previousConsoleError = console.error;
    process.env.NODE_ENV = "production";
    console.error = () => {};
    const response = makeResponse();

    try {
        errorHandler(new Error("database password leaked"), {}, response, () => {});

        assert.equal(response.statusCode, 500);
        assert.equal(response.body.message, "Internal Server Error");
    } finally {
        console.error = previousConsoleError;
        if (previousEnvironment === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previousEnvironment;
        }
    }
});

test("production error responses preserve client error messages", () => {
    const previousEnvironment = process.env.NODE_ENV;
    const previousConsoleError = console.error;
    process.env.NODE_ENV = "production";
    console.error = () => {};
    const response = makeResponse();

    try {
        errorHandler({ statusCode: 403, message: "Access denied" }, {}, response, () => {});

        assert.equal(response.statusCode, 403);
        assert.equal(response.body.message, "Access denied");
    } finally {
        console.error = previousConsoleError;
        if (previousEnvironment === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previousEnvironment;
        }
    }
});