package com.yimu.agent.common;

/**
 * 线程级用户上下文，用于在工具方法中自动获取当前登录用户ID，
 * 避免将userId暴露给LLM作为工具参数。
 */
public class UserContextHolder {

    private static final ThreadLocal<Long> USER_ID_HOLDER = new ThreadLocal<>();

    public static void setUserId(Long userId) {
        USER_ID_HOLDER.set(userId);
    }

    public static Long getUserId() {
        return USER_ID_HOLDER.get();
    }

    public static void clear() {
        USER_ID_HOLDER.remove();
    }
}
