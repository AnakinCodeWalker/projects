import axios from "axios"

export const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000",
    withCredentials: true
})

let refreshing = null  // ek saath kai 401 aaye to refresh ek hi baar

axiosInstance.interceptors.response.use((res) => res, async (error) => {
    const { response, config } = error
    if (response?.status !== 401 || !/token/i.test(response.data?.message || "") || config.retried)
        return Promise.reject(error)

    if (config.url.includes("refreshAccessToken")) return Promise.reject(error)
    try {
        refreshing ??= axiosInstance.post("/api/v1/users/refreshAccessToken").finally(() => { refreshing = null })
        await refreshing
    } catch {
        localStorage.removeItem("user")
        window.location.assign("/login")
        return Promise.reject(error)
    }
    return axiosInstance({ ...config, retried: true })
})

export const apiConnector = (method, url, bodyData, headers, params) => axiosInstance({
    method,
    url,
    data: bodyData || null,
    headers: headers || undefined,
    params: params || null
})
