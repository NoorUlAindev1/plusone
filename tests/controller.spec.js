describe("LoginController", function () {

    var $scope;
    var $controller;
    var $httpBackend;
    var mockWindow;


    beforeEach(module("plusoneApp"));


    beforeEach(inject(function (
        _$rootScope_,
        _$controller_,
        _$httpBackend_
    ) {

        $scope = _$rootScope_.$new();

        $controller = _$controller_;

        $httpBackend = _$httpBackend_;


        // Fake window object
        // This prevents Karma from actually
        // reloading the page during the test.

        mockWindow = {
            location: {
                href: ""
            }
        };


        // Create LoginController

        $controller("LoginController", {

            $scope: $scope,

            $window: mockWindow

        });

    }));


    // -----------------------------------------
    // Test 1: Initial values
    // -----------------------------------------

    it("should initialize login fields correctly", function () {

        expect($scope.username).toBe("");

        expect($scope.password).toBe("");

        expect($scope.workspaceCode).toBe("");

        expect($scope.rememberMe).toBe(true);

        expect($scope.showPassword).toBe(false);

        expect($scope.showWorkspaceHint).toBe(false);

        expect($scope.isSubmitting).toBe(false);

        expect($scope.errorMessage).toBe("");

    });


    // -----------------------------------------
    // Test 2: Empty fields
    // -----------------------------------------

    it("should show an error when fields are empty", function () {

        $scope.username = "";

        $scope.password = "";

        $scope.workspaceCode = "";


        $scope.onSubmit();


        expect($scope.errorMessage)
            .toBe("Fill in every field to sign in.");

    });


    // -----------------------------------------
    // Test 3: Invalid email
    // -----------------------------------------

    it("should show an error for an invalid email", function () {

        $scope.username = "abc";

        $scope.password = "123456";

        $scope.workspaceCode = "TEST";


        $scope.onSubmit();


        expect($scope.errorMessage)
            .toBe("Enter a valid email address.");

    });


    // -----------------------------------------
    // Test 4: Password visibility
    // -----------------------------------------

    it("should toggle password visibility", function () {

        // Initially password is hidden

        expect($scope.showPassword).toBe(false);


        // Show password

        $scope.togglePasswordVisibility();

        expect($scope.showPassword).toBe(true);


        // Hide password again

        $scope.togglePasswordVisibility();

        expect($scope.showPassword).toBe(false);

    });


    // -----------------------------------------
    // Test 5: Successful login
    // -----------------------------------------

    it("should login successfully and redirect to Dashboard", function () {

        $scope.username = "test@example.com";

        $scope.password = "123456";

        $scope.workspaceCode = "TEST";


        // Fake API response

        var response = {

            token: "test-token"

        };


        // Expect login API request

        $httpBackend
            .expectPOST(
                "https://app.plusonehq.com/handi-ear/api/v2/auth/login",
                {
                    username: "test@example.com",
                    password: "123456",
                    company: "TEST"
                }
            )
            .respond(200, response);


        // Submit login

        $scope.onSubmit();


        // Process fake API response

        $httpBackend.flush();


        // Check that submitting is finished

        expect($scope.isSubmitting).toBe(false);


        // Check that Dashboard redirect was requested

        expect(mockWindow.location.href)
            .toBe("Dashboard.html");

    });


    // -----------------------------------------
    // Test 6: Login failure
    // -----------------------------------------

    it("should show an error when login fails", function () {

        $scope.username = "test@example.com";

        $scope.password = "wrongpassword";

        $scope.workspaceCode = "TEST";


        // Fake API response for incorrect credentials

        $httpBackend
            .expectPOST(
                "https://app.plusonehq.com/handi-ear/api/v2/auth/login"
            )
            .respond(401, {

                message: "Incorrect email or password."

            });


        // Submit login

        $scope.onSubmit();


        // Process fake API response

        $httpBackend.flush();


        // Check error message

        expect($scope.errorMessage)
            .toBe("Incorrect email or password.");


        // Check submitting stopped

        expect($scope.isSubmitting).toBe(false);

    });

});