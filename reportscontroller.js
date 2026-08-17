app.controller("ReportsController", function ($scope, $http) {

    // ===================== VIEW STATE =====================
    $scope.view = "list";          // list | sale-expenses | profit-loss
    $scope.loading = false;
    $scope.errorMessage = "";

    var authToken = localStorage.getItem("plusone_token") || sessionStorage.getItem("plusone_token");

    // ===================== REPORT CARDS (landing view) =====================
    $scope.reportCards = [
        {
            key: "sale-expenses",
            title: "Business Expenses & Sale",
            desc: "Daily P&L — Net revenue vs purchase, wastage, salaries and expenses with loss day alerts",
            icon: "bank",
            enabled: true
        },
        {
            key: "profit-loss",
            title: "Profit & Loss Report",
            desc: "Revenue, COGS, expenses, and net profit for any period",
            icon: "trend",
            enabled: true
        },
        {
            key: "sales-tax",
            title: "Sales Tax Report",
            desc: "Tax breakdown by cash and credit sales",
            icon: "dollar",
            enabled: false
        },
        {
            key: "daily-sales",
            title: "Daily Sales & Expenses",
            desc: "Day-wise sales vs expenses across a period",
            icon: "chart",
            enabled: false
        }
    ];

    $scope.openReport = function (card) {
        if (!card.enabled) return;
        $scope.view = card.key;

        if (card.key === "sale-expenses") {
            $scope.setSaleExpensesRange("last7");
        } else if (card.key === "profit-loss") {
            $scope.setProfitLossRange("thisMonth");
        }
    };

    $scope.backToList = function () {
        $scope.view = "list";
        $scope.errorMessage = "";
    };

    // ===================== HELPERS =====================
    function pad(n) { return n < 10 ? "0" + n : "" + n; }

    function formatDate(d) {
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }

    // ===================== BUSINESS EXPENSES & SALE =====================
    $scope.saleExpenseRows = [];
    $scope.saleExpenseSummary = {};
    $scope.activeSaleRange = "last7";
    $scope.chartMax = 1;

    $scope.saleRangeOptions = [
        { key: "last7",  label: "Last 7 Days" },
        { key: "last30", label: "Last 30 Days" },
        { key: "thisMonth", label: "This Month" },
        { key: "lastMonth", label: "Last Month" }
    ];

    $scope.setSaleExpensesRange = function (rangeKey) {
        $scope.activeSaleRange = rangeKey;

        var end = new Date();
        var start = new Date();

        if (rangeKey === "last7") {
            start.setDate(end.getDate() - 6);
        } else if (rangeKey === "last30") {
            start.setDate(end.getDate() - 29);
        } else if (rangeKey === "thisMonth") {
            start = new Date(end.getFullYear(), end.getMonth(), 1);
        } else if (rangeKey === "lastMonth") {
            start = new Date(end.getFullYear(), end.getMonth() - 1, 1);
            end = new Date(end.getFullYear(), end.getMonth(), 0);
        }

        fetchSaleExpenses(formatDate(start), formatDate(end));
    };

    function fetchSaleExpenses(startDate, endDate) {
        $scope.loading = true;
        $scope.errorMessage = "";

        // NOTE: query param names (startDate/endDate) are assumed —
        // confirm against the Network tab if this returns empty/errors
        var url = "https://app.plusonehq.com/handi-ear/api/reports/sale-expenses" +
                   "?startDate=" + startDate + "&endDate=" + endDate;

        $http.get(url, {
            headers: { Authorization: "Bearer " + authToken }
        }).then(function (response) {
            $scope.saleExpenseRows = response.data || [];
            computeSaleExpenseSummary($scope.saleExpenseRows);
            $scope.loading = false;
        }).catch(function (err) {
            console.error("Failed to load sale-expenses report:", err);
            $scope.errorMessage = "Report load nahi ho saka. Dobara try karein.";
            $scope.loading = false;
        });
    }

    function computeSaleExpenseSummary(rows) {
        var totalRevenue = 0, totalExpenses = 0, netEarnings = 0;

        rows.forEach(function (r) {
            totalRevenue += r.netSale || 0;
            totalExpenses += r.totalExpenses || 0;
            netEarnings += r.earnings || 0;
        });

        var avgDaily = rows.length ? netEarnings / rows.length : 0;
        var expenseRatio = totalRevenue ? (totalExpenses / totalRevenue) * 100 : 0;

        $scope.saleExpenseSummary = {
            totalRevenue: totalRevenue,
            totalExpenses: totalExpenses,
            netEarnings: netEarnings,
            avgDaily: avgDaily,
            expenseRatio: expenseRatio,
            hasLossDay: rows.some(function (r) { return (r.earnings || 0) < 0; })
        };

        $scope.chartMax = Math.max.apply(null, rows.map(function (r) {
            return Math.max(r.netSale || 0, r.totalExpenses || 0);
        }).concat([1]));
    }

    // ===================== PROFIT & LOSS =====================
    $scope.plData = null;
    $scope.activePlRange = "thisMonth";

    $scope.plRangeOptions = [
        { key: "thisMonth", label: "This Month" },
        { key: "lastMonth", label: "Last Month" },
        { key: "thisYear",  label: "This Year" }
    ];

    $scope.setProfitLossRange = function (rangeKey) {
        $scope.activePlRange = rangeKey;

        var end = new Date();
        var start = new Date();

        if (rangeKey === "thisMonth") {
            start = new Date(end.getFullYear(), end.getMonth(), 1);
        } else if (rangeKey === "lastMonth") {
            start = new Date(end.getFullYear(), end.getMonth() - 1, 1);
            end = new Date(end.getFullYear(), end.getMonth(), 0);
        } else if (rangeKey === "thisYear") {
            start = new Date(end.getFullYear(), 0, 1);
        }

        fetchProfitLoss(formatDate(start), formatDate(end));
    };

    function fetchProfitLoss(startDate, endDate) {
        $scope.loading = true;
        $scope.errorMessage = "";

        var url = "https://app.plusonehq.com/handi-ear/api/reports/profit-and-loss" +
                   "?startDate=" + startDate + "&endDate=" + endDate;

        $http.get(url, {
            headers: { Authorization: "Bearer " + authToken }
        }).then(function (response) {
            $scope.plData = response.data;
            $scope.loading = false;
        }).catch(function (err) {
            console.error("Failed to load profit-and-loss report:", err);
            $scope.errorMessage = "Report load nahi ho saka. Dobara try karein.";
            $scope.loading = false;
        });
    }

    // Net profit/loss = profit before tax minus GST/sales tax
    $scope.plNetProfit = function () {
        if (!$scope.plData) return 0;
        return ($scope.plData.profitBeforeTax || 0) - ($scope.plData.gst || 0);
    };

});