export function dashboardPath(user) {
  if (user?.role === "admin") return "/dashboard/admin";
  if (user?.role === "seller") {
    return user.sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/user/become-seller";
  }
  return "/dashboard/user";
}

export function sellerEntryPath(user) {
  if (user?.role === "user") return "/dashboard/user/become-seller";
  return dashboardPath(user);
}

export function notificationPath(user) {
  if (user?.role === "seller" && user.sellerStatus === "approved") {
    return "/dashboard/seller/notifications";
  }
  if (user?.role === "admin") {
    return "/dashboard/admin";
  }
  return "/dashboard/user/notifications";
}
