
import redis from "../../../shared/redis/redis.js";

const limits = {
    chat: 20,
    coding: 5,
    pdf: 5,
    ppt: 5,
    vision: 5,
    search: 5,
};

export const checkAgentLimit = async (userId, agent) => {

    const maxLimit = limits[agent];

    if (!maxLimit) {
        throw new Error(`Invalid agent: ${agent}`);
    }

    if (!userId) {
        throw new Error("User ID is required");
    }

    const key = `rate:${userId}:${agent}`;

    // Atomic increment + expiration
    const results = await redis
        .multi()
        .incr(key)
        .expire(key, 60, "NX")
        .exec();

    const count = results[0][1];

    const ttl = await redis.ttl(key);

    if (count > maxLimit) {

        const remainingTime = Math.max(ttl, 0);

        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;

        const time = minutes > 0
            ? `${minutes}m ${seconds}s`
            : `${seconds}s`;

        const error = new Error(
            `Rate limit exceeded for ${agent}`
        );

        error.status = 429;

        error.data = {
            success: false,
            agent,
            limit: maxLimit,
            remaining: 0,
            remainingTime,
            retryAfter: time,
            message: `You have reached the ${agent} limit (${maxLimit} requests/min). Try again in ${time}.`,
        };

        throw error;
    }

    return {
        remaining: maxLimit - count,
        limit: maxLimit,
        resetAfter: ttl,
    };
};
