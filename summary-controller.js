app.controller("SummaryController", function ($scope) {

    var stored = localStorage.getItem("plusone_registration");

    $scope.regData = stored ? JSON.parse(stored) : {
        fullName: "-",
        email: "-",
        businessName: "-",
        phone: "-",
        city: "-",
        country: "-",
        businessType: "-",
        plan: "-",
        billing: "-"
    };

    $scope.goToLogin = function () {
        window.location.href = "index.html";
    };

});