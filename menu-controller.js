app.controller("MenuController", function ($scope, $http) {

    // ===================== STATE =====================
    $scope.sections = [];         
    $scope.activeSection = null;
    $scope.categories = [];       
    $scope.activeCategory = null;
    $scope.allMenuItems = [];      
    $scope.filteredItems = [];     

    $scope.searchQuery = "";
    $scope.quickCode = "";

    $scope.orderItems = [];
    $scope.orderType = "Dine In"; 

    $scope.loading = true;
    $scope.errorMessage = "";

    // ===================== CONFIG =====================
    var MENU_URL = "https://app.plusonehq.com/handi-ear/api/menus";

    var authToken = localStorage.getItem("plusone_token");

    // ===================== LOAD MENU =====================
    $http.get(MENU_URL, {
        headers: { Authorization: "Bearer " + authToken }
    }).then(function (response) {
        $scope.allMenuItems = response.data || [];
        buildSections($scope.allMenuItems);
        $scope.loading = false;
    }).catch(function (err) {
        console.error("Failed to load menu:", err);
        $scope.errorMessage = "We donot have any items available.";
        $scope.loading = false;
    });

    // Groups the flat menu array into sections -> categories -> items
    function buildSections(items) {
        var sectionMap = {};

        items.forEach(function (item) {
            if (!sectionMap[item.sectionId]) {
                sectionMap[item.sectionId] = {
                    sectionId: item.sectionId,
                    sectionName: item.sectionName,
                    categoryMap: {}
                };
            }
            var section = sectionMap[item.sectionId];

            if (!section.categoryMap[item.categoryId]) {
                section.categoryMap[item.categoryId] = {
                    categoryId: item.categoryId,
                    categoryName: item.categoryName,
                    items: []
                };
            }
            section.categoryMap[item.categoryId].items.push(item);
        });

        $scope.sections = Object.keys(sectionMap).map(function (key) {
            var s = sectionMap[key];
            return {
                sectionId: s.sectionId,
                sectionName: s.sectionName,
                categories: Object.keys(s.categoryMap).map(function (ck) {
                    return s.categoryMap[ck];
                })
            };
        });

        if ($scope.sections.length) {
            $scope.selectSection($scope.sections[0]);
        }
    }

    // ===================== TABS =====================
    $scope.selectSection = function (section) {
        $scope.activeSection = section;
        $scope.categories = section.categories;
        $scope.searchQuery = "";
        if (section.categories.length) {
            $scope.selectCategory(section.categories[0]);
        } else {
            $scope.filteredItems = [];
            $scope.activeCategory = null;
        }
    };

    $scope.selectCategory = function (category) {
        $scope.activeCategory = category;
        $scope.filteredItems = category.items;
    };

    // ===================== SEARCH / QUICK ADD =====================
    $scope.searchMenu = function () {
        var q = ($scope.searchQuery || "").toLowerCase().trim();

        if (!q) {
            $scope.filteredItems = $scope.activeCategory ? $scope.activeCategory.items : [];
            return;
        }

        $scope.filteredItems = $scope.allMenuItems.filter(function (item) {
            var nameMatch = item.menuName && item.menuName.toLowerCase().indexOf(q) !== -1;
            var codeMatch = item.menuCode && item.menuCode.toLowerCase().indexOf(q) !== -1;
            return nameMatch || codeMatch;
        });
    };

    $scope.addByCode = function () {
        if (!$scope.quickCode) return;

        var match = $scope.allMenuItems.find(function (item) {
            return item.menuCode === $scope.quickCode;
        });

        if (match) {
            $scope.addToOrder(match);
            $scope.quickCode = "";
        } else {
            $scope.errorMessage = "There is no item available";
        }
    };

    // ===================== ORDER MANAGEMENT =====================
    $scope.addToOrder = function (item) {
        var existing = $scope.orderItems.find(function (o) {
            return o.menuId === item.menuId;
        });

        if (existing) {
            existing.quantity += 1;
        } else {
            $scope.orderItems.push({
                menuId: item.menuId,
                menuName: item.menuName,
                menuPrice: item.discountedMenuPrice != null ? item.discountedMenuPrice : item.menuPrice,
                quantity: 1
            });
        } 
    };

    $scope.increaseQty = function (item) {
        item.quantity += 1;
    };

    $scope.decreaseQty = function (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            $scope.removeFromOrder(item);
        }
    };

    $scope.removeFromOrder = function (item) {
        $scope.orderItems = $scope.orderItems.filter(function (o) {
            return o.menuId !== item.menuId;
        });
    };

    $scope.orderTotal = function () {
        return $scope.orderItems.reduce(function (sum, item) {
            return sum + (item.menuPrice * item.quantity);
        }, 0);
    };

    $scope.cancelOrder = function () {
        $scope.orderItems = [];
        $scope.errorMessage = "";
    };

    $scope.setOrderType = function (type) {
        $scope.orderType = type;
    };

});