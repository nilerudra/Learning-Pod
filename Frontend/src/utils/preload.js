// Code that isn't needed to show the landing page. Calling these early only warms the cache.
export const loadMainLayout = () => import("../MainLayout");
export const loadFirebase = () => import("../config/firebase");
