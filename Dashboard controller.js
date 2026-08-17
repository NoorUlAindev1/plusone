app.controller("DashboardController", function ($scope) {

    // ===================== SIDEBAR NAV =====================
    $scope.activePage = "dashboard";

    $scope.navItems = [
        { key: "dashboard", label: "Dashboard", icon: "grid",     page: "dashboard.html" },
        { key: "menu",      label: "Menu",      icon: "book",     page: "menu.html" },
        { key: "orders",    label: "Orders",    icon: "receipt",  page: "orders.html" },
        { key: "reports",   label: "Reports",   icon: "chart",    page: "reports.html" },
        { key: "inventory", label: "Inventory", icon: "box",      page: "inventory.html" },
        { key: "settings",  label: "Settings",  icon: "gear",     page: "settings.html" }
    ];

    $scope.navigateTo = function (item) {
        if (item.key === $scope.activePage) return;
        window.location.href = item.page;
    };

    // ===================== USER INFO =====================
    // Adjust field names once you confirm what your /me or /profile endpoint returns
    $scope.currentUser = {
        name: localStorage.getItem("plusone_user_name") || "User",
        businessName: localStorage.getItem("plusone_business_name") || "Your Workspace"
    };

    $scope.logout = function () {
        localStorage.removeItem("plusone_token");
        sessionStorage.removeItem("plusone_token");
        window.location.href = "index.html";
    };

    // ===================== OVERVIEW STATS (placeholder) =====================
    // These are static placeholders for now — wire up to a real
    // /api/dashboard or /api/reports/summary endpoint when ready.
    $scope.stats = [
        { label: "Today's Sales",  value: "PKR 0",  icon: "sales" },
        { label: "Orders Today",   value: "0",      icon: "orders" },
        { label: "Active Tables",  value: "0",      icon: "tables" },
        { label: "Low Stock Items",value: "0",      icon: "stock" }
    ];

});