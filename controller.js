app.controller("LoginController", function ($scope, $http,$window) {

    const LOGIN_URL = "https://app.plusonehq.com/handi-ear/api/v2/auth/login";

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    
    $scope.username = "";
    $scope.password = "";
    $scope.workspaceCode = "";
    $scope.rememberMe = true;

   
    $scope.showPassword = false;
    $scope.showWorkspaceHint = false;
    $scope.isSubmitting = false;
    $scope.errorMessage = "";

  
    $scope.orderTypes = [
        "Dine-in",
        "Retail",
        "Banquet"
    ];

    // Password Toggle
    $scope.togglePasswordVisibility = function () {

        $scope.showPassword = !$scope.showPassword;

    };
$scope.goToRegister = function () {
    var screen = document.querySelector(".screen");
    
    requestAnimationFrame(function () {
        screen.classList.add("fade-out");
    });

    setTimeout(function () {
        window.location.href = "register.html";
    }, 300);
};

    

    $scope.onSubmit = function () {

        $scope.errorMessage = "";

        // Required Validation

        if (!$scope.username ||
            !$scope.password ||
            !$scope.workspaceCode) {

            $scope.errorMessage =
                "Fill in every field to sign in.";

            return;

        }

        

        if (!EMAIL_PATTERN.test($scope.username.trim())) {

            $scope.errorMessage =
                "Enter a valid email address.";

            return;

        }

        $scope.isSubmitting = true;

   var payload = {

    username: $scope.username.trim(),

    password: $scope.password,

    company:
        $scope.workspaceCode.trim()

};


        $http.post(LOGIN_URL, payload)

            .then(function (response) {

                $scope.isSubmitting = false;

                var token =
    response.data.token ||
    response.data.accessToken ||
    response.data.access_token ||
    (response.data.data
        ? response.data.data.token
        : null);

                if (token) {

                    if ($scope.rememberMe) {

                        localStorage.setItem(
                            "plusone_token",
                            token
                        );

                    }
                    else {

                        sessionStorage.setItem(
                            "plusone_token",
                            token
                        );

                    }

                }

                console.log(response.data);

                $window.location.href="Dashboard.html";

            })

            .catch(function (error) {

                $scope.isSubmitting = false;

                if (error.status == 0) {

                    $scope.errorMessage =
                        "Could not reach the server.";

                }

                else if (
                    error.status == 400 ||
                    error.status == 401
                ) {

                    $scope.errorMessage =
                        error.data.message ||
                        "Incorrect email or password.";

                }

                else if (error.status == 403) {

                    $scope.errorMessage =
                        error.data.message ||
                        "Invalid workspace code.";

                }

                else if (error.status == 404) {

                    $scope.errorMessage =
                        "This email isn't registered.";

                }

                else {

                    $scope.errorMessage =
                        error.data.message ||
                        "Something went wrong.";

                }

            });

    };

});